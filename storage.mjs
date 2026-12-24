import { fresh, players, syncRosterRegistry, uniqueId, placementPoints, changeDetails, changeCaller, syncDashCalls, queueColorReplay, queueDeferredColor, currentSpec, pendingSaeedaDouble, syncPlannedSaeedaDoubles, needsEstimationRound, prepareNextRound, useOutcomeScoring } from './game.mjs?v=93';
import { pendingLeagueEvents, queueLeagueSettings, applyLeaguePage, applyLiveHead, localTableHeads, queueLiveChanges, queueUndoChanges, needsTableHead } from './league-sync.mjs?v=93';
const KEY='beit-ebola.scoreboard.v1';
const UNDO_KEY='beit-ebola.undo.v1';
const DEVICE_KEY='beit-ebola.device.v1';
const MAX_UNDO=60;
const DOMAIN_FIELDS=['settings','seasons','games','paused','adjustments','active','cardEditions','trophyStyles','accounts','onlineRooms','dailyChallenges'];
import {syncChampionship} from './championship.mjs?v=93';
import {applyRoundRestart} from './round-restart.mjs?v=93';
export const memoryKey=KEY;

function cloneDomain(state){
  const out={};
  for(const k of DOMAIN_FIELDS)if(state[k]!==undefined)out[k]=state[k];
  return JSON.parse(JSON.stringify(out));
}
function readUndoStack(){
  try{const raw=localStorage.getItem(UNDO_KEY);const arr=raw?JSON.parse(raw):[];return Array.isArray(arr)?arr:[];}
  catch{return [];}
}
function writeUndoStack(stack){
  const trimmed=stack.slice(-MAX_UNDO);
  while(trimmed.length){
    try{localStorage.setItem(UNDO_KEY,JSON.stringify(trimmed));return;}
    catch{trimmed.shift();}
  }
  try{localStorage.removeItem(UNDO_KEY);}catch{}
}
export function getDeviceId(){
  try{
    let id=localStorage.getItem(DEVICE_KEY);
    if(!id || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/.test(id)){id=uniqueId();localStorage.setItem(DEVICE_KEY,id);}
    return id;
  }catch{return 'local-device';}
}
export function isOwnedByDevice(state,g){
  if(!g || g.finalOrder || g.stage==='archive')return false;
  const isLocal=state.active?.id===g.id || (state.paused||[]).some(x=>x.id===g.id);
  if(!isLocal)return false;
  return !g.ownerDeviceId || g.ownerDeviceId===getDeviceId();
}
export function undoCount(){return readUndoStack().length;}
export function lastUndoEntry(){return readUndoStack().at(-1)||null;}
export function lastUndoLabel(){return lastUndoEntry()?.label||'';}
export function clearUndoForGame(gameId){
  const stack=readUndoStack().filter(entry=>{
    const snap=entry?.stateSnapshot;
    if(!snap)return true;
    const touched=snap.active?.id===gameId || (snap.paused||[]).some(g=>g.id===gameId);
    return !touched;
  });
  writeUndoStack(stack);
}
export function pushUndo(entry){
  const stack=readUndoStack();
  stack.push(entry);
  writeUndoStack(stack);
}
export function popUndo(){
  const stack=readUndoStack();
  if(!stack.length)return null;
  const entry=stack.pop();
  writeUndoStack(stack);
  return entry;
}

function restorePendingRounds(g){
  if(!g || g.endedEarly || !Array.isArray(g.plan) || !Array.isArray(g.rounds))return;
  const previous=currentSpec(g), played=g.rounds.length;
  const started=g.stage==='results' || (g.stage==='calls' && g.draft && (g.draft.change ||
    Object.values(g.draft.calls).some(c=>(c.role && (g.scoring!=='outcomes' || c.role!=='normal')) || String(c.bid??'') || c.suit)));
  if(!(previous?.kind==='extra' && started) && !g.rounds.some(r=>r.spec?.kind==='extra')){
    for(const round of g.rounds)if(round.change && round.spec)queueDeferredColor(g,round);
    if(!started){queueColorReplay(g);syncPlannedSaeedaDoubles(g);}
  }
  if(g.plan.slice(played).some(spec=>spec.kind==='extra')){
    const keepCurrent=currentSpec(g).kind==='extra' && (started || (!pendingSaeedaDouble(g) && needsEstimationRound(g)));
    g.plan=g.plan.filter((spec,i)=>i<played || spec.kind!=='extra' || (i===played && keepCurrent));
  }
  delete g.extensions;
  if(g.stage==='extension' || currentSpec(g)!==previous || (g.stage==='placement' && pendingSaeedaDouble(g)))prepareNextRound(g);
}

