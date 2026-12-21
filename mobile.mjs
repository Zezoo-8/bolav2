import {getSuit,roles,placementPoints,validSeatOrder,validAvoidSeats} from './game.mjs?v=60';
import {validRecordId,validSeatList,validApprovedRound} from './league-sync.mjs?v=60';
import {continueSavedGame} from './championship.mjs?v=60';
import {restoreRestartedGame} from './round-restart.mjs?v=60';

export function mobilePlatform(userAgent,touchPoints=0){
  if(/iPhone|iPad|iPod/i.test(userAgent)||(/Macintosh/i.test(userAgent)&&touchPoints>1))return 'ios';
  if(/Android/i.test(userAgent))return 'android';
  return '';
}

export function watchMobileInstall(win,onChange){
  const mode=win.matchMedia('(display-mode: standalone)');
  let promptEvent=null,installed=mode.matches||win.navigator.standalone===true;
  const update=()=>onChange({installed,canPrompt:!!promptEvent&&!installed});
  win.addEventListener('beforeinstallprompt',event=>{
    event.preventDefault();promptEvent=event;update();
  });
  win.addEventListener('appinstalled',()=>{installed=true;promptEvent=null;update();});
  const changed=()=>{installed=mode.matches||win.navigator.standalone===true;update();};
  if(mode.addEventListener)mode.addEventListener('change',changed);
  else mode.addListener(changed);
  update();
  return async()=>{
    if(!promptEvent||installed)return 'unavailable';
    const event=promptEvent;promptEvent=null;update();
    try{await event.prompt();return (await event.userChoice).outcome;}
    catch{return 'unavailable';}
  };
}

export function packMobileTables(state){
  const games=[state.active,...state.paused].filter(Boolean);
  return JSON.stringify({format:'el-bola.tables.v1',games});
}

function validMobileRoundType(spec,seats){
  return spec && ['normal','double','extra','saeedaDouble','color'].includes(spec.kind) &&
    (spec.kind!=='color'||!!getSuit(spec.suit)) && (!spec.riskSeat||seats.includes(spec.riskSeat));
}
function validMobileGame(g){
  if(!g||!validRecordId(g.id)||g.id.startsWith('league-opening-')||!validSeatList(g.seats)||
    (g.seatOrder!=null && !validSeatOrder(g.seats,g.seatOrder))||
    (g.draft?.seatOrder!=null && !validSeatOrder(g.seats,g.draft.seatOrder))||!validAvoidSeats(g.seats,g.draft?.avoidSeats)||(g.draft?.riskSeat && !g.seats.includes(g.draft.riskSeat))||
    !Number.isFinite(Date.parse(g.startedAt))||!['calls','results','placement'].includes(g.stage)||g.finalOrder||
    !Array.isArray(g.plan)||!g.plan.length||!Array.isArray(g.rounds)||g.rounds.length>g.plan.length||
    !g.plan.every(spec=>validMobileRoundType(spec,g.seats))||!g.rounds.every(r=>validApprovedRound(r,g.seats))||
    !Array.isArray(g.leagueRules?.awards)||g.leagueRules.awards.join(',')!==placementPoints.join(',')||!Number.isFinite(g.leagueRules.streakBonus)||
    (g.seasonNumber!=null&&(!Number.isSafeInteger(g.seasonNumber)||g.seasonNumber<1))||
    (g.seasons!=null&&(!Array.isArray(g.seasons)||!g.seasons.every(n=>Number.isSafeInteger(n)&&n>=1)))||
    (g.colorRiskHolder&&!g.seats.includes(g.colorRiskHolder)))return false;
  for(const list of [g.leaguePlayers,g.titlePlayoff]){
    if(list!=null&&(!Array.isArray(list)||!list.every(id=>g.seats.includes(id))))return false;
  }
  if(g.stage==='placement')return g.rounds.length===g.plan.length&&g.draft==null;
  if(g.rounds.length===g.plan.length||!g.draft?.results||typeof g.draft.results!=='object')return false;
  const {priorTargets,declaredRoles}=g.draft;
  if(priorTargets!=null && (!Array.isArray(priorTargets.bids)||priorTargets.bids.length!==4||
    !priorTargets.bids.every(n=>Number.isInteger(n)&&n>=0&&n<=13)||(priorTargets.suit!==''&&!getSuit(priorTargets.suit))))return false;
  if(declaredRoles!=null && !g.seats.every(id=>Object.hasOwn(roles,declaredRoles[id])))return false;
  return g.seats.every(id=>{
    const c=g.draft.calls?.[id],r=g.draft.results[id];
    return c && (c.role===''||Object.hasOwn(roles,c.role)) && ['string','number'].includes(typeof c.bid) &&
      (!c.suit||!!getSuit(c.suit)) && (!r||!r.outcome||['win','loss'].includes(r.outcome));
  });
}
export function readMobileTables(text){
  const invalid='الملف ده مش نسخة بُولات صالحة.';
  let backup;
  try{backup=JSON.parse(text);}catch{throw Error(invalid);}
  const games=backup?.games;
  if(backup?.format!=='el-bola.tables.v1'||!Array.isArray(games)||!games.length||!games.every(validMobileGame)||
    new Set(games.map(g=>g.id)).size!==games.length)throw Error(invalid);
  for(const game of games)restoreRestartedGame(game);
  return games;
}
export function importMobileTables(state,games){
  const existing=new Set([...state.games,...state.paused,state.active].filter(Boolean).map(g=>g.id));
  const additions=games.filter(g=>!existing.has(g.id));
  for(const game of additions){
    const entries=state.leagueSync?.rounds?.[game.id]?.entries??{};
    if(Object.keys(entries).some(number=>{
      const saved=entries[number],candidate=game.rounds[Number(number)-1];
      return !candidate||JSON.stringify(saved)!==JSON.stringify(candidate);
    }))throw Error('سجل الدوري فيه راوندات أحدث أو مختلفة. احفظ نسخة جديدة من الترابيزة الأصلية.');
  }
  state.paused.push(...additions);
  if(!state.active&&additions.length)continueSavedGame(state,additions[0].id);
  return additions.length;
}
