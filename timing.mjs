// These two score sheets predate explicit round clocks. The boundaries below are the recorder's
// transitions into the calls screen and the two confirmed finishes, all in UTC.
const archivedRoundClocks={
  "a17a5a2c-b38a-48e0-98da-6accc9c7aafa": {
    "from": 14,
    "boundaries": [
      "2026-11-25T20:20:58.299Z",
      "2026-11-25T20:36:45.037Z",
      "2026-11-25T20:37:51.049Z",
      "2026-11-25T20:39:18.532Z",
      "2026-11-25T20:40:35.954Z",
      "2026-11-25T20:43:31.280Z",
      "2026-11-25T20:44:41.301Z"
    ]
  },
  "911a521f-c9ee-40cf-a97c-d1de4f5b0d94": {
    "from": 1,
    "boundaries": [
      "2026-11-25T21:14:42.008Z",
      "2026-11-25T21:20:42.622Z",
      "2026-11-25T21:29:43.025Z",
      "2026-11-25T21:45:03.616Z",
      "2026-11-25T21:54:03.741Z",
      "2026-11-25T22:02:41.111Z",
      "2026-11-25T22:09:33.407Z",
      "2026-11-25T22:15:16.429Z",
      "2026-11-25T22:21:45.962Z",
      "2026-11-25T22:27:48.634Z",
      "2026-11-25T22:34:19.704Z",
      "2026-11-25T22:40:36.137Z",
      "2026-11-25T22:45:04.335Z",
      "2026-11-25T22:50:34.543Z",
      "2026-11-25T22:59:23.133Z",
      "2026-11-25T23:06:29.100Z",
      "2026-11-25T23:12:39.544Z",
      "2026-11-25T23:19:47.275Z",
      "2026-11-25T23:27:49.359Z",
      "2026-11-25T23:35:42.968Z",
      "2026-11-25T23:43:47.685Z"
    ]
  }
};

function instant(value){
  if(typeof value!=='string' || !value.includes('T'))return null;
  const millis=Date.parse(value);
  return Number.isFinite(millis)?millis:null;
}
export function elapsedTime(start,end,pausedMs=0){
  const a=instant(start),b=instant(end);
  if(a===null || b===null || b<a || !Number.isSafeInteger(pausedMs) || pausedMs<0 || pausedMs>b-a)return null;
  return b-a-pausedMs;
}
export function pauseTableClock(game,at=new Date().toISOString()){
  const d=game?.draft;
  if(d?.startedAt && !d.pausedAt && elapsedTime(d.startedAt,at,d.pausedMs??0)!==null)d.pausedAt=at;
}
export function resumeTableClock(game,at=new Date().toISOString()){
  const d=game?.draft;
  if(!d?.pausedAt)return;
  const gap=elapsedTime(d.pausedAt,at);
  if(gap!==null)d.pausedMs=(d.pausedMs??0)+gap;
  delete d.pausedAt;
}
export function roundTiming(g,index){
  const round=g.rounds?.[index];
  if(!round)return null;
  let {startedAt,finishedAt,pausedMs=0}=round;
  let reconstructed=false;
  if(!startedAt && !finishedAt){
    const saved=archivedRoundClocks[g.sourceGameId??g.id];
    const offset=saved?index+1-saved.from:-1;
    if(!saved || offset<0 || !g.finalOrder)return null;
    startedAt=saved.boundaries[offset];finishedAt=saved.boundaries[offset+1];reconstructed=true;
  }
  const duration=elapsedTime(startedAt,finishedAt,pausedMs);
  return duration===null?null:{startedAt,finishedAt,pausedMs,duration,reconstructed};
}
export function timingStatistics(games){
  const matches=[],rounds=[];
  for(const game of games){
    if(game.placementsOnly)continue;
    const duration=elapsedTime(game.startedAt,game.finishedAt);
    if(game.finalOrder && duration!==null)matches.push(duration);
    for(const [i] of (game.rounds??[]).entries()){
      const r=roundTiming(game,i);
      if(r)rounds.push({...r,index:i+1,id:game.id});
    }
  }
  const mean=xs=>xs.length?xs.reduce((sum,n)=>sum+n,0)/xs.length:null;
  return {matches:matches.length,rounds:rounds.length,meanMatch:mean(matches),meanRound:mean(rounds.map(r=>r.duration)),
    longest:rounds.reduce((best,r)=>!best || r.duration>best.duration?r:best,null),
    shortest:rounds.reduce((best,r)=>!best || r.duration<best.duration?r:best,null)};
}
const arabicDuration=new Intl.NumberFormat('ar-EG',{useGrouping:false});
const englishDuration=new Intl.NumberFormat('en-US',{useGrouping:false});
const cairoClockAr=new Intl.DateTimeFormat('ar-EG',{timeZone:'Africa/Cairo',hour:'numeric',minute:'2-digit',hour12:true});
const cairoClockEn=new Intl.DateTimeFormat('ar-EG-u-nu-latn',{timeZone:'Africa/Cairo',hour:'numeric',minute:'2-digit',hour12:true});
const isEnNumerals=()=>typeof document!=='undefined' && document.documentElement?.dataset?.numerals==='en';
export const clockLabel=value=>instant(value)===null?'—':(isEnNumerals()?cairoClockEn:cairoClockAr).format(new Date(value));
export function durationLabel(ms){
  if(!Number.isFinite(ms) || ms<0)return 'غير مسجّل';
  const seconds=Math.floor(ms/1000),h=Math.floor(seconds/3600),m=Math.floor(seconds/60)%60,s=seconds%60;
  const en=isEnNumerals();
  const f=n=>(en?englishDuration:arabicDuration).format(n);
  return [h && f(h)+' س',(m || h) && f(m)+' د',(!h || s) && f(s)+' ث'].filter(Boolean).join(' ')||(en?'0 ث':'٠ ث');
}