export function readState(){
  const value=localStorage.getItem(KEY);
  if(!value)return fresh();
  const data=JSON.parse(value);
  if(data.format!==1 || !data.settings?.names || !Array.isArray(data.games) || !Array.isArray(data.adjustments))
    throw Error('تعذّرت قراءة البيانات المحفوظة. جرّب فتح التطبيق في نفس المتصفح.');
  syncRosterRegistry(data);
  if(typeof data.settings.name==='string' && data.settings.name.includes('متكسش'))data.settings.name=data.settings.name.replaceAll('متكسش','استميشان');
  for(const s of data.seasons||[])if(typeof s?.name==='string' && s.name.includes('متكسش'))s.name=s.name.replaceAll('متكسش','استميشان');
  data.paused??=[];
  applyRoundRestart(data);
  data.settings.awards=[...placementPoints];
  for(const g of [...data.paused,data.active]){
    restorePendingRounds(g);
    if(g?.leagueRules)g.leagueRules.awards=[...placementPoints];
    const d=g?.draft;
    if(d && !d.startedAt){
      const boundary=g.rounds.at(-1)?.finishedAt??(!g.rounds.length?g.startedAt:null);
      if(boundary)d.startedAt=boundary;
    }
    if(d && d.changeBy===undefined){
      const oldChange=d.change?changeDetails(d):null;
      d.changeBy=oldChange?.player||'';
      d.changeSuit=oldChange?.suit||'';
    }
    if(g?.stage==='calls' && d?.calls){
      if(currentSpec(g)?.kind==='color' && d.change && !changeCaller(g)){
        d.change=false;d.changeBy='';d.changeSuit='';
      }
      syncDashCalls(g);
    }
    useOutcomeScoring(g);
  }
  syncChampionship(data);
  return data;
}
export async function writeState(expected,mutate,{remote=false,undo=false,syncRollback=false,undoMeta=null}={}){
  const run=()=>{
    const state=readState();
    if(expected!=null && state.revision!==expected)throw Error('البيانات اتحدّثت في صفحة تانية. راجعها وجرّب تاني.');
    const beforeDomain=(!remote && (undo || syncRollback || undoMeta))?cloneDomain(state):null;
    const settingsBefore=JSON.stringify(state.settings);
    const before=remote?null:localTableHeads(state);
    const timelineSig=s=>JSON.stringify((s.seasons||[]).map(x=>[x.number,x.format||'',x.playMode||'mix',x.customName||'',x.multiplier||1,x.target||'',x.players||[],x.playoffWinner||'',Boolean(x.ended),x.endedAt||'']));
    const timelineBefore=timelineSig(state);
    mutate(state);
    const at=new Date().toISOString();
    if((undo || syncRollback) && beforeDomain)queueUndoChanges(state,beforeDomain,at);
    if(!remote)queueLiveChanges(state,before,at);
    syncChampionship(state,at);
    if(!remote && (settingsBefore!==JSON.stringify(state.settings) || timelineBefore!==timelineSig(state)))
      queueLeagueSettings(state,uniqueId(),at);
    state.revision+=1;
    try{localStorage.setItem(KEY,JSON.stringify(state));}
    catch{throw Error('المتصفح ماقدرش يحفظ التغيير. راجع مساحة التخزين أو إعدادات المتصفح.');}
    if(!remote && !undo && undoMeta && beforeDomain)pushUndo({...undoMeta,stateSnapshot:beforeDomain});
    return state;
  };
  return navigator.locks?.request ? navigator.locks.request(KEY,run) : run();
}
export async function undoState(snapshot){
  return writeState(null,state=>{
    for(const k of DOMAIN_FIELDS){
      if(Object.hasOwn(snapshot,k))state[k]=JSON.parse(JSON.stringify(snapshot[k]));
      else delete state[k];
    }
  },{undo:true});
}

export function pendingLeagueSave(state){
  return pendingLeagueEvents(state).length>0;
}
export function sharedLeagueAvailable(){
  return !document.documentElement.dataset.portable && ['http:','https:'].includes(location.protocol);
}
async function leagueFetch(url,post){
  const options={cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(12000)};
  if(post)Object.assign(options,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({records:post})});
  const response=await fetch(url,options);
  if(!response.ok || !response.headers.get('content-type')?.includes('application/json'))throw Error('league-unavailable');
  return response.json();
}

export async function syncLeagueResults(onApply,request=leagueFetch){
  const previous=readState().leagueSync;
  if(previous?.cursor && !previous.liveReady){
    let cursor=0,more;
    do{
      const page=await request('./api/league?after='+cursor+'&liveBefore='+previous.cursor);
      if(!Array.isArray(page.records) || (page.more && !page.records.length))throw Error('league-response');
      more=page.more;
      await onApply(draft=>{
        for(const event of page.records)if(event.kind==='live')applyLiveHead(draft,event);
        if(!more)(draft.leagueSync??={}).liveReady=true;
      });
      if(more)cursor=page.records.at(-1).seq;
    }while(more);
  }
  const download=async()=>{
    let more;
    do{
      const cursor=readState().leagueSync?.cursor??0;
      const data=await request('./api/league?after='+cursor);
      if(!Array.isArray(data.records) || (data.more && !data.records.length))throw Error('league-response');
      if(data.records.length){
        await onApply(draft=>applyLeaguePage(draft,data.records));
      }
      more=data.more;
    }while(more);
  };
  await download();
  const local=readState();
  if([...localTableHeads(local).values()].some(head=>needsTableHead(local,head))){
    await onApply(draft=>queueLiveChanges(draft,null,new Date().toISOString()));
  }
  if(!local.leagueSync?.sawConfig && !local.leagueSync?.config &&
      (JSON.stringify(local.settings)!==JSON.stringify(fresh().settings) || (local.seasons?.length??1)>1 || Boolean(local.seasons?.at(-1)?.ended))){
    await onApply(draft=>queueLeagueSettings(draft,uniqueId(),new Date().toISOString()));
  }
  const kindPriority=k=>k==='undo'?0:k==='delete'?1:k==='round'?2:k==='game'?3:4;
  const pending=pendingLeagueEvents(readState()).sort((a,b)=>(kindPriority(a.kind)-kindPriority(b.kind))||(Date.parse(a.at)-Date.parse(b.at)));
  for(let start=0;start<pending.length;start+=8){
    await request('./api/league',pending.slice(start,start+8));
  }
  if(pending.length)await download();
}
