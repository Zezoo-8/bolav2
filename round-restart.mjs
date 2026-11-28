import {callDraft,standardRounds} from './game.mjs?v=44';

// A league-approved repair. The revision distinguishes replayed rounds from uploads by older phones.
export const leagueRoundRestart=Object.freeze({
  id:'a17a5a2c-b38a-48e0-98da-6accc9c7aafa',startedAt:'2026-11-25T18:20:27.586Z',
  from:14,revision:'round14-reentry-1',at:'2026-11-25T20:20:58.299Z',
  seatOrder:Object.freeze(['afify','dola','awas','zezo'])
});

export function restoreRestartedGame(game,restart=leagueRoundRestart){
  if(game?.id!==restart.id || game.startedAt!==restart.startedAt || game.tableRevision===restart.revision)return false;
  if(!Array.isArray(game.rounds) || !Array.isArray(game.plan))return false;
  game.rounds=game.rounds.slice(0,restart.from-1);
  game.plan=[...game.rounds.map(r=>({...r.spec})),...standardRounds().slice(game.rounds.length)];
  game.seatOrder=[...restart.seatOrder];
  game.tableRevision=restart.revision;
  game.scoring='outcomes';
  game.stage='calls';
  game.finalOrder=null;
  for(const field of ['finishedAt','colorRiskHolder','placementWins','middlePlaceWins','extensions'])delete game[field];
  game.draft=callDraft(game,restart.at);
  return true;
}

export function applyRoundRestart(state,restart=leagueRoundRestart){
  const sync=state.leagueSync, id=restart.id;
  const archive=sync?.rounds?.[id];
  for(const game of [...state.paused,state.active]){
    if(game?.id!==id || game.tableRevision===restart.revision)continue;
    while(game.rounds.length<restart.from-1 && archive?.entries?.[game.rounds.length+1]){
      game.rounds.push(archive.entries[game.rounds.length+1]);
    }
    restoreRestartedGame(game,restart);
  }
  const ended=state.games.find(g=>g.id===id);
  // A viewer can already have a shared final result. Only a local unsent finish owns an editable table.
  const locallyRecorded=ended && !(sync?.sent??[]).includes('game:'+id);
  if(ended && restoreRestartedGame(ended,restart)){
    state.games=state.games.filter(g=>g.id!==id);
    if(locallyRecorded){
      if(!state.active)state.active=ended;
      else if(state.active.id!==id && !state.paused.some(g=>g.id===id))state.paused.push(ended);
    }
    if(sync && !archive)(sync.rounds??={})[id]={id,startedAt:ended.startedAt,seats:ended.seats,seasonNumber:ended.seasonNumber??1,
      entries:Object.fromEntries(ended.rounds.map((round,i)=>[i+1,round])),tableRevision:restart.revision};
  }
  if(!sync)return;
  if(archive && archive.tableRevision!==restart.revision){
    for(const number of Object.keys(archive.entries))if(Number(number)>=restart.from)delete archive.entries[number];
    delete archive.colorRiskHolder;
    archive.tableRevision=restart.revision;
  }
  if(sync.live?.[id] && sync.live[id].tableRevision!==restart.revision)delete sync.live[id];
  if(sync.liveOut?.[id] && sync.liveOut[id].payload.tableRevision!==restart.revision)delete sync.liveOut[id];
  if(sync.restarts?.[id]===restart.revision)return;
  const prefix='round:'+id+':';
  if(sync.sent)sync.sent=sync.sent.filter(key=>key!=='game:'+id && !(key.startsWith(prefix)&&Number(key.slice(prefix.length))>=restart.from));
  (sync.restarts??={})[id]=restart.revision;
}

export function isSupersededEvent(event,restart=leagueRoundRestart){
  const p=event.payload;
  if(p?.id!==restart.id || p.tableRevision===restart.revision)return false;
  return event.kind==='game' || event.kind==='live' || (event.kind==='round' && p.number>=restart.from);
}
