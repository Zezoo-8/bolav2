import { idMap, isValidMemberId, syncRosterRegistry, isGuestSeat, roles, suits, hasGuest, validSeatOrder, validAvoidSeats, roundSeats, roundStarter, currentSpec, integer, changeDetails, effectiveCallRole, uniqueId, savedLeagueScores, needsDoubleChoice, roundWarnings, outcomeScores, standardRounds, placementPoints, queueDeferredColor, queueColorReplay, syncPlannedSaeedaDoubles, prepareNextRound, useOutcomeScoring } from './game.mjs?v=92';
import {savedCardEdition,deckEditions} from './card-art.mjs?v=16';
import { syncChampionship, parkActiveTable, resumeLeagueGame } from './championship.mjs?v=92';
import { resumeTableClock } from './timing.mjs?v=37';
import { leagueRoundRestart,applyRoundRestart,isSupersededEvent } from './round-restart.mjs?v=92';

const validSeatId = id => typeof id==='string' && (isValidMemberId(id) || (isGuestSeat(id) && /^guest(?::[A-Za-z0-9%_.!~*'()-]{0,900})?$/.test(id) && safeGuest(id)));
function safeGuest(id){
  try{return [...decodeURIComponent(id.slice(6))].length<=40;}catch{return false;}
}
export const validRecordId = id => typeof id==='string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,95}$/.test(id);
const validSeasonNumber = n => Number.isSafeInteger(n) && n>=1;
const validDate = s => typeof s==='string' && s.length<=40 && Number.isFinite(Date.parse(s));
export const validSeatList = ids => Array.isArray(ids) && ids.length===4 && new Set(ids).size===4 && ids.every(validSeatId) && ids.filter(isGuestSeat).length<=4;
const validPoints = n => Number.isFinite(n) && Number.isSafeInteger(Math.round(n*1000));
const validListOfMembers = ids => Array.isArray(ids) && ids.every(isValidMemberId);
const leagueTimeline = state => state.seasons ?? [{number:1}];
const validSeasonsList = list => Array.isArray(list) && list.every(validSeasonNumber);
const validSeasonEntries = (entries, seats) => {
  if (entries == null) return true;
  if (typeof entries !== 'object' || Array.isArray(entries)) return false;
  return Object.entries(entries).every(([k, e]) =>
    /^[1-9][0-9]*$/.test(k) && e && typeof e === 'object' && !Array.isArray(e) &&
    (e.leaguePlayers == null || (validListOfMembers(e.leaguePlayers) && e.leaguePlayers.every(id => seats.includes(id)))) &&
    (e.titlePlayoff == null || validListOfMembers(e.titlePlayoff))
  );
};
const leagueConfig = state => ({settings:state.settings,timeline:leagueTimeline(state).map(s=>({number:s.number,...(s.format?{format:s.format}:{}),...(s.playMode?{playMode:s.playMode}:{}),...(s.customName?{customName:s.customName}:{}),...(Array.isArray(s.players)?{players:[...s.players]}:{}),...(s.multiplier?{multiplier:s.multiplier}:{}),...(s.target?{target:s.target}:{}),...(s.playoffWinner?{playoffWinner:s.playoffWinner}:{}),...(s.ended?{ended:true,...(s.endedAt?{endedAt:s.endedAt}:{})}:{})}))});

export function validLeagueEvent(event){
  if(!event || !validDate(event.at) || !event.payload || typeof event.payload!=='object')return false;
  const p=event.payload;
  if(event.kind==='restart')return event.key==='restart:'+leagueRoundRestart.id+':'+leagueRoundRestart.revision &&
    p.id===leagueRoundRestart.id && p.revision===leagueRoundRestart.revision && p.from===leagueRoundRestart.from;
  if(event.kind==='undo'){
    const validRemovedRound=r=>r && validRecordId(r.id) && Number.isSafeInteger(r.fromNumber) && r.fromNumber>=1;
    return typeof event.key==='string' && /^undo:[a-zA-Z0-9_-]{1,96}$/.test(event.key) &&
      Array.isArray(p.removedRounds) && p.removedRounds.every(validRemovedRound) &&
      Array.isArray(p.reopenedGames) && p.reopenedGames.every(validRecordId) &&
      Array.isArray(p.removedAdjustments) && p.removedAdjustments.every(validRecordId) &&
      Array.isArray(p.liveResetIds) && p.liveResetIds.every(validRecordId);
  }
  if(event.kind==='delete'){
    const prefix='delete:'+p.id+':';
    return validRecordId(p.id) && !Object.hasOwn(Object.prototype,p.id) && !p.id.startsWith('league-opening-') &&
      typeof event.key==='string' && event.key.startsWith(prefix) && validRecordId(event.key.slice(prefix.length)) &&
      (p.ownerDeviceId==null || validRecordId(p.ownerDeviceId));
  }
  if(event.kind==='account'){
    return isValidMemberId(p.id) && typeof event.key==='string' && event.key.startsWith('account:'+p.id+':') &&
      typeof p.passHash==='string' && /^[a-f0-9]{64}$/.test(p.passHash) &&
      typeof p.passwordChanged==='boolean' &&
      (p.photo==null || (typeof p.photo==='string' && p.photo.length<=65000 && (p.photo==='' || p.photo.startsWith('data:image/')))) &&
      (p.bio==null || (typeof p.bio==='string' && p.bio.length<=60)) &&
      (p.title==null || (typeof p.title==='string' && p.title.length<=40)) &&
      (p.frame==null || ['gold','neon','frost','royal'].includes(p.frame)) &&
      (p.cardBack==null || (typeof p.cardBack==='string' && p.cardBack.length<=40)) &&
      (p.fourColor==null || typeof p.fourColor==='boolean') &&
      (p.sortAsc==null || typeof p.sortAsc==='boolean') &&
      validDate(p.updatedAt);
  }
  if(event.kind==='daily'){
    return typeof p.dateKey==='string' && /^\d{4}-\d{2}-\d{2}$/.test(p.dateKey) &&
      isValidMemberId(p.playerId) && typeof event.key==='string' && event.key.startsWith('daily:'+p.dateKey+':'+p.playerId+':') &&
      Number.isFinite(p.score) && typeof p.won==='boolean' && validDate(p.at);
  }
  if(event.kind==='room'){
    return typeof p.code==='string' && /^[A-Z0-9]{4,8}$/.test(p.code) && typeof event.key==='string' && event.key.startsWith('room:'+p.code+':') &&
      ['league','friendly'].includes(p.scope) && [10,15,20].includes(p.timerSec) &&
      (p.lengthMode==null || ['micro','mini','full'].includes(p.lengthMode)) &&
      ['open','playing','closed'].includes(p.status) && Array.isArray(p.seats) && p.seats.length===4 &&
      validDate(p.updatedAt);
  }
  if(isSupersededEvent(event))return false;
  if(event.kind==='live'){
    const prefix='live:'+p.id+':';
    return validRecordId(p.id) && !Object.hasOwn(Object.prototype,p.id) && !p.id.startsWith('league-opening-') &&
      typeof event.key==='string' && event.key.startsWith(prefix) && validRecordId(event.key.slice(prefix.length)) &&
      validDate(p.startedAt) && validSeatList(p.seats) && Number.isSafeInteger(p.completed) && p.completed>=0 &&
      Number.isSafeInteger(p.revision) && p.revision>0 && ['calls','results','paused','placement'].includes(p.stage) &&
      (p.spec==null ? ['paused','placement'].includes(p.stage) : validRoundSpec(p.spec,p.seats)) &&
      (p.cardEditions==null || validSeatMap(p.cardEditions,p.seats,edition=>Object.hasOwn(deckEditions,edition))) &&
      (p.roundClock==null || (validDate(p.roundClock.startedAt) && Number.isSafeInteger(p.roundClock.pausedMs) && p.roundClock.pausedMs>=0 && (!p.roundClock.pausedAt || validDate(p.roundClock.pausedAt)))) &&
      validAvoidSeats(p.seats,p.avoidSeats) &&
      (p.auctionFirst==null || p.seats.includes(p.auctionFirst)) &&
      (p.colorRiskHolder==null || p.seats.includes(p.colorRiskHolder)) &&
      (p.leaguePlayers==null || (validListOfMembers(p.leaguePlayers) && p.leaguePlayers.every(id=>p.seats.includes(id)))) &&
      (p.titlePlayoff==null || validListOfMembers(p.titlePlayoff)) &&
      (p.seasons==null || validSeasonsList(p.seasons)) &&
      validSeasonEntries(p.seasonEntries, p.seats) &&
      (p.stage==='results' ? p.locked && p.seats.every(id=>validCall(p.locked.calls?.[id])) &&
        (p.locked.results==null || validSeatMap(p.locked.results,p.seats,r=>r && ['win','loss'].includes(r.outcome) && (r.delta==null || validPoints(r.delta)))) &&
        (p.locked.factor==null || Number.isSafeInteger(p.locked.factor) && p.locked.factor>0) &&
        (!p.locked.change || (p.seats.includes(p.locked.changeBy) && allowedSuits.includes(p.locked.changeSuit))) : p.locked==null);
  }
  if(event.kind==='config'){
    const {settings:s,timeline}=p;
    return /^config:[a-zA-Z0-9_-]{1,96}$/.test(event.key) && s && typeof s.name==='string' && s.name.trim().length>0 && s.name.length<=50 &&
      Array.isArray(s.awards) && s.awards.join(',')==='3,1,0,-1' && Number.isInteger(s.target) && s.target>0 && s.target<=999999 &&
      [s.streakBonus,s.absence].every(n=>Number.isInteger(n)&&n>=0&&n<=999999) && typeof s.extraRounds==='boolean' &&
      s.opening && Object.entries(s.opening).every(([id,val])=>isValidMemberId(id)&&Number.isInteger(val)&&Math.abs(val)<=999999) &&
      (s.roster==null || (Array.isArray(s.roster) && s.roster.length>=4 && s.roster.every(r=>r && isValidMemberId(r.id) && typeof r.name==='string' && r.name.trim().length>0 && r.name.length<=40))) &&
      Array.isArray(timeline) && timeline.length>0 && timeline.every((item,i)=>item?.number===i+1 && (!item.format||['target','round-robin-15','combo'].includes(item.format)) && (!item.playMode||['mix','online','present'].includes(item.playMode)) && (item.customName==null||(typeof item.customName==='string'&&item.customName.length<=50)) && (item.players==null||validListOfMembers(item.players)) && (item.multiplier==null||(Number.isInteger(item.multiplier)&&item.multiplier>=1&&item.multiplier<=10)) && (item.target==null||(Number.isInteger(item.target)&&item.target>=1&&item.target<=999999)) && (!item.playoffWinner||isValidMemberId(item.playoffWinner)) && (item.ended==null||typeof item.ended==='boolean') && (item.endedAt==null||validDate(item.endedAt)));
  }
  if(event.kind==='adjustment')return validRecordId(p.key) && event.key==='adjustment:'+p.key && isValidMemberId(p.id) &&
    Number.isSafeInteger(p.delta) && validSeasonNumber(p.seasonNumber??1) && event.at===p.at;
  if(event.kind==='placement'){
    return validRecordId(p.id) && !p.id.startsWith('league-opening-') && event.key==='placement:'+p.id &&
      p.stage==='done' && p.trial===true && p.placementsOnly===true && p.recoveryPending===true &&
      validDate(p.recordedAt) && p.recordedAt===event.at && validSeasonNumber(p.seasonNumber) &&
      (!p.recoveryStartedAfter || (validDate(p.recoveryStartedAfter) && Date.parse(p.recoveryStartedAfter)<=Date.parse(p.recordedAt))) &&
      Number.isSafeInteger(p.leagueNumber) && p.leagueNumber>0 && validSeatList(p.finalOrder) && !hasGuest(p) &&
      p.seats===undefined && p.finishedAt===undefined && p.rounds?.length===0 && Array.isArray(p.rounds) &&
      Array.isArray(p.leagueRules?.awards) && p.leagueRules.awards.join(',')==='3,1,0,-1' && Number.isFinite(p.leagueRules.streakBonus);
  }
  if(event.kind==='round'){
    return validRecordId(p.id) && !p.id.startsWith('league-opening-') && validSeatList(p.seats) && validDate(p.startedAt) &&
      (p.leaguePlayers==null || validListOfMembers(p.leaguePlayers)) && (p.titlePlayoff==null || validListOfMembers(p.titlePlayoff)) &&
      (p.seasons==null || validSeasonsList(p.seasons)) && validSeasonEntries(p.seasonEntries, p.seats) &&
      validSeasonNumber(p.seasonNumber) && Number.isSafeInteger(p.number) && p.number>0 && event.key==='round:'+p.id+':'+p.number &&
      (!p.colorRiskHolder || p.seats.includes(p.colorRiskHolder)) && validApprovedRound(p.round,p.seats);
  }
  if(event.kind!=='game' || !validRecordId(p.id) || (p.id.startsWith('league-opening-') && !/^league-opening-[1-5]$/.test(p.id)) || event.key!=='game:'+p.id ||
    !validSeatList(p.seats) || (p.seatOrder!=null && !validSeatOrder(p.seats,p.seatOrder)) ||
    !validSeatList(p.finalOrder) || !p.finalOrder.every(id=>p.seats.includes(id)) ||
    p.stage!=='done' || !validDate(p.finishedAt) || event.at!==p.finishedAt || !validSeasonNumber(p.seasonNumber??1) ||
    !Array.isArray(p.leagueRules?.awards) || p.leagueRules.awards.join(',')!=='3,1,0,-1' || !Number.isFinite(p.leagueRules.streakBonus) ||
    (p.leaguePlayers!=null && (!validListOfMembers(p.leaguePlayers)||!p.leaguePlayers.every(id=>p.seats.includes(id)))) ||
    (p.titlePlayoff!=null && !validListOfMembers(p.titlePlayoff)) ||
    (p.lengthMode!=null && !['micro','mini','full'].includes(p.lengthMode)) ||
    (p.withBots!=null && typeof p.withBots!=='boolean') ||
    (p.seasons!=null && !validSeasonsList(p.seasons)) || !validSeasonEntries(p.seasonEntries, p.seats) ||
    !Array.isArray(p.rounds) || !p.rounds.length)return false;
  return p.rounds.every(round=>validApprovedRound(round,p.seats));
}
const allowedSuits=suits.map(s=>s.id);
const validRoundSpec=(spec,seats)=>['normal','double','extra','color','saeedaDouble'].includes(spec?.kind) &&
  (!spec.riskSeat || seats.includes(spec.riskSeat)) && (spec.kind!=='color' || allowedSuits.includes(spec.suit));
const validCall=call=>call && Object.hasOwn(roles,call.role) && Number.isInteger(call.bid) && call.bid>=0 && call.bid<=13 &&
  (!call.suit||allowedSuits.includes(call.suit));
const validSeatMap=(map,seats,ok)=>typeof map==='object' && !Array.isArray(map) && Object.entries(map).every(([seat,value])=>seats.includes(seat) && ok(value));
export function validApprovedRound(round,seats){
  return round && (round.startedAt==null || validDate(round.startedAt)) && (round.finishedAt==null || validDate(round.finishedAt)) &&
    (round.pausedMs==null || (Number.isSafeInteger(round.pausedMs) && round.pausedMs>=0)) && validRoundSpec(round.spec,seats) && validAvoidSeats(seats,round.avoidSeats) &&
    (round.seatOrder==null || validSeatOrder(seats,round.seatOrder)) &&
    seats.every(id=>{
      const call=round.calls?.[id],result=round.results?.[id];
      return validCall(call) && result && ['win','loss'].includes(result.outcome) &&
        validPoints(result.amount) && result.amount>=0 && result.delta===(result.outcome==='win'?result.amount:-result.amount);
    });
}

// Live selections belong to the table display. Only approved round events update the score sheet.
export function localTableHeads(state){
  const heads=new Map();
  for(const g of [...state.paused,state.active]){
    if(!g?.plan || !g.rounds)continue;
    const stage=g===state.active?g.stage:'paused',seats=[...roundSeats(g)],spec=currentSpec(g);
    const head={id:g.id,startedAt:g.startedAt,seats,stage,completed:g.rounds.length};
    head.cardEditions=Object.fromEntries(seats.filter(id=>!isGuestSeat(id)).map(id=>[id,savedCardEdition(state,id)||'heritage']));
    if(g.draft?.startedAt)head.roundClock={startedAt:g.draft.startedAt,pausedMs:g.draft.pausedMs??0,...(g.draft.pausedAt?{pausedAt:g.draft.pausedAt}:{})};
    if(g.tableRevision)head.tableRevision=g.tableRevision;
    if(g.ownerDeviceId)head.ownerDeviceId=g.ownerDeviceId;
    if(g.colorRiskHolder && g.seats?.includes(g.colorRiskHolder))head.colorRiskHolder=g.colorRiskHolder;
    if(g.exhibition)head.exhibition=true;
    if(Array.isArray(g.seasons))head.seasons=[...g.seasons];
    if(g.seasonEntries)head.seasonEntries=JSON.parse(JSON.stringify(g.seasonEntries));
    if(Array.isArray(g.leaguePlayers))head.leaguePlayers=[...g.leaguePlayers];
    if(Array.isArray(g.titlePlayoff))head.titlePlayoff=[...g.titlePlayoff];
    if(spec)head.spec={...spec};
    const starter=(stage==='calls' || stage==='results') && spec ? roundStarter(g,spec,g.draft,seats) : '';
    if(starter)head.auctionFirst=starter;
    if((stage==='calls' || stage==='results') && g.draft?.avoidSeats?.length)head.avoidSeats=[...g.draft.avoidSeats];
    if(stage==='results'){
      const d=g.draft,changed=changeDetails(d);
      head.locked={calls:Object.fromEntries(seats.map(id=>{
        const c=d.calls[id];
        return [id,{role:effectiveCallRole(c.role,c.riskLevel),bid:integer(c.bid),suit:c.suit||'',...(c.riskLevel?{riskLevel:c.riskLevel}:{})}];
      })),change:!!d.change,changeBy:d.change?changed.player:'',changeSuit:d.change?changed.suit:''};
      const pending=needsDoubleChoice(g);
      const preview=pending?null:outcomeScores(g);
      if(!pending)head.locked.factor=roundWarnings(seats,d,g.rounds.at(-1),g.rounds.at(-2),spec,g.rounds).factor;
      head.locked.results={};
      for(const id of seats){
        const outcome=d.results[id]?.outcome;
        if(outcome==='win' || outcome==='loss')head.locked.results[id]={outcome,...(preview?{delta:preview[id].delta}:{})};
      }
    }
    heads.set(g.id,head);
  }
  return heads;
}
export function needsTableHead(state,head){
  if(state.leagueSync?.liveOut?.[head.id])return false;
  const known=state.leagueSync?.live?.[head.id];
  // Upgrade an already open recorder once, without reviving an older round or a paused table.
  return !known || ((known.cardEditions==null || (!known.roundClock && head.roundClock)) && known.completed===head.completed && known.stage===head.stage);
}
export function queueLiveChanges(state,before,at){
  const sync=state.leagueSync??={};
  for(const [id,head] of localTableHeads(state)){
    const known=sync.live?.[id],pending=sync.liveOut?.[id];
    if(before ? JSON.stringify(before.get(id))===JSON.stringify(head) : !needsTableHead(state,head))continue;
    const revision=Math.max(known?.revision??0,pending?.payload.revision??0)+1;
    (sync.liveOut??={})[id]={kind:'live',key:'live:'+id+':'+uniqueId(),at,payload:{...head,revision}};
  }
  if(sync.liveOut)for(const g of state.games)delete sync.liveOut[g.id];
}
export function watchTables(state){
  const saved=savedLeagueScores(state);
  const archived=new Map(saved.ongoing.map(g=>[g.id,g]));
  const closed=new Set(saved.games.flatMap(g=>[g.id,g.sourceGameId]));
  const heads=new Map(Object.entries(state.leagueSync?.live??{}));
  for(const [id,head] of localTableHeads(state)){
    if(!heads.has(id) || state.leagueSync?.liveOut?.[id] || (state.active?.id===id && head.completed>heads.get(id).completed && (head.tableRevision||0)>=(heads.get(id).tableRevision||0)))heads.set(id,head);
  }
  const tables=[];
  for(const id of new Set([...heads.keys(),...archived.keys()])){
    if(closed.has(id))continue;
    const g=archived.get(id),head=heads.get(id),rounds=g?.rounds??[];
    const live=head && head.completed>=rounds.length?head:null;
    const leaguePlayers=head?.leaguePlayers??g?.leaguePlayers;
    const titlePlayoff=head?.titlePlayoff??g?.titlePlayoff;
    const seasons=head?.seasons??g?.seasons;
    const seasonEntries=head?.seasonEntries??g?.seasonEntries;
    const exhibition=Boolean(head?.exhibition??g?.exhibition);
    const colorRiskHolder=head?.colorRiskHolder??g?.colorRiskHolder;
    tables.push({id,seats:g?.seats??head.seats,startedAt:g?.startedAt??head.startedAt,rounds,live,...(colorRiskHolder?{colorRiskHolder}:{}),...(exhibition?{exhibition:true}:{}),...(seasons?{seasons}:{}),...(seasonEntries?{seasonEntries}:{}),...(leaguePlayers?{leaguePlayers}:{}),...(titlePlayoff?{titlePlayoff}:{})});
  }
  return tables.sort((a,b)=>Date.parse(b.startedAt)-Date.parse(a.startedAt)||a.id.localeCompare(b.id));
}


export function sharedOngoingGames(state, scope = 'all') {
  const localIds = new Set([state.active?.id, ...(state.paused || []).map(g => g?.id)].filter(Boolean));
  const finishedIds = new Set((state.games || []).filter(g => !g.placementsOnly).flatMap(g => [g.id, g.sourceGameId]).filter(Boolean));
  const map = new Map();
  for (const g of [...savedLeagueScores(state).ongoing, ...watchTables(state)]) {
    if (!g?.id || localIds.has(g.id) || finishedIds.has(g.id) || g.finalOrder) continue;
    const isFriendly = Boolean(g.exhibition || hasGuest(g));
    if (scope === 'league' && isFriendly) continue;
    if (scope === 'friendly' && !isFriendly) continue;
    const prev = map.get(g.id);
    if (!prev || (g.rounds?.length ?? 0) > (prev.rounds?.length ?? 0) || (g.live && !prev.live)) {
      map.set(g.id, g);
    }
  }
  return [...map.values()].sort((a, b) => Date.parse(b.startedAt || 0) - Date.parse(a.startedAt || 0));
}

export function claimOngoingGame(state, id, deviceId = '', parkGameId = null, at = new Date().toISOString()) {
  if (!validRecordId(id)) throw Error('معرّف البولة غير صالح.');
  if ((state.games || []).some(g => (g.id === id || g.sourceGameId === id) && !g.placementsOnly)) {
    throw Error('البولة دي خلصت واتحفظت في السجل بالفعل.');
  }
  if ((state.active?.id ?? null) !== parkGameId && state.active?.id !== id) {
    parkGameId = state.active?.id ?? null;
  }

  const sync = state.leagueSync ??= {};
  const snapshot = sync.rounds?.[id] || null;
  const head = sync.live?.[id] || null;
  const pausedIdx = (state.paused || []).findIndex(g => g?.id === id);
  const localGame = state.active?.id === id ? state.active : (pausedIdx >= 0 ? state.paused[pausedIdx] : null);

  const remoteRounds = [];
  if (snapshot?.entries) {
    while (Object.hasOwn(snapshot.entries, remoteRounds.length + 1)) {
      remoteRounds.push(snapshot.entries[remoteRounds.length + 1]);
    }
  }

  if (!localGame && !snapshot && !head) {
    throw Error('البولة دي مش موجودة في السجل الجاري حاليًا.');
  }

  const knownRoundsCount = Math.max(remoteRounds.length, localGame?.rounds?.length ?? 0);
  if (head && Number.isInteger(head.completed) && head.completed > knownRoundsCount) {
    throw Error('بيتم تحميل باقي الراوندات المعتمدة من السيرفر… دوس مزامنة وجرّب تاني بعد ثانية.');
  }

  const remoteAhead = !localGame
    || remoteRounds.length > (localGame.rounds?.length ?? 0)
    || (head && (head.tableRevision || 0) > (localGame.tableRevision || 0) && head.ownerDeviceId !== deviceId);

  let game;
  if (!remoteAhead && localGame) {
    game = localGame;
  } else {
    const baseSeats = [...(snapshot?.seats ?? localGame?.seats ?? head?.seats ?? [])];
    if (!validSeatList(baseSeats)) throw Error('بيانات كراسي البولة غير مكتملة.');
    const startedAt = snapshot?.startedAt ?? localGame?.startedAt ?? head?.startedAt ?? at;
    const exhibition = Boolean(head?.exhibition ?? snapshot?.exhibition ?? localGame?.exhibition);
    const trial = Boolean(snapshot?.trial ?? localGame?.trial);
    const seasonNumber = snapshot?.seasonNumber ?? localGame?.seasonNumber ?? head?.seasons?.[0] ?? 1;
    const seasons = Array.isArray(head?.seasons) ? [...head.seasons]
      : Array.isArray(snapshot?.seasons) ? [...snapshot.seasons]
      : Array.isArray(localGame?.seasons) ? [...localGame.seasons]
      : (exhibition ? [] : [seasonNumber]);
    const seasonEntries = head?.seasonEntries ?? snapshot?.seasonEntries ?? localGame?.seasonEntries;
    const leaguePlayers = head?.leaguePlayers ?? snapshot?.leaguePlayers ?? localGame?.leaguePlayers;
    const titlePlayoff = head?.titlePlayoff ?? snapshot?.titlePlayoff ?? localGame?.titlePlayoff;

    let colorRiskHolder = head?.colorRiskHolder || snapshot?.colorRiskHolder || localGame?.colorRiskHolder || '';
    if (!colorRiskHolder && head?.spec?.kind === 'color' && !head.spec.deferred && !head.spec.saeedaReplay && !head?.locked?.change && head?.auctionFirst && head.seats?.includes(head.auctionFirst)) {
      const step = suits.findIndex(s => s.id === (head.spec.rotationSuit || head.spec.suit));
      if (step >= 0) {
        const stIdx = head.seats.indexOf(head.auctionFirst);
        const riskIdx = (stIdx + 3) % 4;
        colorRiskHolder = head.seats[(riskIdx - step + 40) % 4] || '';
      }
    }

    game = {
      id,
      seats: [...baseSeats],
      startedAt,
      stage: 'calls',
      plan: standardRounds(),
      rounds: [],
      draft: null,
      scoring: 'outcomes',
      extraRounds: state.settings.extraRounds !== false,
      leagueRules: { awards: [...placementPoints], streakBonus: state.settings.streakBonus },
      finalOrder: null,
      seasonNumber,
      ...(exhibition ? { exhibition: true, seasons: [], leaguePlayers: [] } : {
        seasons: [...seasons],
        ...(seasonEntries ? { seasonEntries: JSON.parse(JSON.stringify(seasonEntries)) } : {}),
        ...(Array.isArray(leaguePlayers) ? { leaguePlayers: [...leaguePlayers] } : {}),
        ...(Array.isArray(titlePlayoff) ? { titlePlayoff: [...titlePlayoff] } : {})
      }),
      ...(trial ? { trial: true } : {}),
      ...(colorRiskHolder && baseSeats.includes(colorRiskHolder) ? { colorRiskHolder } : {})
    };

    const sourceRounds = remoteRounds.length >= (localGame?.rounds?.length ?? 0) ? remoteRounds : (localGame?.rounds ?? []);
    for (const savedR of sourceRounds) {
      const cloned = JSON.parse(JSON.stringify(savedR));
      const idx = game.rounds.length;
      if (!game.plan[idx] || game.plan[idx].kind !== cloned.spec?.kind || (cloned.spec?.suit && game.plan[idx].suit !== cloned.spec.suit)) {
        game.plan.splice(idx, 0, { ...cloned.spec });
      } else {
        game.plan[idx] = { ...game.plan[idx], ...cloned.spec };
      }
      game.rounds.push(cloned);
      if (cloned.seatOrder && validSeatOrder(game.seats, cloned.seatOrder)) {
        if (cloned.seatOrder.every((sid, k) => sid === game.seats[k])) delete game.seatOrder;
        else game.seatOrder = [...cloned.seatOrder];
      }
      queueDeferredColor(game, cloned);
      queueColorReplay(game);
      syncPlannedSaeedaDoubles(game);
    }
    prepareNextRound(game);

    if (head && head.completed === game.rounds.length) {
      if (Array.isArray(head.seats) && validSeatOrder(game.seats, head.seats)) {
        if (head.seats.every((sid, k) => sid === game.seats[k])) delete game.seatOrder;
        else game.seatOrder = [...head.seats];
      }
      if (head.stage === 'placement') {
        if (game.rounds.length > 0 && game.rounds.length < game.plan.length) {
          game.plan = game.rounds.map(r => ({ ...r.spec }));
          game.endedEarly = true;
          game.partialRounds = true;
        }
        game.stage = 'placement';
        game.draft = null;
      } else if (game.draft) {
        if (head.roundClock?.startedAt) {
          game.draft.startedAt = head.roundClock.startedAt;
          let pMs = Number.isSafeInteger(head.roundClock.pausedMs) ? head.roundClock.pausedMs : 0;
          if (head.roundClock.pausedAt && Number.isFinite(Date.parse(head.roundClock.pausedAt))) {
            pMs += Math.max(0, Date.parse(at) - Date.parse(head.roundClock.pausedAt));
          }
          game.draft.pausedMs = pMs;
        }
        if (Array.isArray(head.avoidSeats) && head.avoidSeats.length) {
          game.draft.avoidSeats = head.avoidSeats.filter(sid => game.seats.includes(sid));
        }
        if (head.stage === 'results' && head.locked?.calls && game.seats.every(sid => validCall(head.locked.calls?.[sid]))) {
          game.stage = 'results';
          game.draft.scoring = 'outcomes';
          game.draft.change = Boolean(head.locked.change);
          game.draft.changeBy = head.locked.change ? (head.locked.changeBy || '') : '';
          game.draft.changeSuit = head.locked.change ? (head.locked.changeSuit || '') : '';
          game.draft.riskSeat = game.seats.find(sid => (head.locked.calls?.[sid]?.riskLevel || 0) > 0 || head.locked.calls?.[sid]?.role === 'risk') || '';
          if (game.seatOrder) game.draft.seatOrder = [...game.seatOrder];
          game.draft.calls = Object.fromEntries(game.seats.map(sid => {
            const c = head.locked.calls[sid];
            return [sid, { role: c.role, bid: c.bid, suit: c.suit || '', ...(c.riskLevel ? { riskLevel: c.riskLevel } : {}) }];
          }));
          game.draft.results = {};
          for (const sid of game.seats) {
            const out = head.locked.results?.[sid]?.outcome;
            if (out === 'win' || out === 'loss') game.draft.results[sid] = { outcome: out };
          }
          useOutcomeScoring(game);
        }
      }
    }
  }

  resumeLeagueGame(state, game);

  const prevTableRev = Math.max(localGame?.tableRevision || 0, head?.tableRevision || 0, snapshot?.tableRevision || 0);
  if (deviceId) game.ownerDeviceId = deviceId;
  game.tableRevision = prevTableRev + 1;

  const sentSet = new Set(sync.sent ?? []);
  for (let i = 1; i <= game.rounds.length; i++) sentSet.add('round:' + id + ':' + i);
  sync.sent = [...sentSet];

  if (state.active?.id === id) {
    resumeTableClock(game, at);
    state.active = game;
    return game;
  }

  state.paused = (state.paused || []).filter(g => g?.id !== id);
  if (state.active) parkActiveTable(state, at);
  resumeTableClock(game, at);
  state.active = game;
  return game;
}

function yieldSupersededLocalTable(state, gameId, incomingOwner, incomingTableRev, incomingCompleted) {
  if (!gameId) return;
  const sync = state.leagueSync ??= {};
  const checkYield = localG => {
    if (!localG || localG.id !== gameId) return false;
    const localRev = localG.tableRevision || 0;
    const localOwner = localG.ownerDeviceId || '';
    const diffOwner = Boolean(incomingOwner && (!localOwner || incomingOwner !== localOwner));
    if (diffOwner && incomingTableRev > localRev) return true;
    if (diffOwner && incomingCompleted > (localG.rounds?.length ?? 0)) return true;
    if (incomingTableRev > localRev && incomingCompleted > (localG.rounds?.length ?? 0)) return true;
    return false;
  };
  if (checkYield(state.active)) {
    state.active = null;
    if (sync.liveOut) delete sync.liveOut[gameId];
  }
  if (Array.isArray(state.paused) && state.paused.some(checkYield)) {
    state.paused = state.paused.filter(g => !checkYield(g));
    if (sync.liveOut && state.active?.id !== gameId) delete sync.liveOut[gameId];
  }
}

export function runningWatchTables(tables,{includeShared=true,localId=null}={}){
  return tables.filter(({id,live})=>(includeShared || id===localId) &&
    ['calls','results','placement'].includes(live?.stage));
}

// Stable IDs let an offline scorekeeper retry the same result without awarding the league twice.
export function pendingLeagueEvents(state){
  const sync=state.leagueSync??{}, sent=new Set(sync.sent??[]), records=[];
  for(const g of [...state.paused,state.active]){
    if(!g?.rounds?.length)continue;
    for(const [i,round] of g.rounds.entries()){
      const number=i+1,key='round:'+g.id+':'+number;
      if(sent.has(key))continue;
      records.push({key,kind:'round',at:round.finishedAt??g.startedAt,payload:{id:g.id,number,round,seats:g.seats,startedAt:g.startedAt,...(g.ownerDeviceId?{ownerDeviceId:g.ownerDeviceId}:{}),...(g.tableRevision?{tableRevision:g.tableRevision}:{}),
        seasonNumber:g.seasonNumber??1,seasons:g.seasons,seasonEntries:g.seasonEntries,trial:!!g.trial,exhibition:!!g.exhibition,leaguePlayers:g.leaguePlayers,
        titlePlayoff:g.titlePlayoff,colorRiskHolder:g.colorRiskHolder}});
    }
  }
  for(const g of state.games){
    const key='game:'+g.id;
    if(!g.placementsOnly && !sent.has(key))records.push({key,kind:'game',at:g.finishedAt,payload:g});
  }
  for(const a of state.adjustments){
    const key='adjustment:'+a.key;
    if(!sent.has(key))records.push({key,kind:'adjustment',at:a.at,payload:a});
  }
  if(sync.config)records.push(sync.config);
  for(const u of sync.undos??[])if(!sent.has(u.key))records.push(u);
  for(const d of sync.deletes??[])if(!sent.has(d.key))records.push(d);
  records.push(...Object.values(sync.accountsOut??{}));
  records.push(...Object.values(sync.roomsOut??{}));
  records.push(...Object.values(sync.dailyOut??{}));
  records.push(...Object.values(sync.liveOut??{}));
  return records;
}
export function queueLeagueSettings(state,key,at){
  state.leagueSync??={};
  state.leagueSync.config={key:'config:'+key,kind:'config',at,payload:leagueConfig(state)};
}
export function queueAccountSync(state,account,at=new Date().toISOString()){
  if(!account?.id)return;
  state.leagueSync??={};
  (state.leagueSync.accountsOut??={})[account.id]={
    key:'account:'+account.id+':'+uniqueId(),
    kind:'account',
    at,
    payload:{...account,updatedAt:at}
  };
}
export function queueDailySync(state,entry,at=new Date().toISOString()){
  if(!entry?.dateKey || !entry?.playerId)return;
  state.leagueSync??={};
  const dKey=entry.dateKey+':'+entry.playerId;
  (state.leagueSync.dailyOut??={})[dKey]={
    key:'daily:'+dKey+':'+uniqueId(),
    kind:'daily',
    at,
    payload:{...entry,at}
  };
}
export function queueRoomSync(state,room,at=new Date().toISOString()){
  if(!room?.code)return;
  state.leagueSync??={};
  (state.leagueSync.roomsOut??={})[room.code]={
    key:'room:'+room.code+':'+uniqueId(),
    kind:'room',
    at,
    payload:{...room,updatedAt:at}
  };
}
export function applyLiveHead(state,event){
  const sync=state.leagueSync??={},p=event.payload;
  if(isSupersededEvent(event))return;
  if(sync.liveOut?.[p.id]?.key===event.key)delete sync.liveOut[p.id];
  const prior=sync.live?.[p.id];
  if(state.games.some(g=>g.id===p.id))return;
  if(prior && (p.completed<prior.completed || p.completed===prior.completed && p.revision<prior.revision))return;
  (sync.live??={})[p.id]=p;
  yieldSupersededLocalTable(state,p.id,p.ownerDeviceId||'',p.tableRevision||0,p.completed||0);
}
export function applyUndoPayload(state,p,{local=false}={}){
  const sync=state.leagueSync??={};
  const sent=new Set(sync.sent??[]);
  for(const {id,fromNumber} of p.removedRounds??[]){
    if(sync.rounds?.[id]?.entries){
      for(const k of Object.keys(sync.rounds[id].entries))if(Number(k)>=fromNumber)delete sync.rounds[id].entries[k];
      if(!Object.keys(sync.rounds[id].entries).length)delete sync.rounds[id];
    }
    const prefix='round:'+id+':';
    for(const key of [...sent])if(key.startsWith(prefix) && Number(key.slice(prefix.length))>=fromNumber)sent.delete(key);
    if(!local){
      for(const g of [...state.paused,state.active]){
        if(g?.id===id && g.rounds?.length>=fromNumber)g.rounds=g.rounds.slice(0,fromNumber-1);
      }
    }
  }
  for(const id of p.reopenedGames??[]){
    sent.delete('game:'+id);
    if(!local)state.games=state.games.filter(g=>g.id!==id);
  }
  for(const key of p.removedAdjustments??[]){
    sent.delete('adjustment:'+key);
    if(!local)state.adjustments=state.adjustments.filter(a=>a.key!==key);
  }
  for(const id of p.liveResetIds??[]){
    if(sync.live)delete sync.live[id];
    if(local && sync.liveOut && ![state.active,...state.paused].some(g=>g?.id===id))delete sync.liveOut[id];
  }
  sync.sent=[...sent];
}
export function queueUndoChanges(state,before,at){
  const beforeMap=new Map();
  for(const g of [...(before.paused??[]),before.active,...(before.games??[])]){
    if(g?.id && !g.placementsOnly)beforeMap.set(g.id,g);
  }
  const afterMap=new Map();
  for(const g of [...(state.paused??[]),state.active,...(state.games??[])]){
    if(g?.id && !g.placementsOnly)afterMap.set(g.id,g);
  }
  const removedRounds=[];
  for(const [id,prev] of beforeMap){
    const prevRounds=prev.rounds??[];
    const nextRounds=afterMap.get(id)?.rounds??[];
    const prevCount=prevRounds.length;
    const nextCount=nextRounds.length;
    let firstDiff=prevCount;
    for(let i=0;i<prevCount;i++){
      if(i>=nextCount || JSON.stringify(prevRounds[i])!==JSON.stringify(nextRounds[i])){
        firstDiff=i;
        break;
      }
    }
    if(firstDiff<prevCount){
      removedRounds.push({id,fromNumber:firstDiff+1});
    }
  }
  const reopenedSet=new Set((before.games??[]).filter(g=>g?.id && !g.placementsOnly && !state.games.some(x=>x.id===g.id)).map(g=>g.id));
  for(const prevG of (before.games??[])){
    if(!prevG?.id || prevG.placementsOnly || reopenedSet.has(prevG.id))continue;
    const nextG=state.games.find(x=>x.id===prevG.id);
    if(nextG && JSON.stringify(prevG.rounds)!==JSON.stringify(nextG.rounds)){
      reopenedSet.add(prevG.id);
    }
  }
  const reopenedGames=[...reopenedSet];
  const removedAdjustments=(before.adjustments??[]).filter(a=>a?.key && !state.adjustments.some(x=>x.key===a.key)).map(a=>a.key);
  const liveIds=new Set([...removedRounds.map(r=>r.id),...reopenedGames]);
  for(const g of [...(before.paused??[]),before.active])if(g?.id)liveIds.add(g.id);
  for(const g of [...(state.paused??[]),state.active])if(g?.id)liveIds.add(g.id);
  const liveResetIds=[...liveIds];
  if(!removedRounds.length && !reopenedGames.length && !removedAdjustments.length && !liveResetIds.length)return;
  const payload={removedRounds,reopenedGames,removedAdjustments,liveResetIds};
  applyUndoPayload(state,payload,{local:true});
  const sync=state.leagueSync??={};
  (sync.undos??=[]).push({kind:'undo',key:'undo:'+uniqueId(),at,payload});
}
export function applyDeletePayload(state,p){
  const sync=state.leagueSync??={}, id=p?.id;
  if(!id || state.games.some(g=>g.id===id && !g.placementsOnly))return;
  if(state.active?.id===id)state.active=null;
  if(Array.isArray(state.paused))state.paused=state.paused.filter(g=>g?.id!==id);
  if(sync.rounds)delete sync.rounds[id];
  if(sync.live)delete sync.live[id];
  if(sync.liveOut)delete sync.liveOut[id];
  const prefix='round:'+id+':';
  if(sync.sent)sync.sent=sync.sent.filter(key=>!key.startsWith(prefix));
}
export function deleteOngoingGame(state,id,deviceId='',at=new Date().toISOString()){
  if(!validRecordId(id) || id.startsWith('league-opening-'))throw Error('معرّف البولة غير صالح.');
  if(state.games.some(g=>g.id===id && !g.placementsOnly))throw Error('البولة دي خلصت واتسجّلت بالفعل ومش بتتمسح من هنا.');
  const sync=state.leagueSync??={};
  const exists=state.active?.id===id || (state.paused||[]).some(g=>g?.id===id) || Boolean(sync.rounds?.[id] || sync.live?.[id] || sync.liveOut?.[id]);
  if(!exists)throw Error('البولة دي مبقتش موجودة في السجل.');
  const payload={id,...(deviceId && validRecordId(deviceId)?{ownerDeviceId:deviceId}:{})};
  applyDeletePayload(state,payload);
  (sync.deletes??=[]).push({kind:'delete',key:'delete:'+id+':'+uniqueId(),at,payload});
}
export function applyLeaguePage(state,records){
  const sync=state.leagueSync??={};
  let sent=new Set(sync.sent??[]);
  if(!sync.cursor)sync.liveReady=true;
  for(const event of records){
    if(event.seq<=(sync.cursor??0))continue;
    const p=event.payload;
    if(isSupersededEvent(event)){sync.cursor=event.seq;continue;}
    if(event.kind==='restart' && validLeagueEvent(event)){
      sync.sent=[...sent];applyRoundRestart(state);sent=new Set(sync.sent);
    }else if(event.kind==='undo' && validLeagueEvent(event)){
      const ownUndo=sync.undos?.some(u=>u.key===event.key)===true;
      sync.sent=[...sent];
      if(!ownUndo)applyUndoPayload(state,p,{local:false});
      sent=new Set(sync.sent);
      if(sync.undos)sync.undos=sync.undos.filter(u=>u.key!==event.key);
      sent.add(event.key);
    }else if(event.kind==='delete' && validLeagueEvent(event)){
      sync.sent=[...sent];
      applyDeletePayload(state,p);
      sent=new Set(sync.sent);
      if(sync.deletes)sync.deletes=sync.deletes.filter(d=>d.key!==event.key);
      sent.add(event.key);
    }else if(event.kind==='live'){
      applyLiveHead(state,event);
    }else if(event.kind==='round'){
      const finished=state.games.some(game=>game.id===p.id && !game.placementsOnly);
      if(!finished){
        const rounds=sync.rounds??={};
        const {number,round,...metadata}=p;
        const snapshot=rounds[p.id]??={...metadata,entries:{}};
        // A resumed table can become an exhibition or narrow its eligible lineup.
        if(p.exhibition)snapshot.exhibition=true;
        if(p.seasons)snapshot.seasons=[...p.seasons];
        if(p.seasonEntries)snapshot.seasonEntries=p.seasonEntries;
        if(p.leaguePlayers)snapshot.leaguePlayers=snapshot.leaguePlayers?
          snapshot.leaguePlayers.filter(id=>p.leaguePlayers.includes(id)):p.leaguePlayers;
        snapshot.entries[number]=round;
        if(p.colorRiskHolder)snapshot.colorRiskHolder=p.colorRiskHolder;
        if(p.tableRevision)snapshot.tableRevision=p.tableRevision;
        yieldSupersededLocalTable(state,p.id,p.ownerDeviceId||'',p.tableRevision||0,number||0);
      }
      sent.add(event.key);
    }else if(event.kind==='placement'){
      if(!state.games.some(game=>game.id===p.id))state.games.push(p);
    }else if(event.kind==='game'){
      const index=state.games.findIndex(g=>g.id===p.id);
      if(index===-1)state.games.push(p);
      else state.games[index]=p;
      if(state.active?.id===p.id)state.active=null;
      state.paused=state.paused.filter(g=>g.id!==p.id);
      if(sync.rounds)delete sync.rounds[p.id];
      if(sync.live)delete sync.live[p.id];
      if(sync.liveOut)delete sync.liveOut[p.id];
    }else if(event.kind==='account'){
      if(sync.accountsOut?.[p.id]?.key===event.key)delete sync.accountsOut[p.id];
      state.accounts??={};
      const cur=state.accounts[p.id];
      if(!cur || !cur.updatedAt || Date.parse(p.updatedAt)>=Date.parse(cur.updatedAt)){
        state.accounts[p.id]={...p};
      }
    }else if(event.kind==='daily' && validLeagueEvent(event)){
      const dKey=p.dateKey+':'+p.playerId;
      if(sync.dailyOut?.[dKey]?.key===event.key)delete sync.dailyOut[dKey];
      state.dailyChallenges??={};
      state.dailyChallenges[p.dateKey]??={};
      const cur=state.dailyChallenges[p.dateKey][p.playerId];
      if(!cur || (cur.attemptId===p.attemptId) || (!cur.locked && p.locked)){
        state.dailyChallenges[p.dateKey][p.playerId]={...p};
      }
    }else if(event.kind==='room'){
      if(sync.roomsOut?.[p.code]?.key===event.key)delete sync.roomsOut[p.code];
      state.onlineRooms??={};
      const cur=state.onlineRooms[p.code];
      if(!cur || !cur.updatedAt || Date.parse(p.updatedAt)>=Date.parse(cur.updatedAt)){
        if(p.status==='closed')delete state.onlineRooms[p.code];
        else state.onlineRooms[p.code]={...p};
      }
    }else if(event.kind==='adjustment'){
      if(!state.adjustments.some(a=>a.key===p.key))state.adjustments.push(p);
    }else if(event.kind==='config'){
      sync.sawConfig=true;
      const local=sync.config;
      if(local?.key===event.key)delete sync.config;
      if(!local || local.key===event.key){
        const old=leagueTimeline(state);
        const newer=p.timeline.at(-1).number>(old.at(-1)?.number??1);
        // Snapshot the outgoing season before applying the new season's opening balances.
        if(newer)syncChampionship(state,event.at);
        const nextSettings={...p.settings};
        if(typeof nextSettings.name==='string' && nextSettings.name.includes('متكسش'))nextSettings.name=nextSettings.name.replaceAll('متكسش','استميشان');
        state.settings=nextSettings;
        syncRosterRegistry(state);
        for(const item of p.timeline){
          const season=old.find(s=>s.number===item.number);
          if(!season)old.push({...item});
          else{
            if(item.format)season.format=item.format;
            if(item.playMode)season.playMode=item.playMode;
            if(item.customName)season.customName=item.customName;
            if(Array.isArray(item.players))season.players=[...item.players];
            if(item.multiplier)season.multiplier=item.multiplier;
            if(item.target)season.target=item.target;
            if(item.playoffWinner)season.playoffWinner=item.playoffWinner;
            if(item.ended){
              season.ended=true;
              if(item.endedAt && !season.endedAt)season.endedAt=item.endedAt;
            }
          }
        }
        state.seasons=old;
      }
    }
    if(event.kind==='game'||event.kind==='adjustment')sent.add(event.key);
    if(event.kind==='game'||event.kind==='placement')state.games.sort((a,b)=>Date.parse(a.finishedAt??a.recordedAt)-Date.parse(b.finishedAt??b.recordedAt) || a.id.localeCompare(b.id));
    sync.cursor=event.seq;
    if(event.kind!=='live')syncChampionship(state,event.at);
  }
  sync.sent=[...sent];
}
