const KEY = 'league-events-v1';
const ALLOWED = new Set(['game', 'round', 'adjustment', 'config', 'live', 'placement', 'restart', 'undo', 'delete', 'account', 'room']);

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

async function loadEvents(kv) {
  const raw = await kv.get(KEY);
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

async function handleLeagueGet(request, env) {
  if (!env.LEAGUE_DB) return json({ error: 'kv-not-bound' }, 503);
  const url = new URL(request.url);
  const after = Math.max(0, parseInt(url.searchParams.get('after') || '0', 10) || 0);
  const liveBefore = parseInt(url.searchParams.get('liveBefore') || '0', 10) || 0;
  let list = (await loadEvents(env.LEAGUE_DB)).filter(e => e.seq > after);
  if (liveBefore > 0) list = list.filter(e => e.kind === 'live' && e.seq <= liveBefore);
  const pageSize = 100;
  return json({ records: list.slice(0, pageSize), more: list.length > pageSize });
}

async function handleLeaguePost(request, env) {
  if (!env.LEAGUE_DB) return json({ error: 'kv-not-bound' }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'bad-json' }, 400); }
  const incoming = Array.isArray(body?.records) ? body.records : [];
  let events = await loadEvents(env.LEAGUE_DB);
  let seen = new Set(events.map(e => e.key));
  let seq = events.at(-1)?.seq ?? 0;
  let changed = false;

  for (const rec of incoming) {
    if (!rec || typeof rec.key !== 'string' || !ALLOWED.has(rec.kind) || !rec.payload || seen.has(rec.key)) continue;

    if (rec.kind === 'live' && rec.payload.id) {
      events = events.filter(e => !(e.kind === 'live' && e.payload?.id === rec.payload.id));
    }
    if (rec.kind === 'account' && rec.payload?.id) {
      events = events.filter(e => !(e.kind === 'account' && e.payload?.id === rec.payload.id));
    }
    if (rec.kind === 'room' && rec.payload?.code) {
      events = events.filter(e => !(e.kind === 'room' && e.payload?.code === rec.payload.code));
    }

    if (rec.kind === 'undo') {
      const p = rec.payload;
      const removedRounds = Array.isArray(p.removedRounds) ? p.removedRounds : [];
      const reopenedGames = new Set(Array.isArray(p.reopenedGames) ? p.reopenedGames : []);
      const removedAdj = new Set(Array.isArray(p.removedAdjustments) ? p.removedAdjustments : []);
      const liveReset = new Set(Array.isArray(p.liveResetIds) ? p.liveResetIds : []);
      events = events.filter(e => {
        if (e.kind === 'round' && removedRounds.some(r => r.id === e.payload?.id && e.payload?.number >= r.fromNumber)) return false;
        if (e.kind === 'game' && reopenedGames.has(e.payload?.id)) return false;
        if (e.kind === 'adjustment' && removedAdj.has(e.payload?.key)) return false;
        if (e.kind === 'live' && liveReset.has(e.payload?.id)) return false;
        return true;
      });
      seen = new Set(events.map(e => e.key));
    }

    if (rec.kind === 'delete') {
      const id = rec.payload?.id;
      if (!id || events.some(e => e.kind === 'game' && e.payload?.id === id)) continue;
      events = events.filter(e => !((e.kind === 'live' || e.kind === 'round') && e.payload?.id === id));
      seen = new Set(events.map(e => e.key));
    }

    seq += 1;
    events.push({ seq, key: rec.key, kind: rec.kind, at: rec.at || new Date().toISOString(), payload: rec.payload });
    seen.add(rec.key);
    changed = true;
  }

  if (changed) await env.LEAGUE_DB.put(KEY, JSON.stringify(events));
  return json({ ok: true, seq });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, '');
    if (path === '/api/league' || path.endsWith('/api/league')) {
      if (request.method === 'GET') return handleLeagueGet(request, env);
      if (request.method === 'POST') return handleLeaguePost(request, env);
      return json({ error: 'method-not-allowed' }, 405);
    }
    if (path === '/api/studio' || path.endsWith('/api/studio')) {
      if (request.method === 'POST') return json({ status: 'unavailable' }, 200);
      return json({ error: 'method-not-allowed' }, 405);
    }
    return env.ASSETS.fetch(request);
  }
};
