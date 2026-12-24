import { players,allRoster,addRosterPlayer,updateRosterPlayer,removeRosterPlayer,restoreRosterPlayer,comb,seasonMembers,suits,roles,effectiveCallRole,idMap,guest,guestSeat,guestName,isGuestSeat,hasGuest,hasInitialBots,isFillerSeat,fillerSeasons,gameSeasons,gameSeasonEntry,seasonTitle,seasonShortTitle,lineupKey,roundRobin15Schedule,getSuit,integer,signedInteger,fmt,signed,localizeDigits,blankSettings,shuffled,
  currentSpec,roundSeats,setSeatOrder,canPickSuit,canChange,changeCaller,setChangeCaller,changeDetails,minChangeBid,playedColor,chooseColorRiskHolder,colorCallOrder,declaredColorOrder,roundStarter,roundFirstCaller,callsDisplayOrder,auctionOrder,leadGap,totals,scoreTimeline,setRole,toggleRisk,setRoundAvoid,lockCalls,reopenCalls,findOnlyOutcome,isSaeeda,isAllWon,roundWarnings,colorReplayFactor,
  availableRoles,bidRisk,bidLimits,setBid,stepBid,previewCalls,outcomeScores,replayChoices,canDistributeDouble,carriesSplitDouble,needsDoubleChoice,doubleDistributionChoices,parseDoubleChoice,formatDoubleChoiceLabel,approveRound,deleteRecordedRound,endGameEarly,sortedSeats,placementDecision,finalise,completedLeagueGames,savedLeagueScores,groupMatchups,predictMatchup,roundName,placementNames,placementPoints,kingStreakTarget,uniqueId,hashPin,DEFAULT_PASS_CODE,registerGuestAlias } from './game.mjs?v=93';
import { icon,svgIcon,bespokeGearSvg,bespokeChatSvg,banterStickerSvg,drawIcons } from './icons.mjs?v=93';
import {currentSeason,getSeason,activeSeasons,archivedSeasons,seasonFormat,seasonPlayMode,seasonComboMeta,scheduleStatus,seasonTable,titleRace,titleCount,createCustomSeason,openConcurrentSeason,followingSeason,seasonLineupCheck,leagueLineup,startLeagueGame,parkActiveTable,continueSavedGame,recordPlayoffWinner} from './championship.mjs?v=93';
import { readState,writeState,undoState,undoCount,lastUndoEntry,lastUndoLabel,pushUndo,popUndo,clearUndoForGame,getDeviceId,isOwnedByDevice,memoryKey,sharedLeagueAvailable,syncLeagueResults,pendingLeagueSave } from './storage.mjs?v=93';
import { watchTables,runningWatchTables,sharedOngoingGames,claimOngoingGame,deleteOngoingGame,queueAccountSync,queueRoomSync,queueDailySync } from './league-sync.mjs?v=93';
import { leagueCards,deckEditions,savedCardEdition,chooseCardEdition } from './card-art.mjs?v=16';
import { trophyGroups,playerTrophies } from './trophies.mjs?v=93';
import { artGroups,trophyStyles,trophyArtItems,artItem,selectedTrophyStyle,chooseTrophyStyle } from './trophy-art.mjs?v=93';
import {mobilePlatform,watchMobileInstall,packMobileTables,readMobileTables,importMobileTables} from './mobile.mjs?v=93';
import {statisticsGames,roundStatistics,leagueCallStatistics,callStatKinds,trendColors,plotScoreTrend,buildAnalyticsProgression,plotPointsProgression,plotPlacementBars,plotCallSuccessChart,plotSuitChart} from './round-stats.mjs?v=93';
import {elapsedTime,roundTiming,timingStatistics,clockLabel,durationLabel} from './timing.mjs?v=37';
import {matchCommentary,archivedStudio} from './match-commentary.mjs?v=93';
import {appThemes,getTheme,readPrefs,savePrefs,resetPrefs,applyPrefs,setAmbientPaused,playUiSound,haptic,syncWakeLock} from './prefs.mjs?v=93';
import {renderGameShareCard,renderSeasonShareCard} from './share-card.mjs?v=93';
import {computeAnalytics,analyticsCallKinds,analyticsPhases} from './analytics.mjs?v=93';
import {menuArt,menuHeroEmblem,menuSplashFrame} from './menu-art.mjs?v=93';
import { ON_SUITS,ON_SUIT_INFO,ONLINE_BANTER_ITEMS,SAIDI_BOT_NAMES,pickRandomSaidiNames,normalizeOnlineLength,makeSeatCommit,parseCard,sortHandCards,legalCardsForHand,tricksBidConstraints,isHigherAuctionCall,getAuctionStarter,getColorOrder,createOnlineMatch,applyOnlineAction,tickOnlineMatch,nextOnlineWakeAt,redactOnlineMatch } from './online-engine.mjs?v=93';
import { CARD_BACK_REWARDS,TROPHY_TITLE_REWARDS,unlockedCardBacksForReport,unlockedTrophyTitlesForReport,activeCardBackIdForAccount,renderBolaCardBackSvg } from './card-backs.mjs?v=93';
import { currentCairoDateKey,buildDailySeededDeal,dailyBoardForDate,computeDailyWinCounts,formatDailyCallBrief,computeDailyClockStatus } from './daily-challenge.mjs?v=93';
import { extractKeyRounds,renderKeyRoundsScrubber,computeMatchHighlightsSummary } from './key-rounds.mjs?v=93';
import { readNotifSettings,saveNotifSettings,notificationPermissionState,requestBolaNotificationPermission,notifyMyTurnBackground,notifyRoomFullBackground,sendTestBolaNotification,checkAndRecordAppVisit } from './notifications.mjs?v=93';
import { TUTORIAL_STEPS,renderInteractiveTutorialModal,renderNewcomerRulesPage } from './rules-tutorial.mjs?v=93';

const app=document.getElementById('app');
const toast=document.getElementById('toast');
let state,loadError='';
try{state=readState();}catch(e){loadError=e.message;}
let pick=[], seatOrder=[], guestDraft='', errors='', historyRound=0, finishOrder=[], tieConfirmed=false, toastTimer=0;
let viewSeason=null, pickSeasons=[], pickFriendly=false, pickTouched=false;
let analyticsScope='official', analyticsTab='overview', analyticsPlayer='', analyticsCallFilter='', archiveCallFilter='';
let analyticsMatchups=['dola','touka'], analyticsGraphGame='';
let playerSubTab='career', activePlayerId='', playerHubTouched=false;
let trophyView='progress', trophyPlayerId='', trophyHubTouched=false, trophyGroup='general', trophyDesignGroup='general', trophyZoomId='';
let leagueCreatorOpen=false, leagueStartPrompt=null, friendlyStartPrompt=false;
let archiveSeasonNum=null, ledgerTab='sheet', ledgerTabGame='', historyKindFilter='all';
let authMode='login', authLoginPick='', profileTab='identity', pinLoginBuf='', pinSetupFirst='', pinSetupConfirm='', authLegacyPassMode=false;
let onlineTimerDraft=15, onlineLengthDraft='full', activeRoomCode='', onlineSpectating=false, onlinePreviewOpen=false, onlineSheetOpen=false, onlineSettingsOpen=false, onlineGuestMode=false;
let onlineUserExited=false, onlineLastTrickSig='', onlineLastLocalCardAt=0, onlineBustedPlayed=new Set();
let onlineThrowCard=null, onlineNopeCard='', onlineNopeTimer=0;
let onlineArmedCard='', onlineBanterOpen=false, onlineLastDealSig='', onlineLastTickKey='', onlineSeenBanterIds=['','','',''];
let pendingJoinCode='', pendingJoinScope='';
let liveOnlineMatch=null, onlineClockOffset=0, onlinePollBusy=false, onlineActionBusy=false;
let onlineWs=null, onlineWsCode='', onlineWsConnected=false, onlineRealtimeMode='kv', onlineWsRetryAfter=0, onlineWsFailCount=0, onlinePersistedDoneId='';
let onlineBidNum=4, onlineBidSuit='sans', onlineBidPhaseKey='', onlineForceLandscape=true;
let onlineDialRound=-1, onlineDialValues=null, onlineDialRaf=0;
let creatorDraft=null, editingPlayerId='';
let seatEdit=null;
let trendRound=null,trendGame='',trendObserver=null;
let analyticsChartObservers=[];
let onlinePlayback={matchId:'',lastSeq:0,queue:[],timer:0,active:false,trickOverride:null,bidFlash:{},optimisticCard:'',sweepPlayedSig:''};
let onlineLocalWakeTimer=0, onlineRemotePauseTimer=0, onlineSweepTimer=0, onlineSweepKey='';
let keyRoundStep=0, keyRoundGameId='';
let tutorialState={open:false,stepIdx:0,picked:''};
let topQuickModal='';
let lastNotifiedTurnSig='', notifiedFullRooms=new Set();
const callTurns=['أول كول','تاني كول','تالت كول','رابع كول'];
let queue=Promise.resolve();
let lastView='';
let sessionFilter='all';
let syncState='checking', syncRunning=false, syncAgain=false, syncTimer;
let sharedLiveReady=false;
const hostedLeague=sharedLeagueAvailable();
const devicePlatform=mobilePlatform(navigator.userAgent,navigator.maxTouchPoints);
let installState={installed:false,canPrompt:false},requestMobileInstall,offlineReady=false;
let chosenInstallPlatform=devicePlatform||'android',installFeedback='';
const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pageName=()=>decodeURI(location.hash.slice(1)||'menu').split('/')[0];
const pageId=()=>location.hash.slice(1).split('/')[1]||'';
const gameToPark=()=>pageName()==='trial'?(location.hash.split('/')[2]||null):(pageId()||null);
const playerRoute=id=>idMap[id]?.route||id;
const routePlayer=key=>players.find(p=>(p.route||p.id)===key || p.id===key)?.id || (Object.hasOwn(idMap,key)?key:Object.values(idMap).find(p=>p.route===key)?.id);
const playerName=id=>isGuestSeat(id)?(id===guest.id&&['pick','trial'].includes(pageName())?(guestDraft.trim()||guest.name):guestName(id)):(state.settings.names?.[id]||idMap[id]?.name||'لاعب');
const name=id=>esc(playerName(id));
const tricks=n=>n===1?'لمّة واحدة':n===2?'لمّتين':fmt(n)+(n>=3&&n<=10?' لمّات':' لمّة');
const bowlCount=n=>n===1?'بولة واحدة':n===2?'بولتين':fmt(n)+(n>=3&&n<=10?' بولات':' بولة');
const nTag=v=>'<bdi class="num">'+fmt(v)+'</bdi>';
const sTag=v=>'<bdi dir="ltr" class="num">'+signed(v)+'</bdi>';
const pctFmtAr=new Intl.NumberFormat('ar-EG',{useGrouping:false,maximumFractionDigits:1});
const pctFmtEn=new Intl.NumberFormat('en-US',{useGrouping:false,maximumFractionDigits:1});
function formatChance(prob){
  const en=document.documentElement?.dataset?.numerals==='en';
  const pct=prob*100, sym=en?'%':'٪';
  if(pct<=0)return (en?'0':'٠')+sym;
  if(pct>=100)return (en?'100':'١٠٠')+sym;
  if(pct<0.1)return '&lt;'+(en?'0.1':'٠٫١')+sym;
  if(pct>99.9)return '&gt;'+(en?'99.9':'٩٩٫٩')+sym;
  return (en?pctFmtEn:pctFmtAr).format(Math.round(pct*10)/10).replace(/\u061c/g,'')+sym;
}
const mark=(id)=>getSuit(id)?.mark||'—';
const suitLabel=id=>{const s=getSuit(id);return s?s.mark+' '+s.name:'';};
const placeLabels=placementNames.map(label=>'<bdi lang="en" dir="ltr">'+label+'</bdi>');
const roleLabel=(key,level)=>{const label=roles[effectiveCallRole(key,level)];return label?'<bdi lang="en">'+label+'</bdi>':'—';};
const NAV_HIST_KEY='el-bola.nav-history.v1';
let navHistory=(()=>{try{const a=JSON.parse(sessionStorage.getItem(NAV_HIST_KEY)||'[]');return Array.isArray(a)?a.filter(x=>typeof x==='string'&&x.length<160).slice(-60):[];}catch{return[];}})();
let navBackPending=false;
function saveNavHistory(){try{sessionStorage.setItem(NAV_HIST_KEY,JSON.stringify(navHistory.slice(-60)));}catch{}}
const navPage=page=>{if(location.hash==='#'+page)render();else location.hash=page;};
const currentRoute=()=>decodeURI(location.hash.slice(1)||'menu');
function effectiveRouteFor(rawRoute){
  const clean=String(rawRoute||'menu').replace(/^#/,'')||'menu';
  const parts=clean.split('/'),p0=parts[0]||'menu',id0=parts[1]||'';
  const g=state?.active;
  if(p0==='trial' && !id0)return 'menu';
  if(['calls','results','finish','extension'].includes(p0))return g?resume():'league';
  if(p0==='ledger'){
    if(id0 && id0!==g?.id)return 'detail/'+id0;
    return g?clean:'history';
  }
  if(p0==='seats'){
    if(!g || (id0 && id0!==g.id) || !['calls','results'].includes(g.stage))return g?resume():'league';
    return clean;
  }
  const parkId=p0==='trial'?(parts[2]||null):(id0||null);
  if(g && (p0==='pick'||p0==='trial') && parkId!==g.id)return resume();
  if(p0==='home')return 'league';
  if(['matchups','stats','league-calls'].includes(p0))return 'analytics';
  if(p0==='cards')return 'profile';
  if(p0==='trophy-designs')return 'trophies';
  return clean;
}
function syncNavHistory(){
  const cur=effectiveRouteFor(currentRoute());
  if(navBackPending){
    navBackPending=false;
    if(!navHistory.length)navHistory.push(cur);
    else navHistory[navHistory.length-1]=cur;
    saveNavHistory();
    return;
  }
  if(navHistory.at(-1)==='watch' && cur.startsWith('watch/')){
    navHistory[navHistory.length-1]=cur;
  }else if(navHistory.at(-1)!==cur){
    navHistory.push(cur);
    if(navHistory.length>60)navHistory=navHistory.slice(-60);
  }
  saveNavHistory();
}
function previousBackTarget(){
  const cur=effectiveRouteFor(currentRoute());
  for(let i=navHistory.length-2;i>=0;i--){
    const eff=effectiveRouteFor(navHistory[i]);
    if(eff!==cur)return {idx:i,route:eff};
  }
  if(cur!=='menu')return {idx:-1,route:'menu'};
  return null;
}
function goBackPage(){
  const hit=previousBackTarget();
  if(!hit)return;
  navHistory=hit.idx>=0?navHistory.slice(0,hit.idx+1):['menu'];
  navHistory[navHistory.length-1]=hit.route;
  navBackPending=true;
  saveNavHistory();
  errors='';
  haptic(8);
  navPage(hit.route);
}
function backNavBtn(cls='nav-back-btn',showLabel=true){
  const hasPrev=!!previousBackTarget();
  return '<button type="button" class="'+cls+'" data-action="nav-back" aria-label="رجوع للصفحة السابقة" title="رجوع للصفحة السابقة"'+(hasPrev?'':' disabled')+'>'+
    icon('back',17)+(showLabel?'<span>رجوع</span>':'')+'</button>';
}
const captureUi=()=>({pick:[...pick],seatOrder:[...seatOrder],guestDraft,pickSeasons:[...pickSeasons],pickFriendly,pickTouched,finishOrder:[...finishOrder],tieConfirmed,
  seatEdit:seatEdit?{...seatEdit,original:[...seatEdit.original],order:[...seatEdit.order]}:null});
function restoreUi(ui){
  if(!ui)return;
  pick=[...(ui.pick||[])];seatOrder=[...(ui.seatOrder||[])];guestDraft=ui.guestDraft??'';
  pickSeasons=[...(ui.pickSeasons||[])];pickFriendly=!!ui.pickFriendly;pickTouched=!!ui.pickTouched;
  finishOrder=[...(ui.finishOrder||[])];tieConfirmed=!!ui.tieConfirmed;
  seatEdit=ui.seatEdit?{...ui.seatEdit,original:[...ui.seatEdit.original],order:[...ui.seatEdit.order]}:null;
}
function pushUiUndo(label){pushUndo({label,route:currentRoute(),ui:captureUi(),stateSnapshot:null});}
function undoTool(extraClass=''){
  const count=undoCount();
  if(!count)return '';
  const hint='تراجع عن: '+lastUndoLabel();
  return btn('undo','تراجع','quiet undo-action'+(extraClass?' '+extraClass:''),'undo','title="'+esc(hint)+'" aria-label="'+esc(hint)+'"');
}
function canUndoOnPick(){
  if(!undoCount())return false;
  if(pick.length>0)return true;
  const r=lastUndoEntry()?.route||'';
  return r.startsWith('pick') || r.startsWith('trial');
}
function canUndoOnDetail(g){
  const top=lastUndoEntry();
  return !!(top?.stateSnapshot?.active && g && top.stateSnapshot.active.id===g.id);
}
function deleteGameBtn(g,compact=false){
  if(!g || g.finalOrder)return '';
  return btn('delete-game',compact?'مسح':'مسح البولة','danger'+(compact?' compact-danger':''),'trash','data-id="'+esc(g.id)+'" aria-label="مسح بولة '+(g.seats||[]).map(name).join('، ')+'"');
}
const resume=()=>state.active?.stage==='results'?'results':state.active?.stage==='placement'?'finish':'calls';
const opt=(value,label,current,disabled=false)=>'<option value="'+esc(value)+'" '+(value===current?'selected ':'')+(disabled?'disabled':'')+'>'+esc(label)+'</option>';
const btn=(action,label,style='quiet',symbol='',attrs='')=>'<button type="button" class="btn '+style+'" data-action="'+action+'" '+attrs+'>'+(symbol?icon(symbol):'')+'<span>'+label+'</span></button>';
const CELEBRATED_KEY='el-bola.celebrated.v1';
let champRaf=0,champTimers=[],champAudioCtx=null,champResize=null,champFireSalvo=null;
const seasonWinKey=season=>season?.winner?season.number+':'+season.winner:'';
function readCelebrated(){
  try{const arr=JSON.parse(localStorage.getItem(CELEBRATED_KEY)||'[]');return Array.isArray(arr)?arr:[];}
  catch{return [];}
}
function hasCelebrated(key){return !!key && readCelebrated().includes(key);}
function markCelebrated(key){
  if(!key)return;
  const set=new Set(readCelebrated());
  set.add(key);
  try{localStorage.setItem(CELEBRATED_KEY,JSON.stringify([...set]));}catch{}
}
function unmarkCelebrated(key){
  if(!key)return;
  const list=readCelebrated().filter(k=>k!==key);
  try{localStorage.setItem(CELEBRATED_KEY,JSON.stringify(list));}catch{}
}
function playChampionFanfare(){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC)return;
    if(!champAudioCtx)champAudioCtx=new AC();
    const ctx=champAudioCtx;
    if(ctx.state==='suspended')ctx.resume().catch(()=>{});
    const now=ctx.currentTime+0.04;
    const master=ctx.createGain();
    master.gain.setValueAtTime(0.24,now);
    master.connect(ctx.destination);
    const tone=(freq,start,dur,vol=0.22,type='triangle',detune=0)=>{
      const osc=ctx.createOscillator(),g=ctx.createGain(),flt=ctx.createBiquadFilter();
      osc.type=type;osc.frequency.setValueAtTime(freq,start);osc.detune.setValueAtTime(detune,start);
      flt.type='lowpass';flt.frequency.setValueAtTime(type==='sawtooth'?2200:4600,start);
      flt.frequency.exponentialRampToValueAtTime(900,start+dur);
      g.gain.setValueAtTime(0.0001,start);
      g.gain.linearRampToValueAtTime(vol,start+0.025);
      g.gain.exponentialRampToValueAtTime(0.0001,start+dur);
      osc.connect(flt);flt.connect(g);g.connect(master);
      osc.start(start);osc.stop(start+dur+0.04);
    };
    const pop=(start,vol=0.14)=>{
      const len=Math.floor(ctx.sampleRate*0.24);
      const buf=ctx.createBuffer(1,len,ctx.sampleRate);
      const ch=buf.getChannelData(0);
      for(let i=0;i<len;i++)ch[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.4);
      const src=ctx.createBufferSource(),flt=ctx.createBiquadFilter(),g=ctx.createGain();
      src.buffer=buf;flt.type='bandpass';flt.frequency.setValueAtTime(680+Math.random()*520,start);flt.Q.value=0.9;
      g.gain.setValueAtTime(vol,start);g.gain.exponentialRampToValueAtTime(0.0001,start+0.24);
      src.connect(flt);flt.connect(g);g.connect(master);
      src.start(start);src.stop(start+0.26);
    };
    const lead=[
      [392.00,0.00,0.16,0.20],[523.25,0.15,0.16,0.22],[659.25,0.30,0.16,0.24],
      [783.99,0.46,0.30,0.28],[659.25,0.74,0.15,0.20],[1046.50,0.90,1.45,0.34]
    ];
    for(const [f,t,d,v] of lead){
      tone(f,now+t,d,v,'sawtooth',-4);
      tone(f,now+t,d,v*0.8,'triangle',4);
    }
    for(const [f,v] of [[130.81,0.32],[261.63,0.22],[329.63,0.18],[392.00,0.18],[493.88,0.11],[587.33,0.11],[659.25,0.16]]){
      tone(f,now+0.90,1.75,v,'triangle');
    }
    [783.99,1046.50,1318.51,1567.98,2093.00,1567.98,2093.00,2637.02].forEach((f,i)=>{
      tone(f,now+1.02+i*0.095,0.58,0.11,'sine');
    });
    pop(now+0.02,0.15);pop(now+0.48,0.13);pop(now+0.91,0.20);pop(now+1.42,0.13);
  }catch{}
}
function closeChampionCelebration(){
  if(champRaf){cancelAnimationFrame(champRaf);champRaf=0;}
  for(const t of champTimers)clearTimeout(t);
  champTimers=[];
  if(champResize){window.removeEventListener('resize',champResize);champResize=null;}
  champFireSalvo=null;
  const dialog=document.getElementById('champion-overlay');
  if(dialog){
    if(dialog.open && typeof dialog.close==='function')dialog.close();
    dialog.remove();
  }
}
function startCelebrationCanvas(canvas){
  const ctx=canvas.getContext('2d');
  if(!ctx)return ()=>{};
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const activeT=getTheme(readPrefs().theme);
  const t1=activeT.celebrationPalette[0]||'#ffffff';
  const palette=activeT.celebrationPalette;
  let w=0,h=0,dpr=1;
  const fit=()=>{
    dpr=Math.min(window.devicePixelRatio||1,2);
    w=window.innerWidth;h=window.innerHeight;
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
  };
  fit();
  champResize=fit;
  window.addEventListener('resize',fit);
  const confetti=[],sparks=[],rockets=[];
  const shapes=['rect','rect','diamond','star','circle'];
  const drawStar=r=>{
    ctx.beginPath();
    for(let i=0;i<5;i++){
      const a=i*Math.PI*2/5-Math.PI/2,b=a+Math.PI/5;
      if(i===0)ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);else ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      ctx.lineTo(Math.cos(b)*r*0.46,Math.sin(b)*r*0.46);
    }
    ctx.closePath();ctx.fill();
  };
  const shootCannon=(fromLeft,count=52)=>{
    const ox=fromLeft?-10:w+10,oy=h*0.86;
    const baseAngle=fromLeft?-Math.PI*0.33:-Math.PI*0.67;
    for(let i=0;i<count;i++){
      const angle=baseAngle+(Math.random()-0.5)*0.68;
      const speed=9+Math.random()*13+(h>760?3:0);
      confetti.push({
        x:ox,y:oy,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,
        size:5+Math.random()*6.5,color:palette[Math.floor(Math.random()*palette.length)],
        shape:shapes[Math.floor(Math.random()*shapes.length)],
        rot:Math.random()*Math.PI*2,vr:(Math.random()-0.5)*0.24,
        tilt:Math.random()*Math.PI*2,vt:0.08+Math.random()*0.16,
        gravity:0.20+Math.random()*0.09,drag:0.984,life:1,decay:0.0032+Math.random()*0.0028,
        sway:Math.random()*Math.PI*2,swaySpeed:0.04+Math.random()*0.05
      });
    }
  };
  const explode=(x,y,count=46)=>{
    const mainColor=palette[Math.floor(Math.random()*palette.length)];
    const altColor=Math.random()<0.6?'#fff4c2':palette[Math.floor(Math.random()*palette.length)];
    for(let i=0;i<count;i++){
      const a=(Math.PI*2*i)/count+(Math.random()-0.5)*0.18;
      const sp=2.2+Math.random()*6.4;
      sparks.push({
        x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,
        size:1.8+Math.random()*2.6,color:i%3===0?altColor:mainColor,
        drag:0.955,gravity:0.085,life:1,decay:0.015+Math.random()*0.013,
        twinkle:Math.random()<0.45
      });
    }
    for(let i=0;i<10;i++){
      const a=Math.random()*Math.PI*2,sp=1.5+Math.random()*4;
      confetti.push({
        x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-1.2,
        size:4+Math.random()*4,color:t1,shape:'star',
        rot:Math.random()*6,vr:(Math.random()-0.5)*0.2,tilt:0,vt:0.12,
        gravity:0.12,drag:0.978,life:1,decay:0.009,sway:0,swaySpeed:0.04
      });
    }
  };
  const launchRocket=()=>{
    rockets.push({
      x:w*(0.14+Math.random()*0.72),y:h+8,
      vx:(Math.random()-0.5)*1.8,vy:-(10.5+Math.random()*5),
      targetY:h*(0.12+Math.random()*0.34),
      color:palette[Math.floor(Math.random()*palette.length)],trail:[]
    });
  };
  const dropGold=(count=18)=>{
    for(let i=0;i<count;i++){
      confetti.push({
        x:Math.random()*w,y:-12-Math.random()*h*0.28,
        vx:(Math.random()-0.5)*1.4,vy:1.6+Math.random()*2.6,
        size:4.5+Math.random()*5.5,color:palette[Math.floor(Math.random()*3)],
        shape:shapes[Math.floor(Math.random()*shapes.length)],
        rot:Math.random()*6,vr:(Math.random()-0.5)*0.12,tilt:Math.random()*6,vt:0.09,
        gravity:0.03,drag:0.995,life:1,decay:0.0022,sway:Math.random()*6,swaySpeed:0.045
      });
    }
  };
  const fireSalvo=()=>{
    for(const t of champTimers)clearTimeout(t);
    champTimers=[];
    if(reduced){
      explode(w*0.22,h*0.24,28);explode(w*0.78,h*0.24,28);dropGold(36);
      return;
    }
    shootCannon(true,58);shootCannon(false,58);dropGold(28);
    launchRocket();
    const queueAt=(ms,fn)=>champTimers.push(setTimeout(fn,ms));
    queueAt(340,launchRocket);
    queueAt(520,()=>{shootCannon(true,40);shootCannon(false,40);});
    queueAt(880,()=>{launchRocket();launchRocket();});
    queueAt(1400,()=>dropGold(24));
    for(let t=1900;t<=11500;t+=1050)queueAt(t,launchRocket);
  };
  fireSalvo();
  let tick=0;
  const step=()=>{
    ctx.clearRect(0,0,w,h);
    tick++;
    if(!reduced && tick%34===0 && confetti.length<130)dropGold(2);
    for(let i=rockets.length-1;i>=0;i--){
      const r=rockets[i];
      r.trail.push({x:r.x,y:r.y});
      if(r.trail.length>7)r.trail.shift();
      r.x+=r.vx;r.y+=r.vy;r.vy+=0.15;
      for(let k=0;k<r.trail.length;k++){
        const pt=r.trail[k],alpha=(k+1)/r.trail.length*0.65;
        ctx.globalAlpha=alpha;ctx.fillStyle=r.color;
        ctx.beginPath();ctx.arc(pt.x,pt.y,1.5+alpha*1.6,0,Math.PI*2);ctx.fill();
      }
      ctx.globalAlpha=1;ctx.fillStyle='#fff9e2';
      ctx.beginPath();ctx.arc(r.x,r.y,2.8,0,Math.PI*2);ctx.fill();
      if(r.y<=r.targetY || r.vy>=-1.4){explode(r.x,r.y,48);rockets.splice(i,1);}
    }
    for(let i=sparks.length-1;i>=0;i--){
      const s=sparks[i];
      s.vx*=s.drag;s.vy=s.vy*s.drag+s.gravity;s.x+=s.vx;s.y+=s.vy;s.life-=s.decay;
      if(s.life<=0){sparks.splice(i,1);continue;}
      const flicker=s.twinkle?(0.45+0.55*Math.abs(Math.sin(tick*0.45+i))):1;
      ctx.globalAlpha=Math.max(0,s.life*flicker);ctx.fillStyle=s.color;
      ctx.beginPath();ctx.arc(s.x,s.y,s.size*Math.max(0.35,s.life),0,Math.PI*2);ctx.fill();
    }
    for(let i=confetti.length-1;i>=0;i--){
      const p=confetti[i];
      p.vx*=p.drag;p.vy=p.vy*p.drag+p.gravity;p.sway+=p.swaySpeed;
      p.x+=p.vx+Math.sin(p.sway)*0.65;p.y+=p.vy;p.rot+=p.vr;p.tilt+=p.vt;p.life-=p.decay;
      if(p.life<=0 || p.y>h+40){confetti.splice(i,1);continue;}
      ctx.save();
      ctx.translate(p.x,p.y);ctx.rotate(p.rot);
      ctx.scale(1,Math.max(0.18,Math.abs(Math.cos(p.tilt))));
      ctx.globalAlpha=Math.min(1,p.life*1.6);ctx.fillStyle=p.color;
      if(p.shape==='rect')ctx.fillRect(-p.size/2,-p.size*0.3,p.size,p.size*0.6);
      else if(p.shape==='diamond'){ctx.beginPath();ctx.moveTo(0,-p.size*0.58);ctx.lineTo(p.size*0.45,0);ctx.lineTo(0,p.size*0.58);ctx.lineTo(-p.size*0.45,0);ctx.closePath();ctx.fill();}
      else if(p.shape==='star')drawStar(p.size*0.52);
      else{ctx.beginPath();ctx.arc(0,0,p.size*0.34,0,Math.PI*2);ctx.fill();}
      ctx.restore();
    }
    ctx.globalAlpha=1;
    if(!reduced || confetti.length || sparks.length)champRaf=requestAnimationFrame(step);
  };
  champRaf=requestAnimationFrame(step);
  return fireSalvo;
}
let currentShareData=null;
function closeShareModal(){
  const d=document.getElementById('share-card-overlay');
  if(d){if(d.open && typeof d.close==='function')d.close();d.remove();}
  currentShareData=null;
}
async function openShareModal(kind,targetId){
  closeShareModal();
  const dialog=document.createElement('dialog');
  dialog.id='share-card-overlay';
  dialog.className='share-overlay';
  dialog.setAttribute('aria-labelledby','share-card-title');
  const titleText=kind==='season'?'كارت ملخّص الموسم':'كارت ملخّص القعدة';
  dialog.innerHTML='<article class="share-stage"><header class="share-head"><h2 id="share-card-title">'+icon('share',18)+titleText+'</h2>'+
    '<button type="button" class="champ-close share-x" data-share="close" aria-label="إغلاق">'+icon('close',18)+'</button></header>'+
    '<div class="share-preview" id="share-preview"><p class="share-loading">جاري تجهيز الكارت…</p></div>'+
    '<div class="share-actions" id="share-actions"></div></article>';
  document.body.appendChild(dialog);
  drawIcons(dialog);
  if(typeof dialog.showModal==='function')dialog.showModal();
  else{dialog.open=true;dialog.setAttribute('aria-modal','true');}
  dialog.addEventListener('cancel',ev=>{ev.preventDefault();closeShareModal();});
  dialog.addEventListener('click',async ev=>{
    if(ev.target===dialog){closeShareModal();return;}
    const act=ev.target.closest('[data-share]')?.dataset.share;
    if(!act)return;
    if(act==='close'){closeShareModal();return;}
    if(!currentShareData)return;
    if(act==='download'){
      const a=document.createElement('a');
      a.href=currentShareData.dataUrl;a.download=currentShareData.filename;
      document.body.append(a);a.click();a.remove();
      notify('تم تحميل الكارت كصورة PNG.');
    }else if(act==='copy'){
      try{await navigator.clipboard.writeText(currentShareData.textSummary);notify('اتنسخ الملخّص جاهز للواتساب.');}
      catch{notify('تعذّر النسخ التلقائي.');}
    }else if(act==='native'){
      try{
        const file=new File([currentShareData.blob],currentShareData.filename,{type:'image/png'});
        if(navigator.canShare?.({files:[file]})){
          await navigator.share({files:[file],title:titleText,text:currentShareData.textSummary});
        }else if(navigator.share){
          await navigator.share({title:titleText,text:currentShareData.textSummary});
        }else{
          notify('استخدم زرار «تحميل الصورة» للمشاركة.');
        }
      }catch(e){if(e?.name!=='AbortError')notify('تقدر تحمّل الصورة وتبعتها على واتساب.');}
    }
  });
  try{
    let result;
    if(kind==='season'){
      const season=getSeason(state,Number(targetId));
      const rows=seasonTable(state,null,season.number);
      result=await renderSeasonShareCard(season,rows,state,{playerName,dateText,games:completedLeagueGames(state)});
    }else{
      const g=completedLeagueGames(state).find(item=>item.id===targetId || item.sourceGameId===targetId);
      if(!g)throw Error('البولة مش موجودة.');
      const t=g.startedAt && g.finishedAt ? elapsedTime(g.startedAt,g.finishedAt,0) : null;
      result=await renderGameShareCard(g,state,{playerName,dateText,durationText:t?durationLabel(t):''});
    }
    currentShareData=result;
    const prev=dialog.querySelector('#share-preview');
    const acts=dialog.querySelector('#share-actions');
    if(prev)prev.innerHTML='<img src="'+result.dataUrl+'" alt="'+titleText+'">';
    const canShare=typeof navigator.share==='function';
    if(acts){
      acts.innerHTML=(canShare?'<button type="button" class="btn primary" data-share="native">'+icon('share',17)+'مشاركة (واتساب)</button>':'')+
        '<button type="button" class="btn '+(canShare?'quiet':'primary')+'" data-share="download">'+icon('download',17)+'تحميل الصورة PNG</button>'+
        '<button type="button" class="btn quiet" data-share="copy">'+icon('copy',16)+'نسخ الملخّص نصيًا</button>';
      drawIcons(acts);
    }
  }catch(err){
    const prev=dialog.querySelector('#share-preview');
    if(prev)prev.innerHTML='<p class="share-loading">حصلت مشكلة في تجهيز الكارت: '+esc(err?.message||err)+'</p>';
  }
}
function selectedSeason(){
  const open=activeSeasons(state);
  if(viewSeason!=null){
    const hit=open.find(s=>s.number===viewSeason);
    if(hit)return hit;
  }
  if(open.length)return open.at(-1);
  return (state?.seasons?.length?state.seasons:[{number:1}]).at(-1);
}
function seasonLabel(season){
  return seasonTitle(season,state);
}
function seasonPlayModeLabel(season){
  const m=seasonPlayMode(season);
  return m==='online'?'أونلاين بس':m==='present'?'حاضرين بس':'ميكس';
}
function seasonFormatSummary(season){
  const modeTxt=seasonPlayModeLabel(season);
  if(seasonFormat(season)==='combo'){
    const m=seasonComboMeta(state,season);
    return fmt(m.totalGames)+' بولة'+(m.multiplier>1?' (×'+fmt(m.multiplier)+')':'')+' · '+modeTxt;
  }
  return 'نظام النقط ('+fmt(season.target||state.settings.target||20)+') · '+modeTxt;
}
function seasonTabs(current){
  const open=activeSeasons(state);
  if(open.length<=1)return '';
  const tabs=open.map(s=>{
    const active=current && s.number===current.number;
    const winterMark='';
    return '<button type="button" class="season-tab'+(active?' is-active':'')+'" data-action="view-season" data-value="'+s.number+'" aria-pressed="'+active+'">'+
      '<strong>'+winterMark+esc(seasonTitle(s,state))+'</strong><small>'+seasonFormatSummary(s)+'</small></button>';
  }).join('');
  return '<div class="season-bar" role="region" aria-label="الدوريات الجارية"><div class="season-tabs" role="group" aria-label="الدوريات الجارية">'+tabs+'</div></div>';
}
function seasonWinnersSnapshot(){
  return Object.fromEntries((state?.seasons||[]).map(s=>[s.number,s.winner??null]));
}
function openChampionCelebration(season=selectedSeason()){
  if(!season?.winner)return;
  closeChampionCelebration();
  const id=season.winner;
  const rows=seasonTable(state,null,season.number);
  const race=titleRace(state,rows,season.number);
  const champ=rows.find(r=>r.id===id)||rows[0];
  const stars=Math.max(1,titleCount(state,id));
  const starStyle=selectedTrophyStyle(state,'leagueChampion');
  const starRow=Array.from({length:stars},(_,i)=>'<span class="champ-star'+(i===stars-1?' is-new':'')+'" style="--i:'+i+'" aria-hidden="true">★</span>').join('');
  const alias=idMap[id]?.alias?'<p class="champ-alias" lang="en" dir="ltr">'+esc(idMap[id].alias)+'</p>':'';
  const tagline=stars===1?'أول نجمة دهبي فوق الكارت · التاج اتحسم رسميًا!':
    stars===2?'النجمة التانية فوق الكارت · هيمنة رسمية على الدوري!':
    stars===3?'التالتة ثابتة! تلات نجوم فوق الكارت!':
    'النجمة رقم '+fmt(stars)+' فوق الكارت · أسطورة الدوري!';
  const wonDate=season.wonAt?'<span class="champ-date">'+dateText(season.wonAt)+'</span>':'';
  const podiumRows=[champ,...rows.filter(r=>r.id!==id)];
  const podiumOrder=[podiumRows[1],podiumRows[0],podiumRows[2]].map((r,slot)=>r?{row:r,rank:slot===1?1:slot===0?2:3}:null).filter(Boolean);
  const podium=podiumOrder.length>=2?'<div class="champ-podium" aria-label="أول تلات مراكز">'+podiumOrder.map(({row,rank})=>
    '<div class="podium-step rank-'+rank+'"><span>'+fmt(rank)+'</span><strong>'+name(row.id)+'</strong><bdi class="num">'+fmt(row.points)+' ن</bdi></div>').join('')+'</div>':'';
  const subNote='<p class="champ-subnote">اتقفل الدوري تلقائيًا واتعتمد الترتيب النهائي</p>';
  const dialog=document.createElement('dialog');
  dialog.id='champion-overlay';
  dialog.className='champ-overlay';
  dialog.setAttribute('aria-labelledby','champ-title');
  dialog.innerHTML='<canvas class="champ-canvas" id="champ-canvas" aria-hidden="true"></canvas>'+
    '<article class="champ-stage">'+
      '<button type="button" class="champ-close" data-champ="close" aria-label="إغلاق الاحتفال">'+icon('close',19)+'</button>'+
      '<div class="champ-pill">'+icon('crown',16)+'<span>بطل '+esc(seasonTitle(season,state))+'</span>'+wonDate+'</div>'+
      '<div class="champ-showcase">'+
        '<div class="champ-rays" aria-hidden="true"></div>'+
        '<div class="champ-halo" aria-hidden="true"></div>'+
        '<div class="champ-stars'+(starStyle?' stars-'+starStyle:'')+'" role="img" aria-label="عدد النجوم '+fmt(stars)+'">'+starRow+'</div>'+
        '<div class="champ-card-frame">'+playingCardArt(id)+'</div>'+
      '</div>'+
      '<h1 id="champ-title" class="champ-name">'+name(id)+'</h1>'+alias+
      '<p class="champ-tagline">'+tagline+'</p>'+
      '<dl class="champ-stats">'+
        '<div><dt>النقاط</dt><dd><bdi dir="ltr" class="num">'+fmt(champ.points)+'</bdi></dd></div>'+
        '<div><dt>البُولات</dt><dd>'+nTag(champ.games)+'</dd></div>'+
        '<div><dt>الكينج</dt><dd>'+nTag(champ.kings??champ.finishes?.[0]??0)+'</dd></div>'+
        '<div><dt>النجوم</dt><dd><bdi class="num">'+fmt(stars)+' ★</bdi></dd></div>'+
      '</dl>'+podium+subNote+
      '<div class="champ-actions">'+
        '<button type="button" class="btn primary champ-cta" data-champ="share">'+icon('share',17)+'كارت ملخّص الموسم</button>'+
        '<button type="button" class="btn quiet champ-burst" data-champ="burst">'+icon('sparkle',16)+'احتفل تاني</button>'+
        '<button type="button" class="btn quiet" data-champ="league">'+icon('trophy',16)+'جدول الدوري</button>'+
        '<button type="button" class="btn quiet" data-champ="close">إغلاق</button>'+
      '</div>'+
    '</article>';
  document.body.appendChild(dialog);
  drawIcons(dialog);
  if(typeof dialog.showModal==='function')dialog.showModal();
  else{dialog.open=true;dialog.setAttribute('aria-modal','true');}
  markCelebrated(seasonWinKey(season));
  champFireSalvo=startCelebrationCanvas(dialog.querySelector('#champ-canvas'));
  playChampionFanfare();
  dialog.addEventListener('cancel',ev=>{ev.preventDefault();closeChampionCelebration();});
  dialog.addEventListener('click',ev=>{
    if(ev.target===dialog){closeChampionCelebration();return;}
    const act=ev.target.closest('[data-champ]')?.dataset.champ;
    if(act==='close')closeChampionCelebration();
    else if(act==='share'){closeChampionCelebration();openShareModal('season',season.number);}
    else if(act==='league'){closeChampionCelebration();viewSeason=season.number;navPage('league');}
    else if(act==='burst'){
      const stage=dialog.querySelector('.champ-stage');
      stage?.classList.remove('reburst');void stage?.offsetWidth;stage?.classList.add('reburst');
      champFireSalvo?.();playChampionFanfare();
    }
  });
}
function maybeCelebrateChampion(previousWinners,{force=false,seasonNumber=null}={}){
  const list=state?.seasons?.length?state.seasons:[];
  if(force){
    const target=seasonNumber!=null?getSeason(state,seasonNumber):selectedSeason();
    if(target?.winner)openChampionCelebration(target);
    return;
  }
  if(document.getElementById('champion-overlay')?.open)return;
  const busy=['calls','results','seats','finish'].includes(pageName());
  for(const season of [...list].reverse()){
    if(!season?.winner)continue;
    const key=seasonWinKey(season);
    const prev=previousWinners && typeof previousWinners==='object'?previousWinners[season.number]:undefined;
    const justCrowned=prev!==undefined && prev!==season.winner;
    if(justCrowned || (!hasCelebrated(key) && !busy)){
      openChampionCelebration(season);
      return;
    }
  }
}
function syncDomNumerals(root){
  if(!root || typeof document==='undefined')return;
  const en=document.documentElement?.dataset?.numerals==='en';
  if(!en)return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{
    acceptNode(node){
      const p=node.parentElement;
      if(!p || p.closest('script,style,textarea,[data-keep-digits],[data-card-face]'))return NodeFilter.FILTER_REJECT;
      return /[٠-٩]/.test(node.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_SKIP;
    }
  });
  const nodes=[];
  while(walker.nextNode())nodes.push(walker.currentNode);
  for(const n of nodes)n.nodeValue=n.nodeValue.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x0660));
}
function formatSeatDisplayName(s){
  const raw=String(s?.nickname||s?.name||'');
  if(s?.kind==='bot' || /^BOT\s*\d+$/i.test(raw)){
    return raw.replace(/\d+/g,m=>fmt(Number(m)));
  }
  return raw;
}
function notify(s){toast.textContent=localizeDigits(s);toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),3300);}
const SESSION_KEY='el-bola.session.v1';
const PLAYER_TITLES=['','كينج القعدة','ملك الداش','ملك السوبر','قناص Only Win','ملك الريمونتادا','مغامر الريسك'];
const stripLegacyEmoji=s=>String(s||'').replace(/[\u{1F000}-\u{1FAFF}\u26A1\uFE0F]/gu,'').trim();
const AVATAR_FRAMES=[['gold','كلاسيك دهبي'],['neon','نيون مضيء'],['frost','ثلجي'],['royal','ملكي']];

function defaultPassHashFor(id){return hashPin(DEFAULT_PASS_CODE,'acct:'+id);}
function getAccount(s,id){
  if(!id || isGuestSeat(id))return null;
  const saved=s?.accounts?.[id];
  return {
    id,
    passHash:saved?.passHash || defaultPassHashFor(id),
    passwordChanged:Boolean(saved?.passwordChanged),
    photo:saved?.photo || '',
    bio:saved?.bio || '',
    title:saved?.title || '',
    frame:saved?.frame || 'gold',
    cardBack:saved?.cardBack || 'bola-logo',
    fourColor:Boolean(saved?.fourColor),
    sortAsc:Boolean(saved?.sortAsc),
    updatedAt:saved?.updatedAt || ''
  };
}
function readLocalSession(){
  try{
    const raw=JSON.parse(localStorage.getItem(SESSION_KEY)||'null');
    if(!raw || typeof raw.id!=='string')return null;
    if(raw.isGuest && raw.nickname)return {isGuest:true,id:guestSeat(raw.nickname),nickname:raw.nickname,name:raw.name||raw.nickname};
    if(!idMap[raw.id])return null;
    const acc=getAccount(state,raw.id);
    if(!acc)return null;
    if(raw.passHash!==acc.passHash)return null;
    return {isGuest:false,id:raw.id,passHash:acc.passHash,mustChange:!acc.passwordChanged};
  }catch{return null;}
}
function writeLocalSession(sess){
  try{
    if(!sess)localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY,JSON.stringify(sess));
  }catch{}
}
function loggedInAccount(){
  const sess=readLocalSession();
  if(!sess || sess.isGuest)return null;
  return {...getAccount(state,sess.id),mustChange:sess.mustChange};
}
function anonCharacterSvg(cls='anon-face-svg'){
  return '<svg class="'+cls+'" viewBox="0 0 40 40" width="24" height="24" aria-hidden="true">'+
    '<defs><linearGradient id="anonG" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#e5ecf4" stop-opacity="0.95"/><stop offset="100%" stop-color="#8da0b6" stop-opacity="0.85"/></linearGradient></defs>'+
    '<circle cx="20" cy="13.5" r="7.2" fill="url(#anonG)"/>'+
    '<path d="M6.8 35.5 C7.5 26.5 12.8 22.8 20 22.8 C27.2 22.8 32.5 26.5 33.2 35.5 Z" fill="url(#anonG)"/>'+
    '<path d="M14.2 12.8 Q20 15.2 25.8 12.8" fill="none" stroke="#141c24" stroke-width="1.6" stroke-linecap="round" opacity="0.55"/>'+
  '</svg>';
}
function profileCornerBtn(cls,isActive=false){
  const acc=loggedInAccount();
  const hasPhoto=Boolean(acc?.photo);
  const nick=acc?(idMap[acc.id]?.alias||playerName(acc.id)):'';
  const label=acc?('البروفايل: '+playerName(acc.id)+(acc.mustChange?' (مطلوب تغيير الباسورد)':'')):'تسجيل الدخول / البروفايل';
  const frameCls=acc?' frame-ring-'+(acc.frame||'gold')+' is-logged':' is-anon';
  const inner=hasPhoto
    ?'<img class="nav-profile-img" src="'+esc(acc.photo)+'" alt="">'
    :anonCharacterSvg('anon-face-svg');
  const dot=acc?'<span class="profile-dot'+(acc.mustChange?' is-warn':'')+'" aria-hidden="true"></span>':'';
  return '<a class="'+cls+frameCls+(isActive?' is-active':'')+'" href="#profile" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+(isActive?' aria-current="page"':'')+'>'+inner+dot+(nick?'<span class="sr-only">'+esc(nick)+'</span>':'')+'</a>';
}
async function compressProfileImage(file){
  return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onerror=()=>reject(Error('تعذّر قراءة الصورة.'));
    reader.onload=()=>{
      const img=new Image();
      img.onerror=()=>reject(Error('ملف الصورة غير مدعوم.'));
      img.onload=()=>{
        const size=128;
        const canvas=document.createElement('canvas');
        canvas.width=size;canvas.height=size;
        const ctx=canvas.getContext('2d');
        if(!ctx){reject(Error('المتصفح لا يدعم معالجة الصور.'));return;}
        const side=Math.min(img.width,img.height);
        const sx=Math.floor((img.width-side)/2),sy=Math.floor((img.height-side)/2);
        ctx.drawImage(img,sx,sy,side,side,0,0,size,size);
        let out=canvas.toDataURL('image/webp',0.78);
        if(!out.startsWith('data:image/webp') || out.length>60000)out=canvas.toDataURL('image/jpeg',0.76);
        if(out.length>64000)out=canvas.toDataURL('image/jpeg',0.6);
        resolve(out);
      };
      img.src=String(reader.result||'');
    };
    reader.readAsDataURL(file);
  });
}
function avatar(id,sz=''){
  const p=isGuestSeat(id)?guest:(idMap[id]||{mark:'ل',ink:'#c2c6c0',bg:'#29312e'});
  const acc=!isGuestSeat(id)?state?.accounts?.[id]:null;
  const frameCls=acc?.frame?' av-frame-'+acc.frame:'';
  if(acc?.photo){
    return '<span aria-hidden="true" class="avatar has-photo '+sz+frameCls+'" style="--ink:'+p.ink+';--tint:'+p.bg+'"><img src="'+esc(acc.photo)+'" alt=""></span>';
  }
  return '<span aria-hidden="true" class="avatar '+sz+frameCls+'" style="--ink:'+p.ink+';--tint:'+p.bg+'">'+p.mark+'</span>';
}
function myPlayerId(){
  const sess=readLocalSession();
  return (sess && !sess.isGuest && idMap[sess.id])?sess.id:'';
}
const isMeId=id=>Boolean(id && id===myPlayerId());
function orderedPlayersForMe(list=players){
  const me=myPlayerId();
  if(!me || !list.some(p=>p.id===me))return list;
  return [list.find(p=>p.id===me),...list.filter(p=>p.id!==me)];
}
function nameMe(id){
  return isMeId(id)?'<strong class="me-inline">'+name(id)+'</strong>':name(id);
}
function myFinishBadge(g){
  const me=myPlayerId();
  if(!me || !Array.isArray(g?.finalOrder))return '';
  const idx=g.finalOrder.indexOf(me);
  if(idx<0)return '';
  const txt=idx===0?(svgIcon('crown',13)+' إنت الكينج'):('مركزك: '+placeLabels[idx]);
  return '<span class="my-place-pill place-'+idx+'">'+txt+'</span>';
}
function person(id,alias=true){
  const me=isMeId(id);
  const meBadge=me?'<em class="me-tag">إنت</em>':'';
  const nickname=alias&&idMap[id]?.alias?'<small lang="en">'+idMap[id].alias+'</small>':'';
  return '<span class="person'+(me?' is-me':'')+'">'+avatar(id)+'<span><strong>'+name(id)+meBadge+'</strong>'+nickname+'</span></span>';
}
function brand(atMenu){
  const theme=getTheme(readPrefs().theme);
  const caption=atMenu?'<small lang="en" dir="ltr">'+esc(theme.brandCaption)+'</small>':'<small class="brand-menu">'+icon('grid',13)+'القائمة الرئيسية</small>';
  return '<a class="brand" href="#menu" aria-label="البولة، القائمة الرئيسية"><img class="brand-logo-img" width="42" height="42" src="./club-192.png?v=93" alt=""><span class="wordmark"><strong>البولة</strong>'+caption+'</span></a>';
}
function themeGarland(themeId){
  if(themeId==='standard')return '';
  if(themeId==='christmas'){
    const bulbs=Array.from({length:12},(_,i)=>'<i class="bulb b'+(i%4)+'" style="--d:'+((i*0.37)%2.4).toFixed(2)+'s"></i>').join('');
    return '<div class="xmas-garland g-christmas" aria-hidden="true">'+bulbs+'</div>';
  }
  if(themeId==='ramadan'){
    const units=Array.from({length:10},(_,i)=>{
      const x=i*120+60;
      const item=i%2===0
        ?'<line x1="'+x+'" y1="6" x2="'+x+'" y2="12" stroke="#f5c65c" stroke-width="1.2"/><path d="M'+(x-5)+' 12 L'+(x+5)+' 12 L'+(x+7)+' 23 L'+(x-7)+' 23 Z" fill="#f5c65c" fill-opacity="0.88"/><circle cx="'+x+'" cy="17.5" r="2.2" fill="#fff6d6"/>'
        :'<path d="M'+(x+3)+' 11 A6 6 0 1 0 '+(x+3)+' 23 A4.4 4.4 0 1 1 '+(x+3)+' 11 Z" fill="#ffe394"/>';
      return '<path d="M'+(x-60)+' 2 Q'+x+' 11 '+(x+60)+' 2" fill="none" stroke="#c99536" stroke-width="1.4" opacity="0.85"/>'+item;
    }).join('');
    return '<div class="xmas-garland g-svg" aria-hidden="true"><svg viewBox="0 0 1200 28" preserveAspectRatio="none">'+units+'</svg></div>';
  }
  if(themeId==='eid-fitr'){
    const cols=['#45d996','#ffd166','#ffffff','#86f2c0','#fbbf24'];
    const flags=Array.from({length:18},(_,i)=>{
      const x=i*66.7, c=cols[i%cols.length];
      return '<polygon points="'+(x+4)+',2 '+(x+62)+',2 '+(x+33)+',21" fill="'+c+'" fill-opacity="0.85"/>';
    }).join('');
    return '<div class="xmas-garland g-svg" aria-hidden="true"><svg viewBox="0 0 1200 24" preserveAspectRatio="none"><line x1="0" y1="2" x2="1200" y2="2" stroke="#ffd166" stroke-width="1.5"/>'+flags+'</svg></div>';
  }
  if(themeId==='eid-adha'){
    const cols=['#f0a854','#e65c70','#ffd08a','#c93b52'];
    const flags=Array.from({length:16},(_,i)=>{
      const x=i*75, c=cols[i%cols.length];
      return '<polygon points="'+(x+5)+',2 '+(x+70)+',2 '+(x+37.5)+',20" fill="'+c+'" fill-opacity="0.86"/><circle cx="'+(x+37.5)+'" cy="9" r="2.2" fill="#fff3e0" opacity="0.85"/>';
    }).join('');
    return '<div class="xmas-garland g-svg" aria-hidden="true"><svg viewBox="0 0 1200 24" preserveAspectRatio="none"><line x1="0" y1="2" x2="1200" y2="2" stroke="#f0a854" stroke-width="1.5"/>'+flags+'</svg></div>';
  }
  if(themeId==='halloween'){
    const webs=Array.from({length:10},(_,i)=>{
      const x=i*120, mid=x+60;
      return '<path d="M'+x+' 2 Q'+mid+' 18 '+(x+120)+' 2" fill="none" stroke="#c084fc" stroke-width="1.5" opacity="0.75"/>'+
        '<path d="M'+x+' 2 Q'+mid+' 10 '+(x+120)+' 2" fill="none" stroke="#c084fc" stroke-width="1" opacity="0.45"/>'+
        '<circle cx="'+mid+'" cy="15" r="4.2" fill="'+(i%2===0?'#ff8c38':'#a855f7')+'"/>';
    }).join('');
    return '<div class="xmas-garland g-svg" aria-hidden="true"><svg viewBox="0 0 1200 24" preserveAspectRatio="none">'+webs+'</svg></div>';
  }
  if(themeId==='sham-el-nessim'){
    const cols=['#f48fb1','#fde047','#81e6b8','#93c5fd'];
    const blooms=Array.from({length:14},(_,i)=>{
      const x=i*85+42, c=cols[i%cols.length];
      return '<ellipse cx="'+x+'" cy="13" rx="6" ry="8" fill="'+c+'" fill-opacity="0.85"/><circle cx="'+x+'" cy="13" r="2.2" fill="#ffffff" opacity="0.8"/>';
    }).join('');
    return '<div class="xmas-garland g-svg" aria-hidden="true"><svg viewBox="0 0 1200 24" preserveAspectRatio="none"><path d="M0 5 Q300 12 600 5 T1200 5" fill="none" stroke="#468068" stroke-width="2"/>'+blooms+'</svg></div>';
  }
  if(themeId==='summer'){
    return '<div class="xmas-garland g-svg g-slim" aria-hidden="true"><svg viewBox="0 0 1200 16" preserveAspectRatio="none"><path d="M0 7 Q60 1 120 7 T240 7 T360 7 T480 7 T600 7 T720 7 T840 7 T960 7 T1080 7 T1200 7" fill="none" stroke="#38d9e6" stroke-width="2.4" opacity="0.85"/><path d="M0 12 Q60 6 120 12 T240 12 T360 12 T480 12 T600 12 T720 12 T840 12 T960 12 T1080 12 T1200 12" fill="none" stroke="#fbbf24" stroke-width="1.5" opacity="0.7"/></svg></div>';
  }
  if(themeId==='neon'){
    return '<div class="xmas-garland g-neon" aria-hidden="true"></div>';
  }
  return '';
}
function bespokeTrainingTopSvg(){
  return '<svg class="top-bespoke-svg" viewBox="0 0 24 24" aria-hidden="true">' +
    '<rect x="3.2" y="4.8" width="11" height="15" rx="2.3" transform="rotate(-11 8.7 12.3)" fill="rgba(16,185,129,.22)" stroke="currentColor" stroke-width="1.5"/>' +
    '<rect x="8.8" y="3.8" width="11.6" height="15.6" rx="2.4" transform="rotate(7 14.6 11.6)" fill="rgba(6,32,26,.92)" stroke="currentColor" stroke-width="1.65"/>' +
    '<path d="M14.6 7.8C13.3 9.4 11.9 10.6 11.9 12.1a1.65 1.65 0 0 0 2.1 1.55l-.55 1.75h2.3l-.55-1.75a1.65 1.65 0 0 0 2.1-1.55c0-1.5-1.4-2.7-2.7-4.3Z" fill="currentColor"/>' +
  '</svg>';
}

function bespokeDailyTopSvg(){
  return '<svg class="top-bespoke-svg" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M4.5 17.2h15l1.1-7.4-4.3 2.9L12 6.8 7.7 12.7 3.4 9.8l1.1 7.4Z" fill="rgba(250,204,21,.24)" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
    '<path d="M5.2 19.6h13.6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
    '<circle cx="12" cy="4.4" r="1.35" fill="currentColor"/>' +
  '</svg>';
}

function currentDailyClockStatus(now=new Date()){
  const todayKey=currentCairoDateKey(now);
  const myIdent=currentOnlineIdentity(true);
  const myEntry=myIdent?state?.dailyChallenges?.[todayKey]?.[myIdent.id]:null;
  return {todayKey,myIdent,myEntry,...computeDailyClockStatus(myEntry,now)};
}

function trainingTopBtn(variant='nav'){
  const baseCls=variant==='splash'?'splash-corner-btn':'icon-nav-btn';
  const hasSavedDemo=Boolean(readLocalRawMatch('DEMO') && readLocalRawMatch('DEMO')?.stage==='playing');
  const activeCls=topQuickModal==='training'?' is-active':'';
  return '<button type="button" class="'+baseCls+' training-top-btn'+activeCls+'" data-action="open-training-modal" aria-label="التدريب مع البوتات" title="التدريب مع البوتات'+(hasSavedDemo?' · فيه تدريب جاري محفوظ':'')+'">'+
    bespokeTrainingTopSvg()+
    (hasSavedDemo?'<span class="tr-saved-pip" aria-hidden="true"></span>':'')+
  '</button>';
}

function dailyTopBtn(variant='nav'){
  const baseCls=variant==='splash'?'splash-corner-btn':'icon-nav-btn';
  const st=currentDailyClockStatus();
  const readyCls=st.ready?' is-daily-ready':' is-daily-cooling';
  const activeCls=topQuickModal==='daily'?' is-active':'';
  const tip=st.ready?'تحدي اليوم جاهز للعب دلوقتي!':'تحدي اليوم · مكتمل '+Math.round(st.pct)+'% (فاضل '+st.remShort+' للتحدي الجاي)';
  const perimPath='M 20 1.5 H 29.5 A 9 9 0 0 1 38.5 10.5 V 29.5 A 9 9 0 0 1 29.5 38.5 H 10.5 A 9 9 0 0 1 1.5 29.5 V 10.5 A 9 9 0 0 1 10.5 1.5 Z';
  return '<button type="button" class="'+baseCls+' daily-top-btn'+readyCls+activeCls+'" data-action="open-daily-modal" data-daily-clock-btn aria-label="تحدي اليوم" title="'+esc(tip)+'">'+
    '<svg class="daily-clock-svg" viewBox="0 0 40 40" aria-hidden="true">'+
      '<path class="dc-track" d="'+perimPath+'"/>'+
      '<path class="dc-progress" data-daily-clock-arc d="'+perimPath+'" pathLength="100" stroke-dasharray="100" stroke-dashoffset="'+st.dashoffset+'"/>'+
      '<line class="dc-noon-tick" x1="20" y1="0.3" x2="20" y2="3.1"/>'+
    '</svg>'+
    bespokeDailyTopSvg()+
    (st.ready?'<span class="daily-ready-pip" aria-hidden="true"></span>':'')+
  '</button>';
}

function syncDailyClockFramesInDom(){
  const btns=document.querySelectorAll('[data-daily-clock-btn]');
  if(!btns.length)return;
  const st=currentDailyClockStatus();
  const tip=st.ready?'تحدي اليوم جاهز للعب دلوقتي!':'تحدي اليوم · مكتمل '+Math.round(st.pct)+'% (فاضل '+st.remShort+' للتحدي الجاي)';
  btns.forEach(btn=>{
    btn.classList.toggle('is-daily-ready',st.ready);
    btn.classList.toggle('is-daily-cooling',!st.ready);
    btn.setAttribute('title',tip);
    const arc=btn.querySelector('[data-daily-clock-arc]');
    if(arc)arc.setAttribute('stroke-dashoffset',st.dashoffset);
  });
  const modalFill=document.querySelector('[data-daily-modal-fill]');
  if(modalFill)modalFill.style.width=st.pct+'%';
  const modalRem=document.querySelector('[data-daily-modal-rem]');
  if(modalRem && !st.ready)modalRem.textContent=st.remShort;
}

function navigation(page){
  const atMenu=page==='menu';
  const garland=themeGarland(readPrefs().theme);
  if(atMenu){
    return garland?'<div class="splash-top-garland" aria-hidden="true">'+garland+'</div>':'';
  }
  const topEnd='<div class="top-end">'+
    trainingTopBtn('nav')+
    dailyTopBtn('nav')+
    '<a class="icon-nav-btn rules-icon-btn" href="#rules" aria-label="قواعد اللعب" title="قواعد اللعب"'+(page==='rules'?' aria-current="page"':'')+'>'+icon('book',19)+'</a>'+
    profileCornerBtn('icon-nav-btn profile-nav-btn',page==='profile')+
    '</div>';
  return '<header class="top"><div class="top-inner"><div class="top-start">'+backNavBtn('nav-back-btn',true)+brand(false)+'</div>'+
    topEnd+'</div>'+
    garland+'</header>';
}
function title(label,sub='',tool=''){return '<div class="page-title"><div><h1>'+label+'</h1>'+(sub?'<p>'+sub+'</p>':'')+'</div>'+tool+'</div>';}
function boxHead(label,i,tool=''){return '<div class="box-head"><h2>'+icon(i,22)+label+'</h2>'+tool+'</div>';}
const panel=(cl,content)=>'<section class="panel '+cl+'">'+content+'</section>';
const errLine=()=>'<p class="form-error" id="form-error" aria-live="polite" '+(!errors?'hidden':'')+'>'+esc(errors)+'</p>';
const dateText=v=>new Intl.DateTimeFormat(document.documentElement?.dataset?.numerals==='en'?'ar-EG-u-nu-latn':'ar-EG',{day:'numeric',month:'short',year:'numeric'}).format(new Date(typeof v==='string'&&v.length===10?v+'T00:00:00':v));
const gameDate=game=>game.finishedAt?dateText(game.finishedAt):game.recordedAt?'اتسجّلت '+dateText(game.recordedAt):'';
const fact=(i,number,label)=>'<span>'+icon(i,17)+'<b>'+fmt(number)+'</b> '+label+'</span>';
function rankTable(full=false,rows=seasonTable(state),seasonNumber=selectedSeason().number){
  const hasOpening=seasonNumber===1 && Object.values(state.settings.opening).some(v=>v!==0);
  const hasAdj=state.adjustments.some(a=>(a.seasonNumber??1)===seasonNumber);
  const played=rows.some(row=>row.games>0)||hasOpening||hasAdj;
  const finishHeaders=placeLabels.map(label=>'<th scope="col" class="rank-stat">'+label+'</th>').join('');
  const head='<tr><th scope="col" class="rank-position">المركز</th><th scope="col">اللاعب</th>'+
    '<th scope="col" class="rank-games">لعب كام بولة</th><th scope="col" class="rank-points">النقاط الحالية</th>'+finishHeaders+'</tr>';
  const body=rows.map((row,i)=>{
    const rankNum=row.rank??(i+1);
    const tb=played && row.tiebreak?'<small class="rank-tiebreak">فيصل: '+esc(row.tiebreak.label)+'</small>':'';
    const finishes=row.finishes.map(count=>'<td class="rank-stat">'+nTag(count)+'</td>').join('');
    const rowCls=[played&&rankNum===1?'leader':'',isMeId(row.id)?'is-me-row':''].filter(Boolean).join(' ');
    return '<tr'+(rowCls?' class="'+rowCls+'"':'')+'>'+
      '<td class="rank-position"><span class="rank">'+(played?fmt(rankNum):'—')+'</span></td>'+
      '<th scope="row" class="rank-player">'+person(row.id,full)+tb+'</th>'+
      '<td class="rank-games">'+nTag(row.games)+'</td>'+
      '<td class="rank-points"><bdi dir="ltr" class="point num">'+fmt(row.points)+'</bdi></td>'+finishes+'</tr>';
  }).join('');
  return '<div class="table-wrap"><table class="standings" aria-label="ترتيب الدوري وإحصائيات اللاعبين"><thead>'+head+'</thead><tbody>'+body+'</tbody></table></div>';
}
function formatCard(){
  return panel('round-format',boxHead('نظام البُولة','layers')+
  '<div class="format-row"><span class="range" dir="ltr">01–13</span><span><strong>راوندات عادية</strong><small>اختيار اللون مع Main Call وSuper Call</small></span></div>'+
  '<div class="format-row"><span class="range" dir="ltr">14</span><span><strong>راوند دابل</strong><small>نقاط الراوند بتتضاعف تلقائيًا</small></span></div>'+
  '<div class="format-row"><span class="range" dir="ltr">15+</span><span><strong>راوندات الألوان</strong><small class="suit-set" aria-label="صنز، سبيد، هارت، كارو، تريفل"><i>☀</i> <i>♠</i> <i class="red">♥</i> <i class="red">♦</i> <i>♣</i></small></span></div>');
}
function recent(seasonNumber=selectedSeason().number){
  const games=completedLeagueGames(state).filter(g=>!hasGuest(g) && !g.exhibition && gameSeasons(g).includes(seasonNumber));
  if(!games.length)return panel('recent',boxHead('آخر بُولة في الدوري','history')+'<div class="empty-inline"><span class="empty-icon">'+icon('cards',26)+'</span><div><strong>لسه مفيش بُولات مكتملة</strong><p>نتيجة أول بُولة هتظهر هنا.</p></div></div>');
  const g=games.at(-1);
  const myBadge=g.finalOrder[0]!==myPlayerId()?myFinishBadge(g):'';
  return panel('recent',boxHead('آخر بُولة في الدوري','history')+'<div class="recent-info">'+person(g.finalOrder[0])+'<div class="recent-badges"><span class="chip gold">'+icon('crown',14)+' '+placeLabels[0]+'</span>'+myBadge+fillerBadge(isFillerSeat(g,g.finalOrder[0],seasonNumber))+'</div></div><div class="recent-foot"><span>'+gameDate(g)+'</span><a href="#detail/'+g.id+'">تفاصيل البُولة</a></div>');
}
function matchupSelection(segment=pageId()){
  if(!segment)return ['dola','touka'];
  return [...new Set(segment.split(',').map(routePlayer))].filter(Boolean).slice(0,4);
}
const matchupPath=ids=>'#matchups/'+(ids.map(playerRoute).join(',')||'none');
const matchupLink='<a class="text-btn" href="#matchups">'+icon('people',17)+'المواجهات</a>';
const placeOrdinals=['الأول','التاني','التالت','الرابع'];

function matchupTotals(ids,counts){
  const headers=placeLabels.map((label,i)=>'<th scope="col">'+label+'<small>'+placeOrdinals[i]+'</small></th>').join('');
  const rows=ids.map(id=>'<tr><th scope="row">'+person(id,false)+'</th>'+
    counts[id].map(count=>'<td'+(count?' class="has-finishes"':'')+'>'+nTag(count)+'</td>').join('')+'</tr>').join('');
  return panel('matchup-totals',boxHead('عدد المرات في كل مركز','trophy')+
    '<table class="matchup-table" aria-label="عدد مرات كل مركز في البُولات المشتركة"><thead><tr><th scope="col">اللاعب</th>'+headers+'</tr></thead><tbody>'+rows+'</tbody></table>');
}

function matchupSummary(ids,ahead,total,fillerAhead,fillerTotal,friendlyAhead,friendlyTotal){
  if(!total && !fillerTotal && !friendlyTotal)return '';
  const buildPills=(map,sum)=>sum?[...ids]
    .filter(id=>map[id]>0)
    .sort((a,b)=>map[b]-map[a] || ids.indexOf(a)-ids.indexOf(b))
    .map(id=>'<span class="matchup-filler-pill">'+nTag(map[id])+' لـ'+name(id)+'</span>')
    .join(''):'';
  const fillerStrip=fillerTotal?'<div class="matchup-filler-strip"><span class="matchup-filler-label">كمالة عدد ('+nTag(fillerTotal)+') · فيصل أول بعد الرسمي</span><div class="matchup-filler-pills">'+buildPills(fillerAhead,fillerTotal)+'</div></div>':'';
  const friendlyStrip=friendlyTotal?'<div class="matchup-filler-strip is-friendly"><span class="matchup-filler-label">ودّي ('+nTag(friendlyTotal)+') · فيصل أخير</span><div class="matchup-filler-pills">'+buildPills(friendlyAhead,friendlyTotal)+'</div></div>':'';

  const ranked=[...ids].sort((a,b)=>ahead[b]-ahead[a] || fillerAhead[b]-fillerAhead[a] || friendlyAhead[b]-friendlyAhead[a] || ids.indexOf(a)-ids.indexOf(b));
  const bestOfficial=ahead[ranked[0]];
  const officialLeaders=ranked.filter(id=>ahead[id]===bestOfficial);
  let winnerId=null, tiebreakNote='', tiedNames=officialLeaders;
  if(total===0){
    if(fillerTotal>0){
      const bf=Math.max(...ids.map(id=>fillerAhead[id]));
      const fl=ids.filter(id=>fillerAhead[id]===bf);
      if(fl.length===1){winnerId=fl[0];tiebreakNote='مفيش مواجهات رسمية لسه · المتفوّق في كمالة العدد ('+nTag(bf)+' من '+nTag(fillerTotal)+').';}
      else if(friendlyTotal>0){
        const br=Math.max(...fl.map(id=>friendlyAhead[id]));
        const rl=fl.filter(id=>friendlyAhead[id]===br);
        if(rl.length===1){winnerId=rl[0];tiebreakNote='متعادلين في كمالة العدد · الفيصل بالودّي لـ '+name(winnerId)+' ('+nTag(br)+' من '+nTag(friendlyTotal)+').';}
        else tiedNames=rl;
      }else tiedNames=fl;
    }else if(friendlyTotal>0){
      const br=Math.max(...ids.map(id=>friendlyAhead[id]));
      const rl=ids.filter(id=>friendlyAhead[id]===br);
      if(rl.length===1){winnerId=rl[0];tiebreakNote='مفيش مواجهات رسمية لسه · المتفوّق في الودّي ('+nTag(br)+' من '+nTag(friendlyTotal)+').';}
      else tiedNames=rl;
    }
    const headline=winnerId
      ?'<strong>'+name(winnerId)+'</strong><p>'+tiebreakNote+'</p>'
      :'<strong>تعادل بين '+tiedNames.map(name).join(' و')+'</strong><p>مفيش مواجهات رسمية لسه ومتعادلين في الباقي.</p>';
    return panel('matchup-summary',boxHead(winnerId?'المتفوّق بالفيصل':'نتيجة المواجهة','crown')+
      '<div class="matchup-verdict'+(winnerId?'':' is-tie')+'">'+headline+'</div>'+fillerStrip+friendlyStrip);
  }

  let tied=officialLeaders.length>1;
  const othersLabel=ids.length===2?'التاني':'الباقيين';
  if(tied){
    const bf=Math.max(...officialLeaders.map(id=>fillerAhead[id]));
    const fl=officialLeaders.filter(id=>fillerAhead[id]===bf);
    if(fl.length===1){
      winnerId=fl[0];tied=false;
      tiebreakNote='متعادلين رسميًا ('+nTag(bestOfficial)+'–'+nTag(bestOfficial)+') · الفيصل بكمالة العدد: '+nTag(bf)+' من '+nTag(fillerTotal)+'.';
    }else{
      const br=Math.max(...fl.map(id=>friendlyAhead[id]));
      const rl=fl.filter(id=>friendlyAhead[id]===br);
      if(rl.length===1){
        winnerId=rl[0];tied=false;
        tiebreakNote='متعادلين رسميًا'+(fillerTotal?' وكمالة عدد':'')+' ('+nTag(bestOfficial)+'–'+nTag(bestOfficial)+') · الفيصل الأخير بالودّي: '+nTag(br)+' من '+nTag(friendlyTotal)+'.';
      }else{
        tiedNames=rl;
      }
    }
  }else{
    winnerId=officialLeaders[0];
  }
  const headline=tied
    ?'<strong>تعادل بين '+tiedNames.map(name).join(' و')+'</strong><p>كل واحد كسبان '+nTag(bestOfficial)+' من '+nTag(total)+' بولة رسمية (<bdi class="num">'+formatChance(bestOfficial/total)+'</bdi>).</p>'
    :tiebreakNote
    ?'<strong>'+name(winnerId)+' <small class="verdict-tb">بالفيصل</small></strong><p>'+tiebreakNote+'</p>'
    :'<strong>'+name(winnerId)+'</strong><p>كسبان '+nTag(bestOfficial)+' من '+nTag(total)+' بولة رسمية (سابق '+othersLabel+' بنسبة <bdi class="num">'+formatChance(bestOfficial/total)+'</bdi>).</p>';
  const bars=ranked.map(id=>{
    const wins=ahead[id],pct=(wins/total*100).toFixed(1),isTop=winnerId?id===winnerId:wins===bestOfficial;
    return '<li'+(isTop?' class="is-leader"':'')+'><div class="matchup-h2h-row">'+person(id,false)+
      '<span class="matchup-h2h-score">'+nTag(wins)+' من '+nTag(total)+'</span></div>'+
      '<div class="matchup-h2h-bar" aria-hidden="true"><i style="width:'+pct+'%"></i></div></li>';
  }).join('');
  return panel('matchup-summary',boxHead(tied?'نتيجة المواجهة':'الكسبان في المواجهة','crown')+
    '<div class="matchup-verdict'+(tied?' is-tie':'')+'">'+headline+'</div>'+
    '<ul class="matchup-h2h-list">'+bars+'</ul>'+fillerStrip+friendlyStrip);
}

function matchupHistory(ids,matches,{mode='official'}={}){
  const filler=mode==='filler',friendly=mode==='friendly';
  const rows=matches.map(({game,number,places,top,fillers})=>{
    const date=game.finishedAt?'<time datetime="'+esc(game.finishedAt)+'">'+dateText(game.finishedAt)+'</time>':esc(gameDate(game));
    const detail='#detail/'+encodeURIComponent(game.id)+'/matchups/'+ids.map(playerRoute).join(',');
    const result=ids.map(id=>'<div'+(id===top?' class="is-top"':'')+'><dt>'+name(id)+fillerBadge(filler && fillers?.includes(id))+'</dt><dd>'+placeLabels[places[id]]+'</dd></div>').join('');
    return '<li><a class="matchup-game-link" href="'+detail+'" aria-label="تفاصيل بُولة '+fmt(number)+'"><strong>بُولة '+nTag(number)+'</strong>'+date+icon('chevron',15)+'</a><dl>'+result+'</dl></li>';
  }).join('');
  if(filler){
    return panel('matchup-fillers',boxHead('كمالة عدد','people','<span class="chip">'+nTag(matches.length)+'</span>')+
      '<p class="matchup-filler-note">بُولات كان فيها لاعب على الأقل من المختارين كمالة عدد — مش داخلة في الحساب الرسمي لكنها فيصل أول عند التعادل.</p>'+
      '<ol class="matchup-list">'+rows+'</ol>');
  }
  if(friendly){
    return panel('matchup-fillers matchup-friendly',boxHead('بُولات ودّية (فيصل أخير)','cards','<span class="chip">'+nTag(matches.length)+'</span>')+
      '<p class="matchup-filler-note">بُولات ودّية جمعت المختارين — مش داخلة في الحساب الرسمي وتُستخدم كفيصل أخير بعد كمالة العدد.</p>'+
      '<ol class="matchup-list">'+rows+'</ol>');
  }
  return panel('matchup-history',boxHead('مركز كل لاعب في كل بُولة','history')+
    (matches.length?'<ol class="matchup-list">'+rows+'</ol>':'<p class="matchup-empty">لسه مفيش بُولة رسمية مكتملة جمعت اللعيبة دول.</p>'));
}

function matchupsPage(){
  const ids=matchupSelection();
  const {counts,ahead,fillerAhead,friendlyAhead,matches,fillerMatches,friendlyMatches}=groupMatchups(completedLeagueGames(state),ids);
  const choices=players.map(p=>{
    const on=ids.includes(p.id),disabled=!on&&ids.length===4;
    return '<label class="matchup-choice'+(on?' chosen':'')+(disabled?' unavailable':'')+'">'+avatar(p.id)+
      '<span>'+name(p.id)+'</span><input type="checkbox" id="matchup-'+p.id+'" data-field="matchup-player" value="'+p.id+'"'+
      (on?' checked':'')+(disabled?' disabled':'')+'></label>';
  }).join('');
  const extraCount=(fillerMatches.length?'<small class="shared-filler">+ '+fmt(fillerMatches.length)+' كمالة عدد</small>':'')+
    (friendlyMatches.length?'<small class="shared-filler shared-friendly">+ '+fmt(friendlyMatches.length)+' ودّي</small>':'');
  const count=ids.length>=2?'<span class="shared-total" role="status">البُولات المشتركة '+nTag(matches.length)+extraCount+'</span>':'';
  const picker=panel('matchup-picker',boxHead('اختار اللعيبة','people',count)+
    '<div class="matchup-choices" role="group" aria-label="لاعيبة المواجهة">'+choices+'</div>');
  const fillersPanel=fillerMatches.length?matchupHistory(ids,fillerMatches,{mode:'filler'}):'';
  const friendlyPanel=friendlyMatches.length?matchupHistory(ids,friendlyMatches,{mode:'friendly'}):'';
  const results=ids.length>=2?matchupSummary(ids,ahead,matches.length,fillerAhead,fillerMatches.length,friendlyAhead,friendlyMatches.length)+'<div class="matchup-report">'+matchupTotals(ids,counts)+matchupHistory(ids,matches)+'</div>'+fillersPanel+friendlyPanel:
    '<p class="matchup-prompt" role="status">'+(ids.length?'اختار لاعب كمان عشان تشوف مواجهاتهم.':'اختار لاعبين على الأقل عشان تشوف مواجهاتهم.')+'</p>';
  return title('المواجهات','اختار من ٢ لـ٤ لعيبة من الستة عشان تشوف البُولات اللي لعبوها كلهم سوا.',
    '<a class="btn quiet" href="#league">'+icon('trophy',16)+'ترتيب الدوري</a>')+picker+results;
}

function unfinishedGames(){
  return [state.active,...state.paused.slice().reverse()].filter(Boolean);
}
function roundPosition(game){
  if(game.stage==='placement')return 'تحديد المراكز النهائية';
  return 'راوند '+fmt(game.rounds.length+1)+' من '+fmt(game.plan.length)+' · '+(game.stage==='results'?'مين جاب إيه؟':'مين عايز إيه؟');
}
function menuCard(route,artKind,label,shape='rect'){
  return '<a href="#'+route+'" class="menu-card is-'+shape+' card-'+artKind+'">'+
    menuArt(artKind)+
    '<span class="menu-card-label">'+label+'</span></a>';
}
function watchLink(){
  const running=runningWatchTables(watchTables(state),{includeShared:sharedLiveReady && navigator.onLine!==false,localId:state.active?.id});
  let link='<a id="watch-link" href="#watch" class="btn quiet watch-link">'+icon('eye',19)+'مشاهدة البولة الجارية</a>';
  if(running.length){
    const table=running.length===1?running[0]:null;
    const href=table?'#watch/'+encodeURIComponent(table.id):'#watch';
    const label=table?'فيه بولة جارية دلوقتي':'فيه أكتر من بولة جارية دلوقتي';
    const detail=table?watchProgress(table)+' · اتفرّج على الترابيزة':'اختار الترابيزة اللي عايز تتفرّج عليها';
    link='<a id="watch-link" class="btn watch-link is-live" href="'+href+'"><span class="watch-dot" aria-hidden="true"></span>'+
      '<span class="watch-copy"><strong>'+label+'</strong><small>'+detail+'</small></span>'+icon('chevron',17)+'</a>';
  }
  return '<div class="watch-entry" aria-live="polite" aria-atomic="true">'+link+'</div>';
}
function mainMenu(){
  const themeId=getTheme(readPrefs().theme).id;
  const topRow='<div class="splash-top-row">'+
    backNavBtn('splash-corner-btn splash-back-btn',false)+
    '<div class="splash-left-tools">'+
      trainingTopBtn('splash')+
      dailyTopBtn('splash')+
      '<a class="splash-corner-btn" href="#rules" aria-label="قواعد اللعب" title="قواعد اللعب">'+icon('book',19)+'</a>'+
      profileCornerBtn('splash-corner-btn splash-profile-btn',false)+
    '</div>'+
    '</div>';
  const board='<div class="menu-board" role="navigation" aria-label="أقسام البولة">'+
    menuCard('league','league','دوري','wide')+
    menuCard('friendly','friendly','ودي','wide')+
    menuCard('history','history','سجل البُولات','rect')+
    menuCard('archive','archive','الأرشيف','rect')+
    menuCard('players','players','سجل اللاعبين','rect')+
    menuCard('trophies','trophies','التروفيات','rect')+
    menuCard('analytics','analytics','إحصائيات','rect')+
    menuCard('settings','settings','إعدادات','rect')+
    '</div>';
  const installLink=hostedLeague && !installState.installed
    ?'<div class="mobile-menu-link"><a class="text-btn" href="#install">'+icon('phone',15)+'تثبيت على الموبايل</a></div>':'';
  return '<section class="menu-splash frame-'+themeId+(installLink?' has-install-link':'')+'">'+menuSplashFrame()+topRow+menuHeroEmblem()+board+installLink+'</section>';
}

function normalizePinDigits(raw){
  return String(raw??'').trim()
    .replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-0x0660))
    .replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-0x06f0));
}
const isFourDigitPin=s=>/^[0-9]{4}$/.test(s);

function renderPinPadWidget(buf,padKind,hintText=''){
  const clean=normalizePinDigits(buf).replace(/[^0-9]/g,'').slice(0,4);
  const dots='<div class="pin-dots" role="status" aria-label="تم إدخال '+fmt(clean.length)+' من '+fmt(4)+' أرقام">'+
    [0,1,2,3].map(i=>{
      const filled=i<clean.length;
      const active=i===clean.length;
      return '<span class="pin-dot'+(filled?' is-filled':'')+(active?' is-next':'')+'">'+(filled?'●':'')+'</span>';
    }).join('')+'</div>';
  const keys=[1,2,3,4,5,6,7,8,9,'clear',0,'back'].map(k=>{
    if(k==='clear'){
      return '<button type="button" class="pin-key is-aux" data-action="pin-key" data-id="'+padKind+'" data-value="clear"'+(clean.length?'':' disabled')+'>مسح</button>';
    }
    if(k==='back'){
      return '<button type="button" class="pin-key is-aux" data-action="pin-key" data-id="'+padKind+'" data-value="back" aria-label="حذف رقم"'+(clean.length?'':' disabled')+'>⌫</button>';
    }
    return '<button type="button" class="pin-key" data-action="pin-key" data-id="'+padKind+'" data-value="'+k+'">'+fmt(k)+'</button>';
  }).join('');
  return '<div class="pin-pad-box" data-pin-pad="'+padKind+'">'+
    (hintText?'<div class="pin-pad-label">'+hintText+'</div>':'')+
    dots+
    '<div class="pin-keypad" dir="ltr">'+keys+'</div>'+
  '</div>';
}

function attemptPinLogin(rawUser,rawPass){
  const userTrim=String(rawUser||'').trim();
  const userUp=userTrim.toUpperCase();
  const normPin=normalizePinDigits(rawPass);
  const roster=allRoster(state).filter(p=>p.active!==false);
  const matched=roster.find(p=>(p.alias&&p.alias.toUpperCase()===userUp) || p.id.toUpperCase()===userUp || p.name.trim()===userTrim);
  if(!matched){
    pinLoginBuf='';
    problem('اختار اسمك من الشريط فوق أو اكتب النيك نيم صح.');
    return false;
  }
  const acc=getAccount(state,matched.id);
  const attemptCleanHash=hashPin(normPin,'acct:'+matched.id);
  const attemptRawHash=hashPin(String(rawPass||''),'acct:'+matched.id);
  const ok=acc.passwordChanged
    ?(attemptCleanHash===acc.passHash || attemptRawHash===acc.passHash)
    :(normPin===DEFAULT_PASS_CODE);
  if(!ok){
    pinLoginBuf='';
    playUiSound('nope');
    haptic(20);
    problem(acc.passwordChanged
      ?'الـ PIN غير صحيح لحساب '+(matched.alias||matched.name)+'.'
      :'الـ PIN المبدئي لأول دخول هو 1234.');
    return false;
  }
  pinLoginBuf='';
  pinSetupFirst='';
  pinSetupConfirm='';
  authLegacyPassMode=false;
  writeLocalSession({isGuest:false,id:matched.id,passHash:acc.passHash});
  activePlayerId=matched.id;trophyPlayerId=matched.id;analyticsPlayer=matched.id;playerHubTouched=false;trophyHubTouched=false;
  errors='';
  playUiSound('lock');
  notify(!acc.passwordChanged?'أول دخول — اختار PIN جديد من ٤ أرقام دلوقتي.':'أهلاً يا '+matched.name+'!');
  if(acc.passwordChanged && tryAutoCompletePendingJoin())return true;
  render();
  return true;
}

function completeFirstPinSetup(acc,pinCode){
  const clean=normalizePinDigits(pinCode);
  if(!isFourDigitPin(clean)){problem('الـ PIN لازم يكون ٤ أرقام بالظبط.');return false;}
  if(clean===DEFAULT_PASS_CODE){
    pinSetupFirst='';pinSetupConfirm='';
    problem('اختار PIN مختلف عن 1234 عشان تأمّن حسابك.');
    return false;
  }
  const nextHash=hashPin(clean,'acct:'+acc.id);
  pinSetupFirst='';pinSetupConfirm='';
  transaction(s=>{
    s.accounts??={};
    const cur=getAccount(s,acc.id);
    cur.passHash=nextHash;cur.passwordChanged=true;cur.updatedAt=new Date().toISOString();
    s.accounts[acc.id]=cur;
    queueAccountSync(s,cur,cur.updatedAt);
  },()=>{
    writeLocalSession({isGuest:false,id:acc.id,passHash:nextHash});
    playUiSound('lock');
    notify('اتحفظ الـ PIN الجديد واتأمّن حسابك!');
    tryAutoCompletePendingJoin();
  },{recordUndo:false});
  return true;
}

function currentActiveCardBackId(){
  const acc=loggedInAccount();
  if(!acc)return 'bola-logo';
  return activeCardBackIdForAccount(acc,reportFor(acc.id));
}

function renderProfileCardBackRewardsSection(acc,trophyRep){
  const backs=unlockedCardBacksForReport(trophyRep);
  const activeBack=activeCardBackIdForAccount(acc,trophyRep);
  const unlockedSpecials=backs.filter(b=>b.id!=='bola-logo' && b.unlocked);
  if(!unlockedSpecials.length){
    return '<div class="small-heading">ضهر الكروت على الترابيزة</div>'+
      '<div class="default-back-showcase"><div class="back-mini-frame">'+renderBolaCardBackSvg('bola-logo','bola-card-back-svg','prof')+'</div>'+
      '<div><strong>شعار البولة الأصلي (مُفعّل)</strong><small>التروفيات الذهبية والبلاتينية (ومعاهم ذهبية التحدي اليومي) بتفتحلك ضهور كروت ملكية وألقاب حصرية لبروفايلك!</small></div></div>';
  }
  const items=backs.filter(b=>b.unlocked).map(b=>{
    const sel=b.id===activeBack;
    return '<button type="button" class="back-reward-option'+(sel?' is-selected':'')+'" data-action="set-account-prop" data-id="cardBack" data-value="'+b.id+'" aria-pressed="'+sel+'">'+
      '<div class="back-mini-frame">'+renderBolaCardBackSvg(b.id,'bola-card-back-svg','opt-'+b.id)+'</div>'+
      '<strong>'+esc(b.name)+'</strong><small>'+esc(b.tierLabel)+'</small></button>';
  }).join('');
  return '<div class="small-heading">ضهور الكروت المفتوحة بالتروفيات ('+fmt(unlockedSpecials.length)+' ذهبي/بلاتيني)</div><div class="back-rewards-grid">'+items+'</div>';
}

function profilePage(){
  const acc=loggedInAccount();
  const rosterAll=allRoster(state).filter(p=>p.active!==false);

  // Case 1: Logged in with default 1234 -> Fast 2-Step 4-Digit PIN Setup!
  if(acc && acc.mustChange){
    const p=idMap[acc.id];
    const inConfirmStep=isFourDigitPin(pinSetupFirst);
    const stepLabel=inConfirmStep
      ?'الخطوة ٢ من ٢ · أكّد الـ PIN الجديد (اكتب الـ ٤ أرقام تاني)'
      :'الخطوة ١ من ٢ · اختار PIN خاص بيك من ٤ أرقام (غير 1234)';
    const resetStepBtn=inConfirmStep
      ?'<button type="button" class="btn quiet" data-action="pin-reset-setup">'+icon('undo',15)+'تغيير الرقم</button>'
      :'';
    return title('تأمين حسابك · تعيين الـ PIN','أهلاً يا '+name(acc.id)+'! اختار PIN سريع من ٤ أرقام بدل 1234 عشان تدخل بيه بلمسة واحدة.')+
      panel('auth-panel',boxHead('تعيين PIN من ٤ أرقام لـ '+(p?.alias||name(acc.id)),'lock')+
        '<div class="auth-form pin-auth-wrap">'+
          '<div class="auth-welcome-badge">'+avatar(acc.id,'large')+'<div><strong>'+name(acc.id)+'</strong>'+(p?.alias?'<small lang="en" dir="ltr">@'+esc(p.alias)+'</small>':'')+'</div></div>'+
          renderPinPadWidget(inConfirmStep?pinSetupConfirm:pinSetupFirst,inConfirmStep?'setup-confirm':'setup-first',stepLabel)+
          errLine()+
          '<div class="action-bar">'+resetStepBtn+'<button type="button" class="btn quiet" data-action="auth-logout">'+icon('logout',16)+'خروج</button></div>'+
        '</div>');
  }

  // Case 2: Not logged in -> Fast 4-Digit PIN Login OR Register New Player!
  if(!acc){
    const modeTabs='<div class="hub-tabs cols-2" role="tablist" aria-label="دخول أو تسجيل لاعب جديد">'+
      '<button type="button" class="hub-tab'+(authMode==='login'?' is-active':'')+'" data-action="auth-mode" data-value="login" aria-pressed="'+(authMode==='login')+'">'+icon('key',16)+'<span>دخول اللاعبين</span></button>'+
      '<button type="button" class="hub-tab'+(authMode==='register'?' is-active':'')+'" data-action="auth-mode" data-value="register" aria-pressed="'+(authMode==='register')+'">'+icon('plus',16)+'<span>تسجيل لاعب جديد</span></button>'+
      '</div>';

    if(authMode==='register'){
      return title('تسجيل لاعب جديد','سجّل اسمك والنيك نيم بالـ PIN المبدئي (1234)، وهتختار الـ PIN الخاص بيك (٤ أرقام) في الخطوة الجاية فورًا.')+modeTabs+
        panel('auth-panel',boxHead('إنشاء أكونت لاعب جديد (لاعب #'+fmt(rosterAll.length+1)+')','player')+
          '<form id="auth-register-form" class="auth-form">'+
            '<p class="settings-hint">اللاعب الجديد بيتضاف لقائمة اللعيبة بأكونت مستقل ومش بيدخل في الدوريات الجارية حاليًا إلا لو عملتوا دوري جديد وهو مختار فيه.</p>'+
            '<label class="field">اسمك الكامل<input name="regName" maxlength="32" required placeholder="مثلاً: كريم سامي"></label>'+
            '<label class="field">النيك نيم / اليوزر نيم (إنجليزي أو مختصر للدخول)<input name="regAlias" maxlength="14" dir="ltr" required placeholder="مثلاً: KARIM"></label>'+
            '<label class="field">الـ PIN المبدئي (الديفولت 1234)<input type="password" name="regPass" inputmode="numeric" maxlength="4" required value="1234" dir="ltr"></label>'+
            errLine()+
            '<div class="action-bar"><button type="submit" class="btn primary">'+icon('plus',16)+'تسجيل واختيار الـ PIN</button></div>'+
          '</form>');
    }

    if(!authLoginPick && rosterAll.length){
      authLoginPick=rosterAll[0].alias||rosterAll[0].name.split(' ')[0];
    }
    const selectedMember=rosterAll.find(p=>(p.alias||p.name.split(' ')[0]).toUpperCase()===String(authLoginPick||'').trim().toUpperCase());
    const selAcc=selectedMember?getAccount(state,selectedMember.id):null;

    const quickChips='<div class="auth-quick-picks" role="group" aria-label="اختار اسمك">'+rosterAll.map(p=>{
      const pAcc=getAccount(state,p.id);
      const nick=p.alias||p.name.split(' ')[0];
      const on=String(authLoginPick||'').toUpperCase()===nick.toUpperCase();
      return '<button type="button" class="hub-player-chip'+(on?' is-active':'')+'" data-action="pick-login-alias" data-value="'+esc(nick)+'">'+
        avatar(p.id)+'<span><strong dir="ltr" data-keep-digits>'+esc(nick)+'</strong><small>'+(pAcc.passwordChanged?'PIN خاص':'أول دخول: 1234')+'</small></span></button>';
    }).join('')+'</div>';

    const firstTimeQuickBtn=(selectedMember && selAcc && !selAcc.passwordChanged)
      ?'<button type="button" class="btn quiet compact-btn pin-first-shortcut" data-action="pin-fill-default">أول دخول لـ '+esc(selectedMember.alias||selectedMember.name)+'؟ اضغط هنا لدخول 1234</button>'
      :'';

    const authInputArea=authLegacyPassMode
      ?'<form id="auth-login-form" class="auth-form">'+
          '<label class="field">النيك نيم / اليوزر نيم<input name="username" maxlength="32" dir="ltr" required placeholder="مثلاً: ZEZO" value="'+esc(authLoginPick)+'"></label>'+
          '<label class="field">الباسورد النصية القديمة<input type="password" name="password" maxlength="32" dir="ltr" required autocomplete="current-password" placeholder="••••"></label>'+
          errLine()+
          '<div class="action-bar"><button type="submit" class="btn primary">'+icon('check',16)+'دخول</button><button type="button" class="btn quiet" data-action="toggle-legacy-pass">رجوع للوحة الـ PIN</button></div>'+
        '</form>'
      :'<form id="auth-login-form" class="auth-form pin-auth-wrap">'+
          '<input type="hidden" name="username" value="'+esc(authLoginPick)+'">'+
          '<input type="hidden" name="password" value="'+esc(pinLoginBuf)+'">'+
          firstTimeQuickBtn+
          renderPinPadWidget(pinLoginBuf,'login',selectedMember?('اكتب الـ PIN (٤ أرقام) لحساب '+(selectedMember.alias||selectedMember.name)):'اختار اسمك فوق ثم اكتب الـ PIN (٤ أرقام)')+
          errLine()+
          '<div class="pin-foot-links"><button type="button" class="text-btn" data-action="toggle-legacy-pass">عندك باسورد قديمة بحروف؟</button></div>'+
        '</form>';

    return title('دخول الحساب والبروفايل','اختار اسمك واكتب الـ PIN من ٤ أرقام (أول مرة 1234 وبعدها بتختار PIN خاص بيك).')+modeTabs+
      panel('auth-panel',boxHead('تسجيل الدخول السريع','key')+
        '<p class="settings-hint">اختار حسابك بلمسة واحدة:</p>'+
        quickChips+
        authInputArea);
  }

  // Case 3: Logged in & secured -> Streamlined Non-Redundant Profile (Identity, Table & Card Art, 4-Digit PIN Security)
  const p=idMap[acc.id]||{id:acc.id,name:playerName(acc.id),alias:''};
  const stars=titleCount(state,acc.id);
  const myTrophyRep=reportFor(acc.id);
  const earnedTitleRewards=unlockedTrophyTitlesForReport(myTrophyRep).map(r=>'★ '+r.title);
  const availTitles=[...(stars>0?['','★ بطل الدوري']:['']),...earnedTitleRewards,...PLAYER_TITLES.filter(Boolean)];
  if(!['identity','cosmetics','security'].includes(profileTab))profileTab='identity';

  const heroAvatar=acc.photo
    ?'<img class="profile-hero-img" src="'+esc(acc.photo)+'" alt="">'
    :'<div class="profile-hero-anon">'+anonCharacterSvg('anon-face-large')+'</div>';

  const profileHero=panel('profile-hero-card frame-style-'+(acc.frame||'gold'),
    '<div class="profile-hero-inner">'+
      '<div class="profile-avatar-wrap av-frame-'+(acc.frame||'gold')+'">'+heroAvatar+
        '<label class="profile-cam-btn" title="تغيير الصورة الشخصية">'+icon('camera',15)+'<input type="file" accept="image/*" data-profile-photo hidden></label>'+
      '</div>'+
      '<div class="profile-hero-info">'+
        '<div class="profile-name-line"><h2>'+name(acc.id)+'</h2>'+(p.alias?'<span class="chip gold" dir="ltr" data-keep-digits>@'+esc(p.alias)+'</span>':'')+(stars?'<span class="chip gold">'+'★'.repeat(stars)+'</span>':'')+'</div>'+
        (acc.title?'<div class="profile-flair">'+svgIcon('sparkle',14)+'<span>'+esc(stripLegacyEmoji(acc.title))+'</span></div>':'')+
        '<p class="profile-bio">'+(acc.bio?esc(acc.bio):'حساب موثّق بـ PIN · جاهز للعب في الدوري والأونلاين')+'</p>'+
        '<div class="profile-quick-jumps"><a class="btn quiet compact-btn" href="#players/'+playerRoute(acc.id)+'">'+icon('chart',14)+'مسيرتي وأرقامي</a><a class="btn quiet compact-btn" href="#trophies/'+playerRoute(acc.id)+'">'+icon('medal',14)+'تروفياتي</a></div>'+
      '</div>'+
      '<button type="button" class="btn quiet compact-btn" data-action="auth-logout">'+icon('logout',15)+'خروج</button>'+
    '</div>');

  const pTabs=[
    ['identity','player','الهوية والصورة'],
    ['cosmetics','palette','الترابيزة والكارت'],
    ['security','lock','الـ PIN والأمان']
  ].map(([k,ic,lbl])=>'<button type="button" class="hub-tab'+(profileTab===k?' is-active':'')+'" data-action="profile-tab" data-value="'+k+'" aria-pressed="'+(profileTab===k)+'">'+icon(ic,15)+'<span>'+lbl+'</span></button>').join('');

  let tabBody='';
  if(profileTab==='identity'){
    const curCleanTitle=stripLegacyEmoji(acc.title);
    const titleOpts=availTitles.map(t=>opt(t,t||'بدون لقب معروض',curCleanTitle)).join('');
    tabBody=panel('profile-section',boxHead('الصورة والاسم واللقب','player')+
      '<div class="profile-photo-actions">'+
        '<label class="btn primary file-pick">'+icon('camera',16)+'<span>'+(acc.photo?'تغيير صورتك':'رفع صورة شخصية')+'</span><input type="file" accept="image/*" data-profile-photo hidden></label>'+
        (acc.photo?'<button type="button" class="btn quiet" data-action="clear-profile-photo">'+icon('trash',15)+'الرجوع لشكل الأنونيمس</button>':'<span class="photo-anon-note">الوضع الافتراضي: أيقونة أنونيمس أنيقة لحد ما ترفع صورتك.</span>')+
      '</div>'+
      '<form id="profile-identity-form" class="auth-form">'+
        '<div class="league-cfg-grid">'+
          '<label class="field">اسمك المعروض<input name="dispName" maxlength="32" required value="'+esc(p.name)+'"></label>'+
          '<label class="field">النيك نيم / اليوزر نيم (للدخول والجدول)<input name="dispAlias" maxlength="14" dir="ltr" required value="'+esc(p.alias||'')+'"></label>'+
        '</div>'+
        '<div class="league-cfg-grid">'+
          '<label class="field">لقب الترابيزة (Player Title)<select name="dispTitle">'+titleOpts+'</select></label>'+
          '<label class="field">حالة قصيرة / Bio على الترابيزة<input name="dispBio" maxlength="48" placeholder="مثلاً: ملوك الصنز ☀" value="'+esc(acc.bio||'')+'"></label>'+
        '</div>'+
        errLine()+
        '<div class="action-bar"><button type="submit" class="btn primary">'+icon('save',16)+'حفظ بيانات البروفايل</button></div>'+
      '</form>');
  }else if(profileTab==='cosmetics'){
    const frameBtns=AVATAR_FRAMES.map(([fid,flbl])=>
      '<button type="button" class="seg-btn'+((acc.frame||'gold')===fid?' is-active':'')+'" data-action="set-account-prop" data-id="frame" data-value="'+fid+'">'+flbl+'</button>'
    ).join('');
    const hasCardArt=Object.hasOwn(leagueCards,acc.id);
    const savedEd=savedCardEdition(state,acc.id);
    const cardChoices=hasCardArt?'<div class="small-heading">رسمة كارتك في الدوري</div><div class="art-choices">'+Object.entries(deckEditions).map(([edition,label],idx)=>{
      const sel=edition===savedEd;
      return '<button type="button" class="art-option" data-action="card-edition" data-id="'+acc.id+'" data-value="'+edition+'" aria-pressed="'+sel+'">'+artPortrait(acc.id,edition)+
        '<span class="art-caption"><span class="edition-number">'+fmt(idx+1)+'</span><strong>'+label+'</strong>'+(sel?'<span class="art-tick">'+icon('check',15)+'</span>':'')+'</span></button>';
    }).join('')+'</div>':'';
    tabBody=panel('profile-section',boxHead('مظهري وتفضيلاتي على الترابيزة','palette')+
      '<div class="pref-list">'+
        '<div class="pref-seg"><div><strong>إطار الصورة الشخصية (Avatar Frame)</strong><small>بيظهر حوالين صورتك فوق في الهيدر وعلى كرسي الترابيزة الأونلاين.</small></div><div class="seg-group">'+frameBtns+'</div></div>'+
        '<label class="pref-toggle"><input type="checkbox" data-account-check="fourColor"'+(acc.fourColor?' checked':'')+'><span><strong>كوتشينة ٤ ألوان في الأونلاين (4-Color Deck)</strong><small>سبيد أسود ♠ · هارت أحمر ♥ · كارو أزرق ♦ · تريفل أخضر ♣ لسرعة تمييز الورق.</small></span></label>'+
        '<label class="pref-toggle"><input type="checkbox" data-account-check="sortAsc"'+(acc.sortAsc?' checked':'')+'><span><strong>ترتيب الورق تصاعدي (2 ← A)</strong><small>الافتراضي تنازلي من الآس للاثنين (A ← 2).</small></span></label>'+
      '</div>'+cardChoices+renderProfileCardBackRewardsSection(acc,myTrophyRep));
  }else{
    const otherRows=rosterAll.filter(x=>x.id!==acc.id).map(x=>{
      const xAcc=getAccount(state,x.id);
      return '<div class="roster-mgr-row">'+person(x.id)+'<div class="row-actions"><span class="chip">'+(xAcc.passwordChanged?'PIN مفعّل':'ديفولت 1234')+'</span>'+
        (xAcc.passwordChanged?'<button type="button" class="btn quiet compact-btn" data-action="reset-member-pass" data-id="'+esc(x.id)+'">إعادة لـ 1234</button>':'')+
      '</div></div>';
    }).join('');
    const guestsList=state.settings.guests||[];
    const guestsDrawer=guestsList.length
      ?'<details class="panel compact-drawer"><summary>'+icon('people',18)+'<span>سكشن الضيوف المسجّلين ('+fmt(guestsList.length)+')</span>'+icon('down',16)+'</summary><div class="drawer-body"><div class="guest-pills-wrap">'+guestsList.map(g=>'<span class="chip"><bdi dir="ltr" data-keep-digits>'+esc(g.nickname)+'</bdi> · '+esc(g.name)+'</span>').join('')+'</div></div></details>'
      :'';
    tabBody=panel('profile-section',boxHead('تغيير الـ PIN (٤ أرقام) وأمان الحساب','lock')+
      '<form id="profile-pass-form" class="auth-form">'+
        '<label class="field">الـ PIN الحالي (أو الباسورد الحالية)<input type="password" name="oldPass" required maxlength="32" dir="ltr" inputmode="numeric" autocomplete="current-password" placeholder="••••"></label>'+
        '<div class="league-cfg-grid">'+
          '<label class="field">الـ PIN الجديد (٤ أرقام · غير 1234)<input type="password" name="newPass" required minlength="4" maxlength="4" dir="ltr" inputmode="numeric" pattern="[0-9٠-٩۰-۹]{4}" autocomplete="new-password" placeholder="••••"></label>'+
          '<label class="field">تأكيد الـ PIN الجديد (٤ أرقام)<input type="password" name="confirmPass" required minlength="4" maxlength="4" dir="ltr" inputmode="numeric" pattern="[0-9٠-٩۰-۹]{4}" autocomplete="new-password" placeholder="••••"></label>'+
        '</div>'+
        errLine()+
        '<div class="action-bar"><button type="submit" class="btn primary">'+icon('lock',16)+'تحديث الـ PIN</button>'+
        '<button type="button" class="btn danger" data-action="auth-logout">'+icon('logout',16)+'تسجيل الخروج من الجهاز</button></div>'+
      '</form>')+
      '<details class="panel compact-drawer"><summary>'+icon('key',18)+'<span>نسيت PIN حد من الشلة؟ (إعادة ضبط لـ 1234)</span>'+icon('down',16)+'</summary><div class="drawer-body"><p class="settings-hint">لو حد نسي الـ PIN بتاعه تقدر ترجّعهوله هنا لـ 1234 وهيُطلب منه يختار PIN جديد أول ما يدخل.</p><div class="roster-mgr-list">'+otherRows+'</div></div></details>'+
      guestsDrawer;
  }

  return title('البروفايل وإعدادات الحساب','صورة البروفايل، النيك نيم، تخصيص الترابيزة والكارت، والـ PIN.')+
    profileHero+'<nav class="hub-tabs cols-3" aria-label="أقسام البروفايل">'+pTabs+'</nav>'+tabBody;
}


function activeOnlineRoomsList(scope){
  const map=state.onlineRooms||{};
  const cutoff=Date.now()-12*3600*1000;
  return Object.values(map)
    .filter(r=>r && r.status!=='closed' && (!scope || r.scope===scope) && (!r.updatedAt || Date.parse(r.updatedAt)>cutoff))
    .sort((a,b)=>Date.parse(b.updatedAt||0)-Date.parse(a.updatedAt||0));
}

const liveDotBadge=lbl=>'<span class="live-pill"><i class="live-dot" aria-hidden="true"></i>'+lbl+'</span>';
function seatLabelInRoom(seat){
  if(!seat)return 'كرسي فاضي';
  if(seat.kind==='bot')return seat.name;
  if(seat.kind==='guest')return seat.name+' (ضيف)';
  return playerName(seat.id);
}

const ONLINE_SEAT_TOKEN_KEY='el-bola.online-seat-token.v1';
const LOCAL_MATCHES_KEY='el-bola.local-online-matches.v1';

function getOnlineSeatToken(){
  try{
    let tok=localStorage.getItem(ONLINE_SEAT_TOKEN_KEY);
    if(!tok || tok.length<16){
      tok='st_'+uniqueId()+'_'+Math.random().toString(36).slice(2,12);
      localStorage.setItem(ONLINE_SEAT_TOKEN_KEY,tok);
    }
    return tok;
  }catch{return 'st_'+getDeviceId();}
}

function currentOnlineIdentity(allowGuest=true){
  const acc=loggedInAccount();
  if(acc && !acc.mustChange){
    return {
      kind:'member',
      id:acc.id,
      name:playerName(acc.id),
      nickname:idMap[acc.id]?.alias||playerName(acc.id).split(' ')[0],
      deviceId:getDeviceId(),
      tokenCommit:makeSeatCommit(getOnlineSeatToken())
    };
  }
  const sess=readLocalSession();
  if(allowGuest && sess?.isGuest){
    return {
      kind:'guest',
      id:sess.id,
      name:sess.name,
      nickname:sess.nickname,
      deviceId:getDeviceId(),
      tokenCommit:makeSeatCommit(getOnlineSeatToken())
    };
  }
  return null;
}

function readLocalRawMatch(code){
  try{
    const map=JSON.parse(localStorage.getItem(LOCAL_MATCHES_KEY)||'{}');
    return map[code]||null;
  }catch{return null;}
}
function writeLocalRawMatch(code,rawMatch){
  try{
    const map=JSON.parse(localStorage.getItem(LOCAL_MATCHES_KEY)||'{}');
    if(!rawMatch)delete map[code];
    else map[code]=rawMatch;
    localStorage.setItem(LOCAL_MATCHES_KEY,JSON.stringify(map));
  }catch{}
}

function tryLockLandscape(){
  try{screen.orientation?.lock?.('landscape').catch(()=>{});}catch{}
}
function tryUnlockOrientation(){
  try{screen.orientation?.unlock?.();}catch{}
}

function ingestDailyChallengeCompletion(match){
  if(!match || match.stage!=='done' || !match.dailyDateKey)return;
  const dKey=match.dailyDateKey;
  const vIdx=match.viewerSeat>=0?match.viewerSeat:0;
  const st=match.seats?.[vIdx];
  const r0=match.rounds?.[0];
  if(!st || st.kind==='bot' || !r0)return;
  const pid=st.id;
  if(state.dailyChallenges?.[dKey]?.[pid]?.locked)return;
  const myCall=r0.calls?.[pid]||{role:'normal',bid:0,suit:''};
  const myRes=r0.results?.[pid]||{outcome:'loss',delta:0};
  const fallbackTricks=myRes.outcome==='win'?(myCall.role==='dash'?0:myCall.bid):0;
  const entry={
    dateKey:dKey,
    playerId:pid,
    name:st.name,
    nickname:st.nickname,
    score:Number(match.totals?.[vIdx]??myRes.delta??0),
    won:myRes.outcome==='win',
    role:myCall.role||'normal',
    bid:myCall.bid??0,
    suit:myCall.suit||r0.spec?.suit||'',
    tricks:r0._tricksWonBySeat?.[vIdx]??fallbackTricks,
    locked:true,
    attemptId:match.id,
    at:match.finishedAt||new Date().toISOString()
  };
  transaction(s=>{
    s.dailyChallenges??={};
    s.dailyChallenges[dKey]??={};
    if(!s.dailyChallenges[dKey][pid]?.locked){
      s.dailyChallenges[dKey][pid]=entry;
      if(!String(pid).startsWith('guest:'))queueDailySync(s,entry,entry.at);
    }
  },()=>notify('اتسجّلت نتيجتك في التحدي اليومي ('+signed(entry.score)+')!'),{recordUndo:false});
}

function ingestCompletedOnlineGame(doneGame,roomCode){
  if(!doneGame || !doneGame.id)return;
  if(roomCode==='DAILY' || String(doneGame.id).startsWith('daily-'))return;
  if(state.games.some(g=>g.id===doneGame.id))return;
  transaction(s=>{
    if(!s.games.some(g=>g.id===doneGame.id)){
      s.games.push(JSON.parse(JSON.stringify(doneGame)));
      s.games.sort((a,b)=>Date.parse(a.finishedAt??a.recordedAt)-Date.parse(b.finishedAt??b.recordedAt) || a.id.localeCompare(b.id));
    }
    if(roomCode && s.onlineRooms?.[roomCode]){
      const closed={...s.onlineRooms[roomCode],status:'closed',updatedAt:doneGame.finishedAt};
      delete s.onlineRooms[roomCode];
      queueRoomSync(s,closed,doneGame.finishedAt);
    }
  },()=>notify('خلصت البولة الأونلاين واتحفظت النتيجة في السجل!'),{recordUndo:false});
}

function startScoreDialAnimation(summary){
  if(!summary || onlineDialRound===summary.roundNumber)return;
  onlineDialRound=summary.roundNumber;
  cancelAnimationFrame(onlineDialRaf);
  if(summary.saeeda)playUiSound('saeeda');
  else if(summary.onlyOutcome?.type==='onlyWin')playUiSound('onlyWin');
  else playUiSound('round');
  const from=[...summary.prevTotals], to=[...summary.newTotals];
  onlineDialValues=[...from];
  const t0=performance.now(), dur=1650;
  const step=now=>{
    const p=Math.min(1,(now-t0)/dur);
    const ease=1-Math.pow(1-p,3);
    onlineDialValues=from.map((v,i)=>Math.round(v+(to[i]-v)*ease));
    for(let i=0;i<4;i++){
      const el=document.querySelector('[data-pk-dial="'+i+'"]');
      if(el)el.textContent=fmt(onlineDialValues[i]);
    }
    if(p<1)onlineDialRaf=requestAnimationFrame(step);
  };
  onlineDialRaf=requestAnimationFrame(step);
}

const BOT_TINT_PALETTES=Object.freeze([
  {bg1:'#0b1e3b',bg2:'#163d73',metal1:'#9cc2e6',metal2:'#4a739e',hood1:'#102a52',hood2:'#38bdf8',visor1:'#22d3ee',visor2:'#3b82f6',glow:'#7dd3fc'},
  {bg1:'#09291e',bg2:'#13543d',metal1:'#a3e0c4',metal2:'#45876b',hood1:'#0e3b2b',hood2:'#34d399',visor1:'#4ade80',visor2:'#10b981',glow:'#86efac'},
  {bg1:'#2e1f08',bg2:'#5e4011',metal1:'#f2d694',metal2:'#9c7832',hood1:'#3d290a',hood2:'#fbbf24',visor1:'#fde047',visor2:'#f59e0b',glow:'#fef08a'},
  {bg1:'#330c14',bg2:'#691829',metal1:'#f0adb8',metal2:'#994958',hood1:'#45101b',hood2:'#fb7185',visor1:'#ff6b81',visor2:'#e11d48',glow:'#fda4af'},
  {bg1:'#1f0e38',bg2:'#431e75',metal1:'#ceb3f2',metal2:'#7451a6',hood1:'#2c144f',hood2:'#c084fc',visor1:'#e879f9',visor2:'#9333ea',glow:'#f0abfc'},
  {bg1:'#082830',bg2:'#125463',metal1:'#9de3eb',metal2:'#418994',hood1:'#0c3942',hood2:'#2dd4bf',visor1:'#5eead4',visor2:'#0891b2',glow:'#99f6e4'}
]);

function renderBotPortraitSvg(tintIdx=0){
  const t=((Number(tintIdx)||0)%BOT_TINT_PALETTES.length+BOT_TINT_PALETTES.length)%BOT_TINT_PALETTES.length;
  const p=BOT_TINT_PALETTES[t];
  return '<svg class="bot-portrait-svg" viewBox="0 0 120 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
    '<defs>'+
      '<radialGradient id="btBg'+t+'" cx="50%" cy="38%" r="72%"><stop offset="0%" stop-color="'+p.bg2+'"/><stop offset="100%" stop-color="'+p.bg1+'"/></radialGradient>'+
      '<linearGradient id="btMet'+t+'" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="'+p.metal1+'"/><stop offset="100%" stop-color="'+p.metal2+'"/></linearGradient>'+
      '<linearGradient id="btVis'+t+'" x1="0%" y1="0%" x2="100%" y2="90%"><stop offset="0%" stop-color="'+p.visor1+'"/><stop offset="100%" stop-color="'+p.visor2+'"/></linearGradient>'+
    '</defs>'+
    '<rect width="120" height="120" fill="url(#btBg'+t+')"/>'+
    '<circle cx="60" cy="48" r="46" fill="'+p.glow+'" fill-opacity="0.14"/>'+
    '<path d="M-6 26 L42 -6 M78 126 L126 84" stroke="'+p.glow+'" stroke-width="5" stroke-opacity="0.14"/>'+
    '<g transform="translate(95,90) rotate(16)">'+
      '<rect x="-13" y="-19" width="26" height="38" rx="3.5" fill="#fbf4e4" stroke="'+p.hood2+'" stroke-width="1.6"/>'+
      '<polygon points="0,-7 6,0 0,7 -6,0" fill="#d93848"/>'+
    '</g>'+
    '<path d="M10 122 C13 92 31 82 60 82 C89 82 107 92 110 122 Z" fill="'+p.hood1+'" stroke="'+p.hood2+'" stroke-width="2.4"/>'+
    '<path d="M40 83 L60 105 L80 83" fill="none" stroke="'+p.glow+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'+
    '<rect x="49" y="69" width="22" height="17" rx="6" fill="'+p.metal2+'"/>'+
    '<line x1="30" y1="22" x2="26" y2="8" stroke="'+p.hood2+'" stroke-width="2.8" stroke-linecap="round"/>'+
    '<circle cx="25.5" cy="7.5" r="3.4" fill="'+p.visor1+'"/>'+
    '<rect x="19" y="38" width="10" height="24" rx="5" fill="'+p.hood1+'" stroke="'+p.hood2+'" stroke-width="2"/>'+
    '<rect x="91" y="38" width="10" height="24" rx="5" fill="'+p.hood1+'" stroke="'+p.hood2+'" stroke-width="2"/>'+
    '<rect x="27" y="19" width="66" height="57" rx="22" fill="url(#btMet'+t+')" stroke="#0b1017" stroke-width="2.4"/>'+
    '<path d="M40 22 H80" stroke="#ffffff" stroke-width="2.2" stroke-opacity="0.45" stroke-linecap="round"/>'+
    '<rect x="31" y="34" width="58" height="22" rx="10" fill="#090f17" stroke="'+p.hood2+'" stroke-width="2"/>'+
    '<rect x="34" y="37" width="52" height="16" rx="7.5" fill="url(#btVis'+t+')" fill-opacity="0.9"/>'+
    '<path d="M39 50 L51 38 H58 L46 50 Z" fill="#ffffff" fill-opacity="0.42"/>'+
    '<circle cx="47" cy="45" r="3.1" fill="#ffffff" fill-opacity="0.92"/>'+
    '<circle cx="73" cy="45" r="3.1" fill="#ffffff" fill-opacity="0.92"/>'+
    '<path d="M47 64 Q60 70 73 63" fill="none" stroke="#0d1520" stroke-width="2.8" stroke-linecap="round"/>'+
    '<path d="M51 64.5 Q60 68.5 69 63.8" fill="none" stroke="'+p.glow+'" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>'+
  '</svg>';
}

function botAvatarHtml(tintIdx=0,sz=''){
  return '<span aria-hidden="true" class="avatar has-bot-art '+sz+'">'+renderBotPortraitSvg(tintIdx)+'</span>';
}

function pkSuitSvg(suit,cls='pk-suit-svg',isAceCenter=false){
  if(suit==='sans'){
    return '<svg class="'+cls+' is-sans-svg" viewBox="0 0 40 40" aria-hidden="true">'+
      '<circle cx="20" cy="20" r="8.8" fill="#fbbf24" stroke="#fef08a" stroke-width="1.6"/>'+
      '<g stroke="#fde047" stroke-width="2.5" stroke-linecap="round">'+
        '<line x1="20" y1="3" x2="20" y2="8"/><line x1="20" y1="32" x2="20" y2="37"/>'+
        '<line x1="3" y1="20" x2="8" y2="20"/><line x1="32" y1="20" x2="37" y2="20"/>'+
        '<line x1="8" y1="8" x2="11.6" y2="11.6"/><line x1="28.4" y1="28.4" x2="32" y2="32"/>'+
        '<line x1="32" y1="8" x2="28.4" y2="11.6"/><line x1="11.6" y1="28.4" x2="8" y2="32"/>'+
      '</g>'+
    '</svg>';
  }
  if(suit==='diamonds'){
    return isAceCenter
      ?'<svg class="'+cls+' is-ace-svg" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,5 91,50 50,95 9,50" fill="currentColor"/><polygon points="50,19 78,50 50,81 22,50" fill="none" stroke="#fff7ed" stroke-width="3.2" stroke-opacity="0.55"/><polygon points="50,33 65,50 50,67 35,50" fill="#fff7ed" fill-opacity="0.24"/></svg>'
      :'<svg class="'+cls+'" viewBox="0 0 36 36" aria-hidden="true"><polygon points="18,2 33,18 18,34 3,18" fill="currentColor"/></svg>';
  }
  if(suit==='hearts'){
    return isAceCenter
      ?'<svg class="'+cls+' is-ace-svg" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 89 C46 85 10 59 10 33 C10 17 22 8 35 8 C43 8 48 13 50 18 C52 13 57 8 65 8 C78 8 90 17 90 33 C90 59 54 85 50 89 Z" fill="currentColor"/><path d="M50 76 C45 71 21 52 21 34 C21 24 28 18 36 18 C43 18 48 23 50 28 C52 23 57 18 64 18 C72 18 79 24 79 34 C79 52 55 71 50 76 Z" fill="none" stroke="#fff7ed" stroke-width="2.8" stroke-opacity="0.48"/></svg>'
      :'<svg class="'+cls+'" viewBox="0 0 36 36" aria-hidden="true"><path d="M18 32.5 C16.5 31 3 21 3 11.8 C3 6.2 7.5 2.8 12.4 2.8 C15.4 2.8 17.3 4.6 18 6.5 C18.7 4.6 20.6 2.8 23.6 2.8 C28.5 2.8 33 6.2 33 11.8 C33 21 19.5 31 18 32.5 Z" fill="currentColor"/></svg>';
  }
  if(suit==='clubs'){
    return isAceCenter
      ?'<svg class="'+cls+' is-ace-svg" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="26" r="18.5" fill="currentColor"/><circle cx="27" cy="53" r="18.5" fill="currentColor"/><circle cx="73" cy="53" r="18.5" fill="currentColor"/><circle cx="50" cy="48" r="12" fill="currentColor"/><path d="M45 56 L36 90 L64 90 L55 56 Z" fill="currentColor"/><circle cx="50" cy="47" r="6.5" fill="#fbf6ea" fill-opacity="0.32"/></svg>'
      :'<svg class="'+cls+'" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="9.5" r="6.8" fill="currentColor"/><circle cx="9.6" cy="19.5" r="6.8" fill="currentColor"/><circle cx="26.4" cy="19.5" r="6.8" fill="currentColor"/><circle cx="18" cy="17.5" r="4.5" fill="currentColor"/><path d="M16 20 L12.2 33 L23.8 33 L20 20 Z" fill="currentColor"/></svg>';
  }
  return isAceCenter
    ?'<svg class="'+cls+' is-ace-svg" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 7 C36 25 11 40 11 58 C11 71 21 79 32 79 C39 79 44 75 47 70 L38 92 L62 92 L53 70 C56 75 61 79 68 79 C79 79 89 71 89 58 C89 40 64 25 50 7 Z" fill="currentColor"/><path d="M50 22 C40 35 23 46 23 58 C23 65 28 69 34 69 C41 69 47 63 50 56 C53 63 59 69 66 69 C72 69 77 65 77 58 C77 46 60 35 50 22 Z" fill="none" stroke="#fbf6ea" stroke-width="2.8" stroke-opacity="0.42"/></svg>'
    :'<svg class="'+cls+'" viewBox="0 0 36 36" aria-hidden="true"><path d="M18 2.5 C12.8 9.4 3.6 14.8 3.6 21.5 C3.6 26.3 7.3 29.2 11.4 29.2 C14 29.2 15.9 27.8 17 25.8 L13.5 33.5 L22.5 33.5 L19 25.8 C20.1 27.8 22 29.2 24.6 29.2 C28.7 29.2 32.4 26.3 32.4 21.5 C32.4 14.8 23.2 9.4 18 2.5 Z" fill="currentColor"/></svg>';
}

function resetOnlinePlayback(matchId='',seq=0){
  clearTimeout(onlinePlayback.timer);
  onlinePlayback={matchId,lastSeq:seq,queue:[],timer:0,active:false,trickOverride:null,bidFlash:{},optimisticCard:'',sweepPlayedSig:''};
}

function stepOnlineEventQueue(){
  clearTimeout(onlinePlayback.timer);
  if(!liveOnlineMatch || !onlinePreviewOpen || onlineUserExited || !onlinePlayback.queue.length){
    const wasActive=onlinePlayback.active || onlinePlayback.trickOverride!==null || Object.keys(onlinePlayback.bidFlash).length>0;
    onlinePlayback.active=false;
    onlinePlayback.trickOverride=null;
    onlinePlayback.bidFlash={};
    onlinePlayback.optimisticCard='';
    if(wasActive)render();
    return;
  }
  onlinePlayback.active=true;
  const ev=onlinePlayback.queue.shift();
  const vSeat=liveOnlineMatch.viewerSeat>=0?liveOnlineMatch.viewerSeat:0;
  const speed=liveOnlineMatch.botSpeed||readPrefs().botSpeed||'1x';
  const stepMs=speed==='instant'?95:(speed==='2x'?175:265);

  if(ev.type==='bid'){
    onlinePlayback.bidFlash={...onlinePlayback.bidFlash,[ev.seat]:{label:ev.label,kind:ev.kind||'bid',until:Date.now()+1400}};
    if(ev.seat!==liveOnlineMatch.viewerSeat)playUiSound('click');
    render();
    onlinePlayback.timer=setTimeout(stepOnlineEventQueue,ev.seat===liveOnlineMatch.viewerSeat?90:Math.round(stepMs*0.85));
    return;
  }

  if(ev.type==='play'){
    onlinePlayback.bidFlash={};
    if(ev.card===onlinePlayback.optimisticCard){
      onlinePlayback.optimisticCard='';
      if(Array.isArray(ev.plays))onlinePlayback.trickOverride=[...ev.plays];
      stepOnlineEventQueue();
      return;
    }
    if(Array.isArray(ev.plays) && ev.plays.length){
      onlinePlayback.trickOverride=[...ev.plays];
    }else{
      const curBase=onlinePlayback.trickOverride ?? [];
      onlinePlayback.trickOverride=(curBase.length>=4 || curBase.some(p=>p.seat===ev.seat))?[{seat:ev.seat,card:ev.card}]:[...curBase,{seat:ev.seat,card:ev.card}];
    }
    const rel=(ev.seat-vSeat+4)%4;
    const dx=rel===1?'27cqw':rel===3?'-27cqw':'0cqw';
    const dy=rel===2?'-21cqh':rel===0?'29cqh':'3cqh';
    const rot=rel===1?'22deg':rel===3?'-22deg':rel===2?'-10deg':'0deg';
    onlineThrowCard={card:ev.card,dx,dy,rot,startedAt:Date.now(),dur:Math.min(245,stepMs)};
    if(Date.now()-onlineLastLocalCardAt>260)playUiSound('card');
    render();
    onlinePlayback.timer=setTimeout(stepOnlineEventQueue,stepMs);
    return;
  }

  if(ev.type==='trick_win'){
    if(Array.isArray(ev.plays) && ev.plays.length===4){
      onlinePlayback.trickOverride=[...ev.plays];
    }
    const swSig=liveOnlineMatch.id+':'+ev.roundIndex+':'+ev.trickNum;
    if(onlinePlayback.sweepPlayedSig!==swSig){
      onlinePlayback.sweepPlayedSig=swSig;
      setTimeout(()=>playUiSound('sweep'),120);
    }
    render();
    onlinePlayback.timer=setTimeout(()=>{
      onlinePlayback.trickOverride=null;
      stepOnlineEventQueue();
    },Math.max(180,Math.round(stepMs*1.15)));
    return;
  }

  onlinePlayback.timer=setTimeout(stepOnlineEventQueue,70);
}

function scheduleLocalMatchWake(code=activeRoomCode){
  clearTimeout(onlineLocalWakeTimer);
  if(!code || !onlinePreviewOpen || onlineUserExited)return;
  const raw=readLocalRawMatch(code);
  if(!raw || raw.stage!=='playing')return;
  const now=Date.now();
  const wakeAt=nextOnlineWakeAt(raw,now);
  if(wakeAt>0){
    const delay=Math.max(18,wakeAt-now);
    onlineLocalWakeTimer=setTimeout(()=>{
      if(!onlinePreviewOpen || onlineUserExited || activeRoomCode!==code)return;
      onlineApiPoll(code);
    },delay);
  }
}

function scheduleTrickSweepAnimation(match){
  clearTimeout(onlineSweepTimer);
  const cur=match?.cur;
  if(!match || !onlinePreviewOpen || onlineUserExited || cur?.phase!=='playing' || !(cur.trickPauseUntil>0) || !(cur.trickWinnerSeat>=0)){
    return;
  }
  const vSeat=match.viewerSeat>=0?match.viewerSeat:0;
  const winRel=(cur.trickWinnerSeat-vSeat+4)%4;
  const sweepDir=winRel===0?'is-sweeping-tl':winRel===1?'is-sweeping-mr':winRel===2?'is-sweeping-tc':'is-sweeping-bl';
  const tKey=match.id+':'+cur.roundIndex+':'+cur.trickNum+':'+cur.trickPauseUntil;
  const nowClient=Date.now()+onlineClockOffset;
  const remMs=cur.trickPauseUntil-nowClient;
  const sweepLeadMs=315;
  const fireSweep=()=>{
    const layer=document.querySelector('#pk-live-overlay [data-pk-zone="trick"]');
    if(!layer)return;
    const cards=layer.querySelectorAll('.pk-played-card');
    if(!cards.length)return;
    cards.forEach(el=>{
      el.classList.remove('is-throwing','is-sweeping-tl','is-sweeping-mr','is-sweeping-tc','is-sweeping-bl');
      el.style.animationDelay='';
      el.classList.add(sweepDir);
    });
    if(onlineSweepKey!==tKey){
      onlineSweepKey=tKey;
      playUiSound('sweep');
    }
  };
  if(remMs<=sweepLeadMs){
    fireSweep();
  }else{
    onlineSweepTimer=setTimeout(fireSweep,Math.max(16,remMs-sweepLeadMs));
  }
  clearTimeout(onlineRemotePauseTimer);
  if(match.code && match.code!=='DEMO' && match.code!=='DAILY' && !onlineWsConnected && remMs>0){
    onlineRemotePauseTimer=setTimeout(()=>onlineApiPoll(match.code),remMs+35);
  }
}

function ingestOnlineEventsForPlayback(match){
  if(!match)return;
  if(onlinePlayback.matchId!==match.id){
    resetOnlinePlayback(match.id,match.eventSeq||0);
    return;
  }
  const incoming=(match.events||[]).filter(e=>e && e.seq>onlinePlayback.lastSeq);
  if(!incoming.length)return;
  onlinePlayback.lastSeq=Math.max(onlinePlayback.lastSeq,...incoming.map(e=>e.seq));
  const curRound=match.cur?.roundIndex??match.rounds.length;
  const relevant=incoming.filter(e=>e.roundIndex===curRound);
  const playCount=relevant.filter(e=>e.type==='play').length;
  const bidCount=relevant.filter(e=>e.type==='bid').length;
  // Only queue sequential catch-up when >=2 distinct card plays (or >=3 bids) arrived compressed in one packet!
  if((playCount>=2 || bidCount>=3) && onlinePreviewOpen && !onlineUserExited && match.stage==='playing'){
    onlinePlayback.queue.push(...relevant);
    if(!onlinePlayback.active)stepOnlineEventQueue();
    return;
  }
  const bd=relevant.filter(e=>e.type==='bid').at(-1);
  if(bd && onlinePreviewOpen && !onlineUserExited){
    onlinePlayback.bidFlash={...onlinePlayback.bidFlash,[bd.seat]:{label:bd.label,kind:bd.kind||'bid',until:Date.now()+1350}};
  }
}

function applyIncomingOnlineMatch(match,{forceRender=false}={}){
  if(!match)return;
  const prevId=liveOnlineMatch?.id;
  const prevRev=liveOnlineMatch?.revision;
  const prevStage=liveOnlineMatch?.stage;
  const prevPhase=liveOnlineMatch?.cur?.phase;
  if(prevId && match.id!==prevId){
    onlineArmedCard='';
    onlineBanterOpen=false;
    onlineDialRound=-1;
    onlineDialValues=null;
    onlineBidPhaseKey='';
    onlineBustedPlayed.clear();
    onlineSeenBanterIds=['','','',''];
  }
  if(match.serverNow)onlineClockOffset=match.serverNow-Date.now();
  liveOnlineMatch=match;
  ingestOnlineEventsForPlayback(match);
  if(match.stage==='done' && match.dailyDateKey){
    ingestDailyChallengeCompletion(match);
  }
  if(match.stage==='done' && match.completedGame){
    ingestCompletedOnlineGame(match.completedGame,match.code);
    if(onlineRealtimeMode==='do' && hostedLeague && match.code && (match.code!=='DEMO' && match.code!=='DAILY') && onlinePersistedDoneId!==match.id){
      onlinePersistedDoneId=match.id;
      fetch('./api/online',{
        method:'POST',
        credentials:'same-origin',
        headers:{'content-type':'application/json'},
        body:JSON.stringify({op:'persist_done',code:match.code})
      }).catch(()=>{});
    }
  }
  const cur=match.cur;
  if(onlinePreviewOpen && !onlineUserExited){
    if(Array.isArray(match.banter)){
      let playedBanter=false;
      for(let i=0;i<4;i++){
        const b=match.banter[i];
        if(b?.id && onlineSeenBanterIds[i]!==b.id){
          onlineSeenBanterIds[i]=b.id;
          if(!playedBanter && !readPrefs().muteBanter){
            playUiSound('banter');
            playedBanter=true;
          }
        }
      }
    }
  }
  if(onlinePreviewOpen && !onlineUserExited && cur){
    const dealSig=match.id+':'+cur.roundIndex+':'+(cur.startedAt||'');
    if(dealSig!==onlineLastDealSig){
      onlineLastDealSig=dealSig;
      onlineArmedCard='';
      playUiSound('deal');
    }
    if(cur.turnSeat!==match.viewerSeat || cur.phase!=='playing'){
      onlineArmedCard='';
    }
    const vMe=match.viewerSeat;
    const isMyTurnBg=vMe>=0 && !onlineSpectating && !match.seats?.[vMe]?.botReplaced && (
      cur.turnSeat===vMe ||
      ((cur.phase==='dash_prompt' || cur.phase==='change_dash_prompt') && cur.dashAnswers?.[vMe]===null)
    );
    if(isMyTurnBg && typeof document!=='undefined' && document.hidden){
      const turnSig=match.id+':'+cur.roundIndex+':'+cur.phase+':'+cur.trickNum+':'+(cur.trick?.length||0);
      if(turnSig!==lastNotifiedTurnSig){
        lastNotifiedTurnSig=turnSig;
        notifyMyTurnBackground(match.code,match.scope);
      }
    }
    const tLen=cur.trick?.length||0;
    const tSig=match.id+':'+cur.roundIndex+':'+cur.trickNum+':'+tLen;
    if(tLen>0 && tSig!==onlineLastTrickSig){
      const newest=cur.trick[tLen-1];
      const vSeat=match.viewerSeat>=0?match.viewerSeat:0;
      const rel=(newest.seat-vSeat+4)%4;
      if(!onlineThrowCard || onlineThrowCard.card!==newest.card){
        const dx=rel===1?'27cqw':rel===3?'-27cqw':'0cqw';
        const dy=rel===2?'-21cqh':rel===0?'29cqh':'3cqh';
        const rot=rel===1?'22deg':rel===3?'-22deg':rel===2?'-10deg':'0deg';
        onlineThrowCard={card:newest.card,dx,dy,rot,startedAt:Date.now(),dur:255};
      }
      if(Date.now()-onlineLastLocalCardAt>380)playUiSound('card');
    }
    onlineLastTrickSig=tSig;

    // 2. Funny surprise sound when a player busts (takes more tricks than their bid)
    if(Array.isArray(cur.calls) && cur.calls.every(Boolean) && (cur.phase==='playing' || cur.phase==='round_summary')){
      for(let i=0;i<4;i++){
        const c=cur.calls[i];
        const target=c.role==='dash'?0:c.bid;
        const won=cur.tricksWon?.[i]??0;
        const bKey=match.id+':'+cur.roundIndex+':'+i;
        if(won>target && !onlineBustedPlayed.has(bKey)){
          onlineBustedPlayed.add(bKey);
          playUiSound('busted');
        }
      }
    }
    if(cur.phase==='round_summary' && cur.summary){
      const myIdx=match.viewerSeat;
      if(myIdx>=0 && (cur.summary.deltas?.[myIdx]??0)<0){
        const myKey=match.id+':'+cur.roundIndex+':'+myIdx;
        if(!onlineBustedPlayed.has(myKey)){
          onlineBustedPlayed.add(myKey);
          playUiSound('busted');
        }
      }
      startScoreDialAnimation(cur.summary);
    }
  }
  if(!onlinePreviewOpen && onlineUserExited){
    if(forceRender)render();
    return;
  }
  if(forceRender || match.id!==prevId || match.revision!==prevRev || match.stage!==prevStage || match.cur?.phase!==prevPhase){
    render();
  }
  scheduleTrickSweepAnimation(match);
  if(match.code && readLocalRawMatch(match.code) && match.stage==='playing'){
    scheduleLocalMatchWake(match.code);
  }
}

function closeOnlineRoomSocket(){
  if(onlineWs){
    try{onlineWs.onopen=null;onlineWs.onmessage=null;onlineWs.onerror=null;onlineWs.onclose=null;onlineWs.close();}catch{}
  }
  onlineWs=null;
  onlineWsCode='';
  onlineWsConnected=false;
}

function ensureOnlineRoomSocket(code){
  const clean=String(code||'').trim().toUpperCase();
  if(!clean || clean==='DEMO' || clean==='DAILY' || !hostedLeague || navigator.onLine===false || !onlinePreviewOpen || onlineUserExited || readLocalRawMatch(clean) || typeof WebSocket==='undefined'){
    if(onlineWs)closeOnlineRoomSocket();
    return;
  }
  if(onlineWs && onlineWsCode===clean && (onlineWs.readyState===WebSocket.OPEN || onlineWs.readyState===WebSocket.CONNECTING)){
    return;
  }
  if(Date.now()<onlineWsRetryAfter)return;
  closeOnlineRoomSocket();
  const tok=onlineSpectating?'':getOnlineSeatToken();
  const wsUrl=new URL('./api/online',location.href);
  wsUrl.protocol=wsUrl.protocol==='https:'?'wss:':'ws:';
  wsUrl.searchParams.set('ws','1');
  wsUrl.searchParams.set('code',clean);
  wsUrl.searchParams.set('token',tok);

  let openedOnce=false;
  let sock;
  try{sock=new WebSocket(wsUrl.href);}catch{onlineWsRetryAfter=Date.now()+30000;return;}
  onlineWs=sock;
  onlineWsCode=clean;

  sock.onopen=()=>{
    if(onlineWs!==sock)return;
    openedOnce=true;
    onlineWsConnected=true;
    onlineRealtimeMode='do';
    onlineWsFailCount=0;
  };
  sock.onmessage=ev=>{
    if(onlineWs!==sock)return;
    let msg;
    try{msg=JSON.parse(typeof ev.data==='string'?ev.data:'');}catch{return;}
    if(!msg || typeof msg!=='object')return;
    if(msg.mode==='do')onlineRealtimeMode='do';
    if(msg.type==='pong' && msg.serverNow){
      onlineClockOffset=msg.serverNow-Date.now();
      return;
    }
    if(msg.type==='match' && msg.match){
      applyIncomingOnlineMatch(msg.match);
      return;
    }
    if(msg.type==='action_error'){
      onlinePlayback.optimisticCard='';
      if(msg.match)applyIncomingOnlineMatch(msg.match,{forceRender:true});
      if(msg.error)problem(msg.error);
      return;
    }
    if(msg.type==='closed'){
      closeOnlineRoomSocket();
      return;
    }
  };
  const handleDisconnect=()=>{
    if(onlineWs!==sock)return;
    onlineWs=null;
    onlineWsCode='';
    onlineWsConnected=false;
    onlineWsFailCount++;
    // If handshake never opened (e.g. DO binding not configured yet), back off 45s and use KV polling seamlessly.
    const delay=!openedOnce && onlineRealtimeMode!=='do'
      ?45000
      :Math.min(6000,750*onlineWsFailCount);
    onlineWsRetryAfter=Date.now()+delay;
  };
  sock.onerror=handleDisconnect;
  sock.onclose=handleDisconnect;
}

async function onlineApiStart(room){
  const tok=getOnlineSeatToken();
  const cfg={extraRounds:state.settings.extraRounds!==false,streakBonus:state.settings.streakBonus};
  if(hostedLeague && navigator.onLine!==false && (room.code!=='DEMO' && room.code!=='DAILY')){
    try{
      const res=await fetch('./api/online',{
        method:'POST',
        credentials:'same-origin',
        cache:'no-store',
        headers:{'content-type':'application/json'},
        body:JSON.stringify({op:'start',token:tok,room,cfg}),
        signal:AbortSignal.timeout(10000)
      });
      const data=await res.json();
      if(!res.ok)throw Error(data?.error||'تعذّر بدء الترابيزة على السيرفر.');
      if(data?.mode==='do'){onlineRealtimeMode='do';onlineWsRetryAfter=0;}
      if(data?.match){
        setTimeout(()=>ensureOnlineRoomSocket(room.code),20);
        return data.match;
      }
    }catch(err){
      if(room.scope==='league')throw err;
    }
  }
  onlineRealtimeMode='local';
  let raw=readLocalRawMatch(room.code);
  if(!raw || raw.stage==='done')raw=createOnlineMatch(room,cfg,Date.now());
  writeLocalRawMatch(room.code,raw);
  return redactOnlineMatch(raw,onlineSpectating?'':tok);
}

async function onlineApiPoll(code){
  if(!code || onlinePollBusy || !onlinePreviewOpen || onlineUserExited)return;
  ensureOnlineRoomSocket(code);
  if(onlineWsConnected && onlineWs && onlineWs.readyState===WebSocket.OPEN && liveOnlineMatch?.code===code){
    return;
  }
  onlinePollBusy=true;
  const tok=onlineSpectating?'':getOnlineSeatToken();
  try{
    if(hostedLeague && navigator.onLine!==false && (code!=='DEMO' && code!=='DAILY') && !readLocalRawMatch(code)){
      const res=await fetch('./api/online?code='+encodeURIComponent(code)+'&token='+encodeURIComponent(tok),{
        credentials:'same-origin',
        cache:'no-store',
        signal:AbortSignal.timeout(8000)
      });
      if(res.ok){
        const data=await res.json();
        if(data?.mode==='do'){
          onlineRealtimeMode='do';
          ensureOnlineRoomSocket(code);
        }else{
          onlineRealtimeMode='kv';
        }
        if(data?.match)applyIncomingOnlineMatch(data.match);
        return;
      }
    }
    const raw=readLocalRawMatch(code);
    if(raw){
      onlineRealtimeMode='local';
      const changed=tickOnlineMatch(raw,Date.now());
      if(changed)writeLocalRawMatch(code,raw);
      applyIncomingOnlineMatch(redactOnlineMatch(raw,tok));
    }
  }catch{}
  finally{onlinePollBusy=false;}
}

async function sendOnlineMatchAction(action,{onRollback=null}={}){
  const code=liveOnlineMatch?.code||activeRoomCode;
  if(!code)return;
  const tok=onlineSpectating?'':getOnlineSeatToken();

  // Fast Path: Send directly over open Durable Object WebSocket (zero HTTP overhead, serialized in RAM!)
  if(onlineWsConnected && onlineWs && onlineWs.readyState===WebSocket.OPEN && onlineWsCode===code && action?.type!=='rejoin' && action?.type!=='takeover_seat'){
    try{
      onlineWs.send(JSON.stringify({op:'action',token:tok,action}));
      haptic(8);
      return;
    }catch{
      closeOnlineRoomSocket();
    }
  }

  if(onlineActionBusy)return;
  onlineActionBusy=true;
  try{
    if(hostedLeague && navigator.onLine!==false && (code!=='DEMO' && code!=='DAILY') && !readLocalRawMatch(code)){
      const res=await fetch('./api/online',{
        method:'POST',
        credentials:'same-origin',
        cache:'no-store',
        headers:{'content-type':'application/json'},
        body:JSON.stringify({op:'action',code,token:tok,action}),
        signal:AbortSignal.timeout(9000)
      });
      const data=await res.json();
      if(data?.mode==='do'){
        onlineRealtimeMode='do';
        onlineWsRetryAfter=0;
        ensureOnlineRoomSocket(code);
        if(onlineWs?.readyState===WebSocket.OPEN && (action?.type==='rejoin' || action?.type==='takeover_seat')){
          try{onlineWs.send(JSON.stringify({op:'hello',token:tok}));}catch{}
        }
      }
      if(data?.match)applyIncomingOnlineMatch(data.match,{forceRender:true});
      if(!res.ok)throw Error(data?.error||'تعذّر تنفيذ الحركة.');
      haptic(8);
      return;
    }
    const raw=readLocalRawMatch(code);
    if(!raw)throw Error('الترابيزة مش موجودة.');
    tickOnlineMatch(raw,Date.now());
    let seatIdx=tok?raw.seats.findIndex(s=>s.tokenCommit===makeSeatCommit(tok)): -1;
    if(action.type==='rejoin' && seatIdx<0 && action.playerId){
      seatIdx=raw.seats.findIndex(s=>s.kind!=='bot' && s.id===action.playerId);
      if(seatIdx>=0)action.tokenCommit=makeSeatCommit(tok);
    }
    if(action.type==='takeover_seat' && seatIdx<0){
      const tIdx=Number(action.seatIndex);
      if(Number.isInteger(tIdx) && tIdx>=0 && tIdx<=3){
        seatIdx=tIdx;
        if(tok)action.tokenCommit=makeSeatCommit(tok);
      }
    }
    applyOnlineAction(raw,seatIdx,action,Date.now());
    tickOnlineMatch(raw,Date.now());
    writeLocalRawMatch(code,raw);
    haptic(8);
    applyIncomingOnlineMatch(redactOnlineMatch(raw,tok),{forceRender:true});
  }catch(err){
    if(typeof onRollback==='function')onRollback();
    problem(err.message);
  }finally{onlineActionBusy=false;}
}

function onlineLengthMeta(mode){
  const m=normalizeOnlineLength(mode);
  if(m==='micro'){
    return {id:'micro',short:'مايكرو ('+fmt(6)+')',title:'بولة مايكرو',rounds:6,desc:fmt(5)+' راوندات عادي + السادس دبل (بدون كلرات)'};
  }
  if(m==='mini'){
    return {id:'mini',short:'ميني ('+fmt(11)+')',title:'بولة ميني',rounds:11,desc:fmt(5)+' عادي + السادس دبل + '+fmt(5)+' كلرات ('+fmt(11)+' راوند)'};
  }
  return {id:'full',short:'فول بولة ('+fmt(19)+')',title:'فول بولة',rounds:19,desc:fmt(13)+' عادي + الـ '+fmt(14)+' دبل + '+fmt(5)+' كلرات (العادية)'};
}

function buildRoomInviteUrl(code,scope='friendly'){
  const base=new URL('./',location.href);
  base.hash='join/'+encodeURIComponent(String(code||'').trim().toUpperCase())+'/'+(scope==='league'?'league':'friendly');
  return base.href;
}

function shareRoomWhatsApp(code,scope='friendly'){
  const clean=String(code||'').trim().toUpperCase();
  if(!clean)return;
  const link=buildRoomInviteUrl(clean,scope);
  const label=scope==='league'?'مباراة دوري':'قعدة ودّية';
  const msg='تعالى اقعد عالترابيزة في البولة ('+label+') · كود الروم: '+clean+'\n'+link;
  try{navigator.clipboard?.writeText(link);}catch{}
  const waUrl='https://api.whatsapp.com/send?text='+encodeURIComponent(msg);
  window.open(waUrl,'_blank','noopener');
  notify('اتنسخ اللينك وفتحنا واتساب لدعوة الشلة.');
}

function tryAutoCompletePendingJoin(){
  if(!pendingJoinCode)return false;
  const code=pendingJoinCode;
  const room=state?.onlineRooms?.[code];
  if(!room || room.status==='closed')return false;
  const isFriendly=room.scope==='friendly';
  const mySeat=currentOnlineIdentity(isFriendly);
  if(!mySeat)return false;
  pendingJoinCode='';
  pendingJoinScope='';
  activeRoomCode=code;
  onlineUserExited=false;
  onlineSpectating=false;
  const destHash=isFriendly?'friendly/online':'league/online';
  const alreadySeated=room.seats.some(s=>s?.id===mySeat.id);
  const emptyIdx=alreadySeated?-1:room.seats.findIndex(s=>!s);
  if(room.status==='open' && !alreadySeated && emptyIdx>=0){
    transaction(s=>{
      const r=s.onlineRooms?.[code];
      if(!r || r.status!=='open')return;
      const idx=r.seats.findIndex(st=>!st);
      if(idx>=0 && !r.seats.some(st=>st?.id===mySeat.id)){
        r.seats[idx]=mySeat;
        r.updatedAt=new Date().toISOString();
        queueRoomSync(s,r,r.updatedAt);
      }
    },()=>{
      notify('دخلت الترابيزة واتحجز كرسيك تلقائيًا!');
      navPage(destHash);
    },{recordUndo:false});
    return true;
  }
  if(room.status==='playing'){
    if(!alreadySeated)onlineSpectating=true;
    onlinePreviewOpen=true;
    tryLockLandscape();
    onlineApiPoll(code);
  }
  navPage(destHash);
  return true;
}

function joinRoomPage(){
  const rawParts=decodeURI(location.hash.slice(1)).split('/');
  const code=String(rawParts[1]||pendingJoinCode||'').trim().toUpperCase();
  const hintScope=rawParts[2]||pendingJoinScope||'friendly';
  if(!code || !/^[A-Z0-9]{4,8}$/.test(code)){
    return panel('archive-empty-card','<div class="empty-block">'+icon('warning',32)+'<strong>لينك الترابيزة مش مظبوط</strong><div class="action-bar"><a class="btn primary" href="#menu">القائمة الرئيسية</a></div></div>');
  }
  pendingJoinCode=code;
  pendingJoinScope=hintScope;
  const room=state?.onlineRooms?.[code];
  if(room && room.status!=='closed'){
    const isFriendly=room.scope==='friendly';
    const mySeat=currentOnlineIdentity(isFriendly);
    if(mySeat){
      setTimeout(()=>tryAutoCompletePendingJoin(),0);
      return panel('online-loading','<div class="empty-block">'+icon('globe',32)+'<strong>جاري حجز كرسيك على ترابيزة '+esc(code)+'…</strong></div>');
    }
    const acc=loggedInAccount();
    const guestBox=isFriendly
      ?'<form id="online-guest-form" class="inline-form"><label class="field">نيك نيم ضيف سريع<input name="guestNick" maxlength="18" required placeholder="مثلاً: MERO"></label><label class="field">الاسم (اختياري)<input name="guestFull" maxlength="26" placeholder="مروان"></label><button type="submit" class="btn quiet">دخول سريع كضيف</button></form>'
      :'';
    return title('دعوة لترابيزة أونلاين · كود '+esc(code),isFriendly?'قعدة ودّية أونلاين — سجّل دخولك وهتقعد على كرسيك تلقائيًا':'مباراة دوري أونلاين — ادخل بحسابك وهتقعد على كرسيك تلقائيًا')+
      panel('online-auth-gate',boxHead(acc?.mustChange?'مطلوب تعيين الـ PIN الخاص بك أولاً':'اختار هويتك للدخول على الكرسي الفاضي','key')+
        '<div class="action-bar"><a class="btn primary" href="#profile">'+icon('key',16)+(acc?.mustChange?'تعيين الـ PIN بدل 1234 الآن':'تسجيل الدخول بـ PIN')+'</a></div>'+guestBox);
  }
  if(hostedLeague && syncState==='checking'){
    scheduleLeagueSync();
    return panel('online-loading','<div class="empty-block">'+icon('globe',32)+'<strong>جاري البحث عن ترابيزة كود <bdi dir="ltr" data-keep-digits>'+esc(code)+'</bdi>…</strong><p>لحظة واحدة بنزامن الأوض المفتوحة مع السيرفر.</p></div>');
  }
  pendingJoinCode='';
  return title('ترابيزة كود '+esc(code),'الترابيزة دي اتقفلت أو لسه ما وصلتش للسيرفر')+
    panel('archive-empty-card','<div class="empty-block">'+icon('table',32)+'<strong>ملقيناش ترابيزة مفتوحة بالكود ده حاليًا</strong><p>ممكن البولة تكون خلصت واتقفلت، أو اضغط مزامنة وجرّب تاني.</p><div class="action-bar"><button type="button" class="btn primary" data-action="retry-join-sync" data-value="'+esc(code)+'">'+icon('cycle',16)+'مزامنة وإعادة المحاولة</button><a class="btn quiet" href="#'+(hintScope==='league'?'league/online':'friendly/online')+'">فتح اللوبي</a></div></div>');
}

function currentTableCardPrefs(){
  const acc=loggedInAccount();
  const prefs=readPrefs();
  return {
    fourColor: acc ? Boolean(acc.fourColor) : Boolean(prefs.fourColor),
    sortAsc: acc ? Boolean(acc.sortAsc) : Boolean(prefs.sortAsc),
    cardPlayMode: prefs.cardPlayMode || 'double'
  };
}

function executeOnlinePlayCard(cardCode,btnEl,swipeStart=null){
  const cur=liveOnlineMatch?.cur;
  const vSeat=liveOnlineMatch?.viewerSeat??-1;
  const isMyTurn=cur?.phase==='playing' && cur.turnSeat===vSeat && !cur.trickPauseUntil && !cur.restartVote && !liveOnlineMatch?.seats?.[vSeat]?.botReplaced;
  if(!isMyTurn){
    if(btnEl){btnEl.style.transition='';btnEl.style.transform='';}
    return false;
  }
  const {sortAsc}=currentTableCardPrefs();
  const myCurrent=sortHandCards(cur.myHand||[],sortAsc);
  const legal=legalCardsForHand(myCurrent,cur.trick);
  if(!legal.includes(cardCode)){
    if(btnEl){btnEl.style.transition='';btnEl.style.transform='';}
    onlineArmedCard='';
    playUiSound('nope');
    haptic(20);
    onlineNopeCard=cardCode;
    clearTimeout(onlineNopeTimer);
    onlineNopeTimer=setTimeout(()=>{onlineNopeCard='';const el=app.querySelector('.pk-card.is-nope');if(el)el.classList.remove('is-nope');},260);
    if(btnEl){btnEl.classList.remove('is-armed','is-nope');void btnEl.offsetWidth;btnEl.classList.add('is-nope');}
    return false;
  }
  onlineArmedCard='';
  const slotIdx=Number(btnEl?.dataset.slotIdx??6);
  const cardCenterX=5.2+0.896*(slotIdx*(87.2/12)+6.4);
  let dxExpr=(cardCenterX-50.0).toFixed(1)+'cqw';
  let dyExpr='30cqh';
  if(swipeStart && Number.isFinite(swipeStart.dy)){
    dxExpr='calc('+(cardCenterX-50.0).toFixed(1)+'cqw + '+(swipeStart.dx*0.32).toFixed(1)+'px)';
    dyExpr='calc(30cqh + '+Math.max(-150,swipeStart.dy).toFixed(1)+'px)';
  }
  onlineThrowCard={card:cardCode,dx:dxExpr,dy:dyExpr,rot:(slotIdx<6?'-10deg':'10deg'),startedAt:Date.now(),dur:245};
  onlineLastLocalCardAt=Date.now();
  playUiSound('card');
  haptic(10);
  const prevHandSnap=[...(cur.myHand||[])];
  const prevTrickSnap=[...(cur.trick||[])];
  const prevTurnSnap=cur.turnSeat;
  onlinePlayback.optimisticCard=cardCode;
  cur.myHand=prevHandSnap.filter(c=>c!==cardCode);
  cur.trick=[...prevTrickSnap,{seat:vSeat,card:cardCode}];
  cur.turnSeat=(vSeat+1)%4;
  onlineLastTrickSig=liveOnlineMatch.id+':'+cur.roundIndex+':'+cur.trickNum+':'+cur.trick.length;
  render();
  sendOnlineMatchAction({type:'play_card',card:cardCode},{onRollback:()=>{
    onlinePlayback.optimisticCard='';
    if(liveOnlineMatch?.cur===cur){
      cur.myHand=prevHandSnap;
      cur.trick=prevTrickSnap;
      cur.turnSeat=prevTurnSnap;
      render();
    }
  }});
  return true;
}

function startPracticeDemoMatch(customLen=''){
  const prefs=readPrefs();
  const myIdent=currentOnlineIdentity(true) || {
    kind:'member',
    id:players[0]?.id||'zezo',
    name:playerName(players[0]?.id||'zezo'),
    nickname:idMap[players[0]?.id||'zezo']?.alias||'ZEZO',
    deviceId:getDeviceId(),
    tokenCommit:makeSeatCommit(getOnlineSeatToken())
  };
  const bNames=pickRandomSaidiNames(3,new Set([myIdent.name,myIdent.nickname]));
  const chosenLen=customLen?normalizeOnlineLength(customLen):normalizeOnlineLength(onlineLengthDraft==='daily'?'full':onlineLengthDraft);
  const demoRoom={
    code:'DEMO',
    scope:'friendly',
    seasonNumber:null,
    lengthMode:chosenLen,
    timerSec:20,
    hostId:myIdent.id,
    status:'playing',
    seats:(()=>{
      const tp=shuffled([0,1,2,3,4,5]);
      return [
        myIdent,
        {kind:'bot',id:'bot_1',name:bNames[0],nickname:bNames[0],botTint:tp[0]},
        {kind:'bot',id:'bot_2',name:bNames[1],nickname:bNames[1],botTint:tp[1]},
        {kind:'bot',id:'bot_3',name:bNames[2],nickname:bNames[2],botTint:tp[2]}
      ];
    })()
  };
  const raw=createOnlineMatch(demoRoom,{
    extraRounds:true,
    streakBonus:state.settings.streakBonus,
    botSpeed:prefs.botSpeed||'1x',
    botDifficulty:prefs.botDifficulty||'balanced'
  },Date.now());
  writeLocalRawMatch('DEMO',raw);
  topQuickModal='';
  activeRoomCode='DEMO';
  onlineUserExited=false;
  onlineSpectating=false;
  onlinePreviewOpen=true;
  onlineSheetOpen=false;
  onlineSettingsOpen=false;
  tryLockLandscape();
  applyIncomingOnlineMatch(redactOnlineMatch(raw,getOnlineSeatToken()),{forceRender:true});
}

function startDailyChallengeMatch(){
  const myIdent=currentOnlineIdentity(true);
  if(!myIdent){
    topQuickModal='';
    notify('سجّل دخولك الأول عشان نتيجتك في التحدي اليومي تتحفظ باسمك!');
    navPage('profile');
    return;
  }
  topQuickModal='';
  const todayKey=currentCairoDateKey();
  const existing=state.dailyChallenges?.[todayKey]?.[myIdent.id];
  if(existing?.locked){
    notify('لعبت تحدي النهاردة بالفعل ('+signed(existing.score)+' نقطة) — راجع لوحة ترتيب اليوم!');
    return;
  }
  const savedDaily=readLocalRawMatch('DAILY');
  if(savedDaily && savedDaily.stage==='playing' && savedDaily.dailyDateKey===todayKey && savedDaily.seats?.[0]?.id===myIdent.id){
    activeRoomCode='DAILY';
    onlineUserExited=false;
    onlineSpectating=false;
    onlinePreviewOpen=true;
    onlineSheetOpen=false;
    onlineSettingsOpen=false;
    tryLockLandscape();
    applyIncomingOnlineMatch(redactOnlineMatch(savedDaily,getOnlineSeatToken()),{forceRender:true});
    return;
  }
  const prefs=readPrefs();
  const seeded=buildDailySeededDeal(todayKey);
  const dailyRoom={
    code:'DAILY',
    matchId:'daily-'+todayKey+'-'+myIdent.id,
    scope:'friendly',
    seasonNumber:null,
    lengthMode:'daily',
    timerSec:20,
    hostId:myIdent.id,
    status:'playing',
    seats:(()=>{
      const sb=pickRandomSaidiNames(3,new Set([myIdent.name,myIdent.nickname]));
      return [
        myIdent,
        {kind:'bot',id:'bot_1',name:sb[0],nickname:sb[0],botTint:1},
        {kind:'bot',id:'bot_2',name:sb[1],nickname:sb[1],botTint:3},
        {kind:'bot',id:'bot_3',name:sb[2],nickname:sb[2],botTint:4}
      ];
    })()
  };
  const raw=createOnlineMatch(dailyRoom,{
    extraRounds:false,
    streakBonus:0,
    botSpeed:prefs.botSpeed||'1x',
    botDifficulty:'balanced',
    dailyDateKey:todayKey,
    seededDeck:seeded.deck,
    seededStarter:seeded.starterSeat
  },Date.now());
  writeLocalRawMatch('DAILY',raw);
  activeRoomCode='DAILY';
  onlineUserExited=false;
  onlineSpectating=false;
  onlinePreviewOpen=true;
  onlineSheetOpen=false;
  onlineSettingsOpen=false;
  tryLockLandscape();
  applyIncomingOnlineMatch(redactOnlineMatch(raw,getOnlineSeatToken()),{forceRender:true});
}

function formatPkRoundMarker(spec,idx){
  if(!spec || spec.kind==='normal')return fmt(idx+1);
  if(spec.kind==='double' || spec.kind==='saeedaDouble')return '×'+fmt(2);
  if(spec.kind==='extra')return '+'+fmt(idx+1);
  if(spec.kind==='color')return ON_SUIT_INFO[spec.suit]?.mark||'•';
  return fmt(idx+1);
}
function formatPkCalMainLabel(spec,idx){
  if(spec?.kind==='extra')return '+'+fmt(idx+1);
  if(spec?.kind==='color')return ON_SUIT_INFO[spec.suit]?.mark||'•';
  return fmt(idx+1);
}

function formatPkSheetCall(spec,round,seatId){
  const c=round?.calls?.[seatId];
  if(!c)return '';
  const lvl=c.riskLevel||(c.role==='risk'?1:0);
  const rBadge=lvl>1?'<b class="r">R'+fmt(lvl)+'</b> ':lvl===1?'<b class="r">R</b> ':'';
  if(c.role==='dash')return '<span class="pk-tag-dash">DASH</span>';
  const suitId=(round?.change && round.changeBy===seatId)?round.changeSuit:(c.suit || (spec?.kind==='color' && !round?.change && ['main','super'].includes(c.role)?spec.suit:''));
  const sInfo=ON_SUIT_INFO[suitId];
  const sMark=sInfo?' <i class="'+(sInfo.warm?'warm':'')+'">'+sInfo.mark+'</i>':'';
  const chg=(round?.change && round.changeBy===seatId)?'<sup class="pk-ch">Ch</sup>':'';
  if(c.role==='with')return rBadge+'<b class="w">W</b> '+fmt(c.bid);
  if(c.role==='main' || c.role==='super')return rBadge+fmt(c.bid)+sMark+chg;
  return rBadge+fmt(c.bid);
}

function ensureBidDefaults(cur,viewerSeat){
  const pKey=cur.roundIndex+':'+cur.phase+':'+(cur.highCall?cur.highCall.bid+cur.highCall.suit:'none');
  if(onlineBidPhaseKey===pKey)return;
  onlineBidPhaseKey=pKey;
  if(cur.phase==='auction'){
    const minStart=cur.change?8:4;
    if(!cur.highCall){
      onlineBidNum=minStart;
      onlineBidSuit=cur.change?(cur.spec.suit==='spades'?'sans':'spades'):'clubs';
    }else{
      let found=false;
      for(let b=Math.max(minStart,cur.highCall.bid);b<=13 && !found;b++){
        for(const s of ['clubs','diamonds','hearts','spades','sans']){
          if(cur.change && s===cur.spec.suit)continue;
          if(isHigherAuctionCall(b,s,cur.highCall)){onlineBidNum=b;onlineBidSuit=s;found=true;break;}
        }
      }
      if(!found){onlineBidNum=13;onlineBidSuit='sans';}
    }
  }else if(cur.phase==='confirm_call' && cur.highCall){
    onlineBidNum=cur.highCall.bid;
    onlineBidSuit=cur.highCall.suit;
  }else if(cur.phase==='tricks_bid'){
    const {allowed}=tricksBidConstraints(cur,viewerSeat);
    onlineBidNum=allowed[0]??0;
  }else if(cur.phase==='color_bid'){
    const isLast=cur.colorPos===3;
    const sumSoFar=cur.rawBids.reduce((a,v)=>a+(v??0),0);
    onlineBidSuit=cur.spec.suit;
    onlineBidNum=(isLast && sumSoFar+2===13)?1:2;
  }
}

function renderCenterPromptModal(match){
  const cur=match.cur;
  if(!cur)return '';
  const vSeat=match.viewerSeat;
  const canAct=vSeat>=0 && !onlineSpectating && !match.seats[vSeat]?.botReplaced;

  if(cur.restartVote){
    const initiatorName=match.seats[cur.restartVote.initiator]?.nickname||'لاعب';
    const myVote=vSeat>=0?cur.restartVote.votes?.[vSeat]:null;
    const btns=(canAct && !myVote)
      ?'<div class="pk-modal-btns"><button type="button" class="pk-btn-yes" data-action="online-vote-restart" data-value="yes"><i>✔</i> موافق</button><button type="button" class="pk-btn-no" data-action="online-vote-restart" data-value="no"><i>✖</i> رفض</button></div>'
      :'<p class="pk-modal-sub">في انتظار تصويت باقي اللعيبة على الترابيزة…</p>';
    return '<div class="pk-center-modal"><div class="pk-modal-title">Restart Round?</div><p class="pk-modal-sub">'+esc(initiatorName)+' طلب إعادة توزيع الراوند (لازم موافقة الكل)</p>'+btns+'</div>';
  }

  if(cur.phase==='vote_double' || cur.phase==='vote_replay'){
    const myChoice=vSeat>=0?cur.votes?.[vSeat]:'';
    const remAfter=Math.max(0,(match.plan?.length??0)-(match.rounds?.length??0)-1);
    const totalPool=cur.voteTotalPool || (cur.voteOptions?.[0]?String(cur.voteOptions[0]).split('-').reduce((a,x)=>a+(Number(x)||0),0):2);
    const replayLabels={immediate:'إعادة اللون فورًا ×'+fmt(4),'next-color':'إعادة ×'+fmt(2)+' واللون الجاي ×'+fmt(2),extra:'إعادة ×'+fmt(2)+' ومزايدة إضافية ×'+fmt(2)};
    const labelFor=k=>cur.phase==='vote_double'
      ?(formatDoubleChoiceLabel(k,totalPool,remAfter)||k)
      :(replayLabels[k]||k);
    const voteCounts={};
    for(const ch of Object.values(cur.votes||{}))voteCounts[ch]=(voteCounts[ch]||0)+1;
    const heading=cur.phase==='vote_double'
      ?('توزيع '+fmt(totalPool)+' دبلات متراكمة (فوت الأغلبية)')
      :'إعادة لون الصعايدة (فوت الأغلبية)';
    const tieNote=cur.voteTieCount>0
      ?'<div class="pk-tie-warn">'+svgIcon('warning',16)+' <span>الفوت اللي فات خلص بتعادل ('+fmt(cur.voteTieCount)+') — حد يغيّر رأيه عشان الفوت يتحسم!</span></div>'
      :'<small class="pk-vote-sub">أكتر اختيار ياخد أصوات هو اللي هيكسب · لو طلع تعادل الفوت هيتعاد</small>';
    const optBtns=cur.voteOptions.map(k=>{
      const cnt=voteCounts[k]||0;
      const cntPill=cnt>0?' <span class="pk-vote-cnt">'+fmt(cnt)+' صوت</span>':'';
      return '<button type="button" class="pk-vote-opt'+(myChoice===k?' is-picked':'')+'" data-action="online-vote-decision" data-value="'+k+'"'+(canAct?'':' disabled')+'><span>'+esc(labelFor(k))+'</span>'+cntPill+'</button>';
    }).join('');
    return '<div class="pk-center-modal is-wide-modal"><div class="pk-modal-title">'+heading+'</div>'+tieNote+'<div class="pk-vote-list">'+optBtns+'</div></div>';
  }

  if(cur.phase==='dash_prompt' || cur.phase==='change_dash_prompt'){
    if(!canAct){
      return '<div class="pk-center-pill">مرحلة Dash Call…</div>';
    }
    if(cur.dashAnswers[vSeat]!==null){
      return '<div class="pk-center-pill">'+(cur.pendingChange?.seat===vSeat?'تم تسجيل الـ Change (مخفي) · في انتظار رد الباقيين على Dash Call…':'تم اختيارك · في انتظار باقي الترابيزة…')+'</div>';
    }
    const sub=cur.phase==='change_dash_prompt'?'<p class="pk-modal-sub">فيه لاعب طلب Change — تحب تطلب Dash Call قبل كشف الكول؟</p>':'';
    return '<div class="pk-center-modal pk-dash-modal"><div class="pk-modal-title" dir="ltr">Dash Call?</div>'+sub+
      '<div class="pk-modal-btns" dir="ltr">'+
        '<button type="button" class="pk-btn-yes" data-action="online-dash" data-value="yes"><span class="pk-ic-yes">✔</span> Yes</button>'+
        '<button type="button" class="pk-btn-no" data-action="online-dash" data-value="no"><span class="pk-ic-no">✖</span> No</button>'+
      '</div></div>';
  }

  if(cur.phase==='auction'){
    if(!canAct || cur.turnSeat!==vSeat){
      const who=formatSeatDisplayName(match.seats[cur.turnSeat])||'اللاعب';
      const hc=cur.highCall?(' · أعلى كول: '+fmt(cur.highCall.bid)+' '+(ON_SUIT_INFO[cur.highCall.suit]?.mark||'')):'';
      return '<div class="pk-center-pill">دور المزايدة عند '+esc(who)+hc+'</div>';
    }
    ensureBidDefaults(cur,vSeat);
    const dashCnt=cur.dashed.filter(Boolean).length;
    const minReq=cur.change?8:4;
    const numValid=n=>{
      if(n<minReq || n>13)return false;
      if(dashCnt===3 && n===13)return false;
      return ON_SUITS.some(s=>(!cur.change || s!==cur.spec.suit) && isHigherAuctionCall(n,s,cur.highCall));
    };
    if(!numValid(onlineBidNum)){
      const firstOk=Array.from({length:14},(_,i)=>i).find(numValid);
      if(firstOk!==undefined)onlineBidNum=firstOk;
    }
    const suitValid=s=>(!cur.change || s!==cur.spec.suit) && isHigherAuctionCall(onlineBidNum,s,cur.highCall);
    if(!suitValid(onlineBidSuit)){
      const firstSuit=['clubs','diamonds','hearts','spades','sans'].find(suitValid);
      if(firstSuit)onlineBidSuit=firstSuit;
    }
    const row1=[0,1,2,3,4,5,6].map(n=>'<button type="button" class="pk-num-btn'+(onlineBidNum===n?' is-sel':'')+'" data-action="online-pick-num" data-value="'+n+'"'+(numValid(n)?'':' disabled')+'>'+fmt(n)+'</button>').join('');
    const row2=[7,8,9,10,11,12,13].map(n=>'<button type="button" class="pk-num-btn'+(onlineBidNum===n?' is-sel':'')+'" data-action="online-pick-num" data-value="'+n+'"'+(numValid(n)?'':' disabled')+'>'+fmt(n)+'</button>').join('');
    const suitRow=ON_SUITS.map(s=>{
      const info=ON_SUIT_INFO[s],ok=suitValid(s);
      return '<button type="button" class="pk-suit-btn'+(info.warm?' warm':'')+(onlineBidSuit===s?' is-sel':'')+'" data-action="online-pick-suit" data-value="'+s+'"'+(ok?'':' disabled')+'>'+pkSuitSvg(s,'pk-bid-suit-svg',false)+'</button>';
    }).join('');
    const isLeaderTurn=cur.highCall?.seat===vSeat;
    const canCallNow=numValid(onlineBidNum) && suitValid(onlineBidSuit);
    const withBtn=(!isLeaderTurn && cur.highCall)?'<button type="button" class="pk-act-with" data-action="online-auction-with">ويز ('+fmt(cur.highCall.bid)+')</button>':'';
    const passBtn=isLeaderTurn
      ?'<button type="button" class="pk-act-pass" data-action="online-auction-hold">تثبيت '+fmt(cur.highCall.bid)+(ON_SUIT_INFO[cur.highCall.suit]?.mark||'')+'</button>'
      :'<button type="button" class="pk-act-pass" data-action="online-auction-pass">PASS</button>';
    return '<div class="pk-bid-pad" dir="ltr">'+
      '<div class="pk-num-row">'+row1+'</div>'+
      '<div class="pk-num-row">'+row2+'</div>'+
      '<div class="pk-suit-row">'+suitRow+'</div>'+
      '<div class="pk-act-row">'+passBtn+withBtn+'<button type="button" class="pk-act-call" data-action="online-auction-call"'+(canCallNow?'':' disabled')+'>كول</button></div>'+
    '</div>';
  }

  if(cur.phase==='confirm_call'){
    if(!canAct || cur.turnSeat!==vSeat){
      const who=formatSeatDisplayName(match.seats[cur.turnSeat])||'صاحب الكول';
      return '<div class="pk-center-pill">'+esc(who)+' بيأكد الكول النهائي…</div>';
    }
    ensureBidDefaults(cur,vSeat);
    const hc=cur.highCall;
    const dashCnt=cur.dashed.filter(Boolean).length;
    const numOk=n=>n>=hc.bid && n<=13 && !(dashCnt===3 && n===13);
    if(!numOk(onlineBidNum))onlineBidNum=hc.bid;
    const suitOk=s=>(!cur.change || s!==cur.spec.suit) && (onlineBidNum>hc.bid || ON_SUIT_INFO[s].rank>=ON_SUIT_INFO[hc.suit].rank);
    if(!suitOk(onlineBidSuit))onlineBidSuit=hc.suit;
    const row1=[0,1,2,3,4,5,6].map(n=>'<button type="button" class="pk-num-btn'+(onlineBidNum===n?' is-sel':'')+'" data-action="online-pick-num" data-value="'+n+'"'+(numOk(n)?'':' disabled')+'>'+fmt(n)+'</button>').join('');
    const row2=[7,8,9,10,11,12,13].map(n=>'<button type="button" class="pk-num-btn'+(onlineBidNum===n?' is-sel':'')+'" data-action="online-pick-num" data-value="'+n+'"'+(numOk(n)?'':' disabled')+'>'+fmt(n)+'</button>').join('');
    const suitRow=ON_SUITS.map(s=>{
      const info=ON_SUIT_INFO[s],ok=suitOk(s);
      return '<button type="button" class="pk-suit-btn'+(info.warm?' warm':'')+(onlineBidSuit===s?' is-sel':'')+'" data-action="online-pick-suit" data-value="'+s+'"'+(ok?'':' disabled')+'>'+pkSuitSvg(s,'pk-bid-suit-svg',false)+'</button>';
    }).join('');
    return '<div class="pk-bid-pad" dir="ltr">'+
      '<div class="pk-num-row">'+row1+'</div>'+
      '<div class="pk-num-row">'+row2+'</div>'+
      '<div class="pk-suit-row">'+suitRow+'</div>'+
      '<div class="pk-act-row is-single"><button type="button" class="pk-act-call" data-action="online-confirm-call">CONFIRM</button></div>'+
    '</div>';
  }

  if(cur.phase==='tricks_bid'){
    if(!canAct || cur.turnSeat!==vSeat){
      const who=formatSeatDisplayName(match.seats[cur.turnSeat])||'اللاعب';
      return '<div class="pk-center-pill">'+esc(who)+' بيطلب لمّاته…</div>';
    }
    ensureBidDefaults(cur,vSeat);
    const {allowed,forbidden,isLast,hasWith,sumSoFar,callerBid}=tricksBidConstraints(cur,vSeat);
    if(!allowed.includes(onlineBidNum))onlineBidNum=allowed[0]??0;
    const diff=sumSoFar+onlineBidNum-13;
    const riskPreview=(isLast && diff!==0 && Math.abs(diff)%2===0)?' · <b class="pk-preview-r">ريسك ×'+fmt(Math.abs(diff)/2)+'</b>':'';
    const withPreview=(hasWith || onlineBidNum===callerBid)?' · <b class="pk-preview-w">ويز</b>':'';
    const diffPreview=isLast?' · الراوند <b dir="ltr">'+signed(diff)+'</b>':'';
    const sMark=ON_SUIT_INFO[cur.trumpSuit]?.mark||'';
    const row1=[0,1,2,3,4,5,6].map(n=>{
      const ok=allowed.includes(n),forb=isLast && n===forbidden;
      return '<button type="button" class="pk-num-btn'+(onlineBidNum===n?' is-sel':'')+(forb?' is-forb':'')+'" data-action="online-pick-num" data-value="'+n+'"'+(ok?'':' disabled')+'>'+fmt(n)+'</button>';
    }).join('');
    const row2=[7,8,9,10,11,12,13].map(n=>{
      const ok=allowed.includes(n),forb=isLast && n===forbidden;
      return '<button type="button" class="pk-num-btn'+(onlineBidNum===n?' is-sel':'')+(forb?' is-forb':'')+'" data-action="online-pick-num" data-value="'+n+'"'+(ok?'':' disabled')+'>'+fmt(n)+'</button>';
    }).join('');
    return '<div class="pk-bid-pad" dir="ltr">'+
      '<div class="pk-pad-note" dir="rtl">الكول '+fmt(callerBid)+' '+sMark+withPreview+riskPreview+diffPreview+'</div>'+
      '<div class="pk-num-row">'+row1+'</div>'+
      '<div class="pk-num-row">'+row2+'</div>'+
      '<div class="pk-act-row is-single"><button type="button" class="pk-act-call" data-action="online-pick-tricks">تأكيد ('+fmt(onlineBidNum)+')</button></div>'+
    '</div>';
  }

  if(cur.phase==='color_bid'){
    if(!canAct || cur.turnSeat!==vSeat){
      const who=formatSeatDisplayName(match.seats[cur.turnSeat])||'اللاعب';
      const fMark=ON_SUIT_INFO[cur.spec.suit]?.mark||'';
      return '<div class="pk-center-pill">راوندات الألوان ('+fMark+') · الدور على '+esc(who)+'</div>';
    }
    ensureBidDefaults(cur,vSeat);
    const isLast=cur.colorPos===3;
    const sumSoFar=cur.rawBids.reduce((a,v)=>a+(v??0),0);
    const canUnlockChange=!cur.spec.saeedaReplay && onlineBidNum>=8;
    if(!canUnlockChange)onlineBidSuit=cur.spec.suit;
    const isChanging=canUnlockChange && onlineBidSuit!==cur.spec.suit;
    const forbidden=(!isChanging && isLast)?(13-sumSoFar):-1;
    if(onlineBidNum===forbidden)onlineBidNum=onlineBidNum>0?onlineBidNum-1:onlineBidNum+1;

    const row1=[0,1,2,3,4,5,6].map(n=>{
      const forb=isLast && n===13-sumSoFar;
      return '<button type="button" class="pk-num-btn'+(onlineBidNum===n?' is-sel':'')+(forb?' is-forb':'')+'" data-action="online-pick-num" data-value="'+n+'"'+(forb?' disabled':'')+'>'+fmt(n)+'</button>';
    }).join('');
    const row2=[7,8,9,10,11,12,13].map(n=>{
      const forb=(!canUnlockChange || onlineBidSuit===cur.spec.suit) && isLast && n===13-sumSoFar && n<8;
      return '<button type="button" class="pk-num-btn'+(onlineBidNum===n?' is-sel':'')+(forb?' is-forb':'')+'" data-action="online-pick-num" data-value="'+n+'"'+(forb?' disabled':'')+'>'+fmt(n)+'</button>';
    }).join('');
    const suitRow=ON_SUITS.map(s=>{
      const info=ON_SUIT_INFO[s];
      const unlocked=s===cur.spec.suit || canUnlockChange;
      return '<button type="button" class="pk-suit-btn'+(info.warm?' warm':'')+(onlineBidSuit===s?' is-sel':'')+(!unlocked?' is-locked-suit':'')+'" data-action="online-pick-suit" data-value="'+s+'"'+(unlocked?'':' disabled')+'>'+pkSuitSvg(s,'pk-bid-suit-svg',false)+'</button>';
    }).join('');
    const blockSame13=!isChanging && isLast && (sumSoFar+onlineBidNum===13);
    const colorBtnLbl=isChanging?('CHANGE ('+fmt(onlineBidNum)+' '+(ON_SUIT_INFO[onlineBidSuit]?.mark||'')+')'):'كول';
    return '<div class="pk-bid-pad" dir="ltr">'+
      '<div class="pk-num-row">'+row1+'</div>'+
      '<div class="pk-num-row">'+row2+'</div>'+
      '<div class="pk-suit-row">'+suitRow+'</div>'+
      '<div class="pk-act-row is-single"><button type="button" class="pk-act-call" data-action="online-color-pick"'+(blockSame13?' disabled':'')+'>'+colorBtnLbl+'</button></div>'+
    '</div>';
  }

  return '';
}

function renderLiveOnlineTable(match){
  const prefsNow=readPrefs();
  const {fourCol_raw,sortAsc_raw}=(()=>{const c=currentTableCardPrefs();return {fourCol_raw:c.fourColor,sortAsc_raw:c.sortAsc};})();
  const fourCol=fourCol_raw, sortAsc=sortAsc_raw;
  const cur=match.cur;
  const vSeat=match.viewerSeat>=0?match.viewerSeat:0;
  const rotIdx=[0,1,2,3].map(off=>(vSeat+off)%4);
  const nowClient=Date.now()+onlineClockOffset;

  const myIdent=currentOnlineIdentity(match.scope==='friendly');
  const myClaimableSeat=myIdent?match.seats.findIndex(s=>s.kind!=='bot' && s.id===myIdent.id):-1;
  const showRejoinBtn=!onlineSpectating && myClaimableSeat>=0 && (match.viewerSeat!==myClaimableSeat || match.seats[myClaimableSeat]?.botReplaced);

  if(match.stage==='done'){
    if(match.dailyDateKey){
      const board=dailyBoardForDate(state,match.dailyDateKey);
      const mySc=match.totals[vSeat]??0;
      const rowsHtml=board.slice(0,5).map((e,idx)=>
        '<div class="pk-done-row'+(e.playerId===myIdent?.id?' is-me-podium':'')+'"><span class="seat-num">'+fmt(idx+1)+'</span><strong>'+esc(e.nickname||e.name)+'</strong><span>'+esc(formatDailyCallBrief(e))+'</span><b dir="ltr">'+signed(e.score)+'</b></div>'
      ).join('') || ('<div class="pk-done-row"><span class="seat-num">'+fmt(1)+'</span><strong>'+esc(formatSeatDisplayName(match.seats[vSeat]))+'</strong><span>متصدّر اليوم</span><b dir="ltr">'+signed(mySc)+'</b></div>');
      return '<div class="pk-live-overlay'+(onlineForceLandscape?' force-landscape':'')+'" id="pk-live-overlay"><div class="pk-rotator"><div class="pk-table-viewport">'+
        '<div class="pk-center-modal is-wide-modal pk-podium-modal"><div class="pk-modal-title">'+svgIcon('crown',22)+' <span>نتيجة التحدي اليومي ('+esc(match.dailyDateKey)+')</span></div>'+
        '<p class="pk-studio-headline">سكورك النهاردة: <strong dir="ltr">'+signed(mySc)+'</strong> · أعلى سكور بين اللي لعبوا النهاردة بيكسب اليوم!</p>'+
        '<div class="pk-done-list">'+rowsHtml+'</div>'+
        '<div class="pk-modal-btns"><button type="button" class="pk-btn-yes" data-action="close-online-preview">قفل والرجوع</button></div></div>'+
      '</div></div></div>';
    }
    const orderIds=match.finalOrder||match.seats.map(s=>s.id);
    const hl=match.completedGame?computeMatchHighlightsSummary(match.completedGame,match.seats):null;
    const commLines=match.completedGame?matchCommentary(match.completedGame):[];
    const kingLine=commLines?.[0]?.lines?.[0]||'';
    const podiumHtml=orderIds.map((pid,place)=>{
      const sIdx=match.seats.findIndex(s=>s.id===pid);
      const st=match.seats[sIdx]||{name:pid,nickname:pid,kind:'guest'};
      const sc=match.totals[sIdx]??0;
      const rWins=hl?.winsCount?.[sIdx];
      const aw=match.exhibition
        ?(rWins!==undefined?'<span class="chip">'+fmt(rWins)+' راوند</span>':'')
        :('<span class="chip gold">'+signed([3,1,0,-1][place])+' دوري</span>');
      return '<div class="pk-done-row place-row-'+place+'"><span class="seat-num">'+(place===0?svgIcon('crown',14):fmt(place+1))+'</span><strong>'+esc(formatSeatDisplayName(st))+'</strong><span>'+placementNames[place]+'</span>'+aw+'<b dir="ltr">'+fmt(sc)+'</b></div>';
    }).join('');
    const mvpStrip=hl?.biggestSwing
      ?'<div class="pk-mvp-strip"><span>'+svgIcon('bolt',14)+' أقوى نقلة: <strong>'+esc(hl.biggestSwing.name)+'</strong> (<b dir="ltr">'+signed(hl.biggestSwing.delta)+'</b> · ر'+fmt(hl.biggestSwing.roundNum)+')</span>'+(hl.mostRoundsSeat?.wins?'<span>'+svgIcon('flame',14)+' أكتر راوندات: <strong>'+esc(hl.mostRoundsSeat.name)+'</strong> ('+fmt(hl.mostRoundsSeat.wins)+')</span>':'')+'</div>'
      :'';
    const studioQuote=kingLine?'<p class="pk-studio-headline">'+svgIcon('sparkle',14)+' <span>'+esc(kingLine)+'</span></p>':'';
    const canRematch=!onlineSpectating && (match.code==='DEMO' || match.viewerSeat>=0 || myClaimableSeat>=0);
    const rematchBtn=canRematch?'<button type="button" class="pk-btn-rematch" data-action="online-rematch">'+svgIcon('cycle',18)+'<span>بولة كمان بنفس القعدة</span></button>':'';
    const sharePosterBtn=((match.code!=='DEMO' && match.code!=='DAILY') && match.completedGame)?'<button type="button" class="pk-btn-poster" data-action="share-game" data-id="'+esc(match.id)+'">'+svgIcon('share',16)+'<span>بوستر النتيجة</span></button>':'';
    const detailBtn=match.code==='DEMO'?'':'<a class="pk-btn-yes" href="#detail/'+esc(match.id)+'">ورقة السكور واللقطات</a>';
    return '<div class="pk-live-overlay'+(onlineForceLandscape?' force-landscape':'')+'" id="pk-live-overlay"><div class="pk-rotator"><div class="pk-table-viewport">'+
      '<div class="pk-center-modal is-wide-modal pk-podium-modal"><div class="pk-modal-title">'+svgIcon('trophy',22)+' <span>منصّة التتويج · انتهت البولة</span></div>'+
      studioQuote+mvpStrip+'<div class="pk-done-list">'+podiumHtml+'</div>'+
      rematchBtn+
      '<div class="pk-modal-btns">'+sharePosterBtn+detailBtn+'<button type="button" class="pk-btn-no" data-action="close-online-preview">رجوع للوبي</button></div></div>'+
    '</div></div></div>';
  }

  const calMainLabel=formatPkCalMainLabel(cur?.spec,cur?.roundIndex??match.rounds.length);
  const liveFactor=cur?.liveFactor??1;
  const tSuitInfo=cur?.trumpSuit?ON_SUIT_INFO[cur.trumpSuit]:null;
  const hasLockedCalls=cur && cur.calls.every(Boolean);
  const diffVal=hasLockedCalls?(cur.totalBid-13):null;
  const diffStr=diffVal!==null?signed(diffVal):'';

  const posForSeat=seatIdx=>{
    const rel=(seatIdx-vSeat+4)%4;
    return rel===0?'lt-s':rel===1?'lt-e':rel===2?'lt-n':'lt-w';
  };
  let lastTrickHtml='';
  if(cur?.lastTrick?.length===4){
    lastTrickHtml=cur.lastTrick.map((entry,ltOrder)=>{
      const pc=parseCard(entry.card);
      const isAce=pc.rank===14;
      return '<span class="lt-card suit-'+pc.suit+' '+posForSeat(entry.seat)+(pc.warm?' warm':'')+(isAce?' is-ace':'')+'" data-card-face style="z-index:'+(2+ltOrder)+'">'+
        '<span class="lt-idx"><b>'+pc.label+'</b>'+pkSuitSvg(pc.suit,'lt-mini-suit',false)+'</span>'+
        '<span class="lt-center">'+pkSuitSvg(pc.suit,'lt-big-suit',isAce)+'</span>'+
        '<span class="lt-idx-br"><b>'+pc.label+'</b>'+pkSuitSvg(pc.suit,'lt-mini-suit',false)+'</span>'+
      '</span>';
    }).join('');
  }else{
    const myBackId=currentActiveCardBackId();
    lastTrickHtml=['lt-n','lt-w','lt-e','lt-s'].map((pos,bi)=>'<span class="lt-card is-back '+pos+'">'+renderBolaCardBackSvg(myBackId,'bola-card-back-svg','lt'+bi)+'</span>').join('');
  }

  const nowAnim=Date.now();
  const displayTrick=(onlinePlayback.active && Array.isArray(onlinePlayback.trickOverride))?onlinePlayback.trickOverride:(cur?.trick||[]);
  const remPauseMs=(cur?.trickPauseUntil>0)?(cur.trickPauseUntil-nowClient):0;
  const inFinalSweep=(cur?.trickPauseUntil>0 && cur?.trickWinnerSeat>=0 && remPauseMs<=315);
  const centerTrickHtml=displayTrick.map((entry,playOrder)=>{
    const pc=parseCard(entry.card);
    const isAce=pc.rank===14;
    const rel=(entry.seat-vSeat+4)%4;
    const slotCls=rel===0?'ct-s':rel===1?'ct-e':rel===2?'ct-n':'ct-w';
    const isWin=cur?.trickPauseUntil>0 && cur.trickWinnerSeat===entry.seat;
    let sweepCls='';
    if(inFinalSweep){
      const winRel=(cur.trickWinnerSeat-vSeat+4)%4;
      sweepCls=winRel===0?' is-sweeping-tl':winRel===1?' is-sweeping-mr':winRel===2?' is-sweeping-tc':' is-sweeping-bl';
    }
    let animCls='', animVars='';
    if(!sweepCls && onlineThrowCard && onlineThrowCard.card===entry.card){
      const elapsed=Math.max(0,nowAnim-onlineThrowCard.startedAt);
      if(elapsed<onlineThrowCard.dur){
        animCls=' is-throwing';
        animVars=';--throw-dx:'+onlineThrowCard.dx+';--throw-dy:'+onlineThrowCard.dy+';--throw-rot:'+onlineThrowCard.rot+';animation-delay:-'+elapsed+'ms';
      }
    }
    return '<div class="pk-played-card suit-'+pc.suit+' '+slotCls+(pc.warm?' warm':'')+(isAce?' is-ace':'')+(isWin?' is-trick-winner':'')+animCls+sweepCls+'" data-played-card="'+pc.code+'" data-card-face style="z-index:'+(10+playOrder)+animVars+'">'+
      '<span class="pk-pc-idx"><b>'+pc.label+'</b>'+pkSuitSvg(pc.suit,'pk-pc-mini-suit',false)+'</span>'+
      '<span class="pk-pc-center">'+pkSuitSvg(pc.suit,'pk-pc-big-suit',isAce)+'</span>'+
      '<span class="pk-pc-idx-br"><b>'+pc.label+'</b>'+pkSuitSvg(pc.suit,'pk-pc-mini-suit',false)+'</span>'+
    '</div>';
  }).join('');

  const pkCallFlag=role=>{
    if(role==='with')return '<span class="call-flag">'+icon('cards',12)+'ويز</span>';
    if(role==='super')return '<span class="call-flag">'+icon('cards',12)+'سوبر</span>';
    if(role==='main')return '<span class="call-flag">'+icon('cards',12)+'كول</span>';
    return '';
  };
  const pkDashFlag=role=>role==='dash'?'<span class="dash-flag">'+icon('minus',12)+'داش</span>':'';
  const pkRiskFlag=(lvl,force=false)=>lvl>0?'<span class="risk-flag">'+icon('flag',12)+'ريسك ×'+fmt(lvl)+'</span>':(force?'<span class="risk-flag">'+icon('flag',12)+'ريسك</span>':'');
  const pkAvoidFlag=on=>on?'<span class="avoid-flag">'+icon('warning',12)+'أفويد</span>':'';

  const isRealRoom=Boolean(match.code && (match.code!=='DEMO' && match.code!=='DAILY'));
  const renderSeatHud=(actualIdx,posCls,isMe=false)=>{
    const s=match.seats[actualIdx];
    const call=cur?.calls?.[actualIdx];
    const isSummary=cur?.phase==='round_summary' && cur.summary;
    const isTurn=!isSummary && !cur?.restartVote && (
      (cur?.turnSeat===actualIdx) ||
      ((cur?.phase==='dash_prompt' || cur?.phase==='change_dash_prompt') && cur.dashAnswers[actualIdx]===null)
    );
    const remSec=isTurn && cur?.deadline?Math.max(0,Math.ceil((cur.deadline-nowClient)/1000)):0;
    const bubble=isTurn?'<span class="pk-timer-bubble'+(remSec>0 && remSec<=5?' is-urgent':'')+'" data-pk-deadline="'+(cur?.deadline||0)+'" data-pk-my-turn="'+(isMe?'1':'0')+'">'+fmt(remSec)+'</span>':'';

    const hasAvoid=Boolean(cur?.avoidDealt?.[actualIdx]);
    const isColorRiskPre=!call && cur?.spec?.kind==='color' && !cur?.change && cur?.colorOrder?.[3]===actualIdx;
    const isFiller=!match.exhibition && Array.isArray(match.leaguePlayers) && match.leaguePlayers.length>0 && !match.leaguePlayers.includes(s.id);
    const onlyBadge=(isSummary && cur.summary?.onlyOutcome?.playerId===s.id)
      ?'<span class="only-outcome '+(cur.summary.onlyOutcome.type==='onlyWin'?'positive':'negative')+'" lang="en" dir="ltr">'+(cur.summary.onlyOutcome.type==='onlyWin'?'Only Win':'Only Lose')+'</span>'
      :'';

    let role='', rLvl=0, statHtml='', flagsHtml='';
    if(call){
      role=call.role||'normal';
      rLvl=call.riskLevel||(role==='risk'?1:0);
      const inPlay=cur.phase==='playing' || isSummary;
      const won=cur.tricksWon[actualIdx]??0;
      const target=role==='dash'?0:call.bid;
      const stateCls=inPlay?(won===target?' is-made':won>target?' is-busted':' is-hunting'):'';
      const toneCls=['main','super','with'].includes(role)?'has-call':role==='dash'?'has-dash':rLvl>0?'has-risk':'tone-norm';
      const tricksHtml=inPlay
        ?'<span class="pk-tr-won">'+fmt(won)+'</span><i class="pk-tr-sep">/</i><span class="pk-tr-bid">'+fmt(target)+'</span>'
        :'<span class="pk-tr-bid">'+(role==='dash'?fmt(0):fmt(call.bid)+(call.suit?' '+(ON_SUIT_INFO[call.suit]?.mark||''):''))+'</span>';
      flagsHtml=pkCallFlag(role)+pkDashFlag(role)+pkRiskFlag(rLvl,false)+pkAvoidFlag(hasAvoid);
      statHtml='<div class="pk-tricks-plaque '+toneCls+stateCls+'">'+
        '<div class="pk-tricks-nums" dir="ltr">'+tricksHtml+'</div>'+
        (flagsHtml?'<div class="pk-present-flags" dir="rtl">'+flagsHtml+'</div>':'')+
      '</div>';
    }else if(cur?.phase==='auction' || cur?.phase==='confirm_call'){
      if(cur.dashed[actualIdx]){
        role='dash';
        flagsHtml=pkDashFlag('dash')+pkAvoidFlag(hasAvoid);
        statHtml='<div class="pk-tricks-plaque has-dash"><div class="pk-present-flags" dir="rtl">'+flagsHtml+'</div></div>';
      }else if(cur.highCall?.seat===actualIdx){
        role=cur.highCall.bid>=8?'super':'main';
        const hSuit=ON_SUIT_INFO[cur.highCall.suit];
        flagsHtml=pkCallFlag(role)+pkAvoidFlag(hasAvoid);
        statHtml='<div class="pk-tricks-plaque has-call"><div class="pk-tricks-nums" dir="ltr"><span class="pk-tr-won">'+fmt(cur.highCall.bid)+'</span>'+(hSuit?' <em class="'+(hSuit.warm?'warm':'')+'">'+hSuit.mark+'</em>':'')+'</div><div class="pk-present-flags" dir="rtl">'+flagsHtml+'</div></div>';
      }else if(cur.withJoin[actualIdx]){
        role='with';
        flagsHtml=pkCallFlag('with')+pkAvoidFlag(hasAvoid);
        statHtml='<div class="pk-tricks-plaque has-call"><div class="pk-tricks-nums" dir="ltr"><span class="pk-tr-won">'+fmt(cur.withJoin[actualIdx].minBid)+'</span></div><div class="pk-present-flags" dir="rtl">'+flagsHtml+'</div></div>';
      }else if(cur.passed[actualIdx]){
        flagsHtml='<span class="pk-pass-chip">PASS</span>'+pkAvoidFlag(hasAvoid);
        statHtml='<div class="pk-tricks-plaque tone-norm"><div class="pk-present-flags" dir="rtl">'+flagsHtml+'</div></div>';
      }else if(hasAvoid){
        flagsHtml=pkAvoidFlag(true);
        statHtml='<div class="pk-present-flags" dir="rtl">'+flagsHtml+'</div>';
      }
    }else if(cur?.phase==='color_bid'){
      if(cur.rawBids[actualIdx]!==null){
        flagsHtml=pkRiskFlag(0,isColorRiskPre)+pkAvoidFlag(hasAvoid);
        statHtml='<div class="pk-tricks-plaque'+(isColorRiskPre?' has-risk':' tone-norm')+'"><div class="pk-tricks-nums" dir="ltr"><span class="pk-tr-won">'+fmt(cur.rawBids[actualIdx])+'</span></div>'+(flagsHtml?'<div class="pk-present-flags" dir="rtl">'+flagsHtml+'</div>':'')+'</div>';
      }else if(isColorRiskPre || hasAvoid){
        flagsHtml=pkRiskFlag(0,isColorRiskPre)+pkAvoidFlag(hasAvoid);
        statHtml='<div class="pk-present-flags" dir="rtl">'+flagsHtml+'</div>';
      }
    }else if(hasAvoid){
      flagsHtml=pkAvoidFlag(true);
      statHtml='<div class="pk-present-flags" dir="rtl">'+flagsHtml+'</div>';
    }

    const seatStateCls=(['main','super','with'].includes(role)?' has-call':'')+(role==='dash'?' has-dash':'')+((rLvl>0||isColorRiskPre)?' has-risk':'')+(hasAvoid?' has-avoid':'');
    const avHtml=(s.kind==='bot' || s.botReplaced)
      ?botAvatarHtml(s.botTint??actualIdx)
      :(s.kind==='member'?avatar(s.id):'<span class="avatar">ض</span>');

    let dialOverlay='';
    if(isSummary){
      const delta=cur.summary.deltas[actualIdx]??0;
      const valShown=onlineDialValues?onlineDialValues[actualIdx]:cur.summary.newTotals[actualIdx];
      const bigDrama=(cur.summary.factor>=4 || cur.summary.onlyOutcome?.playerId===s.id)?' is-mega-pop':'';
      dialOverlay='<div class="pk-dial-overlay '+(delta>=0?'is-gain':'is-drop')+bigDrama+'"><b data-pk-dial="'+actualIdx+'">'+fmt(valShown)+'</b><small dir="ltr">'+signed(delta)+'</small></div>';
    }

    const totalShown=match.totals[actualIdx]??0;
    const isHolder2C=match.colorRiskHolder===actualIdx && cur?.spec?.kind==='color';
    const fillerHtml=isFiller?'<span class="filler-flag">كمالة عدد</span>':'';
    const activeBanter=(!prefsNow.muteBanter && match.banter?.[actualIdx] && match.banter[actualIdx].until>nowClient)?match.banter[actualIdx]:null;
    const banterBubble=activeBanter
      ?(activeBanter.isEmoji
        ?'<div class="pk-banter-bubble is-emoji" aria-label="'+esc(activeBanter.text)+'">'+(banterStickerSvg(activeBanter.key)||svgIcon('sparkle',24))+'</div>'
        :'<div class="pk-banter-bubble" dir="rtl">'+(activeBanter.icon?svgIcon(activeBanter.icon,14):'')+'<span>'+esc(activeBanter.text)+'</span></div>')
      :'';
    const dispNick=formatSeatDisplayName(s);
    const keepHandle=s.kind!=='bot' && !SAIDI_BOT_NAMES.includes(s.nickname) && !/^BOT\s*\d+$/i.test(String(s.nickname||''));
    const presState=s.presence||(s.kind==='bot'||s.botReplaced?'bot':'online');
    const presDot=(isRealRoom && presState!=='bot')
      ?'<span class="pk-presence-dot is-'+presState+'" title="'+(presState==='online'?'متصل لايف':presState==='idle'?'في الخلفية':'الشبكة ضعيفة')+'"></span>'
      :'';
    const bf=onlinePlayback.bidFlash?.[actualIdx];
    const bidFlashPill=(!activeBanter && bf && bf.until>Date.now())
      ?'<div class="pk-bid-flash" dir="ltr">'+esc(bf.label)+'</div>'
      :'';
    return '<div class="pk-seat '+posCls+(isMe?' is-me-seat':'')+(isTurn?' is-active-turn':'')+seatStateCls+'">'+
      '<div class="pk-seat-main">'+
        '<div class="pk-avatar-box'+(isSummary?' is-dimmed':'')+'">'+avHtml+presDot+dialOverlay+bubble+banterBubble+bidFlashPill+(isHolder2C?'<span class="pk-2c-chip" title="صاحب الـ ٢ تريفل">'+fmt(2)+'♣</span>':'')+'</div>'+
        (statHtml||onlyBadge||fillerHtml?'<div class="pk-seat-side">'+statHtml+onlyBadge+fillerHtml+'</div>':'')+
      '</div>'+
      '<div class="pk-name-line"><bdi dir="ltr"'+(keepHandle?' data-keep-digits':'')+'>'+esc(dispNick)+'</bdi> <span>('+fmt(totalShown)+')</span></div>'+
    '</div>';
  };

  const sheetOrder=[0,1,2,3];
  const sheetHeaders=sheetOrder.map(i=>{
    const st=match.seats[i];
    const keepH=st.kind!=='bot' && !/^BOT\s*\d+$/i.test(String(st.nickname||''));
    return '<th colspan="2"'+(i===vSeat?' class="is-me-col"':'')+'><bdi dir="ltr"'+(keepH?' data-keep-digits':'')+'>'+esc(formatSeatDisplayName(st))+'</bdi></th>';
  }).join('');
  const running=[0,0,0,0];
  const totalPlanLen=Math.max(match.plan.length,match.rounds.length);
  const sheetRows=Array.from({length:totalPlanLen},(_,rIdx)=>{
    const rec=match.rounds[rIdx]||null;
    const sp=rec?.spec||match.plan[rIdx]||{kind:'normal'};
    const rMark=formatPkRoundMarker(sp,rIdx);
    const starterIdx=sp.kind==='color'?(match.colorRiskHolder>=0?getColorOrder(match,sp)[0]:-1):getAuctionStarter(match,rIdx);
    const rowCls=(sp.kind==='double'?'pk-sh-x2 ':'')+(rec && Object.values(rec.results||{}).every(x=>x.outcome==='loss')?'pk-sh-saeeda ':'')+(rec?'':'pk-sh-empty');
    if(rec){
      const tBid=match.seats.reduce((a,s)=>a+(rec.calls?.[s.id]?.bid??0),0);
      const pm=tBid-13;
      const cols=sheetOrder.map(sIdx=>{
        const sid=match.seats[sIdx].id;
        const res=rec.results?.[sid];
        running[sIdx]=Math.round((running[sIdx]+(res?.delta||0))*1000)/1000;
        const tri=res?.outcome==='win'?'<i class="up">▲</i> ':'<i class="dn">▼</i> ';
        const dot=starterIdx===sIdx?'<span class="pk-sh-dot">•</span>':'';
        return '<td class="pk-sh-sc">'+tri+fmt(running[sIdx])+'</td><td class="pk-sh-cl">'+dot+formatPkSheetCall(sp,rec,sid)+'</td>';
      }).join('');
      return '<tr class="'+rowCls.trim()+'"><td>'+rMark+'</td>'+cols+'<td>'+signed(pm)+'</td></tr>';
    }
    const isCur=rIdx===match.rounds.length;
    const curPm=(isCur && hasLockedCalls)?signed(diffVal):(isCur?'—':'');
    const cols=sheetOrder.map(sIdx=>{
      const dot=starterIdx===sIdx?'<span class="pk-sh-dot">•</span>':'';
      let cTxt='';
      if(isCur && cur?.calls?.[sIdx]){
        const c=cur.calls[sIdx];
        const sM=c.suit?(ON_SUIT_INFO[c.suit]?.mark||''):'';
        cTxt=c.role==='dash'?'<span class="pk-tag-dash">DASH</span>':c.role==='with'?'<b class="w">W</b> '+fmt(c.bid):(c.riskLevel?'<b class="r">R</b> '+fmt(c.bid):(fmt(c.bid)+(sM?' '+sM:'')));
      }
      return '<td class="pk-sh-sc">'+(isCur?'…':'')+'</td><td class="pk-sh-cl">'+dot+cTxt+'</td>';
    }).join('');
    return '<tr class="'+rowCls.trim()+'"><td>'+rMark+'</td>'+cols+'<td>'+curPm+'</td></tr>';
  }).join('');

  const callsSig=(cur?.calls||[]).map(c=>c?(c.role+':'+c.bid+':'+(c.suit||'')+':'+(c.riskLevel||0)):'-').join('|');
  const sheetSig=match.id+':'+match.rounds.length+':'+(onlineSheetOpen?'1':'0')+':'+callsSig+':'+match.totals.join(',');
  const sheetBackdrop=onlineSheetOpen?'<div class="pk-sheet-backdrop" data-action="close-online-sheet" aria-hidden="true"></div>':'';
  const sheetOverlay='<div class="pk-zone-contents" data-pk-zone="sheet" data-sig="'+esc(sheetSig)+'">'+sheetBackdrop+'<div class="pk-scoresheet'+(onlineSheetOpen?' is-open':'')+'" id="pk-scoresheet" role="region" aria-label="ورقة السكور الشفافة">'+
    '<div class="pk-sheet-body"><table dir="ltr"><thead><tr><th class="pk-sh-r">R</th>'+sheetHeaders+'<th class="pk-sh-pm">+/-</th></tr></thead><tbody>'+sheetRows+'</tbody></table></div>'+
    '<button type="button" class="pk-sheet-lip" data-action="close-online-sheet" aria-label="إغلاق ورقة السكور"><span>⌃</span><small>إغلاق السكور شيت</small></button>'+
  '</div></div>';

  const claimableOtherSeats=(match.viewerSeat<0 && myClaimableSeat<0)
    ?(match.seats||[]).filter(s=>s && (s.kind==='bot' || s.botReplaced || s.presence==='offline' || s.presence==='idle'))
    :[];
  const specEmojis=ONLINE_BANTER_ITEMS.filter(x=>x.isEmoji);
  let handHtml='';
  if(onlineSpectating || match.viewerSeat<0){
    const crowdBar='<div class="pk-spectator-reactions" role="group" aria-label="تفاعل المتفرجين">'+
      specEmojis.map(it=>'<button type="button" class="pk-spec-emo" data-action="send-spectator-react" data-value="'+it.key+'" title="تفاعل الجمهور: '+esc(it.text)+'">'+banterStickerSvg(it.key)+'</button>').join('')+
    '</div>';
    const claimBtns=(myClaimableSeat>=0)
      ?'<button type="button" class="btn primary compact-btn" data-action="online-rejoin">'+svgIcon('play',13)+'استلام كرسيّ وتكملة اللعب</button>'
      :claimableOtherSeats.length
        ?'<div class="pk-takeover-seats">'+claimableOtherSeats.map(s=>
          '<button type="button" class="btn primary compact-btn" data-action="online-takeover-seat" data-value="'+s.index+'" data-id="'+esc(s.id)+'">'+svgIcon('play',13)+'كمّل مكان '+esc(formatSeatDisplayName(s))+'</button>'
        ).join('')+'</div>'
        :'';
    handHtml='<div class="pk-spectate-strip"><div class="pk-spec-info">'+svgIcon('eye',18)+' <span>'+(claimBtns?'تقدر تستلم الكرسي وتكمّل اللعب:':'وضع المشاهدة — تفاعل مع اللعب:')+'</span></div>'+claimBtns+crowdBar+'</div>';
  }else{
    const myCurrent=sortHandCards(cur?.myHand||[],sortAsc);
    const initialSlots=sortHandCards(cur?.myInitialHand?.length===13?cur.myInitialHand:(cur?.myHand||[]),sortAsc);
    const currentSet=new Set(myCurrent);
    const shouldDimIllegal=cur?.phase==='playing' && !cur.trickPauseUntil && Array.isArray(cur.trick) && cur.trick.length>0 && cur.trick.length<4;
    const legalSet=shouldDimIllegal?new Set(legalCardsForHand(myCurrent,cur.trick)):null;
    const slotCount=Math.max(13,initialSlots.length);
    const stepPct=slotCount>1?(87.2/(slotCount-1)):0;

    handHtml='<div class="pk-hand'+(fourCol?' is-four-color':'')+'" aria-label="ورقك">'+initialSlots.map((code,slotIdx)=>{
      if(!currentSet.has(code))return '';
      const pc=parseCard(code);
      const isAce=pc.rank===14;
      const isNope=onlineNopeCard===code;
      const isArmed=onlineArmedCard===code;
      const isUnplayable=Boolean(legalSet && !legalSet.has(code));
      const leftPct=(slotIdx*stepPct).toFixed(2);
      const norm=(slotIdx-(slotCount-1)/2)/((slotCount-1)/2||1);
      const arcLift=((1-norm*norm)*1.7).toFixed(2);
      return '<button type="button" class="pk-card suit-'+pc.suit+(isAce?' is-ace':'')+(isUnplayable?' is-unplayable':'')+(isArmed?' is-armed':'')+(isNope?' is-nope':'')+'" data-card-face style="left:'+leftPct+'%;--arc:'+arcLift+'cqh;z-index:'+(10+slotIdx)+'" data-slot-idx="'+slotIdx+'" data-action="online-tap-card" data-value="'+code+'">'+
        '<span class="pk-idx"><b>'+pc.label+'</b>'+pkSuitSvg(pc.suit,'pk-corner-suit',false)+'</span>'+
        '<span class="pk-center-art">'+pkSuitSvg(pc.suit,'pk-center-suit',isAce)+'</span>'+
      '</button>';
    }).join('')+'</div>';
  }

  // isRealRoom hoisted above
  const codeBadge=isRealRoom
    ?'<button type="button" class="pk-room-code-btn" data-action="copy-room-code" data-value="'+esc(match.code)+'" title="اضغط لنسخ كود الأوضة">'+svgIcon('key',13)+'<b dir="ltr" data-keep-digits>'+esc(match.code)+'</b></button>'
    :'';
  const gearCodeRow=isRealRoom
    ?'<div class="pk-gear-code"><span dir="rtl">كود: <b dir="ltr" data-keep-digits>'+esc(match.code)+'</b></span><div class="pk-gear-code-btns"><button type="button" class="pk-gear-copy" data-action="copy-room-code" data-value="'+esc(match.code)+'">'+svgIcon('copy',11)+'<span>نسخ</span></button><button type="button" class="pk-gear-wa" data-action="share-room-wa" data-id="'+esc(match.code)+'" data-value="'+esc(match.scope)+'">'+svgIcon('whatsapp',12)+'<span>واتساب</span></button></div></div>'
    :'';

  const playModeCur=prefsNow.cardPlayMode||'double';
  const playModeSeg=[['double','ضغطتين'],['swipe','سحب ↑'],['single','ضغطة']].map(([mk,ml])=>
    '<button type="button" class="pk-g-seg'+(playModeCur===mk?' is-on':'')+'" data-action="set-card-play-mode" data-value="'+mk+'">'+ml+'</button>'
  ).join('');

  const syncModeBadge=isRealRoom
    ?'<div class="pk-gear-sync'+(onlineWsConnected?' is-ws':'')+'">'+(onlineWsConnected?svgIcon('bolt',12):svgIcon('cycle',12))+'<span>'+(onlineWsConnected?'اتصال لحظي (Durable Objects)':'مزامنة قياسية (KV)')+'</span></div>'
    :'';
  const botSpeedRow=(match.withBots || match.code==='DEMO' || match.code==='DAILY')
    ?'<div class="pk-gear-playmode"><span>سرعة البوتات</span><div class="pk-g-seg-wrap">'+
      [['1x','1x عادي'],['2x','2x سريع'],['instant','فوري']].map(([sk,sl])=>'<button type="button" class="pk-g-seg'+((match.botSpeed||prefsNow.botSpeed||'1x')===sk?' is-on':'')+'" data-action="set-bot-speed" data-value="'+sk+'">'+sl+'</button>').join('')+
    '</div></div>'
    :'';
  const gearMenu=onlineSettingsOpen
    ?'<div class="pk-gear-popup" dir="rtl">'+
      gearCodeRow+
      syncModeBadge+
      botSpeedRow+
      '<div class="pk-gear-playmode"><span>رمي الورق</span><div class="pk-g-seg-wrap">'+playModeSeg+'</div></div>'+
      '<div class="pk-gear-grid">'+
        '<button type="button" class="pk-g-chip'+(sortAsc?' is-on':'')+'" data-action="toggle-quick-sort">'+svgIcon('sliders',12)+'<span>'+(sortAsc?'ترتيب: 2←A':'ترتيب: A←2')+'</span></button>'+
        '<button type="button" class="pk-g-chip'+(fourCol?' is-on':'')+'" data-action="toggle-quick-fourcol">'+svgIcon('palette',12)+'<span>٤ ألوان</span></button>'+
        '<button type="button" class="pk-g-chip" data-keep-digits data-action="toggle-quick-numerals"><span>'+(prefsNow.numerals==='en'?'الأرقام: 123':'الأرقام: ١٢٣')+'</span></button>'+
        '<button type="button" class="pk-g-chip'+(prefsNow.wakeLock?' is-on':'')+'" data-action="toggle-quick-wakelock">'+svgIcon('bulb',12)+'<span>'+(prefsNow.wakeLock?'شاشة صاحية':'قفل تلقائي')+'</span></button>'+
        '<button type="button" class="pk-g-chip'+(onlineForceLandscape?' is-on':'')+'" data-action="toggle-force-landscape">'+svgIcon('phone',12)+'<span>تدوير عرضي</span></button>'+
        '<button type="button" class="pk-g-chip" data-action="online-request-restart"'+(match.viewerSeat>=0 && !onlineSpectating?'':' disabled')+'>'+svgIcon('cycle',12)+'<span>إعادة راوند</span></button>'+
      '</div>'+
      '<div class="pk-gear-row">'+
        '<button type="button" class="pk-gear-leave" data-action="close-online-preview">'+svgIcon('logout',13)+'<span>خروج للوبي</span></button>'+
        '<button type="button" class="pk-gear-sound" data-action="toggle-quick-sound" title="الصوت">'+svgIcon(prefsNow.soundFx?'volume':'volumeOff',15)+'</button>'+
        '<button type="button" class="pk-gear-sound" data-action="toggle-mute-banter" title="كتم الشات السريع">'+svgIcon(prefsNow.muteBanter?'chatOff':'chat',15)+'</button>'+
      '</div>'+
      '<button type="button" class="pk-gear-x" data-action="toggle-online-gear" aria-label="إغلاق">'+svgIcon('close',13)+'</button></div>':'';

  const canSendBanter=match.viewerSeat>=0 && !onlineSpectating;
  const banterBtn=canSendBanter
    ?'<button type="button" class="pk-banter-btn'+(isRealRoom?' below-code':'')+(onlineBanterOpen?' is-open':'')+'" data-action="toggle-online-banter" aria-label="شات الترابيزة السريع" title="شات سريع">'+bespokeChatSvg()+'</button>'
    :'';
  const emojiItems=ONLINE_BANTER_ITEMS.filter(x=>x.isEmoji);
  const phraseItems=ONLINE_BANTER_ITEMS.filter(x=>!x.isEmoji);
  const banterMenu=(canSendBanter && onlineBanterOpen)
    ?'<div class="pk-banter-popup" dir="rtl">'+
      '<div class="pk-banter-head"><strong>شات الترابيزة السريع</strong><div class="pk-banter-tools"><button type="button" class="pk-banter-mute" data-action="toggle-mute-banter">'+svgIcon(prefsNow.muteBanter?'bellOff':'bell',12)+'<span>'+(prefsNow.muteBanter?'مكتوم':'شغّال')+'</span></button><button type="button" class="pk-banter-close" data-action="toggle-online-banter" aria-label="إغلاق">'+svgIcon('close',12)+'</button></div></div>'+
      '<div class="pk-banter-emojis">'+emojiItems.map(it=>'<button type="button" class="pk-emo-btn" data-action="send-online-banter" data-value="'+it.key+'" title="'+esc(it.text)+'" aria-label="'+esc(it.text)+'">'+banterStickerSvg(it.key)+'</button>').join('')+'</div>'+
      '<div class="pk-banter-phrases">'+phraseItems.map(it=>'<button type="button" class="pk-phr-btn" data-action="send-online-banter" data-value="'+it.key+'">'+(it.icon?svgIcon(it.icon,13):'')+'<span>'+esc(it.text)+'</span></button>').join('')+'</div>'+
    '</div>'
    :'';

  const bannerHtml=cur?.banner?'<div class="pk-live-banner">'+esc(cur.banner)+'</div>':'';
  const firstBotSeat=claimableOtherSeats.find(s=>s.kind==='bot' || s.botReplaced);
  const rejoinBar=showRejoinBtn
    ?'<button type="button" class="pk-rejoin-pill" data-action="online-rejoin">'+svgIcon('bot',16)+'<span>البوت بيلعب مكانك مؤقتًا — اضغط هنا لتأكيد رجوعك</span></button>'
    :(firstBotSeat && !onlineSpectating
      ?'<button type="button" class="pk-rejoin-pill" data-action="online-takeover-seat" data-value="'+firstBotSeat.index+'" data-id="'+esc(firstBotSeat.id)+'">'+svgIcon('play',15)+'<span>اضغط هنا عشان تدخل تكمّل البولة مكان '+esc(formatSeatDisplayName(firstBotSeat))+'</span></button>'
      :'');
  const summarySkip=cur?.phase==='round_summary'?'<button type="button" class="pk-skip-summary" data-action="online-skip-summary"><span>'+(cur.summary?.saeeda?'صعايدة! الراوند اتشطب · التالي':'الراوند الجاي')+'</span>'+svgIcon('arrowLeft',15)+'</button>':'';

  return '<div class="pk-live-overlay'+(onlineForceLandscape?' force-landscape':'')+'" id="pk-live-overlay" data-live-playing="1">'+
    '<div class="pk-rotator">'+
      '<div class="pk-table-viewport">'+
        sheetOverlay+
        '<div class="pk-zone-contents" data-pk-zone="cal"><button type="button" class="pk-round-cal'+(liveFactor>1?' has-mult':'')+'" data-action="toggle-online-sheet" title="ورقة السكور الشفافة"><small>R</small><span class="pk-cal-val"><b>'+calMainLabel+'</b>'+(liveFactor>1?'<em class="pk-cal-mult">×'+fmt(liveFactor)+'</em>':'')+'</span></button></div>'+
        '<div class="pk-zone-contents" data-pk-zone="banners">'+bannerHtml+rejoinBar+summarySkip+'</div>'+
        '<div class="pk-zone-contents" data-pk-zone="topright"><div class="pk-top-right">'+
          '<div class="pk-last-trick" title="آخر لمة اتلعبت">'+lastTrickHtml+'</div>'+
          (tSuitInfo?'<div class="pk-trump-box"><span class="pk-trump-suit'+(tSuitInfo.warm?' warm':'')+'">'+pkSuitSvg(cur.trumpSuit,'pk-trump-svg',false)+'</span>'+(diffStr?'<b dir="ltr">'+diffStr+'</b>':'')+'</div>':'')+
        '</div></div>'+
        '<div class="pk-zone-contents" data-pk-zone="seat-0">'+renderSeatHud(rotIdx[0],'pk-seat-tl',!onlineSpectating && match.viewerSeat>=0)+'</div>'+
        '<div class="pk-zone-contents" data-pk-zone="seat-1">'+renderSeatHud(rotIdx[1],'pk-seat-mr',false)+'</div>'+
        '<div class="pk-zone-contents" data-pk-zone="seat-2">'+renderSeatHud(rotIdx[2],'pk-seat-tc',false)+'</div>'+
        '<div class="pk-zone-contents" data-pk-zone="seat-3">'+renderSeatHud(rotIdx[3],'pk-seat-bl',false)+'</div>'+
        '<div class="pk-zone-contents" data-pk-zone="crowd">'+((!prefsNow.muteBanter && Array.isArray(match.crowdFx) && match.crowdFx.length)
          ?'<div class="pk-crowd-fx-layer" aria-hidden="true">'+match.crowdFx.map(fx=>'<div class="pk-crowd-float" style="left:'+fx.xPct+'%">'+(banterStickerSvg(fx.key)||'')+'<small>'+esc(fx.sender)+'</small></div>').join('')+'</div>'
          :'')+'</div>'+
        '<div class="pk-zone-contents" data-pk-zone="ring"><div class="pk-center-ring'+(liveFactor>=8?' is-mult-8':liveFactor>=4?' is-mult-4':liveFactor>=2?' is-mult-2':'')+(cur?.summary?.onlyOutcome?.type==='onlyWin'?' is-onlywin-ring':'')+'" aria-hidden="true"><span>♠</span><span class="warm">♥</span><span class="warm">♦</span><span>♣</span>'+(liveFactor>1?'<em class="pk-ring-mult">×'+fmt(liveFactor)+'</em>':'')+'</div></div>'+
        '<div class="pk-trick-layer pk-zone-contents" data-pk-zone="trick">'+centerTrickHtml+'</div>'+
        '<div class="pk-zone-contents" data-pk-zone="modal">'+renderCenterPromptModal(match)+'</div>'+
        '<div class="pk-zone-contents" data-pk-zone="controls">'+'<button type="button" class="pk-gear-btn" data-action="toggle-online-gear" aria-label="إعدادات الترابيزة">'+bespokeGearSvg()+'</button>'+codeBadge+banterBtn+gearMenu+banterMenu+'</div>'+
        '<div class="pk-zone-contents" data-pk-zone="hand">'+handHtml+'</div>'+
      '</div>'+
    '</div>'+
  '</div>';
}

function onlineLobbyHub(scope){
  const isFriendly=scope==='friendly';
  const sess=readLocalSession();
  const acc=loggedInAccount();

  const leagueBackBar=isFriendly
    ?title('ترابيزات الودّي أونلاين','العب أونلاين مع الشلة أو ضيف أو كمّل الكراسي ببوتات · خارج حساب الدوري','<a class="btn quiet" href="#friendly">'+icon('cards',16)+'رجوع للودّي</a>')
    :title('ترابيزات الدوري أونلاين',esc(seasonTitle(selectedSeason(),state))+' · النتائج بتتسمّع تلقائيًا في جدول الدوري','<a class="btn quiet" href="#league">'+icon('trophy',16)+'رجوع للدوري</a>');
  if(!isFriendly){
    const open=activeSeasons(state);
    if(!open.length){
      return leagueBackBar+panel('archive-empty-card','<div class="empty-block">'+icon('trophy',34)+'<strong>مفيش دوري شغّال حاليًا</strong><p>أنشئ دوري جديد (ميكس أو أونلاين) عشان تفتح ترابيزات الدوري أونلاين.</p><a class="btn primary" href="#league">'+icon('plus',16)+'صفحة الدوري</a></div>');
    }
    const season=selectedSeason();
    if(seasonPlayMode(season)==='present'){
      return leagueBackBar+panel('online-mode-notice','<div class="empty-block">'+icon('table',34)+'<strong>«'+esc(seasonTitle(season,state))+'» مضبوط على (حاضرين بس)</strong><p>الدوري ده مقفول للعب الحاضرين فقط. ارجع لصفحة الدوري لبدء بولة حاضرين أو إنشاء دوري ميكس / أونلاين.</p><div class="action-bar"><a class="btn primary" href="#league">'+icon('table',16)+'رجوع لصفحة الدوري</a></div></div>');
    }
  }

  const currentRoom=(activeRoomCode==='DEMO' || activeRoomCode==='DAILY')?null:(activeRoomCode?state.onlineRooms?.[activeRoomCode]:null);
  if(onlinePreviewOpen && !onlineUserExited && liveOnlineMatch && (!activeRoomCode || liveOnlineMatch.code===activeRoomCode)){
    return renderLiveOnlineTable(liveOnlineMatch);
  }
  if(currentRoom?.status==='playing' && onlinePreviewOpen && !onlineUserExited && !liveOnlineMatch){
    onlineApiPoll(currentRoom.code);
    return panel('online-loading','<div class="empty-block">'+icon('globe',32)+'<strong>جاري تحميل الترابيزة وتوزيع الورق…</strong></div>');
  }

  let identityBar='';
  if(acc && !acc.mustChange){
    const alias=idMap[acc.id]?.alias||'';
    identityBar=panel('online-id-bar','<div class="online-id-inner">'+person(acc.id)+'<div class="online-id-actions"><span class="chip gold">متصل '+(alias?'@'+esc(alias):'')+'</span><a class="btn quiet compact-btn" href="#profile">'+icon('sliders',14)+'البروفايل</a></div></div>');
  }else if(isFriendly && sess?.isGuest){
    identityBar=panel('online-id-bar','<div class="online-id-inner"><span class="person"><span class="avatar">ض</span><span><strong>'+esc(sess.name)+'</strong><small>ضيف مسجّل · '+esc(sess.nickname)+'</small></span></span><div class="online-id-actions"><button type="button" class="btn quiet compact-btn" data-action="auth-logout">تغيير الاسم</button><a class="btn quiet compact-btn" href="#profile">دخول عضو</a></div></div>');
  }else{
    const guestToggle=isFriendly?'<button type="button" class="btn quiet" data-action="toggle-online-guest">'+(onlineGuestMode?'دخول عضو مسجّل':'دخول سريع كضيف')+'</button>':'';
    const guestForm=isFriendly && onlineGuestMode
      ?'<form id="online-guest-form" class="inline-form"><label class="field">نيك نيم الضيف<input name="guestNick" maxlength="18" required placeholder="مثلاً: MERO"></label><label class="field">الاسم (اختياري)<input name="guestFull" maxlength="26" placeholder="مروان"></label><button type="submit" class="btn primary">دخول كضيف</button></form>'
      :'<p class="settings-hint">ادخل بأكونتك بالنيك نيم والـ PIN (٤ أرقام) عشان كرسيك والـ ١٣ ورقة بتوعك يبقوا مقفولين على موبايلك بس.</p><div class="action-bar"><a class="btn primary" href="#profile">'+icon('key',16)+'تسجيل الدخول / لاعب جديد</a>'+guestToggle+'</div>';
    identityBar=panel('online-auth-gate',boxHead(acc?.mustChange?'مطلوب تعيين الـ PIN الخاص بك أولاً':'هويتك على الترابيزة الأونلاين','key')+(acc?.mustChange?'<div class="action-bar"><a class="btn primary" href="#profile">تعيين الـ PIN بدل 1234 الآن</a></div>':guestForm));
  }

  const rooms=activeOnlineRoomsList(scope);

  if(currentRoom && currentRoom.status!=='closed'){
    const myId=acc&&!acc.mustChange?acc.id:(isFriendly&&sess?.isGuest?sess.id:'');
    const devId=getDeviceId();
    const mySeatIdx=myId?currentRoom.seats.findIndex(s=>s?.id===myId):-1;
    const filledCount=currentRoom.seats.filter(Boolean).length;
    const isPlaying=currentRoom.status==='playing';

    const seatsGrid='<div class="room-seats-grid">'+currentRoom.seats.map((s,idx)=>{
      const isMine=s && s.id===myId;
      const needsReconfirm=isMine && s.deviceId && s.deviceId!==devId;
      let actionHtml='';
      if(!isPlaying){
        if(!s && myId && mySeatIdx<0 && !onlineSpectating){
          actionHtml='<button type="button" class="btn primary compact-btn" data-action="room-sit" data-value="'+idx+'">اقعد هنا</button>';
        }else if(isMine){
          actionHtml=needsReconfirm
            ?'<button type="button" class="btn primary compact-btn" data-action="room-reconfirm" data-value="'+idx+'">تأكيد رجوعي</button>'
            :'<button type="button" class="btn quiet compact-btn" data-action="room-leave-seat">قوم</button>';
        }else if(s?.kind==='bot' && isFriendly){
          actionHtml='<button type="button" class="btn quiet compact-btn" data-action="room-remove-bot" data-value="'+idx+'">شيل البوت</button>';
        }
      }
      const badge=s?(s.kind==='bot'?'<span class="chip">Bot</span>':s.kind==='guest'?'<span class="chip">ضيف</span>':'<span class="chip gold">جاهز</span>'):'<span class="muted-cell">فاضي</span>';
      const personHtml=s?(s.kind==='member'?person(s.id):'<span class="person">'+(s.kind==='bot'?botAvatarHtml(s.botTint??idx):'<span class="avatar">ض</span>')+'<span><strong>'+esc(s.name)+'</strong>'+(s.nickname?'<small dir="ltr">'+esc(s.nickname)+'</small>':'')+'</span></span>'):'<span class="person"><span class="avatar">؟</span><span><strong>كرسي '+fmt(idx+1)+'</strong><small>في انتظار لاعب</small></span></span>';
      return '<div class="room-seat-card'+(isMine?' is-mine':'')+(s?' is-taken':'')+'"><div class="room-seat-top"><span class="seat-num">'+fmt(idx+1)+'</span>'+badge+'</div>'+personHtml+'<div class="room-seat-act">'+actionHtml+'</div></div>';
    }).join('')+'</div>';

    const botBtn=(!isPlaying && isFriendly && filledCount<4)
      ?'<button type="button" class="btn quiet" data-action="room-fill-bots">'+icon('bot',16)+'كمّل الكراسي ببوتات ('+fmt(4-filledCount)+')</button>':'';
    const spectateBtn='<button type="button" class="btn quiet'+(onlineSpectating?' is-active':'')+'" data-action="room-toggle-spectate">'+icon('eye',16)+(onlineSpectating?'إنت بتتفرج (الورق مخفي)':'وضع المشاهدة (Spectate)')+'</button>';
    const launchBtn=isPlaying
      ?'<button type="button" class="btn primary" data-action="enter-live-match">'+icon('play',16)+(onlineSpectating?'مشاهدة الترابيزة اللايف':'دخول الترابيزة وتكملة اللعب')+'</button>'
      :'<button type="button" class="btn primary" data-action="start-online-match"'+(filledCount===4?'':' disabled')+'>'+icon('play',16)+(filledCount===4?'ابدأ البولة وتوزيع الورق':'مستني اكتمال ٤ كراسي ('+fmt(filledCount)+'/٤)')+'</button>';

    return leagueBackBar+identityBar+errLine()+panel('online-room-panel',
      boxHead((isFriendly?'ترابيزة ودّية أونلاين':'ترابيزة دوري أونلاين')+' · كود <bdi class="room-code-pill" dir="ltr" data-keep-digits>'+esc(currentRoom.code)+'</bdi>','globe',
        '<div class="row-actions room-head-actions"><button type="button" class="btn primary compact-btn" data-action="share-room-wa" data-id="'+esc(currentRoom.code)+'" data-value="'+esc(currentRoom.scope)+'">'+icon('whatsapp',14)+'دعوة واتساب</button><button type="button" class="btn quiet compact-btn" data-action="copy-room-link" data-id="'+esc(currentRoom.code)+'" data-value="'+esc(currentRoom.scope)+'">'+icon('copy',14)+'نسخ اللينك</button><button type="button" class="btn quiet compact-btn" data-action="exit-room">'+icon('logout',14)+'خروج للوبي</button></div>')+
      '<div class="room-meta-strip"><span class="meta-item">'+icon('cards',15)+'<span>الحجم: <strong>'+onlineLengthMeta(currentRoom.lengthMode).title+'</strong> ('+onlineLengthMeta(currentRoom.lengthMode).desc+')</span></span><span class="meta-item">'+icon('clock',15)+'<span>تايمر الدور: <strong>'+fmt(currentRoom.timerSec)+' ثانية</strong></span></span>'+(currentRoom.seasonNumber?'<span class="meta-item">'+icon('trophy',15)+'<span>'+esc(seasonTitle(currentRoom.seasonNumber,state))+'</span></span>':'<span class="meta-item">'+icon('coffee',15)+'<span>قعدة ودّية</span></span>')+'</div>'+
      seatsGrid+
      '<div class="action-bar">'+
        launchBtn+botBtn+spectateBtn+
        ((currentRoom.hostId===myId || isPlaying)?'<button type="button" class="btn danger" data-action="delete-online-match" data-id="'+esc(currentRoom.code)+'">'+icon('trash',15)+(isPlaying?'مسح البولة':'قفل الترابيزة')+'</button>':'')+
      '</div>');
  }

  const timerBtns=[10,15,20].map(sec=>
    '<button type="button" class="seg-btn'+(onlineTimerDraft===sec?' is-active':'')+'" data-action="set-online-timer" data-value="'+sec+'">'+fmt(sec)+' ثانية</button>'
  ).join('');

  const curLenMeta=onlineLengthMeta(onlineLengthDraft);
  const lengthBtns=['micro','mini','full'].map(m=>{
    const info=onlineLengthMeta(m);
    const on=curLenMeta.id===m;
    return '<button type="button" class="seg-btn'+(on?' is-active':'')+'" data-action="set-online-length" data-value="'+m+'" aria-pressed="'+on+'">'+info.short+'</button>';
  }).join('');

  const canAct=Boolean((acc && !acc.mustChange) || (isFriendly && sess?.isGuest));
  const openRoomsHtml=rooms.length
    ?rooms.map(r=>{
      const seated=r.seats.filter(Boolean);
      const names=seated.map(seatLabelInRoom).join('، ')||'لسه فاضية';
      const stateBadge=r.status==='playing'?' · '+liveDotBadge('شغّالة لايف'):' · '+fmt(seated.length)+'/٤ قاعدين';
      const rLen=onlineLengthMeta(r.lengthMode);
      return '<div class="history-row"><div><strong>كود <bdi dir="ltr" data-keep-digits>'+esc(r.code)+'</bdi>'+stateBadge+'</strong><small>'+esc(names)+' · '+rLen.short+' · تايمر '+fmt(r.timerSec)+'ث</small></div>'+
        '<div class="row-actions"><button type="button" class="btn primary compact-btn" data-action="enter-room" data-id="'+esc(r.code)+'">'+(r.status==='playing'?'كمّل البولة':'دخول')+'</button>'+
        '<button type="button" class="btn quiet compact-btn" data-action="spectate-room" data-id="'+esc(r.code)+'">'+icon('eye',14)+'فرجة</button>'+
        '<button type="button" class="btn danger compact-danger" data-action="delete-online-match" data-id="'+esc(r.code)+'" title="مسح الترابيزة">'+icon('trash',14)+'</button></div></div>';
    }).join('')
    :'<div class="empty-block">'+icon('globe',30)+'<strong>مفيش ترابيزات مفتوحة دلوقتي في القسم ده</strong><p>افتح ترابيزة جديدة وهتظهر هنا فورًا لباقي الشلة، أو ابعتلهم الكود.</p></div>';

  const guestsSection=isFriendly && (state.settings.guests?.length)
    ?'<details class="panel compact-drawer"><summary>'+icon('people',18)+'<span>سكشن الضيوف المسجّلين ('+fmt(state.settings.guests.length)+')</span>'+icon('down',16)+'</summary><div class="drawer-body"><div class="guest-pills-wrap">'+
      state.settings.guests.map(g=>'<span class="chip"><bdi dir="ltr">'+esc(g.nickname)+'</bdi> · '+esc(g.name)+'</span>').join('')+'</div></div></details>'
    :'';

  const quickBotBtn='', ongoingBanner='';

  return leagueBackBar+identityBar+errLine()+ongoingBanner+
    '<div class="home-grid"><div class="league-main">'+
      panel('open-rooms-panel',boxHead('ترابيزات مفتوحة للشلة دلوقتي','table','<span class="chip gold">'+fmt(rooms.length)+' مفتوحة</span>')+openRoomsHtml)+
      guestsSection+
    '</div><aside>'+
      panel('create-room-panel',boxHead('افتح ترابيزة '+(isFriendly?'ودّية':'دوري')+' أونلاين','plus')+
        '<div class="pref-list">'+
          '<div class="pref-seg is-stacked"><div><strong>حجم البولة (عدد الراوندات)</strong><small>'+curLenMeta.desc+'</small></div><div class="seg-group is-full-width">'+lengthBtns+'</div></div>'+
          '<div class="pref-seg is-stacked"><div><strong>تايمر الدور (إجباري)</strong><small>لو خلص ٣ مرات بيرمي أوتوماتيك وينزّل بوت مؤقت لحد ما ترجع وتدوس تأكيد.</small></div><div class="seg-group is-full-width">'+timerBtns+'</div></div>'+
        '</div>'+
        '<div class="action-bar"><button type="button" class="btn primary" data-action="create-online-room" data-value="'+scope+'"'+(canAct?'':' disabled')+'>'+icon('play',16)+'إنشاء ترابيزة وتوليد كود</button>'+
        quickBotBtn+'</div>')+
      panel('join-code-panel',boxHead('معاك كود روم؟','key')+
        '<form id="join-room-code-form" class="inline-form"><label class="field">كود الترابيزة<input name="roomCode" maxlength="8" dir="ltr" required placeholder="مثلاً: B7K4"></label><button type="submit" class="btn quiet">دخول بالكود</button></form>')+
    '</aside></div>';
}

function onlinePage(){
  return onlineLobbyHub(pageId()==='friendly'?'friendly':'league');
}
function renderTopQuickModal(){
  if(!topQuickModal)return '';
  if(topQuickModal==='training'){
    const prefs=readPrefs();
    const curSpeed=prefs.botSpeed||'1x';
    const curDiff=prefs.botDifficulty||'balanced';
    const curLen=normalizeOnlineLength(onlineLengthDraft==='daily'?'full':onlineLengthDraft);
    const speedBtns=[['1x','1x عادي'],['2x','2x سريع'],['instant','فوري']].map(([k,l])=>
      '<button type="button" class="seg-btn'+(curSpeed===k?' is-active':'')+'" data-action="set-bot-speed" data-value="'+k+'" aria-pressed="'+(curSpeed===k)+'">'+l+'</button>'
    ).join('');
    const diffBtns=[['calm','هادي'],['balanced','متوازن'],['gambler','مغامر ريسك']].map(([k,l])=>
      '<button type="button" class="seg-btn'+(curDiff===k?' is-active':'')+'" data-action="set-bot-difficulty" data-value="'+k+'" aria-pressed="'+(curDiff===k)+'">'+l+'</button>'
    ).join('');
    const lenBtns=[['micro','مايكرو (٦)'],['mini','ميني (١١)'],['full','فول (١٩)']].map(([k,l])=>
      '<button type="button" class="seg-btn'+(curLen===k?' is-active':'')+'" data-action="set-online-length" data-value="'+k+'" aria-pressed="'+(curLen===k)+'">'+l+'</button>'
    ).join('');
    const savedDemo=readLocalRawMatch('DEMO');
    const hasSavedDemo=Boolean(savedDemo && savedDemo.stage==='playing');
    const resumeRow=hasSavedDemo
      ?'<div class="top-modal-saved-row"><div><strong>تدريب جاري محفوظ</strong><small>راوند '+fmt((savedDemo.rounds?.length??0)+1)+' من '+fmt(savedDemo.plan?.length??19)+'</small></div>'+
        '<div class="row-actions"><button type="button" class="btn primary compact-btn" data-action="resume-online-match" data-id="DEMO">'+icon('play',14)+'كمّل</button>'+
        '<button type="button" class="btn danger compact-danger" data-action="delete-online-match" data-id="DEMO" title="مسح التدريب الجاري">'+icon('trash',14)+'</button></div></div>'
      :'';
    return '<div class="bola-modal-backdrop top-quick-backdrop" data-action="close-top-modal" role="dialog" aria-modal="true" aria-label="التدريب مع البوتات">'+
      '<div class="bola-modal-card top-quick-card is-training-card" data-stop-modal>'+
        '<div class="bola-modal-head"><div class="tq-head-title"><span class="tq-badge is-tr">'+bespokeTrainingTopSvg()+'</span><div><h2>التدريب مع ٣ بوتات</h2><small>سخّن إيدك وجرّب الكولات براحتك · خارج كل الإحصائيات</small></div></div>'+
        '<button type="button" class="icon-nav-btn bola-modal-x" data-action="close-top-modal" aria-label="إغلاق">'+icon('close',18)+'</button></div>'+
        '<div class="bola-modal-body">'+
          resumeRow+
          '<div class="tr-controls">'+
            '<div class="tr-ctrl-row"><span>السرعة</span><div class="seg-group">'+speedBtns+'</div></div>'+
            '<div class="tr-ctrl-row"><span>الصعوبة</span><div class="seg-group">'+diffBtns+'</div></div>'+
            '<div class="tr-ctrl-row"><span>الحجم</span><div class="seg-group">'+lenBtns+'</div></div>'+
          '</div>'+
          '<div class="action-bar tq-actions"><button type="button" class="btn primary" data-action="start-practice-bots">'+icon('play',16)+(hasSavedDemo?'ابدأ تدريب جديد':'ابدأ التدريب دلوقتي')+'</button>'+
          '<button type="button" class="btn quiet" data-action="tut-open">'+icon('book',15)+'توتوريال سريع</button></div>'+
        '</div>'+
      '</div></div>';
  }
  if(topQuickModal==='daily'){
    const st=currentDailyClockStatus();
    const {todayKey,myIdent,myEntry}=st;
    const board=dailyBoardForDate(state,todayKey);
    const savedDaily=readLocalRawMatch('DAILY');
    const hasSavedDaily=Boolean(!myEntry?.locked && savedDaily && savedDaily.stage==='playing' && savedDaily.dailyDateKey===todayKey && (!myIdent || savedDaily.seats?.[0]?.id===myIdent.id));
    const winCounts=computeDailyWinCounts(state);
    const myTotalDailyWins=myIdent?(winCounts[myIdent.id]||0):0;

    const clockStatusBanner=st.ready
      ?'<div class="daily-clock-banner is-ready"><div class="dcb-row"><strong>'+svgIcon('sparkle',15)+' الفريم مكتمل — تحدي اليوم جاهز للعب!</strong><span class="chip gold">١٠٠٪</span></div><small>نفس الـ ١٣ كارت متوزعين للشلة كلها النهاردة — أعلى سكور بيكسب اليوم.</small></div>'
      :'<div class="daily-clock-banner is-cooling"><div class="dcb-row"><strong>'+svgIcon('clock',15)+' لعبت تحدي النهاردة (<b dir="ltr">'+signed(myEntry.score)+'</b>)</strong><span class="chip">فاضل <b data-daily-modal-rem>'+st.remShort+'</b></span></div>'+
        '<div class="dcb-bar" aria-hidden="true"><i data-daily-modal-fill style="width:'+st.pct+'%"></i></div>'+
        '<small>الفريم بيلف مع الوقت زي الساعة ('+fmt(Math.round(st.pct))+'٪ مكتمل) لحد ما التحدي الجديد يفتح.</small></div>';

    const leaderRows=board.length
      ?'<div class="daily-board-list">'+board.slice(0,6).map((e,idx)=>{
        const isTop=e.score===board[0].score;
        return '<div class="daily-board-row'+(isTop?' is-leader':'')+(myIdent && e.playerId===myIdent.id?' is-me-daily':'')+'">'+
          '<span class="seat-num">'+(isTop?svgIcon('crown',13):fmt(idx+1))+'</span>'+
          '<strong>'+esc(e.nickname||e.name)+'</strong>'+
          '<small>'+esc(formatDailyCallBrief(e))+'</small>'+
          '<b dir="ltr">'+signed(e.score)+'</b>'+
        '</div>';
      }).join('')+'</div>'
      :'<p class="daily-empty-note">لسه محدش لعب تحدي النهاردة — ادخل أول واحد وسجّل أعلى سكور لليوم!</p>';

    const ctaBtn=myEntry?.locked
      ?'<button type="button" class="btn quiet" data-action="close-top-modal">تمام</button>'
      :(hasSavedDaily
        ?'<button type="button" class="btn primary" data-action="resume-online-match" data-id="DAILY">'+icon('play',16)+'كمّل تحدي اليوم الجاري</button>'
        :'<button type="button" class="btn primary" data-action="start-daily-challenge">'+icon('sparkle',16)+'العب تحدي اليوم ('+esc(todayKey)+')</button>');

    return '<div class="bola-modal-backdrop top-quick-backdrop" data-action="close-top-modal" role="dialog" aria-modal="true" aria-label="تحدي اليوم">'+
      '<div class="bola-modal-card top-quick-card is-daily-card" data-stop-modal>'+
        '<div class="bola-modal-head"><div class="tq-head-title"><span class="tq-badge is-dy">'+bespokeDailyTopSvg()+'</span><div><h2>تحدي اليوم · <bdi dir="ltr" data-keep-digits>'+esc(todayKey)+'</bdi></h2><small>تروفي بطل اليوم: ٥ برونزي · ١٠ فضي · ٥٠ ذهبي وضهر خاص</small></div></div>'+
        '<button type="button" class="icon-nav-btn bola-modal-x" data-action="close-top-modal" aria-label="إغلاق">'+icon('close',18)+'</button></div>'+
        '<div class="bola-modal-body">'+
          clockStatusBanner+
          '<div class="daily-board-head"><strong>ترتيب تحدي النهاردة</strong>'+(myIdent?'<span class="chip gold">'+svgIcon('trophy',12)+' مكسبك: '+fmt(myTotalDailyWins)+'</span>':'')+'</div>'+
          leaderRows+
          '<div class="action-bar tq-actions">'+ctaBtn+'</div>'+
        '</div>'+
      '</div></div>';
  }
  return '';
}

function friendlyPage(){
  if(pageId()==='online')return onlineLobbyHub('friendly');
  if(onlinePreviewOpen && !onlineUserExited && liveOnlineMatch && (!activeRoomCode || liveOnlineMatch.code===activeRoomCode)){
    return renderLiveOnlineTable(liveOnlineMatch);
  }
  const allGames=completedLeagueGames(state);
  const fGames=allGames.filter(g=>!hasInitialBots(g) && (hasGuest(g) || g.exhibition));
  const activeFriendly=unfinishedGames().filter(g=>!hasInitialBots(g) && (hasGuest(g) || g.exhibition));
  const fStats=Object.fromEntries(players.map(p=>[p.id,{id:p.id,games:0,finishes:[0,0,0,0],scoreSum:0,scoredGames:0}]));
  for(const g of fGames){
    const order=g.finalOrder;
    if(!Array.isArray(order) || order.length!==4)continue;
    const sums=g.rounds?.length && g.seats ? totals(g) : null;
    order.forEach((id,place)=>{
      if(isGuestSeat(id))return;
      if(!fStats[id])fStats[id]={id,games:0,finishes:[0,0,0,0],scoreSum:0,scoredGames:0};
      fStats[id].games++;
      fStats[id].finishes[place]++;
      if(sums && Number.isFinite(sums[id])){fStats[id].scoreSum+=sums[id];fStats[id].scoredGames++;}
    });
  }
  const fRows=Object.values(fStats)
    .filter(r=>r.games>0 || players.some(p=>p.id===r.id))
    .sort((a,b)=>b.finishes[0]-a.finishes[0] || (b.games?b.finishes[0]/b.games:0)-(a.games?a.finishes[0]/a.games:0) || b.games-a.games || a.finishes[3]-b.finishes[3]);
  const playedAny=fGames.length>0;
  const hero='<section class="friendly-hero"><div class="friendly-hero-copy"><span class="chip gold">بُولات ودّية · خارج حساب الدوري</span><h1>قعدة ودّية</h1><p>العب بُولة ودّية أونلاين أو حاضرين بين أي ٤ من اللعيبة أو مع ضيف من غير ما تأثّر على نقط الدوري، وبتتحفظ في السجل وتتحسب كفيصل أخير عند التعادل.</p><div class="friendly-hero-actions">'+
    btn('new-friendly','ابدأ بُولة ودّية','primary','play')+
    btn('open-analytics','إحصائيات ومواجهات الودّي','quiet','chart','data-id="friendly" data-value="overview"')+
    '</div></div></section>';

  const friendlyModal=friendlyStartPrompt
    ?'<div class="bola-modal-backdrop" data-action="close-league-modals" role="dialog" aria-modal="true" aria-label="اختيار طريقة لعب البولة الودية">'+
      '<div class="bola-modal-card" data-stop-modal>'+
        '<div class="bola-modal-head"><div><h2>ابدأ بُولة ودّية</h2><small>عايز تلعب البُولة الودّية دي أونلاين ولا حاضرين؟</small></div>'+
        '<button type="button" class="icon-nav-btn bola-modal-x" data-action="close-league-modals" aria-label="إغلاق">'+icon('close',18)+'</button></div>'+
        '<div class="bola-modal-body">'+
          '<div class="bola-mode-choices">'+
            '<button type="button" class="bola-mode-choice is-online" data-action="choose-friendly-mode" data-value="online">'+
              '<span class="bmc-icon">'+icon('globe',26)+'</span>'+
              '<div><strong>أونلاين</strong><small>افتح ترابيزة أونلاين بالكوتشينة والتايمر مع الشلة أو ضيف أو كمّل ببوتات</small></div>'+
            '</button>'+
            '<button type="button" class="bola-mode-choice is-present" data-action="choose-friendly-mode" data-value="present">'+
              '<span class="bmc-icon">'+icon('table',26)+'</span>'+
              '<div><strong>حاضرين</strong><small>قعدة الشلة على الترابيزة — اختار أي ٤ لعيبة أو ضيف وسجّل الكولات والسكور</small></div>'+
            '</button>'+
          '</div>'+
        '</div>'+
      '</div></div>'
    :'';

  const liveOnlineFriendly=activeOnlineRoomsList('friendly');
  const onlineFriendlyCard=liveOnlineFriendly.length?panel('held friendly-live-rooms',boxHead('ترابيزات ودّية أونلاين مفتوحة دلوقتي','globe','<span class="chip gold">'+fmt(liveOnlineFriendly.length)+' لايف</span>')+
    liveOnlineFriendly.map(r=>{
      const seated=r.seats.filter(Boolean);
      const names=seated.map(seatLabelInRoom).join('، ')||'لسه فاضية';
      const rLen=onlineLengthMeta(r.lengthMode);
      return '<div class="history-row"><div><strong>كود <bdi dir="ltr" data-keep-digits>'+esc(r.code)+'</bdi> · '+(r.status==='playing'?liveDotBadge('شغّالة لايف'):fmt(seated.length)+'/٤ قاعدين')+'</strong><small>'+esc(names)+' · '+rLen.short+' · تايمر '+fmt(r.timerSec)+'ث</small></div>'+
        '<div class="row-actions"><button type="button" class="btn primary compact-btn" data-action="jump-friendly-room" data-id="'+esc(r.code)+'">'+(r.status==='playing'?'كمّل البولة':'دخول')+'</button>'+
        '<button type="button" class="btn quiet compact-btn" data-action="jump-friendly-spectate" data-id="'+esc(r.code)+'">'+icon('eye',14)+'فرجة</button></div></div>';
    }).join('')):'';

  const demoCard='';

  const sharedFriendly=sharedOngoingGames(state,'friendly');
  const allOngoingFriendly=[
    ...activeFriendly.map(g=>({g,isRemote:false})),
    ...sharedFriendly.map(g=>({g,isRemote:true}))
  ];
  const liveCard=allOngoingFriendly.length?panel('held',boxHead('بُولات ودّية حاضرين جارية (تقدر تكمّل أي بولة)','table','<span class="chip gold">'+fmt(allOngoingFriendly.length)+' جارية</span>')+allOngoingFriendly.map(({g,isRemote})=>{
    const rInfo=isRemote?(g.live?watchProgress(g):fmt(g.rounds?.length??0)+' راوند متسجّل')+' · من جهاز تاني':roundPosition(g);
    const linkHref=g===state.active?'#ledger/'+esc(g.id):(isRemote?(g.live?'#watch/'+esc(g.id):'#rounds/'+esc(g.id)):'#resume');
    const actBtn=g===state.active
      ?btn('resume','كمّل البولة','primary compact-btn','play')
      :btn('takeover-game','كمّل البولة','primary compact-btn','play','data-id="'+esc(g.id)+'"');
    const viewBtn=isRemote?'<a class="btn quiet compact-btn" href="'+linkHref+'">'+icon('eye',14)+'مشاهدة</a>':'';
    return '<div class="history-row"><a class="row-main-link" href="'+linkHref+'"><strong>'+g.seats.map(name).join('، ')+'</strong><small>'+rInfo+'</small></a><div class="row-actions">'+actBtn+viewBtn+deleteGameBtn(g,true)+'</div></div>';
  }).join('')):'';

  const finishHeaders=placeLabels.map(l=>'<th scope="col" class="rank-stat">'+l+'</th>').join('');
  const tableBody=fRows.map((row,i)=>{
    const rate=row.games?fmt(Math.round(row.finishes[0]/row.games*100))+'٪':'—';
    const rCls=[playedAny && i===0 && row.finishes[0]>0?'leader':'',isMeId(row.id)?'is-me-row':''].filter(Boolean).join(' ');
    return '<tr'+(rCls?' class="'+rCls+'"':'')+'>'+
      '<td class="rank-position"><span class="rank">'+(playedAny && row.games?fmt(i+1):'—')+'</span></td>'+
      '<th scope="row" class="rank-player">'+person(row.id,false)+'</th>'+
      '<td class="rank-games">'+nTag(row.games)+'</td>'+
      '<td class="rank-points"><bdi class="num">'+rate+'</bdi></td>'+
      row.finishes.map(cnt=>'<td class="rank-stat">'+nTag(cnt)+'</td>').join('')+'</tr>';
  }).join('');
  const standPanel=panel('ranking',boxHead('حصيلة القعدات الودّية','trophy','<span class="chip">'+fmt(fGames.length)+' بولة</span>')+
    '<div class="table-wrap"><table class="standings" aria-label="ترتيب البولات الودية"><thead><tr><th scope="col" class="rank-position">#</th><th scope="col">اللاعب</th><th scope="col" class="rank-games">لعب</th><th scope="col" class="rank-points">نسبة الكينج</th>'+finishHeaders+'</tr></thead><tbody>'+tableBody+'</tbody></table></div>');

  const topKing=fRows.find(r=>r.finishes[0]>0);
  const topKooz=[...fRows].filter(r=>r.finishes[3]>0).sort((a,b)=>b.finishes[3]-a.finishes[3])[0];
  const guestCount=fGames.filter(g=>hasGuest(g)).length;
  const sideCard=panel('friendly-side',boxHead('أرقام الودّي','sparkle')+
    '<div class="friendly-kpis">'+
      '<div class="kpi-mini"><small>إجمالي الودّيات</small><strong>'+fmt(fGames.length)+'</strong><span>'+fmt(guestCount)+' مع ضيف</span></div>'+
      '<div class="kpi-mini"><small>ملك الودّي</small><strong>'+(topKing?name(topKing.id):'—')+'</strong><span>'+(topKing?fmt(topKing.finishes[0])+' كينج':'لسه بدري')+'</span></div>'+
      '<div class="kpi-mini"><small>أكتر كوز ودّي</small><strong>'+(topKooz?name(topKooz.id):'—')+'</strong><span>'+(topKooz?fmt(topKooz.finishes[3])+' كوز':'—')+'</span></div>'+
    '</div>'+
    '<p class="race-note">نتايج الودّي ما بتأثّرش على نقط الدوري أو التروفيات، لكن بتُستخدم كفيصل أخير عند التعادل الكامل في الدوري وفي المواجهات.</p>');

  const fList=fGames.slice().reverse().map(g=>{
    const sc=g.placementsOnly?'':'<bdi class="num">'+fmt(totals(g)[g.finalOrder[0]])+'</bdi>';
    const tag=hasGuest(g)?'ودّية مع ضيف':'ودّية';
    return '<a class="history-row'+(g.finalOrder.includes(myPlayerId())?' has-me-game':'')+'" href="#detail/'+esc(g.id)+'"><span class="empty-icon">'+icon('cards',20)+'</span><div><div class="history-head-line"><strong>'+name(g.finalOrder[0])+' · '+placeLabels[0]+'</strong>'+myFinishBadge(g)+'</div><small>'+gameDate(g)+' · '+tag+' · '+g.finalOrder.map(nameMe).join('، ')+'</small></div>'+sc+icon('chevron',16)+'</a>';
  }).join('');
  const histPanel=panel('history-panel',boxHead('سجل البُولات الودّية','history','<span class="chip">'+fmt(fGames.length)+'</span>')+
    (fList||'<div class="empty-block">'+icon('cards',30)+'<strong>لسه مفيش بُولات ودّية مكتملة</strong><p>دوس «ابدأ بُولة ودّية» فوق عشان تسجّل أول قعدة ودّية.</p></div>'));

  const rulesDrawer='<details class="panel compact-drawer"><summary>'+icon('layers',18)+'<span>نظام راوندات البُولة</span>'+icon('down',16)+'</summary><div class="drawer-body">'+formatCard()+'</div></details>';
  return hero+friendlyModal+onlineFriendlyCard+demoCard+liveCard+'<div class="home-grid"><div class="league-main">'+standPanel+histPanel+'</div><aside>'+sideCard+rulesDrawer+'</aside></div>';
}
function mobileInstallPage(){
  const ios=chosenInstallPlatform==='ios';
  const canonical=new URL('./',location.href);canonical.hash='install';
  const status=offlineReady?'جاهزة للعب من غير نت على الجهاز ده.':'افتح الأيقونة بالنت أول مرة لحد ما تظهر «جاهزة للعب من غير نت».';
  const choice=(id,label)=>'<button type="button" data-action="mobile-platform" data-value="'+id+'" aria-pressed="'+(chosenInstallPlatform===id)+'">'+label+'</button>';
  const steps=ios
    ? '<li>افتح لينك البولة في <bdi>Safari</bdi>، واضغط على <strong>مشاركة</strong> '+icon('share',16)+'.</li><li>اختار <strong>إضافة إلى الشاشة الرئيسية</strong>.</li><li>لو ظهر «فتح كتطبيق ويب»، فعّله. بعدين اضغط <strong>إضافة</strong>.</li>'
    : '<li>افتح لينك البولة في <bdi>Chrome</bdi>، واضغط على قائمة <strong>⋮</strong>.</li><li>اختار <strong>تثبيت التطبيق</strong> أو <strong>إضافة إلى الشاشة الرئيسية</strong>، وبعدين «تثبيت».</li>';
  const switcher='<div class="mobile-platforms" role="group" aria-label="نوع الموبايل">'+choice('ios','iPhone / iPad')+choice('android','Android')+'</div>';
  const direct=installState.canPrompt&&!ios?btn('mobile-install','تثبيت البولة','primary','phone'):'';
  const install=installState.installed?'<p class="mobile-installed">'+icon('check',19)+' البولة مفتوحة كتطبيق على الجهاز ده.</p>':
    switcher+direct+'<ol class="mobile-steps">'+steps+'</ol>';
  const guide=panel('mobile-guide','<div class="mobile-identity"><img width="76" height="76" alt="" src="./club-192.png"><div><h2>البولة</h2><p>حاسبة الاستيميشن وسجل الدوري</p></div></div>'+
    install+'<p class="offline-state" role="status">'+icon(offlineReady?'check':'clock',17)+status+'</p>');
  const unfinished=unfinishedGames();
  const transfer=panel('mobile-transfer',boxHead('نقل بولة مفتوحة','cards')+
    '<div class="mobile-body"><p>لو بدأت في المتصفح، احفظ البُولات المفتوحة في ملف. افتح الأيقونة واختار نفس الملف علشان تكمّل من آخر كول. نتايج البُولات المكتملة بترجع من سجل الدوري بالنت.</p>'+
    '<div class="mobile-actions">'+(unfinished.length?btn('mobile-export','حفظ البُولات في ملف','quiet','save'):'')+
    '<label class="btn quiet file-pick">'+icon('cards',17)+'<span>استيراد بُولات من ملف</span><input type="file" data-mobile-import accept=".json,application/json" aria-label="استيراد بُولات من ملف"></label></div></div>');
  const share=panel('mobile-share',boxHead('لينك التثبيت','share')+'<div class="mobile-body"><p>افتح اللينك ده على الموبايل اللي هتلعب عليه.</p>'+
    '<div class="mobile-actions"><a class="mobile-url" dir="ltr" href="'+esc(canonical.href)+'">'+esc(canonical.hostname)+'</a>'+
    btn('mobile-copy','نسخ اللينك','quiet','share')+'</div></div>');
  return title('تثبيت البولة على الموبايل','', '<a class="btn quiet" href="#menu">'+icon('grid',16)+'القائمة الرئيسية</a>')+
    '<div class="mobile-layout">'+guide+'<aside>'+share+transfer+'</aside></div><p class="form-error" role="status" id="mobile-feedback" '+(installFeedback?'':'hidden')+'>'+esc(installFeedback)+'</p>';
}
function resumePicker(){
  const localPending=unfinishedGames();
  const remotePending=sharedOngoingGames(state,'all');
  const combined=[...localPending.map(g=>({g,isRemote:false})),...remotePending.map(g=>({g,isRemote:true}))];
  const back='<a class="btn quiet" href="#menu">'+icon('grid',16)+'القائمة الرئيسية</a>';
  const rows=combined.map(({g,isRemote})=>{
    const pos=isRemote?(g.live?watchProgress(g):fmt(g.rounds?.length??0)+' راوند متسجّل')+' · بدأت على جهاز تاني':roundPosition(g)+(g===state.active?' · البُولة المفتوحة':'');
    return '<div class="history-row"><div><strong>'+g.seats.map(name).join('، ')+'</strong><small>'+
      dateText(g.startedAt)+' · '+pos+'</small></div><div class="row-actions">'+
      btn('takeover-game','كمّل البولة','primary compact-btn','play','data-id="'+esc(g.id)+'" aria-label="استكمال بولة '+g.seats.map(name).join('، ')+'"')+
      (isRemote?'<a class="btn quiet compact-btn" href="#watch/'+esc(g.id)+'">'+icon('eye',14)+'مشاهدة</a>':'')+
      deleteGameBtn(g,true)+'</div></div>';
  }).join('');
  return title('استكمال البولة',combined.length?'اختار أي بولة جارية عشان تكمّلها من موبايلك حتى لو حد تاني اللي بدأها.':'مفيش بُولات جارية للاستكمال.',back)+
    (combined.length?panel('held',rows):btn('new','بدء بولة جديدة','primary','plus'));
}
function home(){return league();}
function playingCardArt(id,edition=savedCardEdition(state,id)||'heritage'){
  const card=leagueCards[id];
  if(card)return '<span class="playing-art art-'+edition+'" style="background-position:'+card.x+'% '+card.y+'%" aria-hidden="true"></span>';
  const p=idMap[id]||{name:id,alias:'',mark:'♠',ink:'#efc265',bg:'#252a28'};
  const tag=esc(p.alias||p.mark);
  return '<span class="playing-art custom-card" style="--card-ink:'+esc(p.ink)+';--card-tone:'+esc(p.bg)+'" aria-hidden="true"><i class="cc-top">'+esc(p.mark)+'</i><b class="cc-mid">♠</b><em class="cc-bot">'+tag+'</em></span>';
}
function seatCard(id,edition){
  if(isGuestSeat(id))return '<span class="guest-card-back has-bola-back" aria-hidden="true">'+renderBolaCardBackSvg('bola-logo','bola-card-back-svg','g-'+id)+'</span>';
  return championshipStars(id)+playingCardArt(id,Object.hasOwn(deckEditions,edition)?edition:undefined);
}
function championshipStars(id){
  const count=titleCount(state,id);
  const style=selectedTrophyStyle(state,'leagueChampion');
  return count?'<span class="league-stars'+(style?' stars-'+style:'')+'" role="img" aria-label="بطولات الدوري '+fmt(count)+'" title="بطولات الدوري '+fmt(count)+'">'+'★'.repeat(count)+'</span>':'';
}
function artPortrait(id,edition){
  return '<span class="art-portrait">'+championshipStars(id)+playingCardArt(id,edition)+'</span>';
}
function awardName(t){
  const context=t.group==='wins'?'كسب ':t.group==='losses'?'خسارة ':'';
  return context+'<bdi lang="en">'+esc(t.title)+'</bdi> · '+esc(t.level||t.labels[t.earned-1]);
}
function trophyLine(id,report){
  const earned=report.trophies.filter(t=>t.earned);
  const entries=earned.map(t=>'<span>'+(chosenTrophyPicture(t.id)||icon('medal',14))+awardName(t)+'</span>').join('');
  return '<div class="card-trophy-line" aria-label="تروفيات '+name(id)+'"'+(earned.length?' tabindex="0"':'')+'>'+(entries||'<span>لسه مفيش تروفيات</span>')+'</div>';
}
function reportFor(id){
  const records=savedLeagueScores(state);
  const dailyWins=computeDailyWinCounts(state)[id]||0;
  return playerTrophies(id,completedLeagueGames(records.games),records.ongoing,false,{daily:dailyWins});
}


function memberCard(p,stats,note=''){
  const on=pick.includes(p.id);
  const alias=p.alias?'<small lang="en" dir="ltr">'+p.alias+'</small>':'';
  const face=playingCardArt(p.id)+'<strong>'+name(p.id)+'</strong>'+alias;
  const palette=' style="--card-ink:'+p.ink+';--card-tone:'+p.bg+'"';
  const above='<div class="player-card-stack">'+championshipStars(p.id);
  const below=trophyLine(p.id,reportFor(p.id))+'</div>';
  if(stats){
    const figures='<div class="card-stats"><span>لعب '+nTag(stats.games)+'</span><span>نقط الدوري '+nTag(stats.points)+'</span></div>';
    return above+'<a class="profile game-card roster-card" href="#players/'+playerRoute(p.id)+'" aria-label="سجل '+name(p.id)+'"'+palette+'>'+face+figures+'</a>'+below;
  }
  return above+'<button type="button" class="profile game-card '+(on?'chosen':'')+'"'+palette+' data-action="pick" data-id="'+p.id+'" aria-label="'+name(p.id)+(note?'، '+note:'')+'" aria-pressed="'+on+'">'+face+(note?'<small class="race-seat-note">'+note+'</small>':'')+
    '<span class="pick-check">'+icon(on?'check':'plus',15)+'</span></button>'+below;
}

function trophyPicture(item,style){
  const x=(item.slot%5)*25,y=Math.floor(item.slot/5)*25;
  return '<span class="trophy-picture pic-'+style+'" style="background-position:'+x+'% '+y+'%" aria-hidden="true"></span>';
}
function chosenTrophyPicture(id){
  const style=selectedTrophyStyle(state,id);
  return style?trophyPicture(artItem(id),style):'';
}
function trophyDesignRow(item,expanded){
  const chosen=selectedTrophyStyle(state,item.id);
  const choices=trophyStyles.map((style,i)=>{
    const selected=chosen===style.id,number=fmt(i+1),caption=item.captions[i];
    return '<button type="button" id="design-'+item.id+'-'+style.id+'" class="trophy-choice" data-action="trophy-style" data-id="'+item.id+'" data-value="'+style.id+'" aria-label="'+item.title+'، اختيار '+number+'، '+caption+'" aria-pressed="'+selected+'">'+
      trophyPicture(item,style.id)+'<span class="choice-info"><span class="choice-number">'+number+'</span><span><strong>'+caption+'</strong><small>'+style.label+'</small></span>'+
      (selected?'<span class="choice-check">'+icon('check',16)+'</span>':'')+'</span></button>';
  }).join('');
  const zoomBtn='<button type="button" class="text-btn design-zoom" data-action="toggle-trophy-zoom" data-id="'+item.id+'">'+(expanded?'تصغير':'كبّر الرسومات')+'</button>';
  return '<article class="panel design-row'+(expanded?' expanded':'')+'"><header><div><h2 lang="en" dir="ltr">'+item.title+'</h2><p>'+item.rule+'</p></div>'+zoomBtn+'</header>'+
    '<div class="design-choices" role="group" aria-label="رسومات '+item.title+'">'+choices+'</div></article>';
}
async function copyTrophyStyles(){
  const lines=trophyArtItems.flatMap(item=>{
    const index=trophyStyles.findIndex(style=>style.id===selectedTrophyStyle(state,item.id));
    return index<0?[]:[artGroups[item.group]+' · '+item.title+' — '+fmt(index+1)+' · '+item.captions[index]];
  });
  if(!lines.length)return;
  const summary=lines.join('\n');
  try{await navigator.clipboard.writeText(summary);notify('اتنسخت اختياراتك.');}
  catch{
    const field=document.getElementById('design-copy');
    if(field){field.hidden=false;const area=field.querySelector('textarea');area.value=summary;area.focus();area.select();}
  }
}
function renderTrophyRewardFootnote(t){
  const titleRw=TROPHY_TITLE_REWARDS.find(r=>r.trophyId===t.id);
  const backRw=CARD_BACK_REWARDS.find(b=>b.unlockTrophy===t.id);
  if(!titleRw && !backRw)return '';
  const unlocked=(t.earned||0)>=(titleRw?.minEarned||backRw?.minEarned||3);
  const parts=[];
  if(titleRw)parts.push('لقب «'+titleRw.title+'»');
  if(backRw)parts.push('ضهر «'+backRw.name+'»');
  return '<div class="trophy-reward-note'+(unlocked?' is-unlocked':'')+'">'+svgIcon(unlocked?'check':'lock',13)+'<span>مكافأة '+(titleRw?.tier||backRw?.tierLabel||'الذهبي')+': '+parts.join(' + ')+'</span></div>';
}
function trophyTile(t){
  const current=t.earned?t.labels[t.earned-1]:'لسه ما حصلش عليه';
  const goal=t.next??t.levels.at(-1);
  const levels=t.levels.map((target,i)=>'<li class="'+(i<t.earned?'achieved':'')+'">'+
    (i<t.earned?icon('check',13):'')+t.labels[i]+' '+nTag(target)+'</li>').join('');
  const message=t.next?'ناقص '+nTag(t.remaining)+' '+(t.id==='legendary'?'مستوى':'')+' لحد '+t.labels[t.earned]:'اكتملت كل المستويات';
  return '<article class="trophy-tile"><div class="trophy-title"><div class="trophy-name">'+chosenTrophyPicture(t.id)+'<h3 lang="en" dir="ltr">'+t.title+'</h3></div>'+
    '<span class="trophy-status level-'+t.earned+(t.earned && t.labels.length===1?' platinum':'')+'">'+(t.earned?icon('medal',15):'')+current+'</span></div>'+
    '<p class="trophy-rule">'+t.rule+'</p><div class="trophy-progress"><span>'+message+'</span><bdi class="num" dir="ltr">'+fmt(Math.min(t.value,goal))+' / '+fmt(goal)+'</bdi></div>'+
    '<progress aria-label="التقدّم في '+t.title+'" value="'+Math.min(t.value,goal)+'" max="'+goal+'"></progress><ul class="medal-levels" aria-label="المستويات">'+levels+'</ul>'+renderTrophyRewardFootnote(t)+'</article>';
}
function trophiesPage(){
  const routeP=routePlayer(pageId());
  if(routeP){trophyPlayerId=routeP;trophyHubTouched=true;}
  else if(!trophyHubTouched && myPlayerId() && players.some(p=>p.id===myPlayerId()))trophyPlayerId=myPlayerId();
  const reqGroup=location.hash.split('/')[2];
  if(reqGroup && Object.hasOwn(trophyGroups,reqGroup))trophyGroup=reqGroup;
  const orderedPs=orderedPlayersForMe(players);
  const id=players.some(p=>p.id===trophyPlayerId)?trophyPlayerId:(orderedPs[0]?.id||players[0].id);
  trophyPlayerId=id;

  const modeTabs='<div class="hub-tabs cols-2" role="tablist" aria-label="وضع التروفيات">'+
    '<button type="button" class="hub-tab'+(trophyView==='progress'?' is-active':'')+'" data-action="trophy-view" data-value="progress" aria-pressed="'+(trophyView==='progress')+'">'+icon('medal',16)+'<span>إنجازات اللعيبة</span></button>'+
    '<button type="button" class="hub-tab'+(trophyView==='designs'?' is-active':'')+'" data-action="trophy-view" data-value="designs" aria-pressed="'+(trophyView==='designs')+'">'+icon('palette',16)+'<span>أشكال التروفيات</span></button>'+
    '</div>';

  if(trophyView==='designs'){
    const group=Object.hasOwn(artGroups,trophyDesignGroup)?trophyDesignGroup:'general';
    const focus=trophyZoomId?artItem(trophyZoomId):null;
    const expanded=focus?.group===group;
    const list=trophyArtItems.filter(item=>item.group===group);
    const selected=trophyArtItems.filter(item=>selectedTrophyStyle(state,item.id)).length;
    const groupPills='<div class="call-filter-pills hub-pills" role="group" aria-label="أنواع التروفيات">'+
      Object.entries(artGroups).map(([key,label])=>'<button type="button" class="call-filter-pill'+(group===key?' is-active':'')+'" data-action="select-design-group" data-value="'+key+'" aria-pressed="'+(group===key)+'">'+label+'</button>').join('')+
      '</div>';
    return title('التروفيات','تقدّم اللعيبة وتخصيص شكل كل تروفي في مكان واحد.')+modeTabs+groupPills+
      '<div class="design-tools"><span>اخترت شكل <strong>'+nTag(selected)+' من '+nTag(trophyArtItems.length)+'</strong></span>'+
      btn('copy-trophy-styles','نسخ اختياراتي','quiet','list',selected?'':'disabled')+'</div>'+
      '<label class="design-copy" id="design-copy" hidden>اختياراتك جاهزة للنسخ<textarea readonly rows="5"></textarea></label>'+
      '<div class="design-list">'+(expanded?[focus]:list).map(item=>trophyDesignRow(item,expanded)).join('')+'</div>';
  }

  const group=Object.hasOwn(trophyGroups,trophyGroup)?trophyGroup:'general';
  const {trophies,unlocked,placementsOnly}=reportFor(id);
  const playerStrip='<div class="hub-player-strip" role="group" aria-label="اختار اللاعب">'+orderedPs.map(p=>
    '<button type="button" class="hub-player-chip'+(p.id===id?' is-active':'')+(isMeId(p.id)?' is-me-chip':'')+'" data-action="select-trophy-player" data-id="'+esc(p.id)+'" aria-pressed="'+(p.id===id)+'">'+
    avatar(p.id)+'<strong>'+name(p.id)+(isMeId(p.id)?'<em class="me-tag">إنت</em>':'')+'</strong></button>'
  ).join('')+'</div>';
  const catPills='<div class="call-filter-pills hub-pills" role="group" aria-label="أقسام التروفيات">'+
    Object.entries(trophyGroups).map(([key,label])=>'<button type="button" class="call-filter-pill'+(key===group?' is-active':'')+'" data-action="select-trophy-group" data-value="'+key+'" aria-pressed="'+(key===group)+'">'+label+'</button>').join('')+
    '</div>';
  const items=trophies.filter(t=>t.group===group);
  const sections=[['حصل عليه',items.filter(t=>t.earned)],['لسه ناقصه',items.filter(t=>!t.earned)]].map(([label,subItems])=>
    '<section class="trophy-section"><h3>'+label+' <span>'+fmt(subItems.length)+'</span></h3>'+
    (subItems.length?'<div class="trophy-grid">'+subItems.map(trophyTile).join('')+'</div>':'<p class="trophy-empty">'+
      (label==='حصل عليه'?'لسه أول تروفي في القسم ده قدامه.':'حصل على كل تروفيات القسم ده.')+'</p>')+'</section>').join('');
  const info=placementsOnly?'<p class="trophy-history-note">'+fmt(placementsOnly)+' من بُولات اللاعب متسجّلة بالمراكز بس. بتدخل في عدّاد الكينج، وتروفيات الكولات بتعتمد على الراوندات المسجّلة.</p>':'';
  return title('التروفيات','تقدّم اللعيبة وتخصيص شكل كل تروفي في مكان واحد.')+modeTabs+playerStrip+
    panel('trophy-book',boxHead('تروفيات '+name(id),'medal','<span class="chip gold">حصل على '+nTag(unlocked)+' من '+nTag(trophies.length)+'</span>')+catPills+sections+info);
}
function trophyDesignsPage(){trophyView='designs';return trophiesPage();}
function rosterPanel(rows){
  const list=orderedPlayersForMe(players);
  return '<details class="panel compact-drawer"><summary>'+icon('cards',18)+'<span>كروت لاعيبة الدوري ('+fmt(players.length)+')</span>'+icon('down',16)+'</summary><div class="drawer-body"><div class="roster-grid">'+
    list.map(p=>memberCard(p,rows.find(row=>row.id===p.id))).join('')+'</div></div></details>';
}

function playerRecordsPage(){
  const routeP=routePlayer(pageId());
  if(routeP){activePlayerId=routeP;playerHubTouched=true;}
  else if(!playerHubTouched && myPlayerId() && players.some(p=>p.id===myPlayerId()))activePlayerId=myPlayerId();
  const orderedPs=orderedPlayersForMe(players);
  const id=players.some(p=>p.id===activePlayerId)?activePlayerId:(routeP||orderedPs[0]?.id||'zezo');
  activePlayerId=id;

  const playerStrip='<div class="hub-player-strip" role="group" aria-label="اختار اللاعب">'+orderedPs.map(p=>
    '<button type="button" class="hub-player-chip'+(p.id===id?' is-active':'')+(isMeId(p.id)?' is-me-chip':'')+'" data-action="select-hub-player" data-id="'+esc(p.id)+'" aria-pressed="'+(p.id===id)+'">'+
    avatar(p.id)+'<strong>'+name(p.id)+(isMeId(p.id)?'<em class="me-tag">إنت</em>':'')+'</strong></button>'
  ).join('')+'</div>';

  const hasCustomArt=Object.hasOwn(leagueCards,id);
  if(playerSubTab!=='stats')playerSubTab='career';
  const tabDefs=[
    ['career','history','المسيرة والبُولات'],
    ['stats','chart','أرقامه وكولاته']
  ];
  const subTabs='<div class="hub-tabs cols-2" role="tablist" aria-label="تفاصيل اللاعب">'+tabDefs.map(([k,ic,lbl])=>
    '<button type="button" class="hub-tab'+(playerSubTab===k?' is-active':'')+'" data-action="player-subtab" data-value="'+k+'" aria-pressed="'+(playerSubTab===k)+'">'+icon(ic,16)+'<span>'+lbl+'</span></button>'
  ).join('')+'</div>';

  const records=savedLeagueScores(state), games=completedLeagueGames(records.games);
  const unfinished=records.ongoing.filter(g=>g.seats.includes(id) && !isFillerSeat(g,id));
  const report=playerTrophies(id,games,unfinished,true,{daily:computeDailyWinCounts(state)[id]||0});

  if(playerSubTab==='stats'){
    const anReport=computeAnalytics(games,{includeFriendly:false,memberIds:allRoster(state).map(p=>p.id)});
    const p=anReport.players.find(x=>x.id===id);
    const callReport=leagueCallStatistics(state);
    const callRow=callReport.rows.find(r=>r.id===id);
    const formLabels=['K','S','U','Z'];
    const formBadges=p?.form?.length?p.form.slice(-8).map(pl=>'<span class="form-badge pl-'+pl+'" title="'+placementNames[pl]+'">'+formLabels[pl]+'</span>').join(''):'<span class="muted-cell">لسه مفيش بولات</span>';
    const distBar=p?.games?p.finishes.map((cnt,i)=>'<i class="pl-seg-'+i+'" style="width:'+(cnt/p.games*100).toFixed(1)+'%" title="'+placementNames[i]+': '+fmt(cnt)+'"></i>').join(''):'';
    const detailCards=p?'<div class="player-deep-grid">'+
      '<div class="kpi-card"><small>نسبة الكينج</small><strong>'+fmt(Math.round(p.kingRate*100))+'٪</strong><span>'+fmt(p.finishes[0])+' من '+fmt(p.games)+' بولة رسمية</span></div>'+
      '<div class="kpi-card"><small>كسب الراوندات</small><strong>'+(p.totalRounds?fmt(Math.round(p.roundWinRate*100))+'٪':'—')+'</strong><span>'+fmt(p.roundWins)+' كسب · '+fmt(p.roundLosses)+' خسارة</span></div>'+
      '<div class="kpi-card"><small>متوسط السكور</small><strong>'+(p.avgScore!==null?fmt(Math.round(p.avgScore)):'—')+'</strong><span>أعلى '+fmt(p.highGame?.score??0)+' · أقل '+fmt(p.lowGame?.score??0)+'</span></div>'+
      '<div class="kpi-card"><small>أطول سلسلة</small><strong>'+fmt(p.maxKingStreak)+' كينج</strong><span>راوندات متتالية: '+fmt(p.maxRoundStreak)+'</span></div>'+
      '<div class="kpi-card"><small>اللون المفضل</small><strong>'+(p.favSuit?p.favSuit.mark+' '+p.favSuit.name:'—')+'</strong><span>'+(p.favSuit?fmt(Math.round(p.favSuit.rate*100))+'٪ ('+fmt(p.favSuit.wins)+'/'+fmt(p.favSuit.played)+')':'لسه بدري')+'</span></div>'+
      '<div class="kpi-card"><small>أقوى كول</small><strong>'+(p.bestCall?statCallName(p.bestCall.key):'—')+'</strong><span>'+(p.bestCall?fmt(Math.round(p.bestCall.rate*100))+'٪ ('+fmt(p.bestCall.wins)+'/'+fmt(p.bestCall.attempts)+')':'لسه بدري')+'</span></div>'+
      '<div class="kpi-card"><small>العقدة</small><strong>'+(p.nemesis?name(p.nemesis.opp):'مفيش')+'</strong><span>'+(p.nemesis?'كسبان '+fmt(p.nemesis.w)+' وخسران '+fmt(p.nemesis.l):'متفوّق على الكل')+'</span></div>'+
      '<div class="kpi-card"><small>الضحية المفضلة</small><strong>'+(p.victim?name(p.victim.opp):'مفيش')+'</strong><span>'+(p.victim?'كسبان '+fmt(p.victim.w)+' وخسران '+fmt(p.victim.l):'—')+'</span></div>'+
      '</div>':'';
    const callBody=callRow?callStatKinds.map(key=>'<tr><th scope="row"><bdi lang="en">'+statCallName(key)+'</bdi></th>'+callStatCells(callRow,key)+'</tr>').join(''):'';
    const callCard=callRow?panel('call-stat-card',boxHead('تفصيل كولات '+name(id),'cards','<span class="call-round-count">'+nTag(callRow.wins+callRow.losses)+' راوند</span>')+callStatTable('كولات '+name(id),'الكول',callBody)):'';
    return title('سجل اللاعبين','تاريخ كل لاعب ومواسمه وتفصيل أرقامه وكولاته.')+playerStrip+subTabs+
      panel('player-deep',boxHead('ملخّص أداء '+name(id),'chart')+
        '<div class="player-deep-top"><div><small>آخر البُولات (الفورمة)</small><div class="form-strip">'+formBadges+'</div></div>'+
        '<div class="dist-wrap"><small>توزيع المراكز (K / S / U / Z)</small><div class="dist-bar">'+distBar+'</div></div></div>'+detailCards)+callCard;
  }

  const allMatches=games.map((game,index)=>({game,number:game.openingNumber||index+1,place:game.finalOrder?.indexOf(id)??-1})).filter(m=>m.place>=0 && !hasInitialBots(m.game));
  const fillerMatches=allMatches.filter(({game})=>isFillerSeat(game,id));
  const matches=allMatches.filter(({game})=>!isFillerSeat(game,id));
  const official=matches.filter(({game})=>!hasGuest(game) && !game.exhibition && (!game.titlePlayoff || game.leaguePlayers?.includes(id)));
  const isMineCard=hasCustomArt && isMeId(id);
  const cardBtn=isMineCard
    ?'<button type="button" class="profile game-card" data-action="open-profile-cosmetics" aria-label="تخصيص شكل كارتك من البروفايل" title="تخصيص شكل كارتك من البروفايل">'+playingCardArt(id)+'</button>'
    :'<div class="profile game-card">'+playingCardArt(id)+'</div>';
  const editMyCardNote=isMineCard?'<button type="button" class="text-btn career-card-link" data-action="open-profile-cosmetics">'+icon('palette',14)+'تغيير رسمة الكارت من البروفايل</button>':'';
  const portrait='<div class="player-card-stack career-portrait">'+championshipStars(id)+cardBtn+editMyCardNote+trophyLine(id,report)+'</div>';
  const counts=placeLabels.map((label,i)=>'<span>'+label+' <strong>'+fmt(official.filter(m=>m.place===i).length)+'</strong></span>').join('');
  const seasons=(state.seasons||[{number:1}]).slice().reverse().map(season=>{
    const rows=seasonTable(state,null,season.number);
    const row=rows.find(r=>r.id===id);
    if(!row)return '';
    const place=row.rank??(1+rows.filter(r=>r.points>row.points).length);
    const endedTag=season.ended && season.winner!==id?' · منتهي':'';
    const medal=season.winner===id?' · ★ بطل الدوري'+(season.wonAt?' · '+dateText(season.wonAt):''):endedTag;
    return '<div class="career-season"><strong>'+seasonLabel(season)+medal+'</strong><div>المركز '+fmt(place)+' · '+fmt(row.points)+' نقطة · '+fmt(row.games)+' بولة رسمية</div></div>';
  }).join('');
  const renderCareerRow=({game,number,place},asFiller=false)=>{
    const date=gameDate(game);
    const gSeasons=gameSeasons(game);
    const seasonText=gSeasons.length>1?gSeasons.map(n=>seasonTitle(n,state)).join(' + '):seasonTitle(gSeasons[0]??1,state);
    const partialTag=game.endedEarly?' · انتهت مبكرًا ('+fmt(game.rounds?.length??0)+' راوند)':'';
    const kind=(asFiller?'كمالة عدد':hasGuest(game)?'ودّية مع ضيف':game.exhibition?'ودّية':game.titlePlayoff?'فاصلة الدوري':seasonText)+partialTag;
    const score=game.rounds?.length && game.seats?(game.partialRounds?'سكور الراوندات المحفوظة ':'السكور ')+fmt(totals(game)[id]):'متسجّلة بالمراكز فقط';
    const awards=asFiller?[]:(report.milestones[game.id]||[]);
    const earned=awards.length?'<small class="earned-at">حصل على '+awards.map(awardName).join('، ')+'</small>':'';
    return '<a class="career-match" href="#detail/'+encodeURIComponent(game.id)+'/players/'+playerRoute(id)+'"><strong>بُولة '+fmt(number)+' · '+placeLabels[place]+fillerBadge(asFiller)+'</strong><small>'+[date,kind,score].filter(Boolean).join(' · ')+'</small><small>'+game.finalOrder.map(name).join('، ')+'</small>'+earned+'</a>';
  };
  const historyList=matches.slice().reverse().map(m=>renderCareerRow(m,false)).join('');
  const fillerSection=fillerMatches.length?panel('career-games career-fillers',boxHead('كمالة عدد (لا تُحتسب)','people','<span class="chip">'+nTag(fillerMatches.length)+'</span>')+fillerMatches.slice().reverse().map(m=>renderCareerRow(m,true)).join('')):'';
  const live=unfinished.map(g=>'<a class="career-match" href="'+(g===state.active?'#ledger':g.stage==='archive'?'#rounds/'+esc(g.id):'#history')+'"><strong>'+(g.stage==='archive'?'راوندات محفوظة':g===state.active?'بُولة شغّالة':'بُولة موقوفة')+'</strong><small>'+dateText(g.startedAt)+' · '+fmt(g.rounds.length)+' راوند متسجّل</small></a>').join('');
  return title('سجل اللاعبين','تاريخ كل لاعب ومواسمه وتفصيل أرقامه وكولاته.')+playerStrip+subTabs+
    '<div class="career-layout"><aside>'+portrait+
      panel('career-seasons',boxHead('مواسم الدوري','crown')+seasons)+'</aside><div class="career-content">'+
      panel('career-overview',boxHead('حصيلة '+name(id),'chart')+'<div class="career-summary"><span>كل البُولات <strong>'+fmt(matches.length)+'</strong></span><span>بُولات الدوري المحتسبة <strong>'+fmt(official.length)+'</strong></span><span>بطولات الدوري <strong>'+fmt(titleCount(state,id))+'</strong></span></div><div class="career-summary">'+counts+'</div>')+
      panel('career-games',boxHead('تاريخ البُولات','history')+live+(historyList||'<p class="career-empty">لسه مفيش بُولات مكتملة للاعب ده.</p>'))+fillerSection+'</div></div>';
}

function kingStreakPanel(rows){
  const contenders=rows.filter(row=>row.streak || row.kingTriples)
    .sort((a,b)=>b.streak-a.streak || b.kingTriples-a.kingTriples);
  const heading=boxHead('كينج ٣ بُولات ورا بعض','crown',chosenTrophyPicture('threeKings'));
  const rule='<p class="streak-rule">بنعدّ البُولات الرسمية اللي اللاعب شارك فيها. أي مركز غير كينج بيصفّر السلسلة الحالية.</p>';
  const entries=contenders.map(row=>{
    const target=row.streak<kingStreakTarget?' <small>من '+fmt(kingStreakTarget)+'</small>':'';
    return '<tr'+(isMeId(row.id)?' class="is-me-row"':'')+'><th scope="row">'+person(row.id,false)+'</th><td class="streak-run">'+nTag(row.streak)+target+'</td><td>'+nTag(row.kingTriples)+'</td></tr>';
  }).join('');
  const table=entries?'<table class="streak-table" aria-label="سلاسل الكينج لكل لاعب"><thead><tr><th scope="col">اللاعب</th><th scope="col">كينج متتالي</th><th scope="col">ثلاثيات مكتملة</th></tr></thead><tbody>'+entries+'</tbody></table>':'';
  const status=contenders.some(row=>row.kingTriples)?'':'<p class="streak-status">لسه محدش كمّل الثلاثية.</p>';
  return panel('king-streak-panel',heading+rule+table+status);
}

function renderAwardsGrid(awards){
  if(!awards.length)return '';
  return '<div class="awards-grid">'+awards.map(a=>
    '<article class="award-tile"><span class="award-ico" aria-hidden="true">'+svgIcon(a.icon,22)+'</span><div><small>'+esc(a.title)+'</small><strong>'+name(a.id)+'</strong><b>'+esc(a.value)+'</b></div></article>'
  ).join('')+'</div>';
}

function renderSuitDominance(report){
  const cards=suits.map(s=>{
    const g=report.suitGlobal[s.id];
    const king=report.suitKings[s.id];
    const warm=s.id==='hearts'||s.id==='diamonds';
    const rate=g.totalEntries?Math.round(g.wins/g.totalEntries*100):0;
    return '<article class="suit-stat-card suit-'+s.id+'"><div class="suit-stat-head"><span class="suit-big'+(warm?' warm':'')+'" aria-hidden="true">'+s.mark+'</span><div><strong>'+s.name+'</strong><small>اتلعب '+nTag(g.played)+' راوند'+(g.called?' · اتطلب '+nTag(g.called):'')+'</small></div></div>'+
      '<div class="suit-stat-meta"><span>نسبة نجاح اللعيبة <b>'+fmt(rate)+'٪</b></span>'+(king?'<span>ملك اللون: <strong>'+name(king.id)+'</strong> ('+fmt(Math.round(king.rate*100))+'٪)</span>':'<span>لسه مفيش بيانات كافية</span>')+'</div></article>';
  }).join('');
  const headCols=suits.map(s=>'<th scope="col">'+(s.id==='hearts'||s.id==='diamonds'?'<i class="ps-suit warm">'+s.mark+'</i>':s.mark)+' '+s.name+'</th>').join('');
  const bodyRows=report.players.filter(p=>p.totalRounds>0).map(p=>'<tr><th scope="row">'+person(p.id,false)+'</th>'+
    suits.map(s=>{
      const st=p.suits[s.id];
      if(!st.played)return '<td class="muted-cell">—</td>';
      const pct=Math.round(st.wins/st.played*100);
      const net=Math.round(st.delta);
      return '<td><strong>'+fmt(pct)+'٪</strong><small>كسب '+fmt(st.wins)+' من '+fmt(st.played)+'</small><small class="'+(net>=0?'pos-mini':'neg-mini')+'">صافي '+signed(net)+' ن</small></td>';
    }).join('')+'</tr>').join('');
  return panel('analytics-suits',boxHead('سيطرة الألوان','cards')+'<div class="suit-stat-grid">'+cards+'</div>'+
    (bodyRows?'<div class="table-wrap"><table class="analytics-table" aria-label="أداء اللاعبين حسب اللون"><thead><tr><th>اللاعب</th>'+headCols+'</tr></thead><tbody>'+bodyRows+'</tbody></table></div>':''));
}

function renderPhaseComparison(report){
  const headCols=analyticsPhases.map(ph=>'<th scope="col">'+ph.label+'</th>').join('');
  const bodyRows=report.players.filter(p=>p.totalRounds>0).map(p=>'<tr><th scope="row">'+person(p.id,false)+'</th>'+
    analyticsPhases.map(ph=>{
      const st=p.phases[ph.id];
      if(!st.played)return '<td class="muted-cell">—</td>';
      const pct=Math.round(st.wins/st.played*100);
      const avgNum=Math.round((st.delta/st.played)*10)/10;
      const avgStr=(avgNum>0?'+':'')+fmt(avgNum);
      return '<td><strong>'+fmt(pct)+'٪</strong><small class="'+(avgNum>=0?'pos-mini':'neg-mini')+'">'+avgStr+' ن/راوند</small><small>من '+fmt(st.played)+' راوند</small></td>';
    }).join('')+'</tr>').join('');
  if(!bodyRows)return '';
  return panel('analytics-phases',boxHead('أداء مراحل البُولة (العادي vs الدابل vs الألوان)','layers')+
    '<p class="settings-hint">الرقم الكبير هو نسبة نجاح اللاعب في المرحلة، وتحته متوسط النقط اللي بيجيبها في الراوند الواحد وعدد الراوندات اللي لعبها فيها.</p>'+
    '<div class="table-wrap"><table class="analytics-table" aria-label="أداء مراحل البولة"><thead><tr><th>اللاعب</th>'+headCols+'</tr></thead><tbody>'+bodyRows+'</tbody></table></div>');
}

function renderH2HMatrix(report,heading='مواجهات اللعيبة المباشرة'){
  const activePs=report.players.filter(p=>p.games>0);
  if(activePs.length<2)return '';
  const hasAny=activePs.some(p=>Object.keys(p.h2h).length>0);
  if(!hasAny)return '';
  const shortLabel=id=>{const parts=playerName(id).split(' ');return esc(parts[0]);};
  const heads=activePs.map(p=>'<th scope="col" title="'+name(p.id)+'">'+shortLabel(p.id)+'</th>').join('');
  const rows=activePs.map(p=>'<tr><th scope="row">'+person(p.id,false)+'</th>'+activePs.map(o=>{
    if(p.id===o.id)return '<td class="h2h-self">—</td>';
    const pair=p.h2h[o.id];
    if(!pair || (pair[0]+pair[1])===0)return '<td class="muted-cell">٠–٠</td>';
    const cls=pair[0]>pair[1]?'h2h-win':pair[0]<pair[1]?'h2h-loss':'h2h-tie';
    return '<td class="'+cls+'"><bdi dir="ltr">'+fmt(pair[0])+'–'+fmt(pair[1])+'</bdi></td>';
  }).join('')+'</tr>').join('');
  return panel('analytics-h2h',boxHead(heading,'people')+
    '<p class="settings-hint">اقرأ الصف: كام مرة اللاعب اللي على اليمين سبق اللاعب اللي في العمود (الأخضر يعني سابق، الأحمر يعني خسران).</p>'+
    '<div class="table-wrap"><table class="analytics-table h2h-matrix" aria-label="'+heading+'"><thead><tr><th>اللاعب</th>'+heads+'</tr></thead><tbody>'+rows+'</tbody></table></div>');
}

function renderCallsBreakdown(report,callFilter='',scopeTarget='analytics'){
  const activeRows=report.players.filter(p=>p.totalRounds>0);
  if(!activeRows.length)return '<p class="career-empty">لسه مفيش راوندات مسجّلة في النطاق ده.</p>';
  const boldest=[...activeRows].filter(p=>p.led>0).sort((a,b)=>(b.led/b.totalRounds)-(a.led/a.totalRounds) || b.led-a.led)[0];
  const sharpest=[...activeRows].filter(p=>p.led>=4).sort((a,b)=>(b.ledWins/b.led)-(a.ledWins/a.led) || b.ledWins-a.ledWins)[0];
  const calmest=[...activeRows].filter(p=>p.notLed>=4).sort((a,b)=>(b.notLedWins/b.notLed)-(a.notLedWins/a.notLed) || b.notLedWins-a.notLedWins)[0];
  const totalSpecial=activeRows.reduce((s,p)=>s+p.led,0), totalSpecialWins=activeRows.reduce((s,p)=>s+p.ledWins,0);
  const styleSummary='<div class="macro-kpis style-kpis">'+
    '<div class="kpi-mini"><small>الأجرأ (أكتر واحد بيكوّل)</small><strong>'+(boldest?name(boldest.id):'—')+'</strong><span>'+(boldest?fmt(Math.round(boldest.led/boldest.totalRounds*100))+'٪ من راونداته ('+fmt(boldest.led)+')':'—')+'</span></div>'+
    '<div class="kpi-mini"><small>الأضمن لما يطلب كول</small><strong>'+(sharpest?name(sharpest.id):'—')+'</strong><span>'+(sharpest?fmt(Math.round(sharpest.ledWins/sharpest.led*100))+'٪ ('+fmt(sharpest.ledWins)+' من '+fmt(sharpest.led)+')':'لسه بدري')+'</span></div>'+
    '<div class="kpi-mini"><small>ملك اللعب الهادئ (Normal)</small><strong>'+(calmest?name(calmest.id):'—')+'</strong><span>'+(calmest?fmt(Math.round(calmest.notLedWins/calmest.notLed*100))+'٪ ('+fmt(calmest.notLedWins)+' من '+fmt(calmest.notLed)+')':'لسه بدري')+'</span></div>'+
    '<div class="kpi-mini"><small>نجاح الكولات الخاصة</small><strong>'+(totalSpecial?fmt(Math.round(totalSpecialWins/totalSpecial*100))+'٪':'—')+'</strong><span>'+fmt(totalSpecialWins)+' من '+fmt(totalSpecial)+' كول</span></div>'+
    '</div>';
  const pillBtn=(key,lbl)=>{
    const on=callFilter===key;
    return '<button type="button" class="call-filter-pill'+(on?' is-active':'')+'" data-action="filter-call" data-id="'+scopeTarget+'" data-value="'+key+'" aria-pressed="'+on+'">'+lbl+'</button>';
  };
  const pills='<div class="call-filter-pills" role="group" aria-label="فلتر نوع الكول">'+
    pillBtn('','كل الكولات')+
    analyticsCallKinds.map(k=>pillBtn(k,'<bdi lang="en">'+statCallName(k)+'</bdi>')).join('')+
    '</div>';
  if(callFilter){
    const label=statCallName(callFilter);
    const sorted=[...activeRows].sort((a,b)=>(b.roles[callFilter]?b.winsByRole[callFilter]/b.roles[callFilter]:-1)-(a.roles[callFilter]?a.winsByRole[callFilter]/a.roles[callFilter]:-1) || b.winsByRole[callFilter]-a.winsByRole[callFilter]);
    const rows=sorted.map(p=>'<tr><th scope="row">'+person(p.id,false)+'</th>'+callStatCells(p,callFilter)+'</tr>').join('');
    return panel('analytics-calls',boxHead('مقارنة كول: '+label,'cards')+styleSummary+pills+callStatTable(label,'اللاعب',rows));
  }
  const cards=activeRows.map(p=>{
    const body=analyticsCallKinds.map(k=>'<tr><th scope="row"><bdi lang="en">'+statCallName(k)+'</bdi></th>'+callStatCells(p,k)+'</tr>').join('');
    const ledRate=p.led?Math.round(p.ledWins/p.led*100):0;
    const passRate=p.notLed?Math.round(p.notLedWins/p.notLed*100):0;
    const sub='<small class="call-sub-split">لما يطلب كول خاص: '+fmt(ledRate)+'٪ · لعب عادي (Normal): '+fmt(passRate)+'٪</small>';
    return panel('call-stat-card','<div class="box-head"><h2>'+person(p.id,false)+'</h2><span class="call-round-count">'+nTag(p.totalRounds)+' راوند</span></div>'+sub+callStatTable('كولات '+name(p.id),'الكول',body));
  }).join('');
  return panel('analytics-calls-top',boxHead('إحصائيات الكولات وأسلوب اللعب','cards')+styleSummary+pills)+'<div class="call-stat-grid">'+cards+'</div>';
}

function archivePage(){
  const seg=pageId();
  const finished=archivedSeasons(state).slice().reverse();
  if(!finished.length){
    return title('أرشيف الدوريات','كل الدوريات اللي انتهت بأرقامها وجدولها وإحصائياتها الخاصة.')+
      panel('archive-empty','<div class="empty-block">'+icon('archive',34)+'<strong>لسه مفيش دوريات منتهية في الأرشيف</strong><p>أول ما أي دوري يتحسم المركز الأول فيه، هيتنقل هنا تلقائيًا ككارت مستقل بكل أرقامه وإحصائياته.</p><a class="btn quiet" href="#league">فتح الدوري الحالي</a></div>');
  }

  const allGames=completedLeagueGames(state);
  const reqNum=seg && /^[0-9]+$/.test(seg)?Number(seg):null;
  const season=reqNum?finished.find(s=>s.number===reqNum):null;

  // Overview Mode (#archive): Clean Summary Cards Grid — tap any card to open its full details!
  if(!season){
    const me=myPlayerId();
    const cardsHtml=finished.map(s=>{
      const sName=seasonTitle(s,state);
      const rowsS=seasonTable(state,null,s.number);
      const champId=s.winner||rowsS[0]?.id;
      const champRow=rowsS.find(r=>r.id===champId)||rowsS[0];
      const sGamesCount=allGames.filter(g=>!hasGuest(g) && !g.exhibition && gameSeasons(g).includes(s.number)).length;
      const top3=rowsS.slice(0,3).map((r,idx)=>
        '<span class="arc-podium-pill'+(idx===0?' is-champ':'')+(isMeId(r.id)?' is-me':'')+'"><b>'+fmt(r.rank??(idx+1))+'.</b> '+name(r.id)+' <small>('+fmt(r.points)+' ن)</small></span>'
      ).join('');
      const myRow=me?rowsS.find(r=>r.id===me):null;
      const myIdx=myRow?(myRow.rank??(rowsS.indexOf(myRow)+1)):0;
      const mySeasonBadge=myRow
        ?(champId===me
          ?'<span class="my-place-pill place-0">'+svgIcon('crown',13)+' إنت بطل الدوري</span>'
          :'<span class="my-place-pill place-'+Math.min(3,Math.max(1,myIdx-1))+'">مركزك: #'+fmt(myIdx)+' ('+fmt(myRow.points)+' ن)</span>')
        :'';
      const endDateTxt=(s.endedAt||s.wonAt)?'انتهى '+dateText(s.endedAt||s.wonAt):'مكتمل';
      return '<a class="archive-season-card'+(champId===me?' is-my-title':'')+'" href="#archive/'+s.number+'">'+
        '<div class="arc-card-top">'+
          '<div><span class="arc-season-tag">موسم #'+fmt(s.number)+' · '+esc(endDateTxt)+'</span><h2>'+esc(sName)+'</h2></div>'+
          '<span class="chip">'+seasonFormatSummary(s)+'</span>'+
        '</div>'+
        '<div class="arc-champ-box">'+
          avatar(champId,'large')+
          '<div class="arc-champ-copy"><small>★ بطل الدوري</small><strong>'+name(champId)+(isMeId(champId)?'<em class="me-tag">إنت</em>':'')+'</strong>'+
          '<span>'+fmt(champRow?.points??0)+' نقطة · '+fmt(champRow?.kings??champRow?.finishes?.[0]??0)+' كينج · '+fmt(sGamesCount)+' بولة</span></div>'+
          mySeasonBadge+
        '</div>'+
        '<div class="arc-podium-strip">'+top3+'</div>'+
        '<div class="arc-card-foot"><span>اضغط لعرض الترتيب الكامل والأرقام والبولات</span>'+icon('chevron',17)+'</div>'+
      '</a>';
    }).join('');

    return title('أرشيف الدوريات','اختار أي دوري منتهي لعرض ترتيبه النهائي وأرقامه القياسية وكل بُولاته.','<span class="chip gold">'+fmt(finished.length)+' في الأرشيف</span>')+
      '<div class="archive-cards-grid">'+cardsHtml+'</div>';
  }

  // Detail Mode (#archive/<number>): Full Season Breakdown
  archiveSeasonNum=season.number;
  const switcher=finished.length>1?'<div class="hub-player-strip archive-strip" role="group" aria-label="اختار الموسم المنتهي">'+finished.map(s=>{
    const rowsS=seasonTable(state,null,s.number);
    const ch=s.winner||rowsS[0]?.id;
    const on=s.number===season.number;
    return '<a class="hub-player-chip'+(on?' is-active':'')+'" href="#archive/'+s.number+'" '+(on?'aria-current="page"':'')+'>'+
      avatar(ch)+'<span><strong>'+esc(seasonTitle(s,state))+'</strong><small>★ '+name(ch)+'</small></span></a>';
  }).join('')+'</div>':'';

  const sGames=allGames.filter(g=>!hasGuest(g) && !g.exhibition && gameSeasons(g).includes(season.number));
  const rows=seasonTable(state,null,season.number);
  const champId=season.winner||rows[0]?.id;
  const champRow=rows.find(r=>r.id===champId)||rows[0];
  const report=computeAnalytics(allGames,{seasonNumber:season.number,memberIds:seasonMembers(state,season.number)});
  const sName=seasonTitle(season,state);
  const champBanner=panel('archive-hero',
    '<div class="archive-hero-inner"><div class="archive-hero-card">'+playingCardArt(champId)+'</div>'+
    '<div class="archive-hero-copy"><span class="chip gold">★ بطل '+esc(sName)+'</span><h2>'+name(champId)+(isMeId(champId)?'<em class="me-tag">إنت</em>':'')+'</h2>'+
    '<p>حسم الدوري برصيد <strong>'+fmt(champRow?.points??0)+'</strong> نقطة · '+fmt(champRow?.games??0)+' بولة · '+fmt(champRow?.kings??champRow?.finishes?.[0]??0)+' كينج'+(season.wonAt?' · '+dateText(season.wonAt):'')+'</p>'+
    '<div class="archive-hero-kpis"><span><b>'+fmt(report.totalGames)+'</b> بولة</span><span><b>'+fmt(report.totalRounds)+'</b> راوند</span><span><b>'+fmt(report.totalSaeedas)+'</b> صعايدة</span>'+(report.avgDuration?'<span>متوسط <b>'+durationLabel(report.avgDuration)+'</b></span>':'')+'</div>'+
    '<div class="race-actions">'+btn('share-season','كارت ملخّص الموسم','primary','share','data-id="'+season.number+'"')+btn('replay-celebration','إعادة الاحتفال','quiet','sparkle','data-id="'+season.number+'"')+'</div></div></div>');
  const recordsList=[
    report.highGameRec?{icon:'trendUp',label:'أعلى سكور في بولة',val:name(report.highGameRec.id)+' ('+fmt(report.highGameRec.score)+')',href:'#detail/'+report.highGameRec.gameId}:null,
    report.lowGameRec?{icon:'trendDown',label:'أقل سكور في بولة',val:name(report.lowGameRec.id)+' ('+fmt(report.lowGameRec.score)+')',href:'#detail/'+report.lowGameRec.gameId}:null,
    report.highRoundRec?{icon:'bolt',label:'أكبر راوند مكسب',val:name(report.highRoundRec.id)+' ('+signed(report.highRoundRec.delta)+')',href:'#detail/'+report.highRoundRec.gameId}:null,
    report.bigComeback?{icon:'flame',label:'أكبر ريمونتادا',val:name(report.bigComeback.id)+' (عوض '+fmt(report.bigComeback.deficit)+' ن)',href:'#detail/'+report.bigComeback.gameId}:null
  ].filter(Boolean);
  const recPanel=recordsList.length?panel('archive-records',boxHead('أرقام قياسية في '+esc(sName),'sparkle')+'<div class="records-grid">'+recordsList.map(r=>'<a class="record-card" href="'+r.href+'"><span class="rec-vec-ico" aria-hidden="true">'+svgIcon(r.icon,22)+'</span><div><small>'+r.label+'</small><strong>'+r.val+'</strong></div></a>').join('')+'</div>'):'';
  const awardsPanel=report.awards.length?panel('archive-awards',boxHead('جوايز '+esc(sName),'medal')+renderAwardsGrid(report.awards)):'';
  const matchesList=sGames.slice().reverse().map(g=>{
    const sc=g.placementsOnly?'':'<bdi class="num">'+fmt(totals(g)[g.finalOrder[0]])+'</bdi>';
    return '<a class="history-row'+(g.finalOrder.includes(myPlayerId())?' has-me-game':'')+'" href="#detail/'+esc(g.id)+'"><span class="empty-icon">'+icon('cards',20)+'</span><div><div class="history-head-line"><strong>'+name(g.finalOrder[0])+' · '+placeLabels[0]+'</strong>'+myFinishBadge(g)+'</div><small>'+gameDate(g)+' · '+g.finalOrder.map(nameMe).join('، ')+'</small></div>'+sc+icon('chevron',16)+'</a>';
  }).join('');
  return title(esc(sName),seasonFormatSummary(season)+(season.endedAt?' · انتهى '+dateText(season.endedAt):''),'<a class="btn quiet" href="#archive">'+icon('archive',16)+'كل كروت الأرشيف</a>')+
    switcher+champBanner+
    panel('ranking',boxHead('الترتيب النهائي','trophy')+rankTable(true,rows,season.number))+
    recPanel+awardsPanel+
    renderH2HMatrix(report,'المواجهات المباشرة في '+esc(sName))+
    renderSuitDominance(report)+
    renderPhaseComparison(report)+
    renderCallsBreakdown(report,archiveCallFilter,'archive')+
    schedule15Panel(season)+
    panel('history-panel',boxHead('كل بُولات '+esc(sName),'history','<span class="chip">'+fmt(sGames.length)+'</span>')+(matchesList||'<p class="career-empty">مفيش بولات مسجلة.</p>'));
}

function renderSingleGameStatsBlock(g){
  if(!g)return '';
  const report=roundStatistics([g],{excludeFillers:false});
  const fillerOf=id=>isFillerSeat(g,id);
  if(!report.counted && !report.scratched){
    const msg=g.placementsOnly?'البولة دي متسجّلة بالمراكز النهائية بس مفيهاش سجل راوندات.':'الجراف وإحصائيات الراوندات هتظهر بعد اعتماد أول راوند.';
    return panel('stat-empty','<div class="empty-block">'+icon('chart',30)+'<strong>'+msg+'</strong></div>');
  }
  const coverage='<p class="stat-coverage">'+nTag(report.counted)+' راوند محسوب'+(report.scratched?' · '+nTag(report.scratched)+' صعايدة مشطوبة':'')+'</p>';
  const breakdown=panel('stat-types',boxHead('نجاح الكولات في البولة','list')+'<div class="table-wrap"><table><caption>كام كول نجح من إجمالي طلبات اللاعب</caption><thead><tr><th scope="col">اللاعب</th>'+
    callStatKinds.map(key=>'<th scope="col"><bdi lang="en">'+statCallName(key)+'</bdi></th>').join('')+'</tr></thead><tbody>'+
    report.rows.map(row=>'<tr><th scope="row">'+name(row.id)+fillerBadge(fillerOf(row.id))+'</th>'+callStatKinds.map(key=>'<td>'+fmt(row.winsByRole[key])+' من '+fmt(row.roles[key])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');
  return trendPanel(g)+coverage+timingStatsPanel([g])+leaderCards(report)+
    '<div class="stats-compare">'+compareRoundStats(report.rows,'outcomes',fillerOf)+compareRoundStats(report.rows,'calls',fillerOf)+'</div>'+breakdown;
}

function renderInlineMatchups(allGames,report,{friendlyOnly=false,scopeSeasonNum=null}={}){
  const validIds=analyticsMatchups.filter(id=>players.some(p=>p.id===id)).slice(0,4);
  if(validIds.length!==analyticsMatchups.length)analyticsMatchups=validIds;
  const ids=analyticsMatchups;
  const choices=players.map(p=>{
    const on=ids.includes(p.id),disabled=!on&&ids.length===4;
    return '<label class="matchup-choice'+(on?' chosen':'')+(disabled?' unavailable':'')+'">'+avatar(p.id)+
      '<span>'+name(p.id)+'</span><input type="checkbox" data-field="analytics-matchup-player" value="'+esc(p.id)+'"'+
      (on?' checked':'')+(disabled?' disabled':'')+'></label>';
  }).join('');

  if(friendlyOnly){
    const fGames=allGames.filter(g=>!hasInitialBots(g)&&(hasGuest(g)||g.exhibition));
    const {friendlyAhead,friendlyMatches}=groupMatchups(fGames,ids);
    const fCounts=Object.fromEntries(ids.map(id=>[id,[0,0,0,0]]));
    for(const m of friendlyMatches)for(const id of ids)if(m.places[id]>=0)fCounts[id][m.places[id]]++;
    const countChip=ids.length>=2?'<span class="shared-total" role="status">بُولات ودّية مشتركة '+nTag(friendlyMatches.length)+'</span>':'';
    const picker=panel('matchup-picker',boxHead('اختار من ٢ لـ ٤ لعيبة','people',countChip)+
      '<div class="matchup-choices" role="group" aria-label="لاعيبة المواجهة">'+choices+'</div>');
    let results='';
    if(ids.length<2){
      results='<p class="matchup-prompt" role="status">'+(ids.length?'اختار لاعب كمان عشان تشوف مواجهاتهم الودّية.':'اختار لاعبين على الأقل عشان تشوف مواجهاتهم الودّية.')+'</p>';
    }else if(!friendlyMatches.length){
      results=panel('matchup-history',boxHead('نتيجة المواجهة الودّية','cards')+'<p class="matchup-empty">لسه مفيش بُولة ودّية مكتملة جمعت اللعيبة دول سوا.</p>');
    }else{
      const total=friendlyMatches.length;
      const ranked=[...ids].sort((a,b)=>friendlyAhead[b]-friendlyAhead[a] || ids.indexOf(a)-ids.indexOf(b));
      const best=friendlyAhead[ranked[0]];
      const leaders=ranked.filter(id=>friendlyAhead[id]===best);
      const tied=leaders.length>1;
      const headline=tied
        ?'<strong>تعادل ودّي بين '+leaders.map(name).join(' و')+'</strong><p>كل واحد سبق في '+nTag(best)+' من '+nTag(total)+' بولة ودّية (<bdi class="num">'+formatChance(best/total)+'</bdi>).</p>'
        :'<strong>'+name(leaders[0])+'</strong><p>متفوّق في '+nTag(best)+' من '+nTag(total)+' بولة ودّية مشتركة (<bdi class="num">'+formatChance(best/total)+'</bdi>).</p>';
      const bars=ranked.map(id=>{
        const wins=friendlyAhead[id],pct=(wins/total*100).toFixed(1),isTop=wins===best;
        return '<li'+(isTop?' class="is-leader"':'')+'><div class="matchup-h2h-row">'+person(id,false)+
          '<span class="matchup-h2h-score">'+nTag(wins)+' من '+nTag(total)+'</span></div>'+
          '<div class="matchup-h2h-bar" aria-hidden="true"><i style="width:'+pct+'%"></i></div></li>';
      }).join('');
      const summary=panel('matchup-summary',boxHead(tied?'نتيجة المواجهة الودّية':'المتفوّق في الودّي','crown')+
        '<div class="matchup-verdict'+(tied?' is-tie':'')+'">'+headline+'</div><ul class="matchup-h2h-list">'+bars+'</ul>');
      results=summary+'<div class="matchup-report">'+matchupTotals(ids,fCounts)+matchupHistory(ids,friendlyMatches)+'</div>';
    }
    return picker+results+renderH2HMatrix(report,'جدول المواجهات المباشرة (البُولات الودّية)');
  }

  const scopedGames=scopeSeasonNum!=null
    ?allGames.filter(g=>!hasGuest(g) && !g.exhibition && gameSeasons(g).includes(scopeSeasonNum))
    :analyticsScope==='official'
      ?allGames.filter(g=>!hasGuest(g) && !g.exhibition)
      :allGames;
  const {counts,ahead,fillerAhead,friendlyAhead,matches,fillerMatches,friendlyMatches}=groupMatchups(scopedGames,ids);
  const extraCount=(fillerMatches.length?'<small class="shared-filler">+ '+fmt(fillerMatches.length)+' كمالة عدد</small>':'')+
    (friendlyMatches.length?'<small class="shared-filler shared-friendly">+ '+fmt(friendlyMatches.length)+' ودّي</small>':'');
  const countChip=ids.length>=2?'<span class="shared-total" role="status">البُولات المشتركة '+nTag(matches.length)+extraCount+'</span>':'';
  const picker=panel('matchup-picker',boxHead('اختار من ٢ لـ ٤ لعيبة','people',countChip)+
    '<div class="matchup-choices" role="group" aria-label="لاعيبة المواجهة">'+choices+'</div>');
  const fillersPanel=fillerMatches.length?matchupHistory(ids,fillerMatches,{mode:'filler'}):'';
  const friendlyPanel=friendlyMatches.length?matchupHistory(ids,friendlyMatches,{mode:'friendly'}):'';
  const results=ids.length>=2
    ?matchupSummary(ids,ahead,matches.length,fillerAhead,fillerMatches.length,friendlyAhead,friendlyMatches.length)+
      '<div class="matchup-report">'+matchupTotals(ids,counts)+matchupHistory(ids,matches)+'</div>'+fillersPanel+friendlyPanel
    :'<p class="matchup-prompt" role="status">'+(ids.length?'اختار لاعب كمان عشان تشوف مواجهاتهم.':'اختار لاعبين على الأقل عشان تشوف مواجهاتهم.')+'</p>';
  return picker+results+renderH2HMatrix(report,'جدول المواجهات المباشرة في النطاق');
}

function renderInlineGraphs({friendlyOnly=false,scopeSeasonNum=null}={}){
  const allRec=statisticsGames(state);
  const scoped=allRec.filter(gm=>{
    const isF=hasGuest(gm)||!!gm.exhibition;
    if(friendlyOnly)return isF;
    if(scopeSeasonNum!=null)return !isF && gameSeasons(gm).includes(scopeSeasonNum);
    if(analyticsScope==='official')return !isF;
    return true;
  });
  if(!scoped.length){
    return panel('stat-empty','<div class="empty-block">'+icon('chart',32)+'<strong>مفيش بُولات مسجّلة في النطاق ده لسه</strong><p>اختار نطاق تاني من فوق أو ابدأ بولة جديدة.</p></div>');
  }
  const showAll=analyticsGraphGame==='__all__';
  let g=showAll?null:(scoped.find(gm=>gm.id===analyticsGraphGame || gm.sourceGameId===analyticsGraphGame) || scoped.find(gm=>gm.rounds?.length) || scoped[0]);
  if(!showAll && g)analyticsGraphGame=g.id;
  const gIdx=g?scoped.findIndex(gm=>gm.id===g.id):-1;
  const prevId=gIdx>=0 && gIdx<scoped.length-1?scoped[gIdx+1].id:'';
  const nextId=gIdx>0?scoped[gIdx-1].id:'';

  const optionsHtml=scoped.map((game,idx)=>{
    const date=game.startedAt||game.finishedAt||game.recordedAt;
    const names=(game.seats??game.finalOrder).map(playerName).join('، ');
    const tag=(hasGuest(game)||game.exhibition)?' (ودّي)':'';
    const label=(game.openingNumber?'بولة '+fmt(game.openingNumber)+' · ':'#'+fmt(scoped.length-idx)+' · ')+dateText(date)+tag+' · '+names;
    return opt(game.id,label,showAll?'__all__':(g?.id??''));
  }).join('')+opt('__all__','ملخّص كل راوندات النطاق ('+fmt(scoped.length)+' بولة)',showAll?'__all__':(g?.id??''));

  const openSheetBtn=g?'<a class="btn quiet" href="'+(g===state.active?'#ledger/'+esc(g.id):'#detail/'+esc(g.id))+'">'+icon('list',15)+'ورقة السكور</a>':'';
  const navBtns=!showAll && scoped.length>1
    ?'<div class="graph-stepper">'+
      '<button type="button" class="btn quiet graph-step-btn" data-action="pick-graph-game" data-value="'+esc(prevId)+'" '+(prevId?'':'disabled')+' title="البولة الأقدم">الأقدم</button>'+
      '<button type="button" class="btn quiet graph-step-btn" data-action="pick-graph-game" data-value="'+esc(nextId)+'" '+(nextId?'':'disabled')+' title="البولة الأحدث">الأحدث</button>'+
      '</div>':'';
  const pickerBar=panel('graph-picker-panel','<div class="graph-picker-bar"><label class="field graph-game-select"><span>اختار البولة لعرض الجراف</span><select data-field="analytics-graph-game">'+optionsHtml+'</select></label><div class="graph-picker-tools">'+navBtns+openSheetBtn+'</div></div>');

  if(g)return pickerBar+renderSingleGameStatsBlock(g);

  const report=roundStatistics(scoped,{excludeFillers:true});
  if(!report.counted && !report.scratched){
    return pickerBar+panel('stat-empty','<div class="empty-block">'+icon('chart',30)+'<strong>البُولات دي متسجّلة بالمراكز النهائية بس</strong></div>');
  }
  const coverage='<p class="stat-coverage">ملخّص '+nTag(scoped.length)+' بولة · '+nTag(report.counted)+' راوند محسوب'+(report.scratched?' · '+nTag(report.scratched)+' صعايدة مشطوبة':'')+'</p>';
  const breakdown=panel('stat-types',boxHead('نجاح الكولات في النطاق','list')+'<div class="table-wrap"><table><caption>كام كول نجح من إجمالي طلبات اللاعب</caption><thead><tr><th scope="col">اللاعب</th>'+
    callStatKinds.map(key=>'<th scope="col"><bdi lang="en">'+statCallName(key)+'</bdi></th>').join('')+'</tr></thead><tbody>'+
    report.rows.map(row=>'<tr><th scope="row">'+name(row.id)+'</th>'+callStatKinds.map(key=>'<td>'+fmt(row.winsByRole[key])+' من '+fmt(row.roles[key])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');
  return pickerBar+coverage+timingStatsPanel(scoped)+leaderCards(report)+
    '<div class="stats-compare">'+compareRoundStats(report.rows,'outcomes')+compareRoundStats(report.rows,'calls')+'</div>'+breakdown;
}

function renderAnalyticsVisualChartsOverview(allGames,report,{scopeSeasonNum=null,includeFriendly=false,friendlyOnly=false}={}){
  const prog=buildAnalyticsProgression(allGames,report.players,{
    seasonNumber:scopeSeasonNum,
    includeFriendly,
    friendlyOnly,
    openingMap:state.settings?.opening
  });
  const me=myPlayerId();
  const progCard=prog.series.length && prog.labels.length>1
    ?panel('chart-panel',boxHead(friendlyOnly?'تطوّر الأداء بولة ببولة (ودّي)':'تطوّر نقط الصدارة بولة ببولة','trendUp','<span class="chip">بولة ببولة</span>')+
      '<div class="stats-canvas-box"><canvas id="chart-progression" class="stats-canvas" role="img" aria-label="جراف تطور النقط"></canvas></div>'+
      '<ul class="trend-key">'+prog.series.map(s=>'<li'+(s.id===me?' class="is-me-key"':'')+' style="--series:'+s.color+'"><i aria-hidden="true"></i>'+name(s.id)+'</li>').join('')+'</ul>')
    :'';
  const activePs=report.players.filter(p=>p.games>0);
  const placeHeight=Math.max(175,Math.min(10,activePs.length)*36+22);
  const placeCard=activePs.length
    ?panel('chart-panel',boxHead('شارت توزيع المراكز لكل لاعب','trophy')+
      '<div class="place-legend">'+
        '<span><i style="background:#efc265"></i>كينج</span>'+
        '<span><i style="background:#6ec9c2"></i>صب كينج</span>'+
        '<span><i style="background:#8295a8"></i>أب كوز</span>'+
        '<span><i style="background:#dc877f"></i>كوز</span>'+
      '</div>'+
      '<div class="stats-canvas-box"><canvas id="chart-placements" class="stats-canvas" style="height:'+placeHeight+'px" role="img" aria-label="توزيع المراكز"></canvas></div>')
    :'';
  if(!progCard && !placeCard)return '';
  return '<div class="analytics-charts-grid'+(progCard && placeCard?' is-two-col':'')+'">'+progCard+placeCard+'</div>';
}

function drawAnalyticsHubCharts(){
  for(const obs of analyticsChartObservers)obs?.disconnect();
  analyticsChartObservers=[];
  if(pageName()!=='analytics')return;

  const progEl=document.getElementById('chart-progression');
  const placeEl=document.getElementById('chart-placements');
  const callsEl=document.getElementById('chart-calls');
  const suitsEl=document.getElementById('chart-suits');
  if(!progEl && !placeEl && !callsEl && !suitsEl)return;

  const allGames=completedLeagueGames(state);
  const isSeasonScope=analyticsScope.startsWith('s:');
  const scopeSeasonNum=isSeasonScope?Number(analyticsScope.slice(2)):null;
  const friendlyOnly=analyticsScope==='friendly';
  const includeFriendly=analyticsScope==='all';
  const membersForScope=scopeSeasonNum!=null?seasonMembers(state,scopeSeasonNum):allRoster(state).map(p=>p.id);
  const report=computeAnalytics(allGames,{seasonNumber:scopeSeasonNum,includeFriendly,friendlyOnly,memberIds:membersForScope});
  const me=myPlayerId();

  const bind=(el,fn)=>{
    if(!el)return;
    const paint=()=>fn(el);
    paint();
    if(typeof ResizeObserver==='function'){
      const obs=new ResizeObserver(paint);
      obs.observe(el);
      analyticsChartObservers.push(obs);
    }
  };

  if(progEl){
    const prog=buildAnalyticsProgression(allGames,report.players,{seasonNumber:scopeSeasonNum,includeFriendly,friendlyOnly,openingMap:state.settings?.opening});
    bind(progEl,c=>plotPointsProgression(c,prog.series,prog.labels,{highlightId:me}));
  }
  if(placeEl){
    bind(placeEl,c=>plotPlacementBars(c,report.players,{nameOf:id=>name(id),highlightId:me}));
  }
  if(callsEl){
    const breakdown=analyticsCallKinds.map(kind=>{
      let att=0,w=0;
      for(const p of report.players){att+=p.roles[kind]||0;w+=p.winsByRole[kind]||0;}
      return {kind,attempts:att,wins:w,rate:att?Math.round(w/att*100):0};
    });
    bind(callsEl,c=>plotCallSuccessChart(c,breakdown));
  }
  if(suitsEl){
    const suitRows=suits.map(s=>{
      const g=report.suitGlobal[s.id]||{totalEntries:0,wins:0};
      return {id:s.id,name:s.name,mark:s.mark,rounds:g.totalEntries,winRate:g.totalEntries?Math.round(g.wins/g.totalEntries*100):0};
    });
    bind(suitsEl,c=>plotSuitChart(c,suitRows));
  }
}

function analyticsPage(){
  const allGames=completedLeagueGames(state);
  const allSeasons=(state.seasons?.length?state.seasons:[{number:1}]).slice().reverse();
  const isSeasonScope=analyticsScope.startsWith('s:');
  const scopeSeasonNum=isSeasonScope?Number(analyticsScope.slice(2)):null;
  const friendlyOnly=analyticsScope==='friendly';
  const includeFriendly=analyticsScope==='all';
  const membersForScope=scopeSeasonNum!=null?seasonMembers(state,scopeSeasonNum):allRoster(state).map(p=>p.id);
  const report=computeAnalytics(allGames,{seasonNumber:scopeSeasonNum,includeFriendly,friendlyOnly,memberIds:membersForScope});

  const seasonOpts=allSeasons.map(s=>opt('s:'+s.number,seasonTitle(s,state)+(s.ended?' (أرشيف)':''),analyticsScope)).join('');
  const scopeOptions=
    opt('official','البُولات الرسمية (كل المواسم)',analyticsScope)+
    opt('friendly','البُولات الودّية بس',analyticsScope)+
    opt('all','الكل (رسمي + ودّي)',analyticsScope)+
    (seasonOpts?'<optgroup label="مواسم الدوري">'+seasonOpts+'</optgroup>':'');

  const scopeBar='<div class="analytics-controls is-unified"><label class="field analytics-scope"><span>نطاق الإحصائيات</span><select data-field="analytics-scope">'+scopeOptions+'</select></label></div>';

  const validTabs=['overview','matchups','graphs','calls','suits','players'];
  if(!validTabs.includes(analyticsTab))analyticsTab='overview';
  const subTabs=[
    ['overview','sparkle','أرقام وألقاب'],
    ['matchups','people','المواجهات'],
    ['graphs','chart','جراف كل بولة'],
    ['calls','cards','الكولات'],
    ['suits','layers','الألوان والمراحل'],
    ['players','player','تحليل اللعيبة']
  ].map(([k,ic,lbl])=>'<button type="button" class="hub-tab'+(analyticsTab===k?' is-active':'')+'" data-action="analytics-tab" data-value="'+k+'" aria-pressed="'+(analyticsTab===k)+'">'+icon(ic,15)+'<span>'+lbl+'</span></button>').join('');

  let content='';
  if(analyticsTab==='graphs'){
    content=renderInlineGraphs({friendlyOnly,scopeSeasonNum});
  }else if(analyticsTab==='matchups'){
    content=renderInlineMatchups(allGames,report,{friendlyOnly,scopeSeasonNum});
  }else if(!report.totalGames){
    content=panel('stat-empty','<div class="empty-block">'+icon('chart',34)+'<strong>مفيش بُولات مكتملة في النطاق ده لسه</strong><p>اختار نطاق تاني من فوق أو كمّل أول بولة عشان تظهر الأرقام.</p></div>');
  }else if(analyticsTab==='overview'){
    const kpis='<div class="analytics-kpis">'+
      '<div class="kpi-card"><small>إجمالي البُولات</small><strong>'+fmt(report.totalGames)+'</strong></div>'+
      '<div class="kpi-card"><small>راوندات محسوبة</small><strong>'+fmt(report.totalRounds)+'</strong></div>'+
      '<div class="kpi-card"><small>مرات الصعايدة</small><strong>'+fmt(report.totalSaeedas)+'</strong></div>'+
      '<div class="kpi-card"><small>متوسط مدة البولة</small><strong>'+(report.avgDuration?durationLabel(report.avgDuration):'—')+'</strong></div>'+
      '</div>';
    const recs=[
      report.highGameRec?{icon:'trophy',label:'أعلى سكور في بولة',val:name(report.highGameRec.id)+' ('+fmt(report.highGameRec.score)+')',href:'#detail/'+report.highGameRec.gameId}:null,
      report.lowGameRec?{icon:'trendDown',label:'أقل سكور في بولة',val:name(report.lowGameRec.id)+' ('+fmt(report.lowGameRec.score)+')',href:'#detail/'+report.lowGameRec.gameId}:null,
      report.highRoundRec?{icon:'bolt',label:'أكبر راوند مكسب',val:name(report.highRoundRec.id)+' ('+signed(report.highRoundRec.delta)+' · ر'+fmt(report.highRoundRec.round)+')',href:'#detail/'+report.highRoundRec.gameId}:null,
      report.lowRoundRec?{icon:'heartCrack',label:'أكبر خسارة في راوند',val:name(report.lowRoundRec.id)+' ('+signed(report.lowRoundRec.delta)+' · ر'+fmt(report.lowRoundRec.round)+')',href:'#detail/'+report.lowRoundRec.gameId}:null,
      report.bigComeback?{icon:'flame',label:'أكبر ريمونتادا (بعد ر١٠)',val:name(report.bigComeback.id)+' (عوض '+fmt(report.bigComeback.deficit)+' ن)',href:'#detail/'+report.bigComeback.gameId}:null
    ].filter(Boolean);
    const recPanel=recs.length?panel('records-panel',boxHead('الأرقام القياسية','trophy')+'<div class="records-grid">'+recs.map(r=>'<a class="record-card" href="'+r.href+'"><span class="rec-vec-ico" aria-hidden="true">'+svgIcon(r.icon,22)+'</span><div><small>'+r.label+'</small><strong>'+r.val+'</strong></div></a>').join('')+'</div>'):'';
    const awardsPanel=report.awards.length?panel('awards-panel',boxHead('ألقاب الشلة (Hall of Fame)','crown')+renderAwardsGrid(report.awards)):'';
    const sumRows=[...report.players].filter(p=>p.games>0).sort((a,b)=>b.finishes[0]-a.finishes[0] || b.roundWinRate-a.roundWinRate).map(p=>
      '<tr'+(isMeId(p.id)?' class="is-me-row"':'')+'><th scope="row">'+person(p.id,false)+'</th><td>'+nTag(p.games)+'</td><td>'+nTag(p.finishes[0])+' <small>('+fmt(Math.round(p.kingRate*100))+'٪)</small></td><td>'+nTag(p.finishes[3])+'</td><td>'+(p.avgScore!==null?nTag(Math.round(p.avgScore)):'—')+'</td><td>'+(p.totalRounds?fmt(Math.round(p.roundWinRate*100))+'٪':'—')+'</td></tr>'
    ).join('');
    const matrix=panel('analytics-matrix',boxHead('مقارنة شاملة للعيبة','chart')+'<div class="table-wrap"><table class="analytics-table" aria-label="مقارنة شاملة"><thead><tr><th>اللاعب</th><th>بولات</th><th>كينج</th><th>كوز</th><th>متوسط سكور</th><th>كسب راوندات</th></tr></thead><tbody>'+sumRows+'</tbody></table></div>');
    const visualCharts=renderAnalyticsVisualChartsOverview(allGames,report,{scopeSeasonNum,includeFriendly,friendlyOnly});
    content=kpis+visualCharts+recPanel+awardsPanel+matrix;
  }else if(analyticsTab==='calls'){
    const callCanvasPanel=panel('chart-panel',boxHead('شارت نسب نجاح الكولات','chart')+'<div class="stats-canvas-box"><canvas id="chart-calls" class="stats-canvas" role="img" aria-label="نسب نجاح الكولات"></canvas></div>');
    content=callCanvasPanel+renderCallsBreakdown(report,analyticsCallFilter,'analytics');
  }else if(analyticsTab==='suits'){
    const suitCanvasPanel=panel('chart-panel',boxHead('شارت نسب النجاح حسب اللون','chart')+'<div class="stats-canvas-box"><canvas id="chart-suits" class="stats-canvas suit-canvas" role="img" aria-label="نسب النجاح حسب اللون"></canvas></div>');
    content=suitCanvasPanel+renderSuitDominance(report)+renderPhaseComparison(report);
  }else{
    const activePs=orderedPlayersForMe(report.players.filter(p=>p.games>0));
    const selId=activePs.some(p=>p.id===analyticsPlayer)?analyticsPlayer:(activePs[0]?.id||'');
    const p=activePs.find(x=>x.id===selId);
    const chips='<div class="hub-player-strip" role="group" aria-label="اختار اللاعب">'+activePs.map(x=>
      '<button type="button" class="hub-player-chip'+(x.id===selId?' is-active':'')+(isMeId(x.id)?' is-me-chip':'')+'" data-action="analytics-player" data-value="'+esc(x.id)+'" aria-pressed="'+(x.id===selId)+'">'+avatar(x.id)+'<strong>'+name(x.id)+(isMeId(x.id)?'<em class="me-tag">إنت</em>':'')+'</strong></button>'
    ).join('')+'</div>';
    if(!p){
      content='<p class="career-empty">مفيش بيانات لعيبة في النطاق ده.</p>';
    }else{
      const formLabels=['K','S','U','Z'];
      const formBadges=p.form.slice(-8).map(pl=>'<span class="form-badge pl-'+pl+'" title="'+placementNames[pl]+'">'+formLabels[pl]+'</span>').join('');
      const distBar=p.games?p.finishes.map((cnt,i)=>'<i class="pl-seg-'+i+'" style="width:'+(cnt/p.games*100).toFixed(1)+'%" title="'+placementNames[i]+': '+fmt(cnt)+'"></i>').join(''):'';
      const detailCards='<div class="player-deep-grid">'+
        '<div class="kpi-card"><small>نسبة الكينج</small><strong>'+fmt(Math.round(p.kingRate*100))+'٪</strong><span>'+fmt(p.finishes[0])+' من '+fmt(p.games)+' بولة</span></div>'+
        '<div class="kpi-card"><small>كسب الراوندات</small><strong>'+(p.totalRounds?fmt(Math.round(p.roundWinRate*100))+'٪':'—')+'</strong><span>'+fmt(p.roundWins)+' كسب · '+fmt(p.roundLosses)+' خسارة</span></div>'+
        '<div class="kpi-card"><small>متوسط السكور</small><strong>'+(p.avgScore!==null?fmt(Math.round(p.avgScore)):'—')+'</strong><span>أعلى '+fmt(p.highGame?.score??0)+' · أقل '+fmt(p.lowGame?.score??0)+'</span></div>'+
        '<div class="kpi-card"><small>أطول سلسلة</small><strong>'+fmt(p.maxKingStreak)+' كينج</strong><span>راوندات متتالية: '+fmt(p.maxRoundStreak)+'</span></div>'+
        '<div class="kpi-card"><small>اللون المفضل</small><strong>'+(p.favSuit?p.favSuit.mark+' '+p.favSuit.name:'—')+'</strong><span>'+(p.favSuit?fmt(Math.round(p.favSuit.rate*100))+'٪ ('+fmt(p.favSuit.wins)+'/'+fmt(p.favSuit.played)+')':'لسه بدري')+'</span></div>'+
        '<div class="kpi-card"><small>أقوى كول</small><strong>'+(p.bestCall?statCallName(p.bestCall.key):'—')+'</strong><span>'+(p.bestCall?fmt(Math.round(p.bestCall.rate*100))+'٪ ('+fmt(p.bestCall.wins)+'/'+fmt(p.bestCall.attempts)+')':'لسه بدري')+'</span></div>'+
        '<div class="kpi-card"><small>أكتر خصم بيغلبه (العقدة)</small><strong>'+(p.nemesis?name(p.nemesis.opp):'مفيش')+'</strong><span>'+(p.nemesis?'كسبان '+fmt(p.nemesis.w)+' وخسران '+fmt(p.nemesis.l):'متفوّق على الكل')+'</span></div>'+
        '<div class="kpi-card"><small>أكتر خصم بيغلبه هو</small><strong>'+(p.victim?name(p.victim.opp):'مفيش')+'</strong><span>'+(p.victim?'كسبان '+fmt(p.victim.w)+' وخسران '+fmt(p.victim.l):'—')+'</span></div>'+
        '</div>';
      const deepPanel=panel('player-deep',
        '<div class="box-head"><h2>'+person(p.id)+'</h2><a class="text-btn" href="#players/'+playerRoute(p.id)+'">مسيرة اللاعب</a></div>'+
        '<div class="player-deep-top"><div><small>آخر البُولات (الفورمة)</small><div class="form-strip">'+formBadges+'</div></div>'+
        '<div class="dist-wrap"><small>توزيع المراكز (K / S / U / Z)</small><div class="dist-bar">'+distBar+'</div></div></div>'+
        detailCards);
      content=chips+deepPanel;
    }
  }
  return title('إحصائيات البولة','الأرقام، المواجهات، جراف كل بولة، الكولات، والألوان في صفحة واحدة.')+
    scopeBar+'<nav class="hub-tabs cols-3" aria-label="أقسام الإحصائيات">'+subTabs+'</nav>'+content;
}

function schedule15Panel(season){
  if(seasonFormat(season)!=='combo')return '';
  const meta=seasonComboMeta(state,season);
  const slots=scheduleStatus(state,season.number);
  const done=slots.filter(s=>s.game).length;
  const rows=slots.map((slot,idx)=>{
    const cycleHead=meta.multiplier>1 && slot.cycleIndex===1?'<tr class="sched-cycle-row"><th colspan="3">الدور '+fmt(slot.cycle)+' من '+fmt(meta.multiplier)+' ('+fmt(meta.uniqueCount)+' بولة)</th></tr>':'';
    const blockStart=idx>0 && slot.cycleIndex>1 && (slot.cycleIndex-1)%3===0?' block-sep':'';
    const playing=slot.playing.map(nameMe).join('، ');
    const out=slot.sittingOut.length?slot.sittingOut.map(nameMe).join(' و'):'الكل بيلعب';
    let status;
    if(slot.game){
      status='<a class="sched-done" href="#detail/'+encodeURIComponent(slot.game.id)+'">'+icon('check',14)+'<span>'+name(slot.game.finalOrder[0])+'</span></a>';
    }else if(slot.ongoing){
      status='<a class="sched-live" href="'+(slot.ongoing===state.active?'#ledger':'#resume')+'">جارية الآن</a>';
    }else if(season.ended){
      status='<span class="sched-closed">لم تُلعب</span>';
    }else{
      status='<button type="button" class="btn quiet sched-play" data-action="pick-schedule" data-value="'+slot.playing.join(',')+'" data-id="'+season.number+'">'+icon('play',13)+'ابدأ</button>';
    }
    return cycleHead+'<tr class="'+(slot.game?'is-done':'is-open')+blockStart+'"><th scope="row">'+nTag(slot.number)+'</th><td><strong>'+playing+'</strong><small>مستريح: '+out+'</small></td><td class="sched-status">'+status+'</td></tr>';
  }).join('');
  const intro=fmt(meta.n)+' لعيبة · '+fmt(meta.uniqueCount)+' تشكيلة فريدة'+(meta.multiplier>1?' × '+fmt(meta.multiplier)+' = '+fmt(meta.totalGames)+' بولة':'')+' · كل لاعب بيلعب '+fmt(meta.gamesPerPlayer)+' بولة ويريّح '+fmt(meta.sitOutPerPlayer)+' بأي ترتيب.';
  return panel('schedule15-panel',boxHead('جدول الدوري','layers','<span class="chip gold">'+nTag(done)+' / '+nTag(meta.totalGames)+'</span>')+
    '<p class="sched-intro">'+intro+'</p>'+
    '<div class="table-wrap"><table class="sched-table" aria-label="جدول الدوري"><thead><tr><th>#</th><th>الرباعي اللي بيلعب</th><th>الحالة</th></tr></thead><tbody>'+rows+'</tbody></table></div>');
}

function titleRacePanel(rows,season=selectedSeason()){
  const race=titleRace(state,rows,season.number);
  if(race.phase==='open' || race.showRace===false)return '';
  const isCombo=race.format==='combo';
  const heading=boxHead(race.ended?'نهاية الدوري':'سباق الدوري','crown',
    race.ended?'<span class="chip gold">منتهي</span>':isCombo?'<span class="chip">'+nTag(race.playedGames)+' / '+nTag(race.totalGames)+'</span>':'');
  const rankingBlock=(list,label)=>{
    if(!list.length)return '';
    const items=list.map(row=>'<span class="race-cap-pill">'+name(row.id)+' · باقي '+nTag(row.remaining)+'</span>').join('');
    return '<div class="race-cap-extra"><span class="race-cap-label">'+label+'</span><div class="race-cap-pills">'+items+'</div></div>';
  };
  const capLabel=isCombo?'باقي بُولات للمراكز':'إكمال '+fmt(race.cap)+' بولة للمراكز (يُحتسب رسميًا)';
  const sAttr='data-id="'+season.number+'"';
  if(race.phase==='won'){
    const champRow=rows.find(r=>r.id===race.winner)||rows[0];
    const endedNote=race.ended?' · تم اعتماد الترتيب النهائي'+(season.endedAt?' ('+dateText(season.endedAt)+')':''):'';
    const actions='<div class="race-actions">'+
      btn('share-season','كارت ملخّص الموسم','quiet race-celebrate-btn','share',sAttr)+
      btn('replay-celebration','إعادة الاحتفال','quiet','sparkle',sAttr)+
      '<a class="btn quiet" href="#archive/'+season.number+'">'+icon('archive',16)+'إحصائيات الأرشيف</a>'+
      '</div>';
    return panel('title-race'+(race.ended?' is-ended':''),heading+'<div class="race-body"><strong class="season-winner">★ '+name(race.winner)+'</strong><p>بطل الدوري برصيد '+fmt(champRow.points)+' نقطة. عدد النجوم فوق كارته '+fmt(titleCount(state,race.winner))+endedNote+'.</p>'+actions+'</div>'+rankingBlock(race.underCap,capLabel));
  }
  const probCell=prob=>{
    const width=Math.max(prob>0?3:0,Math.min(100,prob*100)).toFixed(1);
    return '<span class="race-prob"><bdi class="num">'+formatChance(prob)+'</bdi><i aria-hidden="true"><i style="width:'+width+'%"></i></i></span>';
  };
  if(race.phase==='tie'){
    const tiedRows=race.contenders.filter(row=>race.leaders.includes(row.id));
    const chances=tiedRows.map(row=>'<tr><th scope="row">'+name(row.id)+'</th><td>'+probCell(row.probability)+'</td></tr>').join('');
    const tbLeader=rows.find(r=>race.leaders.includes(r.id) && r.tiebreak);
    const tbHint=tbLeader?'<p class="race-tb-hint">أفضلية الفيصل حاليًا لـ <strong>'+name(tbLeader.id)+'</strong> ('+esc(tbLeader.tiebreak.label)+').</p>':'';
    const form='<form id="playoff-winner" class="field" data-season="'+season.number+'"><label>تسجيل البطل (بعد الفاصلة أو بالفيصل)<select name="champion" required>'+opt('','اختار البطل','')+race.leaders.map(id=>opt(id,playerName(id),'')).join('')+'</select></label><button class="btn primary" type="submit">اعتماد بطل الدوري</button></form>';
    const playBtn=race.leaders.length<=4 && !race.decider?btn(state.active?'resume':'new',state.active?'كمّل البُولة':'ابدأ البُولة الفاصلة','quiet','play'):'';
    return panel('title-race',heading+'<div class="race-body"><strong>تعادل على صدارة الدوري</strong><p>'+race.leaders.map(name).join(' و')+' متعادلين على '+fmt(rows[0].points)+' نقطة.</p>'+tbHint+playBtn+form+'</div>'+
      '<div class="table-wrap"><table class="race-table" aria-label="فرص الفاصلة"><thead><tr><th>اللاعب</th><th>الاحتمال</th></tr></thead><tbody>'+chances+'</tbody></table></div>'+rankingBlock(race.underCap,capLabel));
  }
  const chances=race.contenders.map(row=>{
    const roleText=row.isFirst?'كمّل '+fmt(season.race.target):row.remaining===0?'كمّل '+fmt(race.cap):'';
    const badge=roleText?'<small class="race-role">'+roleText+'</small>':'';
    return '<tr'+(row.isFirst?' class="race-first"':'')+'><th scope="row">'+name(row.id)+badge+'</th><td>'+nTag(row.remaining)+'</td><td>'+nTag(row.maximum)+'</td><td>'+probCell(row.probability)+'</td></tr>';
  }).join('');
  const rankingOnly=race.underCap.filter(row=>!race.contenders.some(c=>c.id===row.id));
  const note=Number(state.settings.streakBonus||0)>0
    ?'الاحتمال على افتراض تساوي فرص المراكز الأربعة، شامل بونص ٣ كينج والفاصلة عند التعادل.'
    :'الاحتمال على افتراض تساوي فرص المراكز الأربعة، مع الفاصلة عند التعادل.';
  const intro=isCombo
    ?(race.oneGameFromClinch
      ?'<strong>ممكن يتحسم في البُولة الجاية!</strong><p>باقي '+fmt(race.totalGames-race.playedGames)+' من '+fmt(race.totalGames)+' بولة — فرص الفوز بالدوري لكل المنافسين.</p>'
      :'<strong>باقي '+fmt(race.totalGames-race.playedGames)+' من '+fmt(race.totalGames)+' بولة</strong><p>الدوري قرب يخلص — فرص الفوز بالدوري لكل المنافسين.</p>')
    :'<strong>'+name(season.race.first)+' مستني حسم الدوري</strong><p>الحد الأقصى '+fmt(race.cap)+' بولة — اللي ما كمّلش العدد بيلعب رسمي لكل المراكز.</p>';
  return panel('title-race',heading+'<div class="race-body">'+intro+'</div>'+
    '<div class="table-wrap"><table class="race-table" aria-label="فرص حسم الدوري"><thead><tr><th>اللاعب</th><th>باقي</th><th>أقصى</th><th>الاحتمال</th></tr></thead><tbody>'+chances+'</tbody></table></div>'+
    rankingBlock(rankingOnly,capLabel)+
    '<p class="race-note">'+note+'</p>');
}

function renderSeasonCreatorForm(c){
  const rosterAll=allRoster(state);
  const activePs=rosterAll.filter(p=>p.active!==false);
  if(!creatorDraft){
    creatorDraft={name:'',format:'combo',playMode:'mix',players:activePs.map(p=>p.id),multiplier:1,target:c.target||20};
  }else{
    if(!['mix','online','present'].includes(creatorDraft.playMode))creatorDraft.playMode='mix';
    creatorDraft.players=creatorDraft.players.filter(id=>activePs.some(p=>p.id===id));
    if(creatorDraft.players.length<4 && activePs.length>=4)creatorDraft.players=activePs.map(p=>p.id);
  }
  const cn=creatorDraft.players.length;
  const cm=Math.max(1,Math.min(10,Number(creatorDraft.multiplier)||1));
  const cUnique=comb(cn,4), cTotal=cUnique*cm, cPerPlayer=comb(Math.max(0,cn-1),3)*cm, cSit=cTotal-cPerPlayer;
  const creatorChecks=activePs.map(p=>{
    const on=creatorDraft.players.includes(p.id);
    return '<label class="creator-player'+(on?' is-checked':'')+'"><input type="checkbox" data-creator="player" value="'+esc(p.id)+'"'+(on?' checked':'')+'>'+avatar(p.id)+'<span>'+esc(p.name)+'</span></label>';
  }).join('');
  const multBtns=[1,2,3,4].map(m=>'<button type="button" class="seg-btn'+(cm===m?' is-active':'')+'" data-action="creator-mult" data-value="'+m+'">×'+fmt(m)+'</button>').join('');
  const modeNote=creatorDraft.playMode==='online'?'أونلاين بس':creatorDraft.playMode==='present'?'حاضرين بس':'ميكس (حاضرين + أونلاين)';
  const creatorPreview=creatorDraft.format==='combo'
    ?(cn>=4 && cn<=10
      ?'<div class="creator-math"><span><b>'+modeNote+'</b></span><span><b>'+fmt(cn)+'C4</b> = '+fmt(cUnique)+' تشكيلة × '+fmt(cm)+' = <b>'+fmt(cTotal)+'</b> بولة</span><span>لكل لاعب <b>'+fmt(cPerPlayer)+'</b> بولة (يريّح '+fmt(cSit)+')</span></div>'
      :'<p class="form-error">اختار من ٤ لـ ١٠ لعيبة لنظام التركيبات.</p>')
    :'<div class="creator-math"><span><b>'+modeNote+'</b></span><span>نظام النقط · '+fmt(cn)+' لعيبة · الهدف <b>'+fmt(creatorDraft.target)+'</b> نقطة</span></div>';

  const playModePicker='<div class="play-mode-picker" role="radiogroup" aria-label="طريقة لعب الدوري">'+
    '<button type="button" class="pm-option is-mix'+(creatorDraft.playMode==='mix'?' is-active':'')+'" data-action="creator-playmode" data-value="mix" aria-pressed="'+(creatorDraft.playMode==='mix')+'">'+
      '<div class="pm-head"><strong class="pm-icon-title">'+svgIcon('bolt',16)+'<span>دوري ميكس (حاضرين + أونلاين)</span></strong><span class="chip gold">الافتراضي</span></div>'+
      '<small>العبوا أي بولة حاضرين على القهوة أو أونلاين من الموبايل، وكله يصبّ في نفس الجدول والترتيب.</small>'+
    '</button>'+
    '<div class="pm-sub-row">'+
      '<button type="button" class="pm-option'+(creatorDraft.playMode==='online'?' is-active':'')+'" data-action="creator-playmode" data-value="online" aria-pressed="'+(creatorDraft.playMode==='online')+'"><strong class="pm-icon-title">'+svgIcon('globe',15)+'<span>أونلاين بس</span></strong><small>كل مبارياته على ترابيزة الأونلاين</small></button>'+
      '<button type="button" class="pm-option'+(creatorDraft.playMode==='present'?' is-active':'')+'" data-action="creator-playmode" data-value="present" aria-pressed="'+(creatorDraft.playMode==='present')+'"><strong class="pm-icon-title">'+svgIcon('coffee',15)+'<span>حاضرين بس</span></strong><small>تسجيل القعدات الحضورية فقط</small></button>'+
    '</div>'+
  '</div>';

  return '<form id="create-season-form" class="creator-form">'+
    '<div class="small-heading">طريقة لعب الدوري</div>'+playModePicker+
    '<div class="league-cfg-grid">'+
      '<label class="field">اسم الدوري الجديد<input name="customName" data-creator="name" maxlength="40" placeholder="مثلاً: دوري الربيع" value="'+esc(creatorDraft.name)+'"></label>'+
      '<div class="field"><span>نظام الدوري</span><div class="seg-group" role="group">'+
        '<button type="button" class="seg-btn'+(creatorDraft.format==='combo'?' is-active':'')+'" data-action="creator-format" data-value="combo">تركيبات (nC4 × m)</button>'+
        '<button type="button" class="seg-btn'+(creatorDraft.format==='target'?' is-active':'')+'" data-action="creator-format" data-value="target">هدف نقط</button>'+
      '</div></div>'+
    '</div>'+
    (creatorDraft.format==='combo'
      ?'<div class="pref-seg"><div><strong>المضاعف (Multiplier)</strong><small>كل بولة فريدة تتلعب كام مرة؟</small></div><div class="seg-group">'+multBtns+'<input class="mult-input" type="number" min="1" max="10" data-creator="mult" value="'+cm+'" aria-label="مضاعف مخصص"></div></div>'
      :'<label class="field">نقط الفوز بالدوري<input name="seasonTarget" data-creator="target" inputmode="numeric" value="'+esc(creatorDraft.target)+'"></label>')+
    '<div class="small-heading">اختار اللعيبة المشاركين في الدوري ('+fmt(cn)+' مختارين)</div>'+
    '<div class="creator-players">'+creatorChecks+'</div>'+
    creatorPreview+
    '<div class="action-bar"><button class="btn primary" type="submit"'+(cn<4||(creatorDraft.format==='combo'&&cn>10)?' disabled':'')+'>'+icon('plus',16)+'ابدأ الدوري الجديد</button></div>'+
  '</form>';
}

function renderLeagueModals(cfg){
  if(leagueCreatorOpen){
    return '<div class="bola-modal-backdrop" data-action="close-league-modals" role="dialog" aria-modal="true" aria-label="إنشاء دوري جديد">'+
      '<div class="bola-modal-card is-creator" data-stop-modal>'+
        '<div class="bola-modal-head"><div><h2>'+icon('plus',20)+'إنشاء دوري جديد</h2><small>اختار الدوري ميكس أو أونلاين أو حاضرين وحدّد اللعيبة والنظام</small></div>'+
        '<button type="button" class="icon-nav-btn bola-modal-x" data-action="close-league-modals" aria-label="إغلاق">'+icon('close',18)+'</button></div>'+
        '<div class="bola-modal-body">'+renderSeasonCreatorForm(cfg)+'</div>'+
      '</div></div>';
  }
  if(leagueStartPrompt){
    const open=activeSeasons(state);
    const sNum=leagueStartPrompt.seasonNumber||selectedSeason()?.number||1;
    const season=open.find(s=>s.number===sNum)||selectedSeason();
    const sMode=season?seasonPlayMode(season):'mix';
    const allowOnline=sMode!=='present';
    const allowPresent=sMode!=='online';
    const sTitle=season?seasonTitle(season,state):'الدوري';
    const lineupNote=Array.isArray(leagueStartPrompt.members) && leagueStartPrompt.members.length===4
      ?'<p class="bola-prompt-lineup">الرباعي: '+leagueStartPrompt.members.map(nameMe).join('، ')+'</p>'
      :'';
    return '<div class="bola-modal-backdrop" data-action="close-league-modals" role="dialog" aria-modal="true" aria-label="اختيار طريقة لعب البولة">'+
      '<div class="bola-modal-card" data-stop-modal>'+
        '<div class="bola-modal-head"><div><h2>بدء بُولة · '+esc(sTitle)+'</h2><small>عايز تلعب البُولة دي أونلاين ولا حاضرين؟</small></div>'+
        '<button type="button" class="icon-nav-btn bola-modal-x" data-action="close-league-modals" aria-label="إغلاق">'+icon('close',18)+'</button></div>'+
        '<div class="bola-modal-body">'+
          lineupNote+
          '<div class="bola-mode-choices">'+
            '<button type="button" class="bola-mode-choice is-online'+(allowOnline?'':' is-locked')+'" data-action="choose-bola-mode" data-value="online"'+(allowOnline?'':' disabled')+'>'+
              '<span class="bmc-icon">'+icon('globe',26)+'</span>'+
              '<div><strong>أونلاين</strong><small>'+(allowOnline?'افتح ترابيزة أونلاين بالكوتشينة والتايمر وابعت الكود للشلة':'مقفول — الدوري ده مضبوط على حاضرين بس')+'</small></div>'+
            '</button>'+
            '<button type="button" class="bola-mode-choice is-present'+(allowPresent?'':' is-locked')+'" data-action="choose-bola-mode" data-value="present"'+(allowPresent?'':' disabled')+'>'+
              '<span class="bmc-icon">'+icon('table',26)+'</span>'+
              '<div><strong>حاضرين</strong><small>'+(allowPresent?'رتّب الـ ٤ كراسي وسجّل الكولات والسكور لقعدة الشلة':'مقفول — الدوري ده مضبوط على أونلاين بس')+'</small></div>'+
            '</button>'+
          '</div>'+
        '</div>'+
      '</div></div>';
  }
  return '';
}

function league(){
  if(pageId()==='online')return onlineLobbyHub('league');
  const cfg=state.settings, g=state.active;
  const theme=getTheme(readPrefs().theme);
  const open=activeSeasons(state);
  const done=archivedSeasons(state);
  const pausedLeague=(state.paused||[]).filter(x=>x && !hasInitialBots(x) && !hasGuest(x) && !x.exhibition);
  const sharedLeague=sharedOngoingGames(state,'league');
  const claimableLeagueCount=pausedLeague.length+sharedLeague.length;
  const singleClaimId=claimableLeagueCount===1?(pausedLeague[0]?.id||sharedLeague[0]?.id):'';
  const claimHeroBtn=!g && claimableLeagueCount>0
    ?(singleClaimId
      ?btn('takeover-game','كمّل البولة الجارية','primary','play','data-id="'+esc(singleClaimId)+'"')
      :btn('resume-choice','كمّل بولة جارية ('+fmt(claimableLeagueCount)+')','primary','play'))
    :'';
  const heroBtns=g
    ?(btn('resume','كمّل البُولة','primary','play')+
      (open.length?btn('new','بُولة جديدة','quiet hero-sec-btn','cards'):'')+
      btn('open-league-creator','إنشاء دوري جديد','quiet trial-link','plus'))
    :(claimHeroBtn+
      (open.length?btn('new','بدء البُولة',claimHeroBtn?'quiet hero-sec-btn':'primary',claimHeroBtn?'cards':'play'):'')+
      btn('open-league-creator','إنشاء دوري جديد',open.length?'quiet trial-link':'primary','plus'));
  const manageLink='<div class="hero-sub-links"><a class="text-btn" href="#settings/league">'+icon('sliders',15)+'إدارة ومعطيات الدوري</a></div>';
  const hero='<section class="hero"><div class="hero-art" aria-hidden="true"></div><div class="hero-content"><div class="hero-label"><span class="xmas-flake" aria-hidden="true">'+svgIcon(theme.heroIcon||'cards',16)+'</span><span>'+esc(theme.heroBadge)+'</span></div><h1>'+esc(cfg.name)+'</h1><p>'+(g?'البُولة شغّالة. كمّل من آخر خطوة سجّلتها أو ابدأ بُولة جديدة.':claimableLeagueCount?'فيه بولة دوري جارية دلوقتي — تقدر تكمّل تسجيلها من موبايلك حتى لو حد تاني اللي بدأها.':'ابدأ بُولة أونلاين أو حاضرين، وتابع ترتيب الدوري والجدول بعد كل بُولة.')+'</p><div class="hero-facts">'+fact('people',players.length,'لاعبين')+fact('table',4,'مقاعد')+fact('layers',g?.plan.length??19,'راوند')+'</div><div class="hero-actions">'+heroBtns+'</div>'+manageLink+'<div class="home-watch">'+watchLink()+'</div></div></section>';
  const modals=renderLeagueModals(cfg);
  if(!open.length){
    return hero+modals+panel('creator-panel',boxHead('إنشاء دوري جديد (ميكس / أونلاين / حاضرين)','plus')+renderSeasonCreatorForm(cfg))+
      (done.length?panel('archive-empty-card','<div class="empty-block">'+icon('archive',32)+'<strong>الدوريات السابقة محفوظة في الأرشيف</strong><div class="action-bar"><a class="btn quiet" href="#archive">'+icon('archive',16)+'فتح الأرشيف ('+fmt(done.length)+')</a></div></div>'):'');
  }
  const season=selectedSeason();
  const liveRooms=activeOnlineRoomsList('league');
  const liveRoomsStrip=liveRooms.length?panel('held league-live-rooms',boxHead('ترابيزات دوري أونلاين مفتوحة دلوقتي','globe','<span class="chip gold">'+fmt(liveRooms.length)+' لايف</span>')+
    liveRooms.map(r=>{
      const seated=r.seats.filter(Boolean);
      const names=seated.map(seatLabelInRoom).join('، ')||'لسه فاضية';
      const rLen=onlineLengthMeta(r.lengthMode);
      return '<div class="history-row"><div><strong>كود <bdi dir="ltr" data-keep-digits>'+esc(r.code)+'</bdi> · '+(r.status==='playing'?liveDotBadge('شغّالة لايف'):fmt(seated.length)+'/٤ قاعدين')+'</strong><small>'+esc(names)+' · '+rLen.short+' · تايمر '+fmt(r.timerSec)+'ث</small></div>'+
        '<div class="row-actions"><button type="button" class="btn primary compact-btn" data-action="jump-league-room" data-id="'+esc(r.code)+'">'+(r.status==='playing'?'كمّل البولة':'دخول')+'</button>'+
        '<button type="button" class="btn quiet compact-btn" data-action="jump-league-spectate" data-id="'+esc(r.code)+'">'+icon('eye',14)+'فرجة</button></div></div>';
    }).join('')):'';
  const allPresentOngoing=[...pausedLeague.map(x=>({g:x,isRemote:false})),...sharedLeague.map(x=>({g:x,isRemote:true}))];
  const ongoingPresentStrip=allPresentOngoing.length?panel('held league-ongoing-present',boxHead('بُولات دوري حضورية جارية (استلم وكمّل من موبايلك)','table','<span class="chip gold">'+fmt(allPresentOngoing.length)+' جارية</span>')+
    allPresentOngoing.map(({g:og,isRemote})=>{
      const info=isRemote?(og.live?watchProgress(og):fmt(og.rounds?.length??0)+' راوند متسجّل')+' · بدأت على جهاز تاني':roundPosition(og)+' · متوقّفة مؤقتًا';
      const watchHref=og.live?'#watch/'+esc(og.id):'#rounds/'+esc(og.id);
      return '<div class="history-row"><a class="row-main-link" href="'+(isRemote?watchHref:'#resume')+'"><strong>'+og.seats.map(name).join('، ')+'</strong><small>'+info+'</small></a>'+
        '<div class="row-actions">'+btn('takeover-game','كمّل البولة','primary compact-btn','play','data-id="'+esc(og.id)+'"')+
        (isRemote?'<a class="btn quiet compact-btn" href="'+watchHref+'">'+icon('eye',14)+'مشاهدة</a>':'')+
        deleteGameBtn(og,true)+'</div></div>';
    }).join('')):'';

  const rows=seasonTable(state,null,season.number);
  const isCombo=seasonFormat(season)==='combo';
  const meta=isCombo?seasonComboMeta(state,season):null;
  const footNote=isCombo?'نظام التركيبات '+fmt(meta.n)+'C4'+(meta.multiplier>1?' × '+fmt(meta.multiplier):'')+' · '+fmt(meta.gamesPerPlayer)+' بولة لكل لاعب.':'هدف الدوري '+nTag(season.target||cfg.target)+' نقطة.';
  const h2hBtn='<button type="button" class="text-btn" data-action="open-analytics" data-id="s:'+season.number+'" data-value="matchups">'+icon('people',16)+'المواجهات</button>';
  const rulesDrawer='<details class="panel compact-drawer"><summary>'+icon('medal',18)+'<span>نظام البُولة ونقط المراكز</span>'+icon('down',16)+'</summary><div class="drawer-body">'+
    panel('award-card',boxHead('نقط المراكز','medal')+placeLabels.map((n,i)=>'<div class="line"><span>'+n+'</span>'+sTag(cfg.awards[i])+'</div>').join('')+'<div class="footnote">'+footNote+'</div>')+
    formatCard()+'</div></details>';
  return hero+modals+seasonTabs(season)+liveRoomsStrip+ongoingPresentStrip+
    '<div class="home-grid"><div class="league-main">'+panel('ranking',boxHead('جدول الترتيب','trophy',h2hBtn)+rankTable(true,rows,season.number))+schedule15Panel(season)+'</div><aside>'+titleRacePanel(rows,season)+recent(season.number)+kingStreakPanel(rows)+
    rulesDrawer+'</aside></div>'+rosterPanel(rows);
}
function renderNotificationsSettingsBox(){
  const perm=notificationPermissionState();
  const nCfg=readNotifSettings();
  const statusChip=perm==='granted'
    ?'<span class="chip gold">'+svgIcon('check',12)+' مفعّلة</span>'
    :perm==='denied'
      ?'<span class="chip">مقفولة من المتصفح</span>'
      :perm==='unsupported'
        ?'<span class="chip">ثبّت التطبيق لتفعيلها</span>'
        :'<span class="chip">مستنية التفعيل</span>';
  const permBtn=perm==='default'
    ?'<button type="button" class="btn primary compact-btn" data-action="enable-notifications">'+icon('bell',14)+'تفعيل إشعارات الموبايل</button>'
    :perm==='granted'
      ?'<button type="button" class="btn quiet compact-btn" data-action="test-notification">'+icon('bell',14)+'تجربة إشعار دلوقتي</button>'
      :'';
  return '<div class="notif-settings-card">'+
    '<div class="notif-card-head"><div><strong>'+svgIcon('bell',16)+' إشعارات الدور والروم وتذكير الـ ٧ أيام</strong><small>تنبيه روش لما الروم تكمل ٤/٤ أو ييجي دورك وإنت بره اللعبة، وريمايندر أسبوعي لو غبت ٧ أيام.</small></div>'+statusChip+'</div>'+
    '<div class="pref-list">'+
      '<label class="pref-toggle"><input type="checkbox" data-notif-check="enabled"'+(nCfg.enabled?' checked':'')+'><span><strong>تنبيهات الدور واكتمال الترابيزة (٤/٤)</strong><small>تشتغل تلقائيًا لو انتقلت لواتساب أو أي تطبيق تاني.</small></span></label>'+
      '<label class="pref-toggle"><input type="checkbox" data-notif-check="weeklyReminder"'+(nCfg.weeklyReminder?' checked':'')+'><span><strong>ريمايندر أسبوعي بعد غياب ٧ أيام</strong><small>يفكّرك بالتحدي اليومي وترابيزة الشلة لو مفتحتش اللعبة أسبوع كامل.</small></span></label>'+
    '</div>'+
    (permBtn?'<div class="action-bar">'+permBtn+'</div>':'')+
  '</div>';
}
function settings(){
  const prefs=readPrefs(), c=state.settings;
  const requested=pageId();
  const tab=['themes','gameplay','league','data'].includes(requested)?requested:'themes';
  const tabs=[
    ['themes','palette','الثيمات والمظهر'],
    ['gameplay','volume','الصوت واللعب'],
    ['league','trophy','معطيات الدوري'],
    ['data','save','البيانات والمزامنة']
  ].map(([k,ic,lbl])=>'<a href="#settings/'+k+'" class="hub-tab'+(tab===k?' is-active':'')+'" '+(tab===k?'aria-current="page"':'')+'>'+icon(ic,16)+'<span>'+lbl+'</span></a>').join('');

  const prefToggle=(key,titleText,desc)=>'<label class="pref-toggle"><input type="checkbox" data-pref="'+key+'"'+(prefs[key]?' checked':'')+'><span><strong>'+titleText+'</strong><small>'+desc+'</small></span></label>';

  let body='';
  if(tab==='themes'){
    const cards=appThemes.map(t=>{
      const on=prefs.theme===t.id;
      const dots=t.swatches.map(col=>'<i style="background:'+col+'"></i>').join('');
      return '<button type="button" class="theme-card'+(on?' is-active':'')+'" data-action="set-theme" data-value="'+t.id+'" aria-pressed="'+on+'">'+
        '<div class="theme-card-top"><span class="theme-emoji" aria-hidden="true">'+svgIcon(t.iconName||'palette',21)+'</span><span class="theme-swatches" aria-hidden="true">'+dots+'</span></div>'+
        '<strong>'+esc(t.name)+'</strong><small>'+esc(t.desc)+'</small>'+
        (on?'<span class="theme-active-badge">'+icon('check',13)+'مُفعّل</span>':'')+'</button>';
    }).join('');
    const fontOpts=[['normal','عادي'],['large','كبير'],['xlarge','كبير جدًا']].map(([k,l])=>
      '<button type="button" class="seg-btn'+(prefs.fontSize===k?' is-active':'')+'" data-action="set-pref" data-id="fontSize" data-value="'+k+'" aria-pressed="'+(prefs.fontSize===k)+'">'+l+'</button>').join('');
    const numOpts=[['ar','عربي (١٢٣)'],['en','إنجليزي (123)']].map(([k,l])=>
      '<button type="button" class="seg-btn'+(prefs.numerals===k?' is-active':'')+'" data-keep-digits data-action="set-pref" data-id="numerals" data-value="'+k+'" aria-pressed="'+(prefs.numerals===k)+'">'+l+'</button>').join('');
    body=panel('themes-panel',boxHead('اختار ثيم التطبيق (Themes)','palette','<span class="chip gold">'+esc(getTheme(prefs.theme).name)+'</span>')+
      '<p class="settings-hint">تغيير الثيم بيغيّر ألوان البرنامج والزينة والمؤثرات فورًا على جهازك.</p>'+
      '<div class="theme-grid">'+cards+'</div>')+
      panel('appearance-panel',boxHead('تخصيص المظهر','sliders')+
        '<div class="pref-list">'+
          prefToggle('ambientFx','مؤثرات الخلفية (ثلج / نجوم / بتلات)','تشغيل أو إيقاف الحركة الخفيفة حسب الثيم المختار.')+
          prefToggle('garland','حبل الزينة العلوي','إظهار زينة الكريسماس أو رمضان والأعياد تحت الشريط العلوي.')+
          prefToggle('reducedMotion','تقليل الحركة والأنيميشن','مفيد لتوفير البطارية أو لو حابب واجهة ثابتة وهادية.')+
          '<div class="pref-seg"><div><strong>حجم الخط</strong><small>كبّر الأرقام والأسماء لراحة العين وقت القعدة.</small></div><div class="seg-group" role="group">'+fontOpts+'</div></div>'+
          '<div class="pref-seg"><div><strong>شكل الأرقام</strong><small>اختار عرض السكور والنقط بأرقام عربي أو إنجليزي.</small></div><div class="seg-group" role="group">'+numOpts+'</div></div>'+
        '</div>');
  }else if(tab==='gameplay'){
    const cardPlayOpts=[
      ['double','ضغطتين (أمان)'],
      ['swipe','سحب لفوق ↑'],
      ['single','ضغطة سريعة']
    ].map(([k,l])=>'<button type="button" class="seg-btn'+((prefs.cardPlayMode||'double')===k?' is-active':'')+'" data-action="set-pref" data-id="cardPlayMode" data-value="'+k+'" aria-pressed="'+((prefs.cardPlayMode||'double')===k)+'">'+l+'</button>').join('');
    body=panel('gameplay-panel',boxHead('اللعب والصوت والتفاعل','volume')+
      '<div class="pref-list">'+
        '<div class="pref-seg is-stacked"><div><strong>طريقة رمي الكارت في الأونلاين</strong><small>ضغطتين (أول لمسة ترفع الكارت والتانية ترميه)، أو سحب الكارت لفوق من غير ضغط، أو ضغطة واحدة فورية.</small></div><div class="seg-group is-full-width" role="group">'+cardPlayOpts+'</div></div>'+
        prefToggle('soundFx','المؤثرات الصوتية وتكتكة التايمر','أصوات تفنيط الورق، الرمي، وتكتكة آخر ٥ ثواني في دورك على الآيفون والأندرويد.')+
        prefToggle('muteBanter','كتم الشات السريع والإيموجيز','إخفاء فقاعات الشات السريع وصوتها على الترابيزة الأونلاين.')+
        prefToggle('haptics','الاهتزاز (Haptic Feedback)','هزّة خفيفة على الأندرويد وقت الضغط على أزرار اللعب.')+
        prefToggle('wakeLock','إبقاء الشاشة مفتوحة وقت البولة','مُفعّل تلقائيًا لمنع قفل شاشة الموبايل طول ما البولة شغّالة.')+
        prefToggle('showPrediction','توقّع البُولة قبل البداية','يعرض نسب الفوز وتاريخ المواجهات بين الأربعة في شاشة ترتيب القعدة.')+
      '</div>'+
      renderNotificationsSettingsBox()+
      '<div class="pref-actions">'+btn('test-sound','اختبار الصوت','quiet','volume')+'</div>');
  }else if(tab==='league'){
    const rosterAll=allRoster(state);
    const activePs=rosterAll.filter(p=>p.active!==false);
    const removedPs=rosterAll.filter(p=>p.active===false);
    const creatorPanel=panel('creator-panel',boxHead('إنشاء دوري جديد (ميكس / أونلاين / حاضرين)','plus')+renderSeasonCreatorForm(c));

    const rosterRows=activePs.map(p=>{
      if(editingPlayerId===p.id){
        return '<form class="roster-edit-row" data-roster-edit="'+esc(p.id)+'"><input name="pname" maxlength="32" required value="'+esc(p.name)+'" placeholder="الاسم"><input name="palias" maxlength="14" dir="ltr" value="'+esc(p.alias||'')+'" placeholder="النيك نيم (اختياري)"><button type="submit" class="btn primary compact-btn">حفظ</button><button type="button" class="btn quiet compact-btn" data-action="cancel-edit-player">إلغاء</button></form>';
      }
      return '<div class="roster-mgr-row">'+person(p.id)+'<div class="row-actions">'+
        '<button type="button" class="btn quiet compact-btn" data-action="edit-player" data-id="'+esc(p.id)+'">'+icon('edit',14)+'تعديل</button>'+
        (activePs.length>4?'<button type="button" class="btn danger compact-danger" data-action="remove-player" data-id="'+esc(p.id)+'">'+icon('trash',14)+'إزالة</button>':'')+
      '</div></div>';
    }).join('');
    const removedRows=removedPs.length?'<div class="removed-roster"><small>لعيبة متشالين (بياناتهم القديمة محفوظة)</small>'+removedPs.map(p=>
      '<div class="roster-mgr-row is-removed">'+person(p.id)+'<button type="button" class="btn quiet compact-btn" data-action="restore-player" data-id="'+esc(p.id)+'">استعادة</button></div>').join('')+'</div>':'';
    const rosterMgr=panel('roster-mgr-panel',boxHead('إدارة اللعيبة (إضافة / تعديل / إزالة)','people','<span class="chip">'+fmt(activePs.length)+' نشط</span>')+
      '<form id="add-player-form" class="add-player-form"><input name="pname" maxlength="32" required placeholder="اسم اللاعب الجديد (مثلاً: كريم سامي)"><input name="palias" maxlength="14" dir="ltr" placeholder="نيك نيم إنجليزي (اختياري)"><button type="submit" class="btn primary">'+icon('plus',15)+'إضافة لاعب</button></form>'+
      '<div class="roster-mgr-list">'+rosterRows+'</div>'+removedRows);

    const cfgPanel='<form id="settings-form" class="settings-form">'+panel('settings',boxHead('قوانين ومعطيات الدوري العامة','sliders')+'<div class="league-cfg-grid"><label class="field">اسم النادي / التطبيق<input name="league" maxlength="50" required value="'+esc(c.name)+'"></label><label class="field">هدف النقط الافتراضي<input name="target" inputmode="numeric" required value="'+c.target+'"></label><label class="field">منحة ٣ كينج متتالية<input name="bonus" inputmode="numeric" value="'+c.streakBonus+'" required></label><label class="field">خصم الغياب<input name="absence" inputmode="numeric" value="'+c.absence+'" required></label></div><div class="small-heading">نقط المراكز</div><div class="four-fields">'+placeLabels.map((n,i)=>'<div class="fixed-award"><span>'+n+'</span>'+sTag(placementPoints[i])+'</div>').join('')+'</div><label class="toggle"><input type="checkbox" name="extra" '+(c.extraRounds!==false?'checked':'')+'><span>التمديد عند فرق ١٣ نقطة أو أقل</span></label>')+
      errLine()+'<div class="action-bar"><button class="btn primary" type="submit">'+icon('save')+'حفظ القوانين العامة</button><a class="btn quiet" href="#league">رجوع للدوري</a></div></form>';

    const attPanel=panel('attendance',boxHead('تسجيل غياب','calendar')+'<form id="absence-form" class="inline-form">'+(activeSeasons(state).length>1?'<label class="field">الدوري<select name="season">'+activeSeasons(state).map(s=>opt(String(s.number),seasonLabel(s),String(selectedSeason().number))).join('')+'</select></label>':'')+'<label class="field">اللاعب<select name="absentee">'+opt('','اختار اللاعب','')+players.map(p=>opt(p.id,playerName(p.id),'')).join('')+'</select></label><button type="submit" class="btn quiet">خصم '+nTag(c.absence)+' نقطة</button></form>'+state.adjustments.filter(a=>(a.seasonNumber??1)===selectedSeason().number).slice(-3).reverse().map(a=>'<div class="line"><span>'+name(a.id)+' · '+dateText(a.at)+'</span>'+sTag(a.delta)+'</div>').join(''));

    body=creatorPanel+rosterMgr+cfgPanel+attPanel;
  }else{
    const gamesCount=completedLeagueGames(state).length;
    body=panel('data-panel',boxHead('المزامنة والنسخ الاحتياطي','save')+
      '<div class="pref-list">'+
        '<div class="data-row"><div><strong>حالة السيرفر والمزامنة</strong><small>'+leagueSaveStatus()+'</small></div>'+btn('retry-sync','مزامنة الآن','quiet','cycle')+'</div>'+
        '<div class="data-row"><div><strong>نسخة احتياطية كاملة (JSON)</strong><small>احفظ نسخة من كل البُولات ('+fmt(gamesCount)+' بولة) والإعدادات على جهازك.</small></div>'+btn('export-backup','تصدير نسخة احتياطية','quiet','download')+'</div>'+
        '<div class="data-row"><div><strong>إعادة ضبط المظهر والإعدادات</strong><small>يرجّع الثيم والخط والصوت للوضع الافتراضي من غير ما يلمس أي بولة.</small></div>'+btn('reset-prefs','إعادة الضبط','quiet','undo')+'</div>'+
        '<div class="data-row"><div><strong>تحديث الكاش وإعادة التحميل</strong><small>لو رفعت تحديث جديد ومحتاج تجبر المتصفح يجيب آخر نسخة فورًا.</small></div>'+btn('clear-cache','تحديث الكاش','quiet','cycle')+'</div>'+
      '</div>'+
      '<p class="settings-version">تطبيق البولة · الإصدار <bdi dir="ltr" data-keep-digits>v93</bdi> · '+(offlineReady?'جاهز أوفلاين ✓':'أونلاين')+(hostedLeague?' · <a class="text-btn" href="#install">تثبيت على الموبايل</a>':'')+'</p>');
  }

  return title('الإعدادات','ظبّط الثيم، الصوت، اللعب، ومعطيات الدوري على مزاجك.')+
    '<nav class="hub-tabs cols-2" aria-label="أقسام الإعدادات">'+tabs+'</nav>'+body;
}
function pickScreen(){
  const selected=pick.length===4 && seatOrder.length===4;
  if(selected){
    const withGuest=seatOrder.some(isGuestSeat);
    const openList=activeSeasons(state);
    const checks=withGuest?[]:openList.map(s=>({season:s,check:seasonLineupCheck(state,seatOrder,s.number)}));
    if(!withGuest && !pickTouched){
      pickSeasons=checks.filter(x=>x.check.ok).map(x=>x.season.number);
      pickFriendly=pickSeasons.length===0;
    }else if(!withGuest){
      pickSeasons=pickSeasons.filter(num=>checks.some(x=>x.season.number===num && x.check.ok));
    }
    let message=withGuest?'بُولة ودّية مع ضيف (خارج الدوري).':'اقعدوا حوالين الترابيزة بنفس الترتيب.',blocked=false,previewFillers=[];
    if(!withGuest){
      try{
        const entry=leagueLineup(state,seatOrder,{seasons:pickSeasons,friendly:pickFriendly});
        if(entry.exhibition){
          message='بُولة ودّية بين اللعيبة (خارج حساب الدوري · تتحسب في الفيصل الأخير).';
        }else{
          const sList=gameSeasons(entry);
          previewFillers=seatOrder.filter(id=>isFillerSeat(entry,id));
          const parts=sList.map(num=>{
            const f=seatOrder.filter(id=>isFillerSeat(entry,id,num));
            return seasonTitle(num)+(f.length?' (كمالة عدد: '+f.map(name).join('، ')+')':'');
          });
          message='البُولة دي هتتحسب في: '+parts.join(' + ')+'.';
        }
      }catch(e){message=esc(e.message);blocked=true;}
    }
    if(!blocked && state.active)message+=' البولة المفتوحة هتفضل محفوظة للاستكمال.';
    let scopeBox='';
    if(!withGuest){
      const seasonBoxes=checks.map(({season,check})=>{
        const on=!pickFriendly && pickSeasons.includes(season.number);
        const desc=check.ok?check.note:check.reason;
        return '<label class="scope-check'+(on?' is-checked':'')+(!check.ok?' is-disabled':'')+'">'+
          '<input type="checkbox" id="pick-season-'+season.number+'" data-field="pick-season" value="'+season.number+'"'+(on?' checked':'')+(!check.ok?' disabled':'')+'>'+
          '<span><strong>'+esc(seasonLabel(season))+'</strong><small>'+esc(desc)+'</small></span></label>';
      }).join('');
      const friendlyBox='<label class="scope-check is-friendly'+(pickFriendly?' is-checked':'')+'">'+
        '<input type="checkbox" id="pick-friendly" data-field="pick-friendly" value="1"'+(pickFriendly?' checked':'')+'>'+
        '<span><strong>بُولة ودّية (خارج الدوري)</strong><small>من غير ضيف · ما بتأثّرش على النقط وتتحسب كفيصل أخير عند التعادل</small></span></label>';
      scopeBox='<fieldset class="scope-picker"><legend>البُولة دي تتحسب في إيه؟</legend><div class="scope-checks">'+seasonBoxes+friendlyBox+'</div></fieldset>';
    }
    const controls=boxHead('إعداد البُولة وترتيب الكراسي','people')+scopeBox+
      '<p class="seat-instruction">اختار اسم لكل كرسي. لو اخترت لاعب على كرسي تاني، الاتنين هيبدّلوا أماكنهم.</p>'+
      seatFields(seatOrder,pick,'opening-seat')+'<div class="stack-actions">'+
      btn('confirm-seats','تأكيد القعدة وبدء الراوند','primary','play',blocked?'disabled':'')+
      btn('reshuffle','اخلط المقاعد عشوائيًا','quiet','shuffle')+btn('repick','غيّر اختيار اللاعبين','text','people')+'</div>';
    let predPanel='';
    if(!withGuest && readPrefs().showPrediction){
      const pred=predictMatchup(completedLeagueGames(state),seatOrder);
      if(pred && (pred.totalH2H>0 || pred.exactCount>0)){
        const metaText=pred.exactCount
          ?'التشكيلة دي اتلعبت سوا '+nTag(pred.exactCount)+' '+(pred.exactCount===1?'مرة':pred.exactCount===2?'مرتين':'مرات')+(pred.lastWinner?' · آخر كينج: <strong>'+name(pred.lastWinner)+'</strong>':'')
          :'أول قعدة تجمع الأربعة سوا · التوقّع مبني على مواجهاتهم المباشرة وفورمتهم.';
        const rivText=pred.topRivalry?'<p class="pred-rivalry">عقدة الترابيزة: <strong>'+name(pred.topRivalry.winner)+'</strong> سابق '+name(pred.topRivalry.loser)+' في '+nTag(pred.topRivalry.wins)+' من '+nTag(pred.topRivalry.total)+'.</p>':'';
        const rowsHtml=pred.ranked.map((r,idx)=>{
          const w=Math.max(6,Math.round(r.probability*100));
          const sub=r.exactKings?fmt(r.exactKings)+' كينج في التشكيلة':r.h2hTotal?'سابق في '+fmt(r.h2hWins)+'/'+fmt(r.h2hTotal)+' مواجهة':fmt(r.overallKings)+' كينج عام';
          return '<li'+(idx===0?' class="is-fav"':'')+'><div class="pred-row"><span class="pred-name">'+(idx===0?svgIcon('flame',14)+' ':'')+name(r.id)+'<small>'+sub+'</small></span><bdi class="num pred-pct">'+formatChance(r.probability)+'</bdi></div><div class="pred-bar" aria-hidden="true"><i style="width:'+w+'%"></i></div></li>';
        }).join('');
        predPanel=panel('predict-panel',boxHead('توقّع البُولة الجاية','sparkle','<span class="chip gold">المرشّح: '+name(pred.favorite.id)+'</span>')+
          '<p class="pred-meta">'+metaText+'</p><ul class="pred-list">'+rowsHtml+'</ul>'+rivText);
      }
    }
    return title('ترتيب القعدة',message,canUndoOnPick()?undoTool():'')+'<div class="game-grid">'+panel('setup-side',controls)+'<div class="setup-preview-col">'+tableView(seatOrder,{mode:'preview',fillers:previewFillers})+predPanel+'</div></div>';
  }
  const openList=activeSeasons(state);
  const season=selectedSeason();
  const race=titleRace(state,null,season.number);
  const seatNote=id=>{
    if(pick.includes(guest.id))return '';
    if(openList.length>1){
      const notes=openList.map(s=>{
        const r=titleRace(state,null,s.number);
        const u=r.underCap.find(x=>x.id===id);
        if(r.format==='combo')return seasonShortTitle(s,state)+': '+fmt(u?.remaining??0)+' باقي';
        if(r.phase==='open')return '';
        return seasonShortTitle(s,state)+': '+(u?fmt(u.remaining)+' باقي':'كمالة');
      }).filter(Boolean);
      return notes.join(' · ');
    }
    if(race.phase==='open')return '';
    if(race.ended)return 'انتهى الدوري';
    const row=race.underCap.find(r=>r.id===id);
    if(race.phase==='tie' && race.leaders.includes(id))return 'منافس في الفاصلة';
    if(race.format==='combo')return row?'باقي له '+bowlCount(row.remaining):'كمّل بُولات الدوري';
    if(id===season.race.first && !row)return 'كمّل '+fmt(season.race.target)+' · كمالة عدد';
    if(row){
      const contender=race.phase==='catchup' && race.chasing.some(r=>r.id===id);
      return 'باقي له '+bowlCount(row.remaining)+(race.phase==='catchup' && !contender?' · للمراكز':'');
    }
    return 'كمّل '+fmt(race.cap)+' · كمالة عدد';
  };
  const guestBox='<div class="guest-pick"><div class="guest-intro">'+icon('player',22)+'<div><strong>مقعد الضيف</strong><p>البُولة اللي فيها ضيف بتتسجّل ودّية وخارج حساب الدوري.</p></div></div>'+
    '<label class="field">اسم الضيف <input id="guest-name" data-guest-name maxlength="40" placeholder="اختياري" value="'+esc(guestDraft)+'"></label>'+
    btn('pick',pick.includes(guest.id)?'إلغاء اختيار الضيف':'اختيار الضيف','quiet','people','data-id="guest" aria-pressed="'+pick.includes(guest.id)+'"')+'</div>';
  return title('اختار لاعيبة البُولة','اختار ٤ من كروت الدوري، أو ٣ لعيبة ومعاهم ضيف. بعدها تقدر ترتّب الكراسي بإيدك أو تخلطهم.',canUndoOnPick()?undoTool():'')+
    panel('pick-panel',boxHead('كروت لاعيبة الدوري','people','<span class="chip">'+nTag(pick.length)+' / '+nTag(4)+'</span>')+
    '<div class="pick-grid">'+players.map(p=>memberCard(p,null,seatNote(p.id))).join('')+'</div>'+guestBox);
}
function callSuit(spec,round,id){
  const changed=round.change && changeDetails(round);
  if(changed && changed.player===id)return changed.suit;
  const call=round.calls[id];
  return canPickSuit(spec,call.role)?call.suit:'';
}
function seatCaption(spec,round,id,level){
  const call=round.calls[id],bid=integer(call.bid),suit=callSuit(spec,round,id);
  return [roleLabel(call.role||'normal',level),bid===null?'':nTag(bid),getSuit(suit)?mark(suit):''].filter(Boolean).join(' · ');
}
function callFlag(role){
  if(role==='with')return '<span class="call-flag">'+icon('cards',13)+'ويز</span>';
  return ['main','super'].includes(role)?'<span class="call-flag">'+icon('cards',13)+'كول</span>':'';
}
function dashFlag(role){
  return role==='dash'?'<span class="dash-flag">'+icon('minus',13)+'داش</span>':'';
}
function riskFlag(level,force=false){
  if(level>0)return '<span class="risk-flag">'+icon('flag',13)+'ريسك ×'+fmt(level)+'</span>';
  return force?'<span class="risk-flag">'+icon('flag',13)+'ريسك</span>':'';
}
const avoidFlag=marked=>marked?'<span class="avoid-flag">'+icon('warning',13)+'أفويد</span>':'';
const fillerBadge=active=>active?'<span class="filler-flag">كمالة عدد</span>':'';
function seatFlags(role,{level=0,forceRisk=false,avoid=false}={}){
  return callFlag(role)+dashFlag(role)+riskFlag(level,forceRisk)+avoidFlag(avoid);
}
function starterChip(starterId,spec,riskId=''){
  if(!starterId && !riskId)return '';
  if(spec?.kind==='color' && riskId){
    return '<span class="starter-chip">'+icon('flag',13)+'ريسكات <strong>'+name(riskId)+'</strong>'+(starterId?' · كول <strong>'+name(starterId)+'</strong>':'')+'</span>';
  }
  return '<span class="starter-chip">'+icon('play',13)+'كول <strong>'+name(starterId)+'</strong></span>';
}
const avoidNotice=marked=>'<aside class="avoid-alert" aria-label="تنبيه بداية الراوند">'+icon('warning',24)+
  '<strong>'+(marked?.length?'أفويد في الراوند ده · '+marked.map(name).join('، '):'في حد أفويد؟!')+'</strong></aside>';
function tableView(seats,{mode='calls',g=null,d=null,fillers=null}={}){
  const spec=g?currentSpec(g):null;
  const risk=g?bidRisk(g):null;
  const starter=g?roundStarter(g,spec,d||g.draft,seats):'';
  const colorRisk=g && spec?.kind==='color'?colorCallOrder(g,spec,seats).at(-1):'';
  const headerNote=g && (starter||colorRisk)?'<span class="table-starter-note">راوند '+fmt(g.rounds.length+1)+(colorRisk?' · ريسكات <strong>'+name(colorRisk)+'</strong>':'')+(starter?' · كول <strong>'+name(starter)+'</strong>':'')+'</span>':'';
  let center='<div class="felt-mark" aria-hidden="true">♠</div><strong>ترتيب القعدة</strong>';
  let feltSuitClass='';
  if(g){
    const trump=playedColor(spec,d);
    const isColor=spec?.kind==='color';
    if(trump)feltSuitClass=' suit-'+trump+(isColor?' is-color-round':'');
    center='<div class="felt-mark'+(trump?' suit-'+trump:'')+(trump==='diamonds'||trump==='hearts'?' warm':'')+(isColor?' is-color-big':'')+'" aria-hidden="true">'+(trump?mark(trump):icon('cards',36))+'</div><strong class="felt-suit-name'+(trump?' suit-'+trump:'')+'">'+(getSuit(trump)?.name||'الترابيزة')+'</strong><small>الراوند '+fmt(g.rounds.length+1)+'</small>';
  }
  const seatsHTML=seats.map((id,i)=>{
    const tag=mode==='preview'?'div':'button';
    const b=d?.calls[id];
    const role=b?.role||'';
    const isRisk=risk?.player===id;
    const level=isRisk?risk.level:0;
    const caption=b?seatCaption(spec,d,id,isRisk?Math.max(1,level):0):'مقعد '+fmt(i+1);
    const avoid=d?.avoidSeats?.includes(id)===true;
    const isFiller=fillers?fillers.includes(id):isFillerSeat(g,id);
    const flags=(b?seatFlags(role,{level,forceRisk:isRisk,avoid}):'')+fillerBadge(isFiller);
    const hasCall=['main','super','with'].includes(role);
    const hasDash=role==='dash';
    const target=tag==='button'?'type="button" data-action="focus-seat" data-id="'+esc(id)+'" aria-controls="call-entry-'+esc(id)+'" aria-describedby="table-call-'+esc(id)+'" aria-label="تعديل كول '+name(id)+'"':'';
    return '<'+tag+' '+target+' class="table-seat seat-'+i+(role==='main'?' main-seat':'')+(hasCall?' has-call':'')+(hasDash?' has-dash':'')+(isRisk||level?' has-risk':'')+(avoid?' has-avoid':'')+(isFiller?' is-filler':'')+'"><span class="seat-top">'+seatCard(id)+'<em>'+fmt(i+1)+'</em></span><strong>'+name(id)+'</strong><small id="table-call-'+esc(id)+'">'+caption+'</small>'+(flags?'<div class="seat-flags">'+flags+'</div>':'')+'</'+tag+'>';
  }).join('');
  return panel('board-panel',boxHead('الترابيزة','table',headerNote)+'<div class="table-scene"><div class="felt'+feltSuitClass+'"><div class="felt-center">'+center+'</div></div>'+seatsHTML+'</div>');
}
function roundAlert(g,index=g.rounds.length){
  const live=index===g.rounds.length;
  const prior=g.rounds.slice(0,index);
  const round=live && g.stage==='calls' && g.scoring==='outcomes'?previewCalls(g):live?g.draft:g.rounds[index];
  const spec=live?currentSpec(g):round.spec;
  const {saeeda,afterSaeeda,fourCalls,fourCallSaeeda,carriedDoubles,totalPool,canDistribute,allThree,factor}=roundWarnings(g.seats,round,g.rounds[index-1],g.rounds[index-2],spec,prior);
  if(!saeeda && factor===1 && !canDistribute)return '';
  const details=[];
  if(spec.kind==='double')details.push('ده راوند الدابل.');
  if(carriedDoubles>0 && !spec.saeedaReplay)details.push('متراكم على الراوند ده '+fmt(carriedDoubles)+' دبل من راوندات فاتت.');
  if(round?.doubleChoice && canDistribute){
    const parsed=parseDoubleChoice(round.doubleChoice,totalPool);
    if(parsed && parsed.length>1)details.push('متوزّع: '+formatDoubleChoiceLabel(parsed,totalPool)+'.');
  }
  if(spec.saeedaReplay)details.push('إعادة لون '+getSuit(spec.suit).name+' بعد الصعايدة.');
  else if(afterSaeeda && !carriedDoubles)details.push('الراوند اللي فات صعايدة.');
  if(allThree)details.push('كل لاعب طلب ٣ لمّات.');
  if(fourCalls && !fourCallSaeeda)details.push('الأربعة عاملين كولات خاصة.');
  if(saeeda){
    const nextPool=(totalPool||0)+1;
    if(nextPool>=2)details.push('الأربعة خسروا — بقى معاكم '+fmt(nextPool)+' دبلات متراكمة تتوزّع في الراوند الجاي.');
    else details.push(allThree?'الأربعة خسروا.':'الأربعة خسروا. الراوند الجاي ×٢.');
    const suit=getSuit(playedColor(spec,round));
    if(suit)details.push('هتعيدوا '+suit.name+' في الراوند الجاي.');
  }
  const label='الراوند ×'+fmt(factor);
  const undecided=live && canDistribute && !parseDoubleChoice(round?.doubleChoice,totalPool);
  const heading=undecided?'اختيار توزيع '+fmt(totalPool)+' دبلات':saeeda?'صعايدة · الراوند مشطوب'+(factor>1?' · '+label:''):'تنبيه · '+label;
  if(undecided && g.stage==='calls')details.push('بعد تثبيت الكولات اختاروا تقسيمة الـ '+fmt(totalPool)+' دبلات على الراوندات.');
  return '<div class="round-alert'+(saeeda?' is-saeeda':'')+'" role="status">'+icon('flag',22)+'<div><strong>'+heading+'</strong><p>'+details.join(' ')+'</p></div></div>';
}
function runningClock(clock){
  if(!clock?.startedAt)return '';
  const end=clock.pausedAt||new Date().toISOString(),paused=clock.pausedMs??0;
  const value=elapsedTime(clock.startedAt,end,paused);
  if(value===null)return '';
  const ticking=clock.pausedAt?'':' data-running-clock="'+esc(clock.startedAt)+'" data-pause-ms="'+esc(paused)+'"';
  return '<time'+ticking+'>'+durationLabel(value)+'</time>';
}
function roundClockChip(g){
  const clock=runningClock(g.draft??g.live?.roundClock);
  return clock?'<span class="clock-chip">'+icon('clock',15)+'وقت الراوند '+clock+'</span>':'';
}
function recordedTime(g,i){
  const r=roundTiming(g,i);
  if(!r)return '<p class="timing-note">مدة الراوند غير مسجّلة.</p>';
  return '<p class="timing-note">'+icon('clock',16)+' مدة الراوند <strong>'+durationLabel(r.duration)+'</strong> · من '+clockLabel(r.startedAt)+' لحد '+clockLabel(r.finishedAt)+
    (r.pausedMs?' · الإيقاف '+durationLabel(r.pausedMs):'')+(r.reconstructed?' · من سجل الترابيزة':'')+'</p>';
}
function matchTimePanel(g){
  if(!g.startedAt || g.placementsOnly)return '';
  const duration=elapsedTime(g.startedAt,g.finishedAt);
  const value=duration!==null?durationLabel(duration):g.live || ['calls','results','placement'].includes(g.stage)?runningClock({startedAt:g.startedAt}):'';
  const items=[['بداية البولة',clockLabel(g.startedAt)],...(g.finishedAt?[['نهاية البولة',clockLabel(g.finishedAt)]]:[]),...(value?[['المدة من البداية',value]]:[])];
  return panel('time-panel',boxHead('وقت البولة','clock')+'<dl class="time-grid">'+items.map(([key,v])=>'<div><dt>'+key+'</dt><dd>'+v+'</dd></div>').join('')+'</dl>');
}
function timingStatsPanel(games){
  const t=timingStatistics(games);
  if(!t.matches && !t.rounds)return '';
  const rec=r=>r?durationLabel(r.duration)+'<small>راوند '+fmt(r.index)+'</small>':'—';
  const cells=[['متوسط البولة',durationLabel(t.meanMatch)],['متوسط الراوند',durationLabel(t.meanRound)],['أقصر راوند',rec(t.shortest)],['أطول راوند',rec(t.longest)]];
  return panel('time-panel',boxHead('إحصائيات الوقت','clock')+'<dl class="time-grid">'+cells.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')+
    '</dl><p class="time-coverage">مدد مسجّلة لـ '+fmt(t.matches)+' بولة و'+fmt(t.rounds)+' راوند. وقت الصعايدة داخل في وقت اللعب.</p>');
}
function roundHead(g,label,back=''){
  const spec=currentSpec(g);
  const stageName=roundName(spec,colorReplayFactor(spec,g.seats,g.rounds.at(-1)));
  const colorRisk=spec.kind==='color'?colorCallOrder(g,spec,roundSeats(g)).at(-1):'';
  const starter=starterChip(roundStarter(g,spec,g.draft),spec,colorRisk);
  const activeSuit=playedColor(spec,g.draft);
  const stageBadge=spec.kind==='color'&&activeSuit
    ?'<span class="round-suit-pill suit-'+activeSuit+'"><b aria-hidden="true">'+mark(activeSuit)+'</b>'+esc(stageName)+'</span>'
    :'<span>'+stageName+(hasGuest(g)?' · ودّية':'')+'</span>';
  const tools='<div class="round-tools">'+undoTool()+back+btn('edit-seats','تعديل الكراسي','quiet','table')+btn('ledger','سجل البولة','quiet','chart')+'</div>';
  return '<div class="round-head"><div><div class="round-meta"><span class="chip gold">'+icon('layers',15)+'راوند '+fmt(g.rounds.length+1)+' من '+fmt(g.plan.length)+'</span>'+starter+stageBadge+roundClockChip(g)+'</div><h1>'+label+'</h1></div>'+tools+'</div><div class="progress" aria-hidden="true"><i style="width:'+100*g.rounds.length/g.plan.length+'%"></i></div><div id="live-round-alert">'+roundAlert(g)+'</div>';
}
function seatFields(order,players,field){
  return order.map((id,i)=>'<label class="seat-field"><span>الكرسي '+fmt(i+1)+'</span><select id="'+field+'-'+i+'" data-field="'+field+'" data-index="'+i+'">'+
    players.map(player=>opt(player,playerName(player),id)).join('')+'</select></label>').join('');
}
function editableSeatOrder(g){
  return g.stage==='calls'?roundSeats(g):(g.seatOrder??g.seats);
}
function currentSeatEdit(g,edit){
  const saved=editableSeatOrder(g);
  return edit && edit.gameId===g.id && edit.stage===g.stage && edit.round===g.rounds.length && edit.original.every((id,i)=>id===saved[i]);
}
function seatEditorPage(g){
  const saved=editableSeatOrder(g);
  if(!currentSeatEdit(g,seatEdit))seatEdit={gameId:g.id,round:g.rounds.length,stage:g.stage,original:[...saved],order:[...saved]};
  const order=seatEdit.order;
  const fields=seatFields(order,g.seats,'seat-player');
  const changed=order.some((id,i)=>id!==saved[i]);
  const timing=g.stage==='results'?'كولات الراوند ده اتثبّتت. الساقية الجديدة هتبدأ من الراوند الجاي.':'دور الكول والريسك هيمشوا على القعدة الجديدة من الراوند ده.';
  return title('تعديل الكراسي',timing,undoTool())+'<div class="game-grid">'+panel('setup-side',boxHead('اللاعب على كل كرسي','people')+
    '<p class="seat-instruction">اختار اسم اللاعب اللي عايزه على الكرسي. الاتنين هيبدّلوا أماكنهم.</p>'+fields+errLine()+
    '<div class="stack-actions">'+btn('save-seat-order','حفظ ترتيب الكراسي','primary','check',changed?'':'disabled')+
    btn('resume','إلغاء','quiet')+'</div>')+tableView(order,{mode:'preview',fillers:order.filter(id=>isFillerSeat(g,id))})+'</div>';
}
function callButton(id,role,selected){
  return '<button type="button" class="call-button" id="call-role-'+esc(id)+'-'+role+'" data-action="pick-call" data-id="'+esc(id)+'" data-value="'+role+
    '" aria-label="'+roles[role]+' للاعب '+name(id)+'" aria-pressed="'+(role===selected)+'">'+roleLabel(role)+'</button>';
}
function riskButton(id,active,disabled=false){
  return '<button type="button" class="call-button risk-choice" id="call-risk-'+esc(id)+'" data-action="pick-risk" data-id="'+esc(id)+
    '" aria-label="'+roles.risk+' للاعب '+name(id)+'" aria-pressed="'+active+'"'+(disabled?' disabled':'')+'>'+roleLabel('risk')+'</button>';
}
function suitButtons(id,selected,exclude,actionName,ariaLabel){
  const items=suits.filter(s=>s.id!==exclude).map(s=>{
    const warm=s.id==='hearts'||s.id==='diamonds';
    const active=s.id===selected;
    return '<button type="button" class="call-button suit-choice'+(warm?' warm-suit':'')+'" id="call-suit-'+esc(id)+'-'+s.id+'" data-action="'+actionName+'" data-id="'+esc(id)+'" data-value="'+s.id+'" aria-label="'+ariaLabel+' '+s.name+' للاعب '+name(id)+'" aria-pressed="'+active+'"><span class="suit-mark" aria-hidden="true">'+s.mark+'</span><span>'+s.name+'</span></button>';
  }).join('');
  return '<div class="call-detail call-suits" role="group" aria-label="'+ariaLabel+' للاعب '+name(id)+'"><span>اللون</span><div class="suit-buttons">'+items+'</div></div>';
}
function malakshPhrase(n){
  if(n===0)return 'ملكش صفر ('+fmt(0)+')';
  if(n===1)return 'ملكش واحدة ('+fmt(1)+')';
  if(n===2)return 'ملكش اتنين ('+fmt(2)+')';
  return 'ملكش '+fmt(n);
}
function bidPad(g,id,forbiddenBid=null){
  const call=g.draft.calls[id],n=integer(call.bid),[min,max]=bidLimits(g,id);
  const fixed=call.role==='dash';
  const activeVal=fixed?0:n;
  const numBtn=(num,extraClass='')=>{
    const on=activeVal===num;
    const isForb=forbiddenBid===num;
    const disabled=fixed?num!==0:(num<min||num>max);
    return '<button type="button" class="bid-num'+(extraClass?' '+extraClass:'')+(on?' is-selected':'')+(isForb?' is-forb-hint':'')+'" id="bid-'+esc(id)+'-'+num+'" data-action="set-bid" data-id="'+esc(id)+'" data-value="'+num+'" aria-label="'+fmt(num)+' لمّات للاعب '+name(id)+'" aria-pressed="'+on+'"'+(isForb?' title="'+malakshPhrase(num)+' (يخلي المجموع ١٣)"':'')+(disabled?' disabled':'')+'>'+fmt(num)+'</button>';
  };
  const topRow=[1,2,3,4,5,6].map(x=>numBtn(x)).join('');
  const botRow=[7,8,9,10,11,12].map(x=>numBtn(x)).join('');
  return '<div class="bid-pad" role="group" aria-label="عدد اللمّات للاعب '+name(id)+'">'+
    numBtn(0,'bid-zero')+
    '<div class="bid-mid"><div class="bid-row">'+topRow+'</div><div class="bid-row">'+botRow+'</div></div>'+
    numBtn(13,'bid-thirteen')+'</div>';
}
function playerCallRow(g,id,risk,position,previewRole,order=[]){
  const call=g.draft.calls[id],spec=currentSpec(g),isChanger=changeCaller(g)===id;
  const choices=availableRoles(g,id),avoid=g.draft.avoidSeats?.includes(id)===true;
  const dash=choices.includes('dash')?callButton(id,'dash',call.role):'';
  const avoidButton='<button type="button" class="call-button avoid-toggle" id="avoid-'+esc(id)+'" data-action="avoid" data-id="'+esc(id)+
    '" aria-label="أفويد للاعب '+name(id)+'" aria-pressed="'+avoid+'">'+icon('warning',13)+'أفويد</button>';
  const toggle=canChange(spec)?'<label class="change-call-choice"><input id="call-change-'+id+'" type="checkbox" data-field="change-caller" data-id="'+id+'" aria-label="Change للاعب '+name(id)+'" '+(isChanger?'checked':'')+'><bdi lang="en">Change</bdi></label>':'';
  const colorAction=isChanger?'pick-change-suit':'pick-suit';
  const color=(isChanger||canPickSuit(spec,call.role))?suitButtons(id,isChanger?changeDetails(g.draft).suit:call.suit,isChanger?spec.suit:'',colorAction,isChanger?'لون الـChange':'لون الكول'):'';
  const hint=isChanger?'<small id="bid-hint-'+id+'" class="change-minimum">أقل طلب '+fmt(minChangeBid)+'</small>':'';
  const isRisk=risk.player===id;
  const riskNote=!isRisk?'':risk.level?riskFlag(risk.level)+'<small class="risk-turn">متحدّد عليه ريسك</small>':'<small class="risk-turn">'+(risk.total===13?'المجموع ١٣ · عدّل الطلب':risk.total===null?'كمّل لمّات الترابيزة لحساب مستوى الريسك':'المجموع زوجي · شيل Call Risk')+'</small>';
  const baseRole=call.role||'normal';
  const selected=baseRole==='normal' && isRisk?'':baseRole;
  const otherCalls=choices.filter(role=>role!=='dash').map(role=>callButton(id,role,selected)).join('')+riskButton(id,isRisk,call.role==='dash');
  const pickedBid=integer(call.bid);
  const bidPill=pickedBid!==null?'<span class="picked-bid-pill">'+fmt(pickedBid)+'</span>':'<span class="picked-bid-pill is-empty">—</span>';

  const otherIds=(order.length?order:g.seats).filter(x=>x!==id);
  const otherBids=otherIds.map(x=>integer(g.draft.calls[x]?.bid));
  let forbiddenBid=null, malakshBanner='';
  if(otherBids.length===3 && otherBids.every(v=>v!==null)){
    const othersSum=otherBids.reduce((a,b)=>a+b,0);
    const cand=13-othersSum;
    if(cand>=0 && cand<=13 && (pickedBid===null || position===3 || pickedBid===cand)){
      forbiddenBid=cand;
      const hit13=pickedBid===cand;
      malakshBanner='<div class="malaksh-banner'+(hit13?' is-hit13':'')+'" role="status">'+
        '<span class="malaksh-head">'+svgIcon('ban',14)+'<span>'+malakshPhrase(cand)+'</span></span>'+
        '<small>'+(hit13?'المجموع كده ١٣ — غيّر الرقم':'مجموع التلاتة '+fmt(othersSum)+' من '+fmt(13))+'</small>'+
      '</div>';
    }
  }

  return '<div class="call-row compact-call'+(avoid?' has-avoid':'')+(malakshBanner?' has-malaksh':'')+'" id="call-entry-'+esc(id)+'" role="group" aria-labelledby="call-player-'+esc(id)+'">'+
    malakshBanner+
    '<div class="call-entry-top"><div class="call-identity"><span id="call-player-'+esc(id)+'">'+person(id,false)+'</span><div class="call-turn-row"><small class="call-turn">'+callTurns[position]+'</small>'+fillerBadge(isFillerSeat(g,id))+'</div></div>'+
    '<div class="call-declarations">'+dash+avoidButton+toggle+bidPill+'</div></div>'+
    '<div class="call-roles compact-roles" role="group" aria-label="نوع الكول للاعب '+name(id)+'">'+otherCalls+'</div>'+
    '<div class="bid-entry-full">'+bidPad(g,id,forbiddenBid)+hint+'</div>'+
    (color||riskNote?'<div class="call-extra">'+color+riskNote+'</div>':'')+'</div>';
}
function colorHolderPicker(g){
  const choices=roundSeats(g).map((id,i)=>'<button type="button" class="holder-choice" data-action="color-holder" data-id="'+esc(id)+'">'+
    '<span class="seat-num">'+fmt(i+1)+'</span><strong>'+name(id)+'</strong></button>').join('');
  const card='<span class="two-clubs" role="img" aria-label="ورقة اتنين تريفل"><span class="card-index" aria-hidden="true">2<small>♣</small></span>'+
    '<span class="card-pips" aria-hidden="true"><b>♣</b><b>♣</b></span><span class="card-index inverted" aria-hidden="true">2<small>♣</small></span></span>';
  return '<section class="panel holder-panel">'+card+'<div><h2 id="holder-question">مين معاه الـ٢ تريفل؟</h2>'+
    '<p>اختار اللي معاه الورقة في أول الألوان. هو صاحب ريسك الصنز، واللي على يمينه بيقول أول كول.</p>'+
    '<div class="holder-choices" role="group" aria-labelledby="holder-question">'+choices+'</div></div></section>';
}
function colorTurnPanel(g,spec,round=g.draft,seats=roundSeats(g)){
  const order=declaredColorOrder(g,spec,round,seats);
  if(!order.length)return '';
  const editable=round===g.draft && g.stage==='calls' && !g.rounds.some(r=>r.spec?.kind==='color');
  const holder=editable?'<div class="holder-field" role="group" aria-label="صاحب الـ٢ تريفل"><span>صاحب الـ٢♣</span><div class="holder-buttons">'+
    seats.map(id=>'<button type="button" class="call-button holder-btn" id="color-holder-'+esc(id)+'" data-action="color-holder" data-id="'+esc(id)+'" aria-pressed="'+(id===g.colorRiskHolder)+'">'+name(id)+'</button>').join('')+
    '</div></div>':'';
  const risk=colorCallOrder(g,spec,seats).at(-1);
  const firstLabel=round?.change?'كول (بعد Change)':'كول';
  const riskLabel=round?.change?'ريسكات اللون الأصلي':'ريسكات';
  return '<section class="color-turn" aria-label="ساقية الألوان"><span>'+riskLabel+' <strong>'+name(risk)+'</strong></span>'+
    '<span>'+firstLabel+' <strong>'+name(order[0])+'</strong></span>'+holder+'</section>';
}
function auctionTurnPanel(first,gap){
  const difference=gap===undefined?'':'<span>فرق الكينج والصب كينج <strong>'+nTag(gap)+' نقطة</strong></span>';
  return '<section class="color-turn" aria-label="دور الكول"><span>كول <strong>'+name(first)+'</strong></span>'+difference+'</section>';
}
function deferredColors(g){
  const due=g.plan.slice(g.rounds.length).filter(spec=>spec.deferred && !spec.saeedaReplay);
  return due.length?'<p class="deferred-list"><strong>الألوان المؤجّلة بالترتيب</strong> '+due.map(spec=>suitLabel(spec.suit)).join('، ')+'</p>':'';
}
function callsPage(){
  const g=state.active;
  const spec=currentSpec(g);
  const order=callsDisplayOrder(g,spec,g.draft);
  if(spec.kind==='color' && !order.length)return roundHead(g,'بداية الألوان')+avoidNotice(g.draft.avoidSeats)+colorHolderPicker(g);
  const turn=spec.kind==='color'?colorTurnPanel(g,spec):auctionTurnPanel(auctionOrder(g)[0],spec.kind==='extra'?leadGap(g):undefined);
  const changer=changeCaller(g);
  const pending=changer?'<p class="deferred-list">بعد اعتماد الراوند، '+suitLabel(spec.suit)+' هيترحّل لآخر الألوان بنفس صاحب الريسك.</p>':'';
  const review=g.draft.review?'<p class="info-strip">'+esc(g.draft.review)+'</p>':'';
  const risk=bidRisk(g),preview=previewCalls(g);
  const leadMissing=!g.seats.some(id=>['main','super'].includes(g.draft.calls[id]?.role));
  const riskMissing=risk.requiredLevel>0 && !risk.player;
  const riskUnneeded=risk.total!==null && risk.total!==13 && risk.requiredLevel===0 && !!risk.player;
  const leadBanner=leadMissing
    ?'<p class="risk-required-note">'+icon('cards',16)+'<span>لازم تختار على الأقل لاعب واحد <bdi lang="en">Main Call</bdi> أو <bdi lang="en">Super Call</bdi> عشان الراوند تبدأ.</span></p>'
    :'';
  const riskBanner=riskMissing
    ?'<p class="risk-required-note">'+icon('flag',16)+'<span>المجموع '+fmt(risk.total)+' · الراوند فيها ريسك ×'+fmt(risk.requiredLevel)+' — لازم تدوس <bdi lang="en">Call Risk</bdi> على لاعب عشان الراوند تبدأ.</span></p>'
    :riskUnneeded
    ?'<p class="risk-required-note">'+icon('info',16)+'<span>المجموع '+fmt(risk.total)+' ومفيش ريسك في الراوند ده — شيل <bdi lang="en">Call Risk</bdi> من '+name(risk.player)+'.</span></p>'
    :'';
  const bidNums=order.map(id=>integer(g.draft.calls[id]?.bid));
  const enteredCnt=bidNums.filter(v=>v!==null).length;
  const liveSum=bidNums.reduce((a,v)=>a+(v??0),0);
  let liveStateCls='is-building', liveStatusTxt='اتحدد '+fmt(enteredCnt)+' من '+fmt(4);
  if(enteredCnt===3){
    const remForb=13-liveSum;
    liveStatusTxt=(remForb>=0 && remForb<=13)?('فاضل الرابع · '+malakshPhrase(remForb)):('مجموع التلاتة '+fmt(liveSum));
    liveStateCls='is-three';
  }else if(enteredCnt===4){
    if(liveSum===13){
      liveStateCls='is-eq13';
      liveStatusTxt='ما ينفعش ١٣ — عدّل طلب';
    }else if(liveSum>13){
      liveStateCls='is-over';
      liveStatusTxt='أوفر (+'+fmt(liveSum-13)+')'+(risk.requiredLevel>0?' · ريسك ×'+fmt(risk.requiredLevel):'');
    }else{
      liveStateCls='is-under';
      liveStatusTxt='أندر (-'+fmt(13-liveSum)+')'+(risk.requiredLevel>0?' · ريسك ×'+fmt(risk.requiredLevel):'');
    }
  }
  const liveBidsBar='<div class="live-bids-bar '+liveStateCls+'" role="status" aria-live="polite">'+
    '<div class="lbb-sum"><span>مجموع الطلبات</span><strong dir="ltr">'+fmt(liveSum)+' <i>/ '+fmt(13)+'</i></strong></div>'+
    '<span class="lbb-tag">'+liveStatusTxt+'</span>'+
  '</div>';

  const earlyBtn=g.rounds.length?btn('end-game-early','إنهاء البولة الآن على آخر سكور','quiet','flag'):'';
  const sheet=panel('call-sheet',boxHead('كولات اللاعبين','cards')+liveBidsBar+review+'<div class="call-players">'+order.map((id,i)=>playerCallRow(g,id,risk,i,preview.calls[id].role,order)).join('')+'</div>'+
    pending+leadBanner+riskBanner+errLine()+'<div class="stack-actions">'+btn('lock','تثبيت الكولات','primary','lock',leadMissing||riskMissing||riskUnneeded?'disabled':'')+earlyBtn+'</div>');
  let colorBanner='';
  if(spec.kind==='color'){
    const activeSuit=playedColor(spec,g.draft)||spec.suit;
    const sObj=getSuit(activeSuit);
    const changedText=g.draft.change?' (Change من '+suitLabel(spec.suit)+')':'';
    const replayText=spec.saeedaReplay?' · إعادة ×'+fmt(colorReplayFactor(spec,g.seats,g.rounds.at(-1))):spec.deferred?' · لون مؤجّل':'';
    colorBanner='<section class="color-round-banner suit-'+activeSuit+'" aria-label="لون الراوند">'+
      '<span class="color-banner-mark" aria-hidden="true">'+(sObj?.mark||'')+'</span>'+
      '<div class="color-banner-copy"><small>راوند اللون الإجباري'+esc(replayText)+'</small><strong>'+esc(sObj?.name||'')+esc(changedText)+'</strong></div>'+
      '<span class="color-banner-mark mirror" aria-hidden="true">'+(sObj?.mark||'')+'</span></section>';
  }
  return roundHead(g,'مين عايز إيه؟')+colorBanner+avoidNotice(g.draft.avoidSeats)+turn+deferredColors(g)+'<div class="calls-layout">'+sheet+tableView(roundSeats(g),{g,d:preview})+'</div>';
}
function requestedCall(spec,round,id,avoidSeats=round.avoidSeats){
  const call=round.calls[id];
  return [roleLabel(call.role,call.riskLevel),tricks(integer(call.bid)),suitLabel(callSuit(spec,round,id))].filter(Boolean).join(' · ')+riskFlag(call.riskLevel||(call.role==='risk'?1:0))+avoidFlag(avoidSeats?.includes(id));
}
function onlyOutcomeBadge(only,id){
  if(only?.playerId!==id)return '';
  const win=only.type==='onlyWin';
  return '<span class="only-outcome '+(win?'positive':'negative')+'" lang="en" dir="ltr">'+(win?'Only Win':'Only Lose')+'</span>';
}
function arenaSeat(id,seat,round,{balances,only,scores,editable,cardEditions,avoidSeats,fillers}){
  const call=round?.calls[id],outcome=round?.results?.[id]?.outcome;
  const avoid=avoidSeats?.includes(id);
  const pick=(v,label)=>btn('outcome',label,'outcome '+v+(outcome===v?' selected':''),'',
    'id="outcome-'+id+'-'+v+'" data-id="'+esc(id)+'" data-value="'+v+'" aria-label="'+name(id)+'، '+label+'" aria-pressed="'+(outcome===v)+'"');
  const delta=scores?.[id]?.delta;
  const receipt=delta==null?'':'<div class="arena-delta '+(delta>0?'positive':delta<0?'negative':'')+'">'+sTag(delta)+' للراوند</div>';
  const result=editable?'<div class="arena-picks" role="group" aria-label="نتيجة '+name(id)+'">'+pick('win','كسب')+pick('loss','خسر')+'</div>':
    call?'<div class="arena-read-result '+(outcome==='win'?'win':outcome==='loss'?'loss':'')+'">'+(outcome==='win'?'كسب':outcome==='loss'?'خسر':'مستني النتيجة')+'</div>':'';
  const bid=call?roleLabel(call.role,call.riskLevel)+'<strong>'+tricks(call.bid)+'</strong>':'<span class="arena-unset">الكول —</span>';
  const role=call?.role||'';
  const level=call?.riskLevel||(role==='risk'?1:0);
  const hasCall=['main','super','with'].includes(role);
  const hasDash=role==='dash';
  const isFiller=fillers?.includes(id)===true;
  const flags=seatFlags(role,{level,avoid});
  return '<section class="arena-seat chair-'+seat+(hasCall?' has-call':'')+(hasDash?' has-dash':'')+(level?' has-risk':'')+(avoid?' has-avoid':'')+(isFiller?' is-filler':'')+'" aria-label="كرسي '+fmt(seat+1)+'، '+name(id)+(isFiller?'، كمالة عدد':'')+'">'+
    '<div class="arena-person"><div class="arena-portrait">'+seatCard(id,cardEditions?.[id])+'<span class="chair-number">'+fmt(seat+1)+'</span></div>'+
    '<div><h2>'+name(id)+'</h2><small>السكور <bdi dir="ltr">'+(balances?.[id]==null?'—':fmt(balances[id]))+'</bdi></small>'+fillerBadge(isFiller)+'</div></div>'+
    '<div class="arena-bid">'+bid+'</div>'+(flags?'<div class="arena-flags">'+flags+'</div>':'')+result+
    receipt+onlyOutcomeBadge(only,id)+'</section>';
}
function arenaBoard(seats,spec,round,{balances,scores,editable=false,cardEditions,avoidSeats=round?.avoidSeats,fillers,feedback}){
  const lead=round && seats.find(id=>['main','super'].includes(round.calls[id].role));
  const suit=spec && (playedColor(spec,round??{}) || (lead?callSuit(spec,round,lead):''));
  const total=round?seats.reduce((sum,id)=>sum+integer(round.calls[id].bid),0):null;
  const only=findOnlyOutcome(seats,round?.results??{});
  const isColor=spec?.kind==='color';
  const suitCls=suit?' suit-'+suit:'';
  const center='<div class="arena-center'+suitCls+(isColor?' is-color-round':'')+'"><span class="arena-suit'+suitCls+(['hearts','diamonds'].includes(suit)?' warm':'')+(isColor?' is-color-big':'')+'" aria-hidden="true">'+(getSuit(suit)?.mark||icon('cards',29))+'</span>'+
    '<strong class="arena-suit-name'+suitCls+'">'+esc(getSuit(suit)?.name||'الترابيزة')+'</strong>'+(total===null?'':'<span class="arena-total">'+(total<13?'أندر':'أوفر')+' · '+fmt(total)+'</span>')+feedback+'</div>';
  return '<div class="arena-board'+suitCls+(isColor?' is-color-round':'')+'">'+seats.map((id,i)=>arenaSeat(id,i,round,{balances,only,scores,editable,cardEditions,avoidSeats,fillers})).join('')+center+'</div>';
}
function tableDialog(heading,subtitle,tools,board,{logRoute,details='',hasDetails=false,starter=''}){
  return '<dialog class="arena-dialog" id="play-table" aria-labelledby="arena-title" data-log-route="'+esc(logRoute)+'"><div class="arena-shell'+(hasDetails?' has-details':'')+'">'+
    '<header class="arena-head"><div class="arena-head-main">'+backNavBtn('nav-back-btn arena-back-btn',true)+'<div><div class="arena-round-kind">'+subtitle+'</div><div class="arena-title-row"><h1 id="arena-title" tabindex="-1">'+heading+'</h1>'+starter+'</div></div></div>'+
    tools+'</header>'+board+details+'</div></dialog>';
}
function changeInfo(round){
  if(!round.change)return '';
  const {player,suit}=changeDetails(round);
  return '<span class="change-receipt">'+['<bdi lang="en">Change</bdi>',player?name(player):'',suitLabel(suit)].filter(Boolean).join(' · ')+'</span>';
}
function resultsPage(){
  const g=state.active;
  const spec=currentSpec(g);
  const back=btn('reopen-calls','رجوع للكولات','quiet','edit');
  if(spec.kind==='color' && !g.colorRiskHolder)return roundHead(g,'بداية الألوان',back)+colorHolderPicker(g);
  const pendingDouble=needsDoubleChoice(g),scores=pendingDouble?null:outcomeScores(g),options=replayChoices(g);
  let distribution='';
  if(canDistributeDouble(g.seats,g.draft,spec,g.rounds)){
    const distOpts=doubleDistributionChoices(g.seats,g.draft,spec,g.rounds);
    const totalPool=distOpts[0]?.parts?.reduce((a,b)=>a+b,0)||2;
    const remAfter=Math.max(0,(g.plan?.length??0)-g.rounds.length-1);
    const curParsed=parseDoubleChoice(g.draft.doubleChoice,totalPool);
    const curKey=curParsed?curParsed.join('-'):'';
    distribution='<fieldset class="replay-choices"><legend>معاكم '+fmt(totalPool)+' دبلات متراكمة — هتوزّعوهم إزاي؟</legend>'+distOpts.map(({key,parts})=>
      '<label><input type="radio" name="double-choice" id="double-'+key+'" data-field="double-choice" value="'+key+'" '+(curKey===key?'checked':'')+'>'+formatDoubleChoiceLabel(parts,totalPool,remAfter)+'</label>').join('')+'</fieldset>';
  }
  const chosen=g.draft.replayChoice;
  const remaining=g.seats.filter(id=>!['win','loss'].includes(g.draft.results[id]?.outcome)).length;
  const allWon=!remaining && isAllWon(g.seats,g.draft);
  const replayLabels={immediate:'إعادة اللون فورًا ×٤','next-color':'إعادة اللون ×٢ واللون اللي بعده ×٢',extra:'إعادة اللون ×٢ ومزايدة إضافية ×٢ بعد الألوان'};
  const replay=options.length?'<fieldset class="replay-choices"><legend>هتعيدوا لون الصعايدة إزاي؟</legend>'+
    options.map(key=>'<label><input type="radio" id="replay-'+key+'" name="replay-choice" value="'+key+'" data-field="replay-choice" '+(chosen===key?'checked':'')+'>'+replayLabels[key]+'</label>').join('')+'</fieldset>':'';
  const holderChoice=options.length && !options.includes(chosen);
  const seats=roundSeats(g),round=g.draft;
  const factor=roundWarnings(seats,round,g.rounds.at(-1),g.rounds.at(-2),spec,g.rounds).factor;
  const hasAnyLoss=g.seats.some(id=>g.draft.results[id]?.outcome==='loss');
  const canRestWin=remaining>0 && remaining<4 && hasAnyLoss;
  const restQuickBtns=remaining>0
    ?'<div class="arena-rest-btns" role="group" aria-label="استكمال نتائج الباقيين">'+
      '<button type="button" class="rest-outcome-btn is-win" data-action="rest-outcome" data-value="win"'+(canRestWin?'':' disabled title="حدّد الخسران الأول عشان الباقي يكسب"')+'>الباقي كسب</button>'+
      '<button type="button" class="rest-outcome-btn is-loss" data-action="rest-outcome" data-value="loss">'+(remaining===4?'الكل خسر':'الباقي خسر')+'</button>'+
    '</div>'
    :'<small>نتايج اتحددت</small>';
  const tally='<div class="arena-tally" role="status"><b>'+fmt(4-remaining)+' / ٤</b>'+restQuickBtns+'</div>';
  const invalidTally='<div class="arena-tally is-invalid" role="alert"><b>ما ينفعش الكل يكسب</b><small>لازم واحد على الأقل خسران</small></div>';
  const action=remaining?tally:allWon?invalidTally:pendingDouble||holderChoice?btn('arena-options',pendingDouble?'اختار توزيع الدابل':'اختار إعادة اللون','quiet') :
    btn('record','اعتماد نتيجة الراوند','primary arena-approve','check');
  const board=arenaBoard(seats,spec,round,{balances:totals(g),scores,editable:true,fillers:seats.filter(id=>isFillerSeat(g,id)),feedback:action});
  const titleText='ترابيزة الراوند '+fmt(g.rounds.length+1);
  const roundLabel=roundName(spec,colorReplayFactor(spec,seats,g.rounds.at(-1)));
  const badges=(pendingDouble?'':factor>1?'<span class="arena-factor">×'+fmt(factor)+'</span>':'')+changeInfo(round);
  const choices=distribution||replay?'<div class="arena-options" id="arena-options">'+distribution+replay+'</div>':'';
  const colorRisk=spec.kind==='color'?colorCallOrder(g,spec,seats).at(-1):'';
  const starter=starterChip(roundStarter(g,spec,round,seats),spec,colorRisk);
  const tools='<div class="arena-tools">'+undoTool('arena-undo')+back+btn('ledger','سجل البولة','quiet','list')+'</div>';
  const allWonAlert=allWon?'<div class="round-alert is-error" role="alert">'+icon('warning',18)+'<div><strong>ما ينفعش الأربعة يكسبوا نفس الراوند</strong><p>لازم على الأقل لاعب واحد يكون خسران عشان تعتمد النتيجة.</p></div></div>':'';
  return tableDialog(titleText,esc(roundLabel)+badges+roundClockChip(g),tools,board,{
    logRoute:'ledger/'+g.id,hasDetails:factor>1 || spec.kind==='color' || allWon,starter,
    details:choices+errLine()+'<div class="arena-notes">'+allWonAlert+roundAlert(g)+colorTurnPanel(g,spec)+'</div>'
  });
}
function roundLedger(g){
  if(!g.rounds.length)return '<div class="empty-block">'+icon('layers',30)+'<strong>لسه مفيش راوندات متسجّلة</strong></div>';
  const rnum=Math.max(0,Math.min(historyRound,g.rounds.length-1)),r=g.rounds[rnum];
  const only=Object.hasOwn(r,'onlyOutcome')?r.onlyOutcome:findOnlyOutcome(g.seats,r.results);
  const first=auctionOrder(g,rnum)[0];
  const seats=roundSeats(g,rnum);
  const turn=first?auctionTurnPanel(first):colorTurnPanel(g,r.spec,r,seats);
  const hasOldConfirmation=g.seats.some(id=>r.results[id].confirmedRole || r.results[id].taken!=null);
  const rows=seats.map(id=>{
    const c=r.calls[id],v=r.results[id];
    const declaredColor=suitLabel(callSuit(r.spec,r,id)||c.suit);
    const win=v.outcome==='win',tone=win?'positive':'negative';
    return '<tr><td>'+name(id)+avoidFlag(r.avoidSeats?.includes(id))+'</td><td>'+roleLabel(c.role,c.riskLevel)+'<small>'+[tricks(c.bid),declaredColor].filter(Boolean).join(' · ')+'</small>'+riskFlag(c.riskLevel||(c.role==='risk'?1:0))+'</td>'+
      (hasOldConfirmation?'<td>'+roleLabel(v.confirmedRole,c.riskLevel)+'<small>'+(v.taken==null?'':tricks(v.taken))+'</small></td>':'')+
      '<td class="ledger-status '+tone+'"><span>'+(win?'كسب':'خسر')+'</span>'+onlyOutcomeBadge(only,id)+'</td>'+
      '<td class="'+tone+'">'+sTag(v.delta)+'</td></tr>';
  }).join('');
  const options=g.rounds.map((entry,i)=>{
    const label=roundName(entry.spec,colorReplayFactor(entry.spec,g.seats,g.rounds[i-1]));
    return opt(String(i),'راوند '+fmt(i+1)+' · '+label+(isSaeeda(g.seats,entry)?' · صعايدة (مشطوب)':''),String(rnum));
  });
  return '<label class="field ledger-select">تفاصيل الراوند<select data-field="ledger-round">'+options.join('')+'</select></label>'+recordedTime(g,rnum)+roundAlert(g,rnum)+turn+changeInfo(r)+
    '<div class="table-wrap"><table class="ledger"><thead><tr><th>اللاعب</th><th>الطلب المثبّت</th>'+(hasOldConfirmation?'<th>التأكيد السابق</th>':'')+'<th>حالة الراوند</th><th>النقاط</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}

function canDeleteRoundInGame(g){
  if(!g || g.placementsOnly || g.stage==='archive' || !Array.isArray(g.rounds) || !g.rounds.length)return false;
  if(g.finalOrder)return g.rounds.length>1;
  return state.active?.id===g.id || (state.paused||[]).some(x=>x?.id===g.id);
}
function scoreLine(g,id,index){
  const gSeasons=gameSeasons(g);
  let award='';
  if(g.exhibition || hasGuest(g)){
    award='<span class="filler-flag">ودّية</span>';
  }else if(gSeasons.length>1){
    award=gSeasons.map(num=>{
      if(isFillerSeat(g,id,num))return '<span class="filler-flag">كمالة '+seasonShortTitle(num)+'</span>';
      return '<span class="award-receipt">'+sTag(g.leagueRules.awards[index])+' '+seasonShortTitle(num)+'</span>';
    }).join('');
  }else{
    const filler=isFillerSeat(g,id);
    const credited=!filler && gSeasons.length>0;
    award=filler?fillerBadge(true):credited?'<span class="award-receipt">'+sTag(g.leagueRules.awards[index])+' دوري</span>':'';
  }
  const receipt=g.finalOrder?'<span class="place">'+placeLabels[index]+'</span>'+award:'';
  return '<div class="score-line"><span class="seat-num">'+fmt(index+1)+'</span>'+person(id)+receipt+'<bdi title="سكور البُولة" class="num">'+fmt(totals(g)[id])+'</bdi></div>';
}
function paperCallNotation(spec,round,id){
  const call=round?.calls?.[id];
  if(!call)return '';
  const bid=integer(call.bid);
  const bStr=bid===null?'':fmt(bid);
  const role=call.role||'normal';
  const lvl=call.riskLevel||(role==='risk'?1:0);
  const riskTag=lvl===1?'R':lvl>1?'R<sup>'+fmt(lvl)+'</sup>':'';
  if(role==='dash')return '<span class="ps-call is-dash">DC</span>';
  const isFixed=spec?.kind==='color' && !round?.change;
  const suitId=callSuit(spec,round,id);
  const sObj=getSuit(suitId);
  const warm=suitId==='hearts'||suitId==='diamonds';
  const suitMark=sObj?'<i class="ps-suit'+(warm?' warm':'')+'">'+sObj.mark+'</i>':'';
  if(role==='main' || role==='super'){
    const isChg=round?.change && changeDetails(round).player===id;
    const tag=suitMark || (isFixed?'<span class="ps-tag">C</span>':'');
    return '<span class="ps-call '+(role==='super'?'is-super':'is-main')+'">'+bStr+tag+riskTag+(isChg?'<sup class="ps-chg">Ch</sup>':'')+'</span>';
  }
  if(role==='with'){
    return '<span class="ps-call is-with">'+bStr+'W'+riskTag+'</span>';
  }
  if(lvl>0){
    return '<span class="ps-call is-risk">'+bStr+riskTag+'</span>';
  }
  return '<span class="ps-call">'+bStr+'</span>';
}
function paperRowMarker(spec,round,i){
  if(spec.kind==='normal')return '<span class="ps-rnum">'+fmt(i+1)+'</span>';
  if(spec.kind==='double')return '<span class="ps-x2">×2</span>';
  if(spec.kind==='extra')return '<span class="ps-extra">+'+fmt(i+1)+'</span>';
  if(spec.kind==='saeedaDouble')return '<span class="ps-x2">×2</span>';
  if(spec.kind==='color'){
    const s=getSuit(spec.suit);
    const warm=spec.suit==='hearts'||spec.suit==='diamonds';
    const sub=spec.saeedaReplay?'إعادة':spec.deferred?'مؤجّل':'';
    return '<span class="ps-rmark'+(warm?' warm':'')+(round?.change?' is-changed':'')+'" title="'+esc(roundName(spec))+'">'+(s?.mark||'•')+'</span>'+(sub?'<small class="ps-rsub">'+sub+'</small>':'');
  }
  return '<span class="ps-rnum">'+fmt(i+1)+'</span>';
}
function paperPlayerLabel(id){
  if(!isGuestSeat(id)){
    const alias=idMap[id]?.alias?.trim();
    if(alias)return '<bdi lang="en" dir="ltr">'+esc(alias)+'</bdi>';
  }
  const parts=playerName(id).trim().split(/\s+/).filter(Boolean);
  const prefixes=new Set(['عبد','أبو','ابو','أم','ام','بن','آل']);
  const short=parts.length>1 && prefixes.has(parts[0])?parts[0]+' '+parts[1]:(parts[0]||'لاعب');
  return '<bdi>'+esc(short)+'</bdi>';
}
function scorecard(g){
  const timeline=scoreTimeline(g);
  const next=timeline.findIndex(row=>row.status==='current');
  const progress=g.endedEarly?'انتهت مبكرًا بعد '+fmt(g.rounds.length)+' راوند':g.partialRounds || g.stage==='archive'?'اتحفظ '+fmt(g.rounds.length)+' راوند':'اتلعب '+fmt(g.rounds.length)+' من '+fmt(timeline.length)+' راوند';
  const jump=next<0?'':btn('current-score-row','دلوقتي راوند '+fmt(next+1),'quiet','clock');
  const seats=g.rounds[0]?.seatOrder??roundSeats(g,0);
  const colgroup='<colgroup><col class="ps-col-round">'+seats.map(()=>'<col class="ps-col-call"><col class="ps-col-score">').join('')+'<col class="ps-col-diff"></colgroup>';
  const heads=seats.map(id=>{
    const full=esc(playerName(id));
    return '<th scope="colgroup" colspan="2" class="ps-player-th" title="'+full+'" aria-label="'+full+'">'+paperPlayerLabel(id)+'</th>';
  }).join('');
  const rows=timeline.map(({spec,status,scores},i)=>{
    const round=g.rounds[i]||null;
    const saeeda=round && isSaeeda(seats,round);
    const starterId=roundFirstCaller(g,i);
    const isDouble=spec.kind==='double';
    const marker=paperRowMarker(spec,round,i);
    const lockedDraft=!round && status==='current' && g.stage==='results' && g.draft?.calls?g.draft:null;
    const bidSource=round||lockedDraft;
    let diffCell='<td class="ps-diff ps-blank">—</td>';
    if(bidSource){
      const totalBid=seats.reduce((sum,id)=>sum+(integer(bidSource.calls?.[id]?.bid)??0),0);
      const diff=totalBid-13;
      const isRiskDiff=diff!==0 && diff%2===0;
      diffCell='<td class="ps-diff '+(diff>0?'is-over':'is-under')+(isRiskDiff?' is-risk-diff':'')+'"><bdi dir="ltr">'+(diff>0?'+':'')+fmt(diff)+'</bdi></td>';
    }
    const cells=seats.map(id=>{
      const isStarter=starterId===id;
      const dot=isStarter?'<i class="ps-dot" aria-hidden="true" title="عليه الكول"></i>':'';
      if(!scores){
        const draftCall=lockedDraft?paperCallNotation(spec,lockedDraft,id):'';
        return '<td class="ps-call-td'+(draftCall?'':' ps-blank')+(isStarter?' has-starter':'')+'">'+dot+draftCall+'</td>'+
          '<td class="ps-score-td ps-blank">'+(status==='current'?'<span class="ps-now-dash">…</span>':'')+'</td>';
      }
      const value=scores[id], win=value.outcome==='win';
      const callHtml=paperCallNotation(spec,round,id);
      const scoreHtml=saeeda
        ?'<span class="ps-saeeda-x">صعايدة</span>'
        :'<strong class="ps-total '+(win?'is-win':'is-loss')+'" title="'+(win?'كسب ':'خسر ')+signed(value.delta)+'">'+fmt(value.total)+'</strong>';
      return '<td class="ps-call-td'+(isStarter?' has-starter':'')+'">'+dot+callHtml+'</td>'+
        '<td class="ps-score-td '+(saeeda?'is-saeeda':win?'is-win':'is-loss')+'">'+scoreHtml+'</td>';
    }).join('');
    const selRnum=g.rounds.length?Math.max(0,Math.min(historyRound,g.rounds.length-1)):-1;
    const isSel=Boolean(round && i===selRnum);
    const rowCls=(isDouble?'ps-double-row ':'')+(saeeda?'ps-saeeda-row ':'')+(isSel?'is-selected-round ':'')+(round?'is-clickable':'');
    const clickAttr=round?' data-action="jump-round" data-value="'+i+'"':'';
    return '<tr class="'+rowCls.trim()+'"'+(status==='current'?' aria-current="step"':'')+clickAttr+'><th scope="row" class="ps-round-th">'+marker+'</th>'+cells+diffCell+'</tr>';
  }).join('');
  const sums=totals(g);
  const footerCells=seats.map(id=>'<td colspan="2" class="ps-foot-score">'+nTag(sums[id])+'</td>').join('');
  const footer='<tfoot><tr><th scope="row" class="ps-foot-th">Σ</th>'+footerCells+'<td class="ps-foot-diff"></td></tr></tfoot>';
  const canDel=canDeleteRoundInGame(g);
  const selIdx=g.rounds.length?Math.max(0,Math.min(historyRound,g.rounds.length-1)):0;
  const selRound=g.rounds[selIdx];
  const selLabel=selRound?roundName(selRound.spec,colorReplayFactor(selRound.spec,g.seats,g.rounds[selIdx-1])):'';
  const bottomRoundTools=canDel && selRound
    ?'<div class="scorecard-foot-bar">'+
      '<small class="sfb-hint">المحدد: <b>راوند '+fmt(selIdx+1)+'</b> · '+esc(selLabel)+'</small>'+
      '<button type="button" class="round-del-mini-btn" data-action="delete-round" data-id="'+esc(g.id)+'" data-value="'+selIdx+'" title="حذف راوند '+fmt(selIdx+1)+' وترحيل باقي الراوندات">'+
        svgIcon('trash',12)+'<span>حذف ر'+fmt(selIdx+1)+'</span>'+
      '</button>'+
    '</div>'
    :'';
  return panel('round-scorecard',boxHead('ورقة السكور','grid',jump)+'<p class="score-progress">'+progress+' · اضغط على أي راوند لعرض تفاصيله.</p>'+
    '<div class="scorecard-scroll paper-scroll" role="region" aria-label="ورقة السكور والراوندات" tabindex="0"><table class="paper-sheet" dir="ltr" aria-label="راوندات البولة ونتايج كل لاعب">'+
    colgroup+'<thead><tr><th scope="col" class="ps-corner">#</th>'+heads+'<th scope="col" class="ps-diff-th">+/-</th></tr></thead><tbody>'+rows+'</tbody>'+footer+'</table></div>'+
    bottomRoundTools);
}
function revealCurrentScoreRow(){
  const view=document.querySelector('.scorecard-scroll'),row=view?.querySelector('[aria-current="step"]');
  if(view && row)view.scrollTop+=row.getBoundingClientRect().top-view.getBoundingClientRect().top-view.clientHeight*.5;
}
const studioCache=new Map(),studioChecks=new Map();
const validStudioPairs=lines=>Array.isArray(lines) && lines.length===4 && lines.every(pair=>Array.isArray(pair) && pair.length===2 && pair.every(line=>typeof line==='string' && line.length>0 && line.length<=250)) && new Set(lines.flat()).size===8;
function savedStudio(id){
  if(!studioCache.has(id)){
    let lines=null;
    try{lines=JSON.parse(localStorage.getItem('el-bola.studio.'+id));}catch{}
    studioCache.set(id,validStudioPairs(lines)?lines:null);
  }
  return studioCache.get(id);
}
async function refreshStudio(id){
  if(!hostedLeague || !id || navigator.onLine===false || savedStudio(id))return;
  const checked=studioChecks.get(id)??0;
  if(checked>Date.now())return;
  studioChecks.set(id,Date.now()+60000);
  try{
    const result=await fetch('./api/studio?id='+encodeURIComponent(id),{method:'POST',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(50000)});
    const {status,lines}=await result.json();
    if(status==='ready' && validStudioPairs(lines)){
      studioCache.set(id,lines);
      try{localStorage.setItem('el-bola.studio.'+id,JSON.stringify(lines));}catch{}
      if(document.querySelector('[data-studio-game]')?.dataset.studioGame===id)render();
      return;
    }
    const delay=status==='awaiting-result'?6000:status==='writing'?12000:status==='unavailable'?300000:90000;
    studioChecks.set(id,Date.now()+delay);
    if(status==='awaiting-result' || status==='writing')setTimeout(()=>{
      if(!document.hidden && document.querySelector('[data-studio-game]')?.dataset.studioGame===id)refreshStudio(id);
    },delay+50);
  }catch{studioChecks.set(id,Date.now()+60000);}
}
function commentaryPanel(g){
  if(g.placementsOnly || g.recoveryPending || !g.finalOrder)return '';
  const id=g.sourceGameId??g.id,authored=archivedStudio(g),cached=authored?null:savedStudio(id);
  const players=authored??(cached?g.finalOrder.map((key,i)=>({id:key,lines:cached[i]})):matchCommentary(g));
  if(!players.length)return '';
  const cards=players.map(({id,lines},place)=>'<article class="match-quip"><header><h3>'+person(id,false)+'</h3><span class="place">'+placeLabels[place]+'</span></header><ul>'+
    lines.map(line=>'<li>'+esc(line)+'</li>').join('')+'</ul></article>').join('');
  const tag=authored || cached?'':'<small class="studio-caption">قراءة تلقائية من سجل الراوندات</small>';
  return panel('match-commentary',boxHead('استوديو البولة','flag',tag)+'<div class="match-quips"'+(authored?'':' data-studio-game="'+esc(id)+'"')+'>'+cards+'</div>');
}
function ledgerPage(g,ended){
  const [,,origin,selection]=location.hash.slice(1).split('/');
  const back=origin==='players' && routePlayer(selection)?'<a class="btn quiet" href="#players/'+playerRoute(routePlayer(selection))+'">رجوع لسجل اللاعب</a>':origin==='matchups'?'<a class="btn quiet" href="'+matchupPath(matchupSelection(selection))+'">رجوع للمواجهات</a>':'<a class="btn quiet" href="#history">سجل البُولات</a>';
  if(ended&&g.placementsOnly){
    const rows=g.finalOrder.map((id,i)=>'<div class="score-line"><span class="seat-num">'+fmt(i+1)+'</span>'+person(id)+
      '<span class="place">'+placeLabels[i]+'</span>'+(hasGuest(g)?'':'<span class="award-receipt">'+sTag(g.leagueRules.awards[i])+' دوري</span>')+'</div>').join('');
    const number=g.openingNumber??(completedLeagueGames(state).findIndex(record=>record.id===g.id)+1);
    const recovery=g.recoveryPending?panel('ledger-panel',boxHead('راوندات البولة','layers')+
      '<p>المراكز اتحسبت في الدوري. افتح التطبيق من نفس المتصفح اللي لعبت عليه عشان الراوندات المحفوظة تتضاف للتروفيات هنا.</p>'+
      btn('retry-sync','مزامنة الراوندات','quiet','save')):'';
    return title('نتيجة بُولة '+fmt(number),gameDate(g)+(hasGuest(g)?' · ودّية مع ضيف':' · نتيجة مسجّلة بالمراكز'),back)+'<div class="detail-tools">'+btn('share-game','كارت ملخّص القعدة','quiet share-card-btn','share','data-id="'+esc(g.id)+'"')+'</div>'+panel('finish-panel',boxHead('المراكز النهائية','trophy')+rows)+commentaryPanel(g)+recovery;
  }
  const headTools=ended?(canUndoOnDetail(g)?'<div class="round-tools">'+undoTool()+back+'</div>':back):'<div class="round-tools">'+undoTool()+btn('resume','رجوع للترابيزة','primary','table')+'</div>';
  const gSeasons=gameSeasons(g);
  const scopeTag=hasInitialBots(g)?' · ودّي + بوتات (خارج كل الإحصائيات)':hasGuest(g)?' · ودّية مع ضيف':g.exhibition?' · بُولة ودّية (خارج الدوري)':gSeasons.length>1?' · '+gSeasons.map(n=>seasonTitle(n,state)).join(' + '):' · '+seasonTitle(gSeasons[0]??1,state);
  const lenTag=g.lengthMode==='micro'?' · مايكرو':g.lengthMode==='mini'?' · ميني':'';
  const earlyTag=(g.online?' · أونلاين':'')+lenTag+(g.endedEarly?' · انتهت مبكرًا ('+fmt(g.rounds.length)+' راوند)':'');
  if(ledgerTabGame!==g.id){ledgerTabGame=g.id;ledgerTab='sheet';}
  const canEndEarly=!ended && ['calls','results'].includes(g.stage) && g.rounds.length>0;
  const shareBtn=ended?'<div class="detail-tools">'+btn('share-game','كارت ملخّص القعدة','quiet share-card-btn','share','data-id="'+esc(g.id)+'"')+'</div>':'';
  const viewSwitch='<div class="hub-tabs cols-2 ledger-view-tabs" role="tablist" aria-label="عرض البولة">'+
    '<button type="button" class="hub-tab'+(ledgerTab==='sheet'?' is-active':'')+'" data-action="ledger-tab" data-value="sheet" aria-pressed="'+(ledgerTab==='sheet')+'">'+icon('grid',16)+'<span>ورقة السكور والراوندات</span></button>'+
    '<button type="button" class="hub-tab'+(ledgerTab==='graph'?' is-active':'')+'" data-action="ledger-tab" data-value="graph" aria-pressed="'+(ledgerTab==='graph')+'">'+icon('chart',16)+'<span>جراف وإحصائيات البولة</span></button>'+
    '</div>';
  const actionFooter=!ended?'<div class="action-bar">'+
    (canEndEarly?btn('end-game-early','إنهاء البولة الآن','primary','flag'):'')+
    (['calls','results'].includes(g.stage)?btn('edit-seats','تعديل الكراسي','quiet','table'):'')+btn('pause','حفظ البُولة وإيقافها','quiet','save')+deleteGameBtn(g)+'</div>':'';
  if(ended && keyRoundGameId!==g.id){keyRoundGameId=g.id;keyRoundStep=0;}
  const keyRoundsHtml=ended?renderKeyRoundsScrubber(g,keyRoundStep,{playerNameFn:name,escFn:esc}):'';
  const bodyContent=ledgerTab==='graph'
    ?matchTimePanel(g)+keyRoundsHtml+renderSingleGameStatsBlock(g)
    :matchTimePanel(g)+(ended?commentaryPanel(g):'')+keyRoundsHtml+scorecard(g)+
      '<div class="game-grid">'+panel('score-panel',boxHead('سكور اللاعبين','chart')+(g.finalOrder||sortedSeats(g)).map((id,i)=>scoreLine(g,id,i)).join('')+
        (ended?placementTiePanel(g.finalOrder,g.placementWins??g.middlePlaceWins,true):''))+
      panel('ledger-panel',boxHead('تفاصيل الراوند','list')+roundLedger(g))+'</div>';
  return title(g.stage==='archive'?'الراوندات المحفوظة':ended?'نتيجة البُولة':'سجل البولة', (ended && gameDate(g)?gameDate(g)+' · ':'')+g.seats.map(name).join('، ')+scopeTag+earlyTag, headTools)+shareBtn+viewSwitch+bodyContent+actionFooter;
}
function placementTiePanel(order,wins,ended=false){
  if(!wins)return '';
  const tied=order.filter(id=>Object.hasOwn(wins,id));
  if(tied.length<2)return '';
  const higherPlace=placeLabels[order.indexOf(tied[0])];
  let reason;
  if(tied.length===2){
    reason=wins[tied[0]]!==wins[tied[1]]
      ? 'السكور اتساوى. '+name(tied[0])+' أخد '+higherPlace+' لأنه كسب راوندات أكتر في البُولة دي.'
      : ended?'السكور وعدد الراوندات متساويين. المركزين اتحسموا على الترابيزة.'
        :'السكور وعدد الراوندات متساويين. اختاروا مين ياخد '+higherPlace+' وأكّدوا الترتيب.';
  }else{
    reason='التلاتة خلّصوا بنفس السكور. ترتيبهم حسب عدد الراوندات اللي كسبوها في البُولة دي.';
    if(new Set(tied.map(id=>wins[id])).size<tied.length)reason+=ended?' التعادل في عدد الراوندات اتحسم على الترابيزة.':' ظبّطوا ترتيب اللي كسبوا نفس عدد الراوندات.';
  }
  return '<section class="round-tiebreak"><h3>الراوندات اللي كسبوها في البُولة دي</h3><dl>'+
    tied.map(id=>'<div><dt>'+name(id)+'</dt><dd>'+nTag(wins[id])+'</dd></div>').join('')+'</dl><p>'+reason+'</p></section>';
}
function finishPage(){
  const g=state.active,t=totals(g);
  const decision=placementDecision(g,t);
  if(decision.automatic || finishOrder.length!==4)finishOrder=decision.order;
  const manual=!decision.automatic;
  const isFriendly=hasGuest(g)||g.exhibition;
  const gSeasons=gameSeasons(g);
  const targetLabel=isFriendly?'البُولة الودّية':gSeasons.length>1?gSeasons.map(n=>seasonTitle(n,state)).join(' + '):seasonTitle(gSeasons[0]??1,state);
  const earlyNote=g.endedEarly?'<div class="info-strip">إنهاء مبكّر بعد '+fmt(g.rounds.length)+' راوند — المراكز محسوبة على آخر سكور. تقدر تدوس تراجع لو حبيتوا تكمّلوا.</div>':'';
  return title('ترتيب البُولة','راجع المراكز قبل اعتماد '+targetLabel+'.',undoTool())+panel('finish-panel',boxHead('المراكز النهائية','trophy')+earlyNote+
  (decision.wins?placementTiePanel(finishOrder,decision.wins):manual?'<div class="info-strip">فيه تعادل في السكور. ظبّط المراكز المتعادلة حسب اللي حسمتوه على الترابيزة.</div>':'')+
  finishOrder.map((id,i)=>'<div class="score-line"><span class="seat-num">'+fmt(i+1)+'</span>'+person(id)+'<span class="place">'+placeLabels[i]+'</span>'+fillerBadge(isFillerSeat(g,id))+'<bdi class="num">'+fmt(t[id])+'</bdi>'+(i>0&&decision.ranks[finishOrder[i-1]]===decision.ranks[id]?btn('move-up','تقديم','text','','data-id="'+id+'"'):'')+'</div>').join('')+
  (manual?'<label class="toggle tie-check"><input data-tie-check type="checkbox" '+(tieConfirmed?'checked':'')+'>اتحسم التعادل على الترابيزة، والمراكز دي صحيحة.</label>':'')+
  errLine()+'<div class="action-bar">'+btn('finish',isFriendly?'اعتماد البُولة الودّية':'اعتماد البُولة ('+targetLabel+')','primary','trophy',manual&&!tieConfirmed?'disabled':'')+'</div>');
}
const watchRoute=()=>['watch','rounds','online','profile'].includes(pageName()) || (['league','friendly'].includes(pageName()) && pageId()==='online');
const followsLiveTables=()=>watchRoute() || !!document.getElementById('watch-link') || ['league','friendly'].includes(pageName());
function watchStatus(){
  if(!hostedLeague)return 'البيانات المحفوظة على الجهاز ده';
  if(navigator.onLine===false || syncState==='offline')return 'الاتصال مقطوع · آخر بيانات وصلت';
  return syncState==='checking'?'بنتصل بالترابيزة…':'تحديث تلقائي';
}
function watchProgress(g){
  const head=g.live;
  if(g.finalOrder)return 'النتيجة النهائية';
  if(head?.stage==='paused')return 'البولة متوقفة مؤقتًا';
  if(head?.stage==='placement')return 'تحديد المراكز النهائية';
  if(!head && g.rounds.length>=19)return 'آخر راوند متسجّل '+fmt(g.rounds.length);
  return 'الراوند الجاري '+fmt((head?.completed??g.rounds.length)+1);
}
function spectatorTable(g,exitLink){
  const head=g.live,spec=head?.spec,locked=head?.locked;
  const seats=head?.seats??g.rounds.at(-1)?.seatOrder??g.seats;
  const waitingForScores=head?.completed>g.rounds.length;
  const active=head?.stage==='calls' || head?.stage==='results';
  const heading=active?'ترابيزة الراوند '+fmt(head.completed+1):watchProgress(g);
  let phase='في انتظار تفاصيل الترابيزة';
  if(head?.stage==='calls')phase='مستني تثبيت الكولات';
  if(head?.stage==='paused')phase='اللعب متوقّف مؤقتًا';
  if(head?.stage==='placement')phase='تحديد المراكز';
  if(locked){
    const count=Object.keys(locked.results??{}).length;
    phase=count===4 && isAllWon(seats,locked)?'ما ينفعش الكل يكسب · في انتظار التعديل':(!locked.results || count===4?'في انتظار اعتماد النتيجة':fmt(count)+' من ٤ نتايج اتحددت');
  }
  const factor=locked?.factor;
  const kind=spec?esc(roundName(spec,colorReplayFactor(spec,seats,g.rounds.at(-1)))):'';
  const subtitle='<span class="watch-mode">'+icon('eye',16)+'مشاهدة</span>'+kind+
    (factor>1?'<span class="arena-factor">×'+fmt(factor)+'</span>':'')+(locked?changeInfo(locked):'');
  const feedback='<div class="arena-tally watch-tally"><small>'+phase+'</small></div>';
  const board=arenaBoard(seats,spec,locked,{balances:waitingForScores?null:totals(g),scores:locked?.results,cardEditions:head?.cardEditions,avoidSeats:head?.avoidSeats,fillers:seats.filter(id=>isFillerSeat(g,id)),feedback});
  const logRoute='rounds/'+g.id;
  const takeoverBtn=!g.finalOrder?btn('takeover-game','كمّل البولة من هنا','primary','play','data-id="'+esc(g.id)+'"'):'';
  const links='<div class="arena-tools">'+takeoverBtn+'<a class="btn quiet" id="watch-log" href="#'+esc(logRoute)+'">'+icon('list',16)+'سجل البولة</a>'+exitLink+'</div>';
  const fallbackStarter=active && spec && spec.kind!=='color'?auctionOrder({seats,rounds:g.rounds,plan:Array.from({length:(head.completed??g.rounds.length)+1},(_,i)=>i===(head.completed??g.rounds.length)?spec:(g.rounds[i]?.spec??{kind:'normal'}))},head.completed??g.rounds.length)[0]:'';
  const colorRisk=active && spec?.kind==='color'?colorCallOrder(g,spec,seats).at(-1):'';
  const starter=active?starterChip(head?.auctionFirst||fallbackStarter,spec,colorRisk):'';
  const note='<div class="arena-notes"><p class="watch-network" id="watch-status" role="status">'+watchStatus()+'</p>'+
    (waitingForScores?'<p class="watch-phase">بيتم تحميل سكور الراوندات المعتمدة.</p>':'')+'</div>';
  return tableDialog(heading,subtitle+roundClockChip(g),links,board,{logRoute,details:note,hasDetails:true,starter});
}
function watchCurrentRound(g){
  const head=g.live;
  const label=watchProgress(g);
  const heading=boxHead(label,g.finalOrder?'flag':'table');
  if(g.finalOrder)return '';
  let info='في انتظار تفاصيل الراوند من الترابيزة.';
  if(head?.stage==='paused')info='المتابعة هتكمل لما اللعب يرجع.';
  if(head?.stage==='placement')info='الراوندات خلصت واللعيبة بيحدّدوا المراكز.';
  if(head?.stage==='calls')info='الترابيزة بتسجّل الكولات.';
  if(head?.stage==='results')info='الكولات اتثبّتت. في انتظار اعتماد النتيجة.';
  if(head?.stage!=='paused' && head?.stage!=='placement' && carriesSplitDouble(g.seats,g.rounds.at(-1),g.rounds.slice(0,-1)))info+=' الراوند ده عليه دابل مترحّل من راوند سابق.';
  const spec=head?.spec,locked=head?.locked;
  const kind=spec && head.stage!=='paused'?'<strong>'+esc(roundName(spec,colorReplayFactor(spec,g.seats,g.rounds.at(-1))))+'</strong>':'';
  const calls=locked?changeInfo(locked)+'<ul class="watch-bids">'+head.seats.map(id=>
    '<li><strong>'+name(id)+fillerBadge(isFillerSeat(g,id))+'</strong><span>'+requestedCall(spec,locked,id,head.avoidSeats)+'</span></li>').join('')+'</ul>':'';
  return panel('watch-current',heading+'<div class="watch-phase">'+kind+'<p>'+info+'</p></div>'+calls);
}
function watchRoundHistory(g){
  if(!g.rounds.length)return '';
  const timeline=scoreTimeline({seats:g.seats,rounds:g.rounds});
  const rounds=g.rounds.map((round,i)=>{
    const label=roundName(round.spec,colorReplayFactor(round.spec,g.seats,g.rounds[i-1]));
    const only=round.onlyOutcome??findOnlyOutcome(g.seats,round.results);
    const note=(round.doubleChoice==='split' || (typeof round.doubleChoice==='string' && round.doubleChoice.includes('-')))?' · دابل متوزّع':round.splitFromDouble?' · دابل مترحّل':'';
    const modifier=(isSaeeda(g.seats,round)?'صعايدة · مشطوب':round.factor>1?'نقط ×'+fmt(round.factor):'')+note;
    const players=roundSeats(g,i).map(id=>{
      const score=timeline[i].scores[id],won=score.outcome==='win';
      return '<li><div><strong>'+name(id)+'</strong><small>'+requestedCall(round.spec,round,id)+'</small></div>'+
        '<div class="watch-round-result"><strong class="'+(won?'positive':'negative')+'">'+(won?'كسب ':'خسر ')+sTag(score.delta)+'</strong>'+
        onlyOutcomeBadge(only,id)+'<small>المجموع '+nTag(score.total)+'</small></div></li>';
    }).join('');
    return '<details class="watch-round" data-watch-round="'+esc(g.id)+'/'+(i+1)+'"'+(i===g.rounds.length-1?' open':'')+'>'+
      '<summary><b>راوند '+fmt(i+1)+'</b><span>'+esc(label)+(modifier?' · '+modifier:'')+'</span>'+icon('down',16)+'</summary>'+
      recordedTime(g,i)+changeInfo(round)+'<ul class="watch-round-players">'+players+'</ul></details>';
  }).reverse().join('');
  return panel('watch-history',boxHead('تفاصيل الراوندات','layers')+rounds);
}
function watchPage(){
  const tables=watchTables(state),active=runningWatchTables(tables);
  const running=active.length?active:tables.filter(g=>!g.live);
  const selection=pageId();
  const menu='<a class="btn quiet" href="#menu">'+icon('grid',16)+'القائمة الرئيسية</a>';
  const titleText='مشاهدة البولة الجارية';
  let g=selection?tables.find(g=>g.id===selection):running.length===1?running[0]:null;
  if(selection && !g)g=completedLeagueGames(state).find(item=>item.id===selection||item.sourceGameId===selection);
  if(!g){
    const empty=navigator.onLine===false || syncState==='offline'?'مفيش بولة جارية محفوظة على الجهاز ده.':
      syncState==='checking' && hostedLeague?'بندور على البولة الجارية…':'مفيش بولة جارية دلوقتي.';
    const list=running.map(t=>'<div class="history-row"><a class="row-main-link" href="#watch/'+esc(t.id)+'"><strong>'+t.seats.map(name).join('، ')+'</strong>'+
      '<small>'+watchProgress(t)+'</small></a><div class="row-actions">'+btn('takeover-game','كمّل البولة','primary compact-btn','play','data-id="'+esc(t.id)+'"')+'<a class="btn quiet compact-btn" href="#watch/'+esc(t.id)+'">'+icon('eye',14)+'مشاهدة</a>'+deleteGameBtn(t,true)+'</div></div>').join('');
    const content=running.length?boxHead('اختار الترابيزة','table')+list:'<div class="empty-block">'+icon('table',30)+'<strong>'+empty+'</strong></div>';
    return title(titleText,'',menu)+panel('watch-list',content)+'<p class="watch-network" id="watch-status" role="status">'+watchStatus()+'</p>';
  }
  if(!selection && (!hostedLeague || syncState!=='checking')){window.history.replaceState(window.history.state,'','#watch/'+g.id);if(navHistory.at(-1)==='watch'){navHistory[navHistory.length-1]='watch/'+g.id;saveNavHistory();}}
  if(g.placementsOnly)return ledgerPage(g,true);
  const link=running.length>1?'<a class="btn quiet" href="#watch">'+icon('table',16)+'كل الترابيزات</a>':menu;
  if(pageName()==='watch' && !g.finalOrder)return spectatorTable(g,link);
  const scores=totals(g),ordered=g.finalOrder??sortedSeats(g,scores);
  const awaitingRounds=g.live?.completed>g.rounds.length;
  const board=ordered.map((id,i)=>'<li><span class="seat-num">'+fmt(i+1)+'</span>'+person(id,false)+
    fillerBadge(isFillerSeat(g,id))+(g.finalOrder?'<small>'+placeLabels[i]+'</small>':'')+'<bdi dir="ltr">'+(awaitingRounds && !g.rounds.length?'—':fmt(scores[id]))+'</bdi></li>').join('');
  const tools=g.finalOrder?link:'<div class="round-tools">'+btn('takeover-game','كمّل البولة من هنا','primary','play','data-id="'+esc(g.id)+'"')+'<a class="btn quiet" href="#watch/'+esc(g.id)+'">'+icon('eye',16)+'مشاهدة الترابيزة</a>'+link+'</div>';
  const missing=awaitingRounds?'<p class="watch-phase">بيتم تحميل نتائج الراوندات السابقة.</p>':'';
  return title(g.finalOrder?'نتيجة البولة':'سجل البولة الجارية','',tools)+'<p class="watch-network" id="watch-status" role="status">'+watchStatus()+'</p>'+
    '<div class="watch-overview">'+watchCurrentRound(g)+panel('watch-scores',boxHead(g.finalOrder?'السكور النهائي':g.rounds.length?'السكور بعد راوند '+fmt(g.rounds.length):awaitingRounds?'سكور اللاعبين':'سكور البداية','chart')+
    missing+'<ol>'+board+'</ol>')+'</div>'+matchTimePanel(g)+(g.rounds?.length?'<details class="panel compact-drawer"><summary>'+icon('chart',18)+'<span>جراف وإحصائيات البولة</span>'+icon('down',16)+'</summary><div class="drawer-body">'+renderSingleGameStatsBlock(g)+'</div></details>':'')+(g.finalOrder?commentaryPanel(g):'')+watchRoundHistory(g);
}
function statsLink(g,origin){
  return '<a class="btn stats-link" href="#stats'+(g?'/'+esc(g.id)+'/'+origin:'')+'">'+icon('chart',18)+(g?'إحصائيات البولة':'إحصائيات الراوندات')+'</a>';
}
function leaderCards(report){
  const metrics=[['led','أكتر واحد كوّل','cards'],['notLed','أكتر واحد ما كوّلش','table'],['wins','أكتر واحد كسب','trophy'],['losses','أكتر واحد خسر','flag']];
  return '<div class="stat-leaders">'+metrics.map(([key,label,symbol])=>{
    const max=Math.max(0,...report.rows.map(row=>row[key]));
    const leaders=max?report.rows.filter(row=>row[key]===max).map(row=>name(row.id)).join('، '):'محدّش';
    return '<article class="stat-leader metric-'+key+'"><h2>'+icon(symbol,17)+label+'</h2><div><b>'+fmt(max)+'</b> راوند</div><strong>'+leaders+'</strong></article>';
  }).join('')+'</div>';
}
function compareRoundStats(rows,kind,fillerOf=()=>false){
  const calls=kind==='calls',a=calls?'led':'wins',b=calls?'notLed':'losses';
  const yes=calls?'كوّل':'كسب',no=calls?'ما كوّلش':'خسر';
  const max=Math.max(1,...rows.map(row=>row[a]+row[b]));
  const bars=[...rows].sort((x,y)=>y[a]-x[a]).map(row=>'<li><div class="stat-bar-label"><strong>'+name(row.id)+fillerBadge(fillerOf(row.id))+'</strong><span>'+fmt(row[a])+' '+yes+' · '+fmt(row[b])+' '+no+'</span></div>'+
    '<div class="stat-bar" aria-hidden="true"><i style="width:'+100*row[a]/max+'%"></i><i style="width:'+100*row[b]/max+'%"></i></div></li>').join('');
  const legend='<div class="stat-key"><span>'+yes+'</span><span>'+no+'</span></div>';
  return panel('stat-comparison '+kind,boxHead(calls?'مين كوّل؟':'الكسب والخسارة',calls?'cards':'chart')+legend+'<ul>'+bars+'</ul>');
}
function trendPanel(g){
  const n=g.rounds.length;
  if(trendGame!==g.id){trendGame=g.id;trendRound=null;}
  const chosen=Math.min(trendRound??n,n);
  return panel('score-trend',boxHead('السكور راوند براوند','chart')+
    '<canvas id="score-trend" role="img" aria-label="تغيّر سكور اللاعبين من بداية البولة. اختار الراوند عشان تقرا قيمته لكل لاعب."></canvas>'+
    '<div class="trend-controls"><label for="trend-round">السكور بعد</label><select data-field="trend-round" id="trend-round">'+
    Array.from({length:n+1},(_,i)=>opt(String(i),i?'راوند '+fmt(i):'بداية البولة',String(chosen))).join('')+'</select></div>'+
    '<ul class="trend-key">'+g.seats.map((id,i)=>'<li style="--series:'+trendColors[i]+'"><i aria-hidden="true"></i>'+name(id)+' <bdi id="trend-score-'+esc(id)+'" dir="ltr"></bdi></li>').join('')+'</ul>');
}
function drawTrend(g,index){
  const canvas=document.getElementById('score-trend');
  if(!canvas || !g)return;
  const timeline=scoreTimeline({rounds:g.rounds,seats:g.seats});
  const series=g.seats.map(id=>[0,...timeline.map(r=>r.scores[id].total)]);
  g.seats.forEach((id,i)=>{document.getElementById('trend-score-'+id).textContent=fmt(series[i][index]);});
  const paint=()=>plotScoreTrend(canvas,series,index);
  paint();trendObserver?.disconnect();
  if(typeof ResizeObserver==='function'){trendObserver=new ResizeObserver(paint);trendObserver.observe(canvas);}
}
function leagueCallsLink(id){
  return '<a class="btn stats-link" href="#league-calls'+(id?'/'+playerRoute(id):'')+'">'+icon('chart',18)+'إحصائيات الكولات</a>';
}
const statCallName=key=>key==='change'?'Change':roles[key];
function callStatCells(row,key){
  const attempts=row.roles[key],wins=row.winsByRole[key];
  const percent=attempts?Math.round(wins/attempts*100):null;
  const success=percent===null?'<span class="no-attempts" aria-label="لسه مفيش طلبات">—</span>':
    '<span class="call-rate"><bdi>'+fmt(percent)+'٪</bdi><i aria-hidden="true"><i style="width:'+percent+'%"></i></i></span>';
  return '<td>'+nTag(attempts)+'</td><td class="call-wins">'+nTag(wins)+'</td><td>'+success+'</td>';
}
function callStatTable(label,firstColumn,body){
  return '<table class="call-stat-table" aria-label="'+label+'"><thead><tr><th scope="col">'+firstColumn+'</th><th scope="col">طلب</th><th scope="col">نجح</th><th scope="col">نسبة النجاح</th></tr></thead><tbody>'+body+'</tbody></table>';
}
function leagueCallsPage(){
  const report=leagueCallStatistics(state),id=routePlayer(pageId())||'';
  const kind=location.hash.split('/')[2],type=callStatKinds.includes(kind)?kind:'';
  const rows=id?report.rows.filter(row=>row.id===id):report.rows;
  const filters='<div class="call-stat-filters"><label class="field">اللاعب<select id="call-stat-player" data-field="call-stat-player">'+opt('','كل اللعيبة',id)+
    players.map(p=>opt(p.id,playerName(p.id),id)).join('')+'</select></label><label class="field">نوع الكول<select id="call-stat-type" data-field="call-stat-type">'+
    opt('','كل الكولات',type)+callStatKinds.map(key=>opt(key,statCallName(key),type)).join('')+'</select></label></div>';
  const coverage='<p class="stat-coverage">'+nTag(report.counted)+' راوند محسوب'+(report.scratched?' · '+nTag(report.scratched)+' صعايدة مشطوبة':'')+' · البُولات اللي ليها مراكز بس مفيهاش سجل كولات، وبُولات «كمالة عدد» مش بتتحسب للاعب.</p>';
  const head=title('إحصائيات الكولات','طلبات ونجاح اللعيبة الستة في راوندات الدوري المعتمدة من أول موسم.','<a class="btn quiet" href="#league">ترتيب الدوري</a>')+filters+coverage;
  if(type){
    const label=statCallName(type);
    const body=rows.map(row=>'<tr><th scope="row">'+person(row.id,false)+'</th>'+callStatCells(row,type)+'</tr>').join('');
    return head+panel('call-stat-card call-comparison',boxHead('<bdi lang="en">'+label+'</bdi>','cards')+callStatTable(label,'اللاعب',body));
  }
  const cards=rows.map(row=>{
    const body=callStatKinds.map(key=>'<tr><th scope="row"><bdi lang="en">'+statCallName(key)+'</bdi></th>'+callStatCells(row,key)+'</tr>').join('');
    const heading='<div class="box-head"><h2>'+person(row.id,false)+'</h2><span class="call-round-count">'+nTag(row.wins+row.losses)+' راوند</span></div>';
    return panel('call-stat-card',heading+callStatTable('كولات '+name(row.id),'الكول',body));
  }).join('');
  return head+'<div class="call-stat-grid">'+cards+'</div>';
}
function statsPage(){
  const games=statisticsGames(state),key=pageId(),g=games.find(game=>key && (game.id===key||game.sourceGameId===key));
  const origin=location.hash.split('/')[2];
  const back=g && ['watch','ledger','detail'].includes(origin)?'#'+origin+'/'+esc(g.id):'#history';
  const select='<label class="stats-scope"><span>اعرض إحصائيات</span><select id="stats-scope" data-field="stats-scope">'+opt('','كل البُولات',g?.id??'')+
    games.map(game=>{
      const date=game.startedAt||game.finishedAt||game.recordedAt;
      const names=(game.seats??game.finalOrder).map(playerName).join('، ');
      const label=game.openingNumber?'بولة '+fmt(game.openingNumber)+' · '+dateText(date):dateText(date)+' · '+names;
      return opt(game.id,label,g?.id??'');
    }).join('')+'</select></label>';
  const head=title(g?'إحصائيات البولة':'إحصائيات الراوندات',g?(g.seats??g.finalOrder).map(name).join('، '):'كل البُولات اللي اتسجّلت راونداتها.',
    '<div class="round-tools">'+(!g?leagueCallsLink():'')+'<a class="btn quiet" href="'+back+'">'+(origin==='watch'?'رجوع للمشاهدة':g&&origin?'رجوع لسجل البولة':'سجل البُولات')+'</a></div>')+select;
  if(key && !g)return head+panel('stat-empty','<p>سجل البولة دي لسه مش متاح على الجهاز.</p>');
  const report=roundStatistics(g?[g]:games,{excludeFillers:!g});
  const fillerOf=id=>!!g && isFillerSeat(g,id);
  const hasFillers=!!g && (g.seats||[]).some(fillerOf);
  if(!report.counted && !report.scratched){
    const msg=g?.placementsOnly?'البولة دي متسجّلة بالمراكز النهائية بس.':'الإحصائيات هتظهر بعد اعتماد أول راوند.';
    return head+panel('stat-empty','<p>'+msg+'</p>');
  }
  const fillerCoverage=!g?' · بُولات «كمالة عدد» مش بتتحسب للاعب.':hasFillers?' · اللاعب اللي عليه «كمالة عدد» مش بيتحسب له في الإحصائيات العامة.':'';
  const coverage='<p class="stat-coverage">'+nTag(report.counted)+' راوند محسوب'+(report.scratched?' · '+nTag(report.scratched)+' صعايدة مشطوبة':'')+' · أي كول مميّز (<bdi lang="en">Main</bdi>، <bdi lang="en">With</bdi>، <bdi lang="en">Super</bdi>، <bdi lang="en">Dash</bdi>، <bdi lang="en">Risk</bdi>، أو <bdi lang="en">Change</bdi>) بيتحسب كول واحد في الراوند'+fillerCoverage+'</p>';
  const breakdown=panel('stat-types',boxHead('نجاح الكولات لكل لاعب','list')+'<div class="table-wrap"><table><caption>كام كول نجح من إجمالي طلبات اللاعب</caption><thead><tr><th scope="col">اللاعب</th>'+
    callStatKinds.map(key=>'<th scope="col"><bdi lang="en">'+statCallName(key)+'</bdi></th>').join('')+'</tr></thead><tbody>'+
    report.rows.map(row=>'<tr><th scope="row">'+name(row.id)+fillerBadge(fillerOf(row.id))+'</th>'+callStatKinds.map(key=>'<td>'+fmt(row.winsByRole[key])+' من '+fmt(row.roles[key])+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>');
  return head+coverage+timingStatsPanel(g?[g]:games)+leaderCards(report)+(g?trendPanel(g):'')+'<div class="stats-compare">'+compareRoundStats(report.rows,'outcomes',fillerOf)+compareRoundStats(report.rows,'calls',fillerOf)+'</div>'+breakdown;
}
function history(){
  const all=completedLeagueGames(state).reverse();
  const humanCompleted=all.filter(g=>!hasInitialBots(g));
  const botCompleted=all.filter(g=>hasInitialBots(g) && (sessionFilter==='all'||g.finalOrder.includes(sessionFilter)));
  const matchKind=g=>{
    const isF=hasGuest(g)||!!g.exhibition;
    return historyKindFilter==='friendly'?isF:historyKindFilter==='official'?!isF:true;
  };
  const list=humanCompleted.filter(g=>(sessionFilter==='all'||g.finalOrder.includes(sessionFilter)) && matchKind(g));
  const paused=(state.paused||[]).filter(g=>sessionFilter==='all'||g.seats.includes(sessionFilter));
  const held=paused.length?panel('held',boxHead('بُولات متوقّفة','clock')+paused.map(g=>'<div class="history-row"><div><strong>'+g.seats.map(name).join('، ')+'</strong><small>'+fmt(g.rounds.length)+' راوند مكتمل · '+dateText(g.startedAt)+'</small></div><div class="row-actions">'+btn('continue-paused','استكمال','quiet','play','data-id="'+esc(g.id)+'"')+deleteGameBtn(g,true)+'</div></div>').join('')):'';
  const live=state.active;
  const current=live && (sessionFilter==='all'||live.seats.includes(sessionFilter))?panel('held',boxHead('البولة المفتوحة','table')+
    '<div class="history-row"><a class="row-main-link" href="#ledger/'+esc(live.id)+'"><strong>'+live.seats.map(name).join('، ')+'</strong><small>'+roundPosition(live)+'</small></a><div class="row-actions"><a class="btn quiet" href="#ledger/'+esc(live.id)+'">سجل البولة</a>'+deleteGameBtn(live,true)+'</div></div>'):'';
  const localIds=new Set([state.active?.id,...(state.paused||[]).map(g=>g?.id)].filter(Boolean));
  const remoteMap=new Map();
  for(const g of [...savedLeagueScores(state).ongoing,...watchTables(state)]){
    if(!g?.id || localIds.has(g.id) || g.finalOrder)continue;
    if(sessionFilter!=='all' && !g.seats?.includes(sessionFilter))continue;
    const prev=remoteMap.get(g.id);
    if(!prev || (g.rounds?.length??0)>(prev.rounds?.length??0) || g.live)remoteMap.set(g.id,g);
  }
  const shared=[...remoteMap.values()];
  const backups=shared.length?panel('held',boxHead('بُولات جارية في السجل','layers')+shared.map(g=>{
    const rCount=Math.max(g.rounds?.length??0,g.live?.completed??0);
    const info=g.live?watchProgress(g):fmt(rCount)+' راوند متسجّل';
    const href=g.live?'#watch/'+esc(g.id):'#rounds/'+esc(g.id);
    return '<div class="history-row"><a class="row-main-link" href="'+href+'"><strong>'+g.seats.map(name).join('، ')+'</strong><small>'+info+'</small></a><div class="row-actions">'+btn('takeover-game','كمّل البولة','primary compact-btn','play','data-id="'+esc(g.id)+'"')+'<a class="btn quiet compact-btn" href="'+href+'">عرض</a>'+deleteGameBtn(g,true)+'</div></div>';
  }).join('')):'';
  const orderedFilterPs=orderedPlayersForMe(players);
  const kindPills='<div class="history-filter-bar"><div class="seg-group" role="group" aria-label="نوع البولات">'+
    [['all','الكل'],['official','رسمي'],['friendly','ودّي']].map(([k,l])=>'<button type="button" class="seg-btn'+(historyKindFilter===k?' is-active':'')+'" data-action="history-kind" data-value="'+k+'" aria-pressed="'+(historyKindFilter===k)+'">'+l+'</button>').join('')+
    '</div><label class="compact-select"><span>اللاعب</span><select data-field="filter">'+opt('all','كل اللاعبين',sessionFilter)+orderedFilterPs.map(p=>opt(p.id,state.settings.names[p.id]+(isMeId(p.id)?' (إنت)':''),sessionFilter)).join('')+'</select></label></div>';
  return title('سجل البُولات','نتايج البُولات الرسمية والودّية وتفاصيل كل راوند.')+current+held+backups+
    panel('history-panel',boxHead('البُولات المكتملة','history','<span class="chip">'+fmt(list.length)+'</span>')+kindPills+
    (list.length?list.map(g=>{
      const gSeasons=gameSeasons(g);
      const seasonTag=gSeasons.length>1?' · '+gSeasons.map(n=>seasonTitle(n,state)).join(' + '):gSeasons[0]>1?' · '+seasonTitle(gSeasons[0]):'';
      const lenTag=g.lengthMode==='micro'?' · مايكرو':g.lengthMode==='mini'?' · ميني':'';
      const earlyTag=(g.online?' · أونلاين':'')+lenTag+(g.endedEarly?' · انتهت مبكرًا':'');
      const kind=(g.exhibition?' · ودّية':g.titlePlayoff?' · فاصلة الدوري':hasGuest(g)?' · ودّية مع ضيف':seasonTag+(g.seats?.some(id=>isFillerSeat(g,id))?' · كمالة عدد':''))+earlyTag;
      const info=(g.placementsOnly?'المراكز النهائية':fmt(g.rounds.length)+' راوند')+kind;
      const score=g.placementsOnly?'':'<bdi class="num">'+fmt(totals(g)[g.finalOrder[0]])+'</bdi>';
      return '<a class="history-row'+(g.finalOrder.includes(myPlayerId())?' has-me-game':'')+'" href="#detail/'+g.id+'"><span class="empty-icon">'+icon('cards',22)+'</span><div><div class="history-head-line"><strong>'+name(g.finalOrder[0])+' · '+placeLabels[0]+'</strong>'+myFinishBadge(g)+'</div><small>'+(g.openingNumber?'بُولة '+fmt(g.openingNumber)+' · ':'')+gameDate(g)+' · '+info+'</small></div>'+score+icon('chevron',17)+'</a>';
    }).join(''):'<div class="empty-block">'+icon('history',32)+'<strong>'+(humanCompleted.length?'مفيش بُولات مطابقة للفلتر ده':'لسه مفيش بُولات مكتملة')+'</strong><p>'+(humanCompleted.length?'غيّر الفلتر أو اختار لاعب تاني من القائمة.':'بعد آخر راوند، هتلاقي النتيجة والسكور هنا.')+'</p>'+(humanCompleted.length?'':btn(state.active?'resume':'new',state.active?'كمّل البُولة':'بدء البُولة','quiet','play'))+'</div>'))+
    (botCompleted.length?panel('history-panel bot-history-panel',boxHead('ودّي + بوتات','bot','<span class="chip">'+fmt(botCompleted.length)+' خارج الإحصائيات</span>')+
      '<p class="settings-hint">البُولات اللي بدأت ببوتات محفوظة هنا للرجوع لورقة السكور بتاعتها، ومش بتدخل في أي إحصائيات أو مواجهات أو تروفيات.</p>'+
      botCompleted.map(g=>{
        const lenTag=g.lengthMode==='micro'?' · مايكرو':g.lengthMode==='mini'?' · ميني':'';
        const info=fmt(g.rounds?.length??0)+' راوند · ودّي + بوتات'+lenTag+(g.endedEarly?' · انتهت مبكرًا':'');
        const score=g.placementsOnly?'':'<bdi class="num">'+fmt(totals(g)[g.finalOrder[0]])+'</bdi>';
        return '<a class="history-row'+(g.finalOrder.includes(myPlayerId())?' has-me-game':'')+'" href="#detail/'+esc(g.id)+'"><span class="empty-icon">'+icon('bot',21)+'</span><div><div class="history-head-line"><strong>'+name(g.finalOrder[0])+' · '+placeLabels[0]+'</strong>'+myFinishBadge(g)+'</div><small>'+gameDate(g)+' · '+info+' · '+g.finalOrder.map(nameMe).join('، ')+'</small></div>'+score+icon('chevron',17)+'</a>';
      }).join('')):'');
}
function rules(){
  return renderNewcomerRulesPage({
    settings:state.settings,
    formatCardHtml:formatCard(),
    sTagFn:sTag,
    nTagFn:nTag
  });
}
document.querySelector('.skip').addEventListener('click',ev=>{ev.preventDefault();document.getElementById('main-content')?.focus();});
function patchLiveOnlineViewport(curVp,nextVp){
  const curZones=curVp.querySelectorAll(':scope > [data-pk-zone]');
  const nextZones=nextVp.querySelectorAll(':scope > [data-pk-zone]');
  if(!curZones.length || curZones.length!==nextZones.length)return false;

  for(let i=0;i<curZones.length;i++){
    const cz=curZones[i], nz=nextZones[i];
    const zName=cz.dataset.pkZone;
    if(zName!==nz.dataset.pkZone)return false;

    if(zName==='sheet'){
      if(cz.dataset.sig!==nz.dataset.sig){
        const sc=cz.querySelector('.pk-sheet-body')?.scrollTop??0;
        cz.dataset.sig=nz.dataset.sig||'';
        cz.innerHTML=nz.innerHTML;
        const nb=cz.querySelector('.pk-sheet-body');
        if(nb && sc>0)nb.scrollTop=sc;
      }
      continue;
    }

    if(zName==='trick'){
      const nextCards=[...nz.querySelectorAll(':scope > .pk-played-card')];
      const curCards=[...cz.querySelectorAll(':scope > .pk-played-card')];
      if(!nextCards.length){
        if(curCards.length)cz.innerHTML='';
        continue;
      }
      const curByCode=new Map(curCards.map(el=>[el.dataset.playedCard,el]));
      const nextCodes=new Set(nextCards.map(el=>el.dataset.playedCard));
      for(const [code,el] of curByCode){
        if(!nextCodes.has(code))el.remove();
      }
      nextCards.forEach(nCard=>{
        const code=nCard.dataset.playedCard;
        const existing=curByCode.get(code);
        if(existing){
          existing.classList.toggle('is-trick-winner',nCard.classList.contains('is-trick-winner'));
          for(const sw of ['is-sweeping-tl','is-sweeping-mr','is-sweeping-tc','is-sweeping-bl']){
            if(nCard.classList.contains(sw) && !existing.classList.contains(sw)){
              existing.classList.remove('is-throwing');
              existing.style.animationDelay='';
              existing.classList.add(sw);
            }
          }
        }else{
          cz.appendChild(nCard);
        }
      });
      continue;
    }

    if(zName==='hand'){
      const curHand=cz.querySelector(':scope > .pk-hand');
      const nextHand=nz.querySelector(':scope > .pk-hand');
      if(curHand && nextHand){
        curHand.className=nextHand.className;
        const curMap=new Map([...curHand.querySelectorAll(':scope > .pk-card')].map(el=>[el.dataset.value,el]));
        const nextBtns=[...nextHand.querySelectorAll(':scope > .pk-card')];
        const nextSet=new Set(nextBtns.map(el=>el.dataset.value));
        for(const [code,el] of curMap){
          if(!nextSet.has(code))el.remove();
        }
        nextBtns.forEach(nBtn=>{
          const code=nBtn.dataset.value;
          const existing=curMap.get(code);
          if(existing){
            if(existing.className!==nBtn.className)existing.className=nBtn.className;
            if(existing.dataset.slotIdx!==nBtn.dataset.slotIdx)existing.dataset.slotIdx=nBtn.dataset.slotIdx;
            if(!existing.dataset.swiping && existing.getAttribute('style')!==nBtn.getAttribute('style')){
              existing.setAttribute('style',nBtn.getAttribute('style')||'');
            }
          }else{
            curHand.appendChild(nBtn);
          }
        });
        continue;
      }
    }

    if(cz.innerHTML!==nz.innerHTML){
      cz.innerHTML=nz.innerHTML;
    }
  }
  return true;
}

function render(options={}){
  if(loadError){app.innerHTML='<main class="wrap"><h1>البولة</h1><p>'+esc(loadError)+'</p></main>';return;}
  syncNavHistory();
  let page=pageName(),g=state.active;
  if(page==='trial' && !pageId())page='menu';
  if(['calls','results','finish','extension'].includes(page))page=g?resume():'league';
  if(page==='ledger' && pageId() && pageId()!==g?.id)page='detail';
  else if(page==='ledger' && !g)page='history';
  if(page==='seats' && (!g || (pageId() && pageId()!==g.id) || !['calls','results'].includes(g.stage)))page=g?resume():'league';
  if(page!=='seats')seatEdit=null;
  if(g && (page==='pick'||page==='trial') && gameToPark()!==g.id)page=resume();
  let view;
  if(page==='menu')view=mainMenu();
  else if(page==='resume')view=resumePicker();
  else if(page==='home'||page==='league')view=league();
  else if(page==='friendly')view=friendlyPage();
  else if(page==='join')view=joinRoomPage();
  else if(page==='online')view=onlinePage();
  else if(page==='archive')view=archivePage();
  else if(page==='analytics')view=analyticsPage();
  else if(page==='league-calls'){analyticsTab='calls';view=analyticsPage();}
  else if(page==='matchups'){if(pageId())analyticsMatchups=matchupSelection(pageId());analyticsTab='matchups';view=analyticsPage();}
  else if(page==='stats'){if(pageId())analyticsGraphGame=pageId();analyticsTab='graphs';view=analyticsPage();}
  else if(page==='players')view=playerRecordsPage();
  else if(page==='cards'){profileTab='cosmetics';view=profilePage();}
  else if(page==='trophies')view=trophiesPage();
  else if(page==='trophy-designs'){if(pageId()&&Object.hasOwn(artGroups,pageId()))trophyDesignGroup=pageId();trophyView='designs';view=trophiesPage();}
  else if(page==='history')view=history();
  else if(page==='watch'||page==='rounds')view=watchPage();
  else if(page==='rules')view=rules();
  else if(page==='profile')view=profilePage();
  else if(page==='settings')view=settings();
  else if(page==='install' && hostedLeague)view=mobileInstallPage();
  else if(page==='pick'||page==='trial')view=pickScreen();
  else if(page==='calls')view=callsPage();
  else if(page==='seats')view=seatEditorPage(g);
  else if(page==='results')view=resultsPage();
  else if(page==='finish')view=finishPage();
  else if(page==='ledger')view=ledgerPage(g,false);
  else if(page==='detail'){const past=completedLeagueGames(state).find(it=>it.id===pageId()||it.sourceGameId===pageId());view=past?ledgerPage(past,true):history();}
  else {page='menu';view=mainMenu();}
  const isGlobalBotOverlay=Boolean(
    onlinePreviewOpen && !onlineUserExited && liveOnlineMatch &&
    (activeRoomCode==='DEMO' || activeRoomCode==='DAILY') &&
    liveOnlineMatch.code===activeRoomCode
  );
  if(isGlobalBotOverlay)view=renderLiveOnlineTable(liveOnlineMatch);
  const scrollTop=window.scrollY;
  const priorNav=document.querySelector('.main-nav');
  const priorNavScroll=page===lastView && priorNav?priorNav.scrollLeft:null;
  const priorScorecard=page===lastView && !options.top?document.querySelector('.scorecard-scroll'):null;
  const scoreOffset=priorScorecard?{top:priorScorecard.scrollTop,left:priorScorecard.scrollLeft}:null;
  const previousTable=page===lastView?document.getElementById('play-table'):null;
  const tableScroll=previousTable?.scrollTop??0;
  const fieldToRestore=page===lastView&&document.activeElement?.matches('[data-field],#watch-log,#watch-link,[data-action="outcome"],[data-action="set-bid"],[data-action="step-bid"],[data-action="pick-call"],[data-action="pick-risk"],[data-action="avoid"],[data-action="pick-suit"],[data-action="pick-change-suit"],[data-action="color-holder"],[data-action="card-edition"],[data-action="trophy-style"]')?document.activeElement.id:'';
  const openRounds=watchRoute()?new Map(Array.from(app.querySelectorAll('[data-watch-round]'),el=>[el.dataset.watchRound,el.open])):null;
  if(previousTable?.open && typeof previousTable.close==='function')previousTable.close();
  const isSplash=page==='menu' && !isGlobalBotOverlay;
  const tutHtml=renderInteractiveTutorialModal(tutorialState);
  const quickModalHtml=(isGlobalBotOverlay || tutHtml)?'':renderTopQuickModal();
  document.body.classList.toggle('is-splash-body',isSplash);
  app.classList.toggle('is-splash-app',isSplash);

  // B.4: Surgical Zone-by-Zone Live Online Table DOM Patching (zero SVG re-parse, zero card/sheet flicker!)
  const existingOverlay=page===lastView && !tutHtml && !quickModalHtml && !app.querySelector('.tut-backdrop,.top-quick-backdrop') ? document.getElementById('pk-live-overlay') : null;
  let patchedTargeted=false;
  if(existingOverlay && view.includes('id="pk-live-overlay"')){
    const tmp=document.createElement('div');
    tmp.innerHTML=view;
    const nextOverlay=tmp.querySelector('#pk-live-overlay');
    const curVp=existingOverlay.querySelector('.pk-table-viewport');
    const nextVp=nextOverlay?.querySelector('.pk-table-viewport');
    if(curVp && nextVp){
      existingOverlay.className=nextOverlay.className;
      const bothPlaying=existingOverlay.dataset.livePlaying==='1' && nextOverlay.dataset.livePlaying==='1';
      if(bothPlaying && patchLiveOnlineViewport(curVp,nextVp)){
        patchedTargeted=true;
      }else{
        existingOverlay.dataset.livePlaying=nextOverlay.dataset.livePlaying||'';
        const sheetScroll=curVp.querySelector('.pk-sheet-body')?.scrollTop??0;
        curVp.innerHTML=nextVp.innerHTML;
        const newSheetBody=curVp.querySelector('.pk-sheet-body');
        if(newSheetBody && sheetScroll>0)newSheetBody.scrollTop=sheetScroll;
        patchedTargeted=true;
      }
    }
  }
  if(!patchedTargeted){
    app.innerHTML=navigation(page)+'<main id="main-content" class="wrap'+(isSplash?' is-splash-wrap':'')+'" tabindex="-1">'+view+'</main>'+
      '<footer class="foot'+(isSplash?' is-splash-foot':'')+'"><span>البولة</span><span id="league-save-status" role="status">'+leagueSaveStatus()+'</span></footer>'+
      quickModalHtml+tutHtml;
  }
  const table=document.getElementById('play-table');
  const onlineOverlay=document.getElementById('pk-live-overlay');
  const inOnlineMatchView=!!onlineOverlay || !!app.querySelector('.online-loading');
  document.documentElement.classList.toggle('at-table',!!table);
  document.documentElement.classList.toggle('at-online-table',!!onlineOverlay);
  setAmbientPaused(inOnlineMatchView);
  syncWakeLock(['calls','results','ledger','watch'].includes(page) || !!onlineOverlay);
  if(table){
    if(!previousTable)table.classList.add('opening');
    if(typeof table.showModal==='function')table.showModal();else{table.open=true;table.setAttribute('aria-modal','true');}
    if(!fieldToRestore)document.getElementById('arena-title').focus({preventScroll:true});
    table.scrollTop=tableScroll;
    table.addEventListener('cancel',event=>{event.preventDefault();navPage(table.dataset.logRoute);});
  }
  if(!patchedTargeted)drawIcons(app);
  syncDomNumerals(patchedTargeted?(existingOverlay||app):app);
  const studio=app.querySelector('[data-studio-game]');
  if(studio)refreshStudio(studio.dataset.studioGame);
  drawAnalyticsHubCharts();
  trendObserver?.disconnect();
  if(document.getElementById('score-trend')){
    const pool=[...statisticsGames(state),state.active,...completedLeagueGames(state)].filter(Boolean);
    const game=pool.find(item=>item.id===trendGame || item.sourceGameId===trendGame);
    if(game)drawTrend(game,Math.min(trendRound??game.rounds.length,game.rounds.length));
  }
  if(openRounds?.size)for(const el of app.querySelectorAll('[data-watch-round]'))if(openRounds.has(el.dataset.watchRound))el.open=openRounds.get(el.dataset.watchRound);
  const navEl=document.querySelector('.main-nav');
  if(navEl){
    if(priorNavScroll!==null)navEl.scrollLeft=priorNavScroll;
    else{
      const curTab=navEl.querySelector('a[aria-current="page"]');
      if(curTab)curTab.scrollIntoView({behavior:'instant',inline:'center',block:'nearest'});
    }
  }
  const scoreView=document.querySelector('.scorecard-scroll');
  if(scoreView && scoreOffset){scoreView.scrollTop=scoreOffset.top;scoreView.scrollLeft=scoreOffset.left;}
  else if(scoreView && page==='ledger')revealCurrentScoreRow();
  if(fieldToRestore)document.getElementById(fieldToRestore)?.focus({preventScroll:true});
  if(page!==lastView || options.top){window.scrollTo({top:0,behavior:'instant'});lastView=page;}
  else if(scrollTop>0)window.scrollTo({top:scrollTop,behavior:'instant'});
}
function problem(msg){
  errors=msg;
  const node=document.getElementById('form-error');
  if(node){node.textContent=msg;node.hidden=false;}else notify(msg);
}
function transaction(mutate,done,{repaint=true,guardGame=false,label='تعديل',recordUndo=true,syncRollback=false}={}){
  const expectedGame=state.active?.id,expectedRound=state.active?.rounds.length,expectedStage=state.active?.stage;
  const meta=recordUndo?{label,route:currentRoute(),ui:captureUi()}:null;
  queue=queue.then(async()=>{
    try{
      const beforeRounds=state.active?.rounds.length,beforeGames=state.games.length,beforeAdjustments=state.adjustments.length,beforeConfig=state.leagueSync?.config?.key,beforeWinners=seasonWinnersSnapshot();
      state=await writeState(state.revision,s=>{
        if(guardGame && (!s.active || s.active.id!==expectedGame || s.active.rounds.length!==expectedRound || s.active.stage!==expectedStage))throw Error('الخطوة دي اتسجّلت بالفعل.');
        mutate(s);
      },{undoMeta:meta,syncRollback});
      errors='';
      if(hostedLeague && (pendingLeagueSave(state) || (state.active?.rounds.length??0)!==(beforeRounds??0) || state.games.length!==beforeGames || state.adjustments.length!==beforeAdjustments || state.leagueSync?.config?.key!==beforeConfig || Object.keys(state.leagueSync?.liveOut??{}).length || Object.keys(state.leagueSync?.accountsOut??{}).length || Object.keys(state.leagueSync?.roomsOut??{}).length || (state.leagueSync?.deletes?.length??0)>0)){
        syncState='pending';scheduleLeagueSync();paintLeagueStatus();
      }
      if(done)done();
      if(repaint)render();
      maybeCelebrateChampion(beforeWinners);
    }catch(e){
      try{state=readState();}catch{}
      if(repaint)render();
      problem(e.message);
    }
  });return queue;
}
function performUndo(){
  queue=queue.then(async()=>{
    const entry=popUndo();
    if(!entry){notify('مفيش خطوة ترجع لها.');return;}
    try{
      if(entry.stateSnapshot){
        const prevKeys=(state.seasons||[]).map(seasonWinKey).filter(Boolean);
        state=await undoState(entry.stateSnapshot);
        const nextKeys=new Set((state.seasons||[]).map(seasonWinKey).filter(Boolean));
        for(const k of prevKeys)if(!nextKeys.has(k)){unmarkCelebrated(k);closeChampionCelebration();}
        if(hostedLeague && pendingLeagueSave(state)){
          syncState='pending';scheduleLeagueSync();paintLeagueStatus();
        }
      }
      errors='';
      restoreUi(entry.ui);
      notify('تم التراجع'+(entry.label?': '+entry.label:'')+'.');
      const target=entry.route||(state.active?resume():'menu');
      navPage(target);
    }catch(e){
      pushUndo(entry);
      try{state=readState();}catch{}
      render();
      problem(e.message);
    }
  });return queue;
}
function gameTx(fn,done,opts={}){return transaction(s=>fn(s.active,s),done,{guardGame:true,...opts});}
function clearTransient(){errors='';historyRound=0;finishOrder=[];tieConfirmed=false;}
async function takeoverOrOpenGame(id){
  if(!id)return;
  const parkGameId=state.active?.id??null;
  const open=()=>{clearTransient();notify('استلمت الترابيزة — كمّل تسجيل البولة!');navPage(resume());};
  if(id===parkGameId){clearTransient();navPage(resume());return;}
  const head=state.leagueSync?.live?.[id];
  const snapEntries=state.leagueSync?.rounds?.[id]?.entries||{};
  let haveCount=0;
  while(Object.hasOwn(snapEntries,haveCount+1))haveCount++;
  if(hostedLeague && navigator.onLine!==false && head && head.completed>haveCount){
    try{await refreshLeague();}catch{}
  }
  const devId=getDeviceId();
  transaction(s=>claimOngoingGame(s,id,devId,s.active?.id??null),open,{label:'استلام وتكملة البولة'});
}

function openSavedGame(id){
  takeoverOrOpenGame(id);
}
app.addEventListener('click',event=>{
  if(onlinePreviewOpen && !event.target.closest('.pk-card,.pk-gear-popup,.pk-gear-btn,.pk-banter-popup,.pk-banter-btn')){
    let closed=false;
    if(onlineArmedCard){onlineArmedCard='';closed=true;}
    if(onlineSettingsOpen){onlineSettingsOpen=false;closed=true;}
    if(onlineBanterOpen){onlineBanterOpen=false;closed=true;}
    if(closed && !event.target.closest('[data-action]')){render();return;}
  }
  if(event.target.closest('[data-stop-modal]') && !event.target.closest('[data-action]'))return;
  const b=event.target.closest('[data-action]');if(!b||b.disabled)return;
  if((b.dataset.action==='close-league-modals' || b.dataset.action==='close-top-modal') && event.target.closest('[data-stop-modal]') && !event.target.closest('.bola-modal-x'))return;
  const action=b.dataset.action,id=b.dataset.id,v=b.dataset.value;
  if(action==='nav-back'){goBackPage();return;}
  if(action==='undo'){performUndo();return;}
  if(action==='mobile-platform'){chosenInstallPlatform=v==='ios'?'ios':'android';render();return;}
  if(action==='mobile-install'){
    requestMobileInstall().then(result=>{
      if(result==='dismissed')notify('تقدر تثبّت البولة وقت ما تحب من قائمة المتصفح.');
      else if(result==='unavailable')notify('كمّل التثبيت من قائمة المتصفح بالخطوات الظاهرة.');
    });return;
  }
  if(action==='mobile-copy'){
    const url=new URL('./',location.href);url.hash='install';
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(url.href).then(()=>notify('اتنسخ لينك التثبيت.'),()=>notify('اضغط مطوّل على اللينك واختار نسخ.'));
    else notify('اضغط مطوّل على اللينك واختار نسخ.');return;
  }
  if(action==='mobile-export'){
    const download=document.createElement('a'),url=URL.createObjectURL(new Blob([packMobileTables(readState())],{type:'application/json'}));
    download.href=url;download.download='El-Bola-Tables.json';document.body.append(download);download.click();download.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);return;
  }
  if(action==='trophy-style' && selectedTrophyStyle(state,id)!==v){
    transaction(s=>chooseTrophyStyle(s,id,v),()=>notify('اتحفظ اختيارك لـ '+artItem(id).title+'.'));
  }
  if(action==='copy-trophy-styles')copyTrophyStyles();
  if(action==='retry-sync')scheduleLeagueSync();
  if(action==='color-holder'){if(b.getAttribute('aria-pressed')==='true')return;gameTx(g=>chooseColorRiskHolder(g,id),null,{label:'اختيار صاحب الـ٢ تريفل'});}
  if(action==='card-edition' && savedCardEdition(state,id)!==v){
    transaction(s=>chooseCardEdition(s,id,v),()=>notify('اتحفظ شكل كارت '+playerName(id)+'.'));
  }
  if(action==='view-season'){
    viewSeason=Number(v)||null;
    render();
    return;
  }
  if(action==='open-season-2'){
    const nextNum=Math.max(1,...(state.seasons||[{number:1}]).map(s=>s.number))+1;
    const nextName=seasonTitle(nextNum);
    if(!window.confirm('فتح «'+nextName+'» بنظام الـ١٥ بولة مع إبقاء الافتتاحية شغّالة لحد ما تخلص؟'))return;
    transaction(s=>{
      const created=openConcurrentSeason(s,'round-robin-15');
      viewSeason=created.number;
      pickTouched=false;
    },()=>{notify('اتفتح «'+nextName+'»');render();},{label:'فتح موسم جديد'});
    return;
  }
  if(action==='open-league-creator'){
    leagueStartPrompt=null;
    friendlyStartPrompt=false;
    leagueCreatorOpen=true;
    render();
    return;
  }
  if(action==='close-league-modals'){
    leagueCreatorOpen=false;
    leagueStartPrompt=null;
    friendlyStartPrompt=false;
    render();
    return;
  }
  if(action==='choose-friendly-mode'){
    friendlyStartPrompt=false;
    if(v==='online'){
      navPage('friendly/online');
      return;
    }
    pick=[];seatOrder=[];guestDraft='';pickSeasons=[];pickFriendly=true;pickTouched=true;clearTransient();
    navPage(state.active?'pick/'+state.active.id:'pick');
    return;
  }
  if(action==='jump-friendly-room'){
    activeRoomCode=id;onlineSpectating=false;onlineUserExited=false;
    const r=state.onlineRooms?.[id];
    if(r?.status==='playing'){onlinePreviewOpen=true;tryLockLandscape();onlineApiPoll(id);}
    navPage('friendly/online');
    return;
  }
  if(action==='jump-friendly-spectate'){
    activeRoomCode=id;onlineSpectating=true;onlineUserExited=false;
    const r=state.onlineRooms?.[id];
    if(r?.status==='playing'){onlinePreviewOpen=true;tryLockLandscape();onlineApiPoll(id);}
    navPage('friendly/online');
    return;
  }
  if(action==='choose-bola-mode'){
    const prompt=leagueStartPrompt;
    leagueStartPrompt=null;
    if(v==='online'){
      if(prompt?.seasonNumber)viewSeason=prompt.seasonNumber;
      navPage('league/online');
      return;
    }
    if(Array.isArray(prompt?.members) && prompt.members.length===4){
      pick=[...prompt.members];seatOrder=shuffled(pick);guestDraft='';
      pickSeasons=[prompt.seasonNumber||selectedSeason().number];pickFriendly=false;pickTouched=false;
    }else{
      pick=[];seatOrder=[];guestDraft='';pickSeasons=prompt?.seasonNumber?[prompt.seasonNumber]:[];pickFriendly=false;pickTouched=false;
    }
    clearTransient();
    navPage(state.active?'pick/'+state.active.id:'pick');
    return;
  }
  if(action==='jump-league-room'){
    activeRoomCode=id;onlineSpectating=false;onlineUserExited=false;
    const r=state.onlineRooms?.[id];
    if(r?.status==='playing'){onlinePreviewOpen=true;tryLockLandscape();onlineApiPoll(id);}
    navPage('league/online');
    return;
  }
  if(action==='jump-league-spectate'){
    activeRoomCode=id;onlineSpectating=true;onlineUserExited=false;
    const r=state.onlineRooms?.[id];
    if(r?.status==='playing'){onlinePreviewOpen=true;tryLockLandscape();onlineApiPoll(id);}
    navPage('league/online');
    return;
  }
  if(action==='pick-schedule'){
    const members=String(v||'').split(',').filter(x=>Object.hasOwn(idMap,x));
    if(members.length!==4)return;
    const sNum=Number(id)||selectedSeason().number;
    leagueCreatorOpen=false;
    leagueStartPrompt={seasonNumber:sNum,members};
    render();
    return;
  }
  if(action==='new'){
    if(pageName()==='trial'){
      pick=[];seatOrder=[];guestDraft='';pickSeasons=[];pickFriendly=false;pickTouched=false;clearTransient();
      navPage(state.active?'trial/pick/'+state.active.id:'trial/pick');
      return;
    }
    const open=activeSeasons(state);
    if(open.length && ['league','home'].includes(pageName())){
      leagueCreatorOpen=false;
      leagueStartPrompt={seasonNumber:selectedSeason().number,members:null};
      render();
      return;
    }
    pick=[];seatOrder=[];guestDraft='';pickSeasons=[];pickFriendly=false;pickTouched=false;clearTransient();
    navPage(state.active?'pick/'+state.active.id:'pick');
    return;
  }
  if(action==='new-friendly'){
    leagueCreatorOpen=false;
    leagueStartPrompt=null;
    friendlyStartPrompt=true;
    render();
    return;
  }
  if(action==='filter-call'){
    if(id==='archive')archiveCallFilter=v||'';
    else analyticsCallFilter=v||'';
    render();
    return;
  }
  if(action==='takeover-game'){takeoverOrOpenGame(id);return;}
  if(action==='resume-choice'){
    const allPending=[...unfinishedGames(),...sharedOngoingGames(state,'all')];
    if(allPending.length===1)takeoverOrOpenGame(allPending[0].id);
    else navPage('resume');
    return;
  }
  if(action==='replay-celebration'){
    const sNum=id?Number(id):selectedSeason().number;
    maybeCelebrateChampion(undefined,{force:true,seasonNumber:sNum});
    return;
  }
  if(action==='next-season')transaction(s=>{followingSeason(s,'round-robin-15');viewSeason=currentSeason(s).number;},()=>{closeChampionCelebration();clearTransient();notify('بدأ دوري جديد (١٥ بولة فريدة).');navPage('league');},{label:'بدء دوري جديد'});
  if(action==='resume'){clearTransient();navPage(resume());}
  if(action==='edit-seats' && state.active)navPage('seats/'+state.active.id);
  if(action==='save-seat-order' && seatEdit){
    const edit=seatEdit,order=[...edit.order];
    gameTx(g=>{
      if(!currentSeatEdit(g,edit))throw Error('القعدة أو الراوند اتغيّر. راجع ترتيب الكراسي تاني.');
      setSeatOrder(g,order);
    },()=>{notify('اتحفظ ترتيب الكراسي.');navPage(resume());},{label:'حفظ ترتيب الكراسي'});
  }
  if(action==='pause')transaction(s=>parkActiveTable(s),()=>{clearTransient();notify('البُولة محفوظة. تقدر تكمّلها من السجل.');navPage('history');},{guardGame:true,label:'إيقاف البُولة'});
  if(action==='continue-paused')openSavedGame(id);
  if(action==='delete-game'){
    if(!window.confirm('مسح البولة الجارية نهائيًا؟ مش هتتحسب في الدوري وهتتمسح من السجل والمشاهدة المباشرة عند الكل.'))return;
    const wasActive=state.active?.id===id;
    transaction(s=>deleteOngoingGame(s,id,getDeviceId()),()=>{
      clearUndoForGame(id);
      clearTransient();
      notify('اتمسحت البولة الجارية من السجل.');
      if(wasActive && ['calls','results','finish','ledger','seats'].includes(pageName()))navPage('history');
      else if(watchRoute() && pageId()===id)navPage('history');
    },{recordUndo:false});
    return;
  }
  if(action==='share-game'){openShareModal('game',id);return;}
  if(action==='share-season'){openShareModal('season',id||selectedSeason().number);return;}
  if(action==='set-theme'){
    savePrefs({theme:v});
    playUiSound('click');haptic(10);
    render();
    notify('تم تفعيل ثيم: '+getTheme(v).name);
    return;
  }
  if(action==='set-pref'){
    savePrefs({[id]:v});
    playUiSound('click');haptic(8);
    render();
    return;
  }
  if(action==='test-sound'){playUiSound('test');haptic(18);return;}
  if(action==='reset-prefs'){
    if(!window.confirm('إعادة ضبط الثيم والمظهر والصوت للإعدادات الافتراضية؟'))return;
    resetPrefs();render();notify('رجعت الإعدادات للوضع الافتراضي.');
    return;
  }
  if(action==='export-backup'){
    const raw=JSON.stringify(readState(),null,2);
    const a=document.createElement('a'),url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
    a.href=url;a.download='El-Bola-Backup-'+new Date().toISOString().slice(0,10)+'.json';
    document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    notify('اتحفظت النسخة الاحتياطية.');
    return;
  }
  if(action==='clear-cache'){
    (async()=>{
      try{
        if('caches' in window){const keys=await caches.keys();await Promise.all(keys.map(k=>caches.delete(k)));}
        if('serviceWorker' in navigator){const regs=await navigator.serviceWorker.getRegistrations();await Promise.all(regs.map(r=>r.unregister()));}
      }catch{}
      location.reload();
    })();
    return;
  }

  if(action==='pick'){
    if(!pick.includes(id) && pick.length>=4)return;
    pushUiUndo('اختيار لاعب');
    if(pick.includes(id))pick=pick.filter(x=>x!==id);else pick.push(id);
    if(!pickFriendly)pickTouched=false;
    if(pick.length===4)seatOrder=shuffled(pick);
    render({top:pick.length===4});
  }
  if(action==='repick'){pushUiUndo('تغيير اختيار اللاعبين');pick=pick.slice(0,3);seatOrder=[];pickTouched=false;render({top:true});}
  if(action==='reshuffle'){pushUiUndo('خلط المقاعد');const prior=seatOrder.join();seatOrder=shuffled(pick);if(seatOrder.join()===prior)seatOrder.push(seatOrder.shift());render();notify('اتعمل خلط جديد للمقاعد.');}
  if(action==='confirm-seats'){
    const seats=seatOrder.map(id=>id===guest.id?guestSeat(guestDraft):id),trial=pageName()==='trial';
    const parkGameId=gameToPark();
    const opts={seasons:[...pickSeasons],friendly:pickFriendly};
    transaction(s=>{startLeagueGame(s,seats,parkGameId,opts);s.active.ownerDeviceId=getDeviceId();if(trial)s.active.trial=true;},()=>navPage('calls'),{label:'بدء البُولة'});
  }
  if(action==='end-game-early' && state.active){
    const g=state.active;
    if(!g.rounds?.length){notify('لازم تعتمد راوند واحد على الأقل قبل إنهاء البولة.');return;}
    const t=totals(g),order=sortedSeats(g,t);
    const lines=order.map((sid,i)=>fmt(i+1)+'. '+playerName(sid)+': '+fmt(t[sid])).join('\n');
    if(!window.confirm('إنهاء البولة دلوقتي بعد '+fmt(g.rounds.length)+' راوند واعتماد المراكز على آخر وضع؟\n\n'+lines))return;
    gameTx(game=>endGameEarly(game),()=>{clearTransient();navPage('finish');},{label:'إنهاء البولة مبكرًا'});
    return;
  }
  if(action==='focus-seat'){
    const row=document.getElementById('call-entry-'+id);
    const choice=row?.querySelector('[data-action="pick-call"][aria-pressed="true"]')??row?.querySelector('.call-roles button');
    choice?.focus();
  }
  if(action==='pick-call'){
    const removeDash=v==='dash' && b.getAttribute('aria-pressed')==='true';
    if(!removeDash && b.getAttribute('aria-pressed')==='true')return;
    gameTx(g=>setRole(g,id,removeDash?'normal':v),null,{label:'تغيير نوع الكول'});
  }
  if(action==='pick-risk'){
    gameTx(g=>toggleRisk(g,id),null,{label:'تحديد Call Risk'});
  }
  if(action==='pick-suit'){
    if(b.getAttribute('aria-pressed')==='true')return;
    gameTx(g=>{if(g.stage==='calls' && canPickSuit(currentSpec(g),g.draft.calls[id]?.role))g.draft.calls[id].suit=v;},null,{label:'اختيار اللون'});
  }
  if(action==='pick-change-suit'){
    if(b.getAttribute('aria-pressed')==='true')return;
    gameTx(g=>{if(g.stage==='calls' && changeCaller(g)===id)g.draft.changeSuit=v;},null,{label:'اختيار لون Change'});
  }
  if(action==='avoid'){
    const selected=b.getAttribute('aria-pressed')!=='true';
    gameTx(g=>setRoundAvoid(g,id,selected),null,{label:'علامة أفويد'});
  }
  if(action==='set-bid'){haptic(6);gameTx(g=>setBid(g,id,Number(v)),null,{label:'تحديد اللمّات'});return;}
  if(action==='step-bid')gameTx(g=>stepBid(g,id,Number(v)),null,{label:'تعديل اللمّات'});
  if(action==='delete-round'){
    const targetGame=state.active?.id===id?state.active:(state.paused||[]).find(x=>x?.id===id)||(state.games||[]).find(x=>x?.id===id && !x.placementsOnly);
    const rIdx=Number(v);
    if(!targetGame || !Number.isInteger(rIdx) || rIdx<0 || rIdx>=targetGame.rounds.length)return;
    const rEntry=targetGame.rounds[rIdx];
    const rLabel=roundName(rEntry.spec,colorReplayFactor(rEntry.spec,targetGame.seats,targetGame.rounds[rIdx-1]));
    const oldTotal=targetGame.rounds.length;
    const newTotal=oldTotal-1;
    const shiftNote=rIdx<oldTotal-1
      ?('\n• الراوندات اللي بعده هتترحّل وترجع مكانها (راوند '+fmt(rIdx+2)+' هيبقى '+fmt(rIdx+1)+(oldTotal-rIdx>2?'… وراوند '+fmt(oldTotal)+' هيبقى '+fmt(newTotal):'')+').')
      :'';
    const msg='شيل راوند '+fmt(rIdx+1)+' ('+rLabel+') من البولة؟'+shiftNote+
      '\n• إجمالي الراوندات هيبقى '+fmt(newTotal)+' بدل '+fmt(oldTotal)+' وهيتعاد حساب السكور والتوتال تلقائيًا.';
    if(!window.confirm(msg))return;
    transaction(s=>{
      deleteRecordedRound(s,id,rIdx);
    },()=>{
      historyRound=Math.max(0,Math.min(rIdx,newTotal-1));
      playUiSound('click');haptic(14);
      notify('اتشال راوند '+fmt(rIdx+1)+' واترحّلت الراوندات ('+fmt(newTotal)+' راوند) واتظبّط التوتال!');
    },{label:'شيل راوند '+fmt(rIdx+1),syncRollback:true});
    return;
  }
  if(action==='jump-round'){historyRound=Number(v)||0;ledgerTab='sheet';haptic(6);render();return;}
  if(action==='analytics-tab'){analyticsTab=v;render();return;}
  if(action==='analytics-player'){analyticsPlayer=v;render();return;}
  if(action==='open-analytics'){if(id)analyticsScope=id;if(v)analyticsTab=v;navPage('analytics');return;}
  if(action==='pick-graph-game'){if(v){analyticsGraphGame=v;trendRound=null;render();}return;}
  if(action==='ledger-tab'){ledgerTab=v==='graph'?'graph':'sheet';render();return;}
  if(action==='history-kind'){historyKindFilter=v||'all';render();return;}
  if(action==='select-hub-player'){
    activePlayerId=id;playerHubTouched=true;
    try{window.history.replaceState(null,'','#players/'+playerRoute(id));}catch{}
    render();return;
  }
  if(action==='player-subtab'){playerSubTab=v||'career';render();return;}
  if(action==='trophy-view'){trophyView=v==='designs'?'designs':'progress';trophyZoomId='';render();return;}
  if(action==='select-trophy-player'){trophyPlayerId=id;trophyHubTouched=true;render();return;}
  if(action==='select-trophy-group'){trophyGroup=v||'general';render();return;}
  if(action==='select-design-group'){trophyDesignGroup=v||'general';trophyZoomId='';render();return;}
  if(action==='toggle-trophy-zoom'){trophyZoomId=trophyZoomId===id?'':id;render();return;}
  if(action==='select-archive-season'){const n=Number(v)||null;archiveSeasonNum=n;if(n)navPage('archive/'+n);else render();return;}
  if(action==='creator-format'){if(creatorDraft){creatorDraft.format=v;render();}return;}
  if(action==='creator-playmode'){if(creatorDraft){creatorDraft.playMode=v;render();}return;}
  if(action==='creator-mult'){if(creatorDraft){creatorDraft.multiplier=Number(v)||1;render();}return;}
  if(action==='open-profile-cosmetics'){profileTab='cosmetics';navPage('profile');return;}
  if(action==='auth-mode'){authMode=v==='register'?'register':'login';pinLoginBuf='';errors='';render();return;}
  if(action==='pick-login-alias'){authLoginPick=v||'';pinLoginBuf='';errors='';render();return;}
  if(action==='toggle-legacy-pass'){authLegacyPassMode=!authLegacyPassMode;pinLoginBuf='';errors='';render();return;}
  if(action==='pin-reset-setup'){pinSetupFirst='';pinSetupConfirm='';errors='';render();return;}
  if(action==='pin-fill-default'){
    if(!authLoginPick){problem('اختار اسمك الأول من الشريط فوق.');return;}
    attemptPinLogin(authLoginPick,DEFAULT_PASS_CODE);
    return;
  }
  if(action==='pin-key'){
    errors='';
    haptic(6);
    playUiSound('click');
    const applyKey=cur=>{
      if(v==='clear')return '';
      if(v==='back')return cur.slice(0,-1);
      if(/^[0-9]$/.test(v) && cur.length<4)return cur+v;
      return cur;
    };
    if(id==='login'){
      pinLoginBuf=applyKey(pinLoginBuf);
      if(pinLoginBuf.length===4){
        if(authLoginPick){attemptPinLogin(authLoginPick,pinLoginBuf);return;}
      }
      render();
      return;
    }
    if(id==='setup-first'){
      pinSetupFirst=applyKey(pinSetupFirst);
      if(pinSetupFirst.length===4){
        if(pinSetupFirst===DEFAULT_PASS_CODE){
          pinSetupFirst='';
          playUiSound('nope');
          problem('اختار PIN مختلف عن 1234 عشان تأمّن حسابك.');
          return;
        }
        pinSetupConfirm='';
      }
      render();
      return;
    }
    if(id==='setup-confirm'){
      pinSetupConfirm=applyKey(pinSetupConfirm);
      if(pinSetupConfirm.length===4){
        const curAcc=loggedInAccount();
        if(!curAcc)return;
        if(pinSetupConfirm!==pinSetupFirst){
          pinSetupConfirm='';
          playUiSound('nope');
          problem('الأربع أرقام مش مطابقين للـ PIN اللي اخترته — اكتبه تاني للتأكيد.');
          return;
        }
        completeFirstPinSetup(curAcc,pinSetupConfirm);
        return;
      }
      render();
      return;
    }
    return;
  }
  if(action==='profile-tab'){profileTab=['identity','cosmetics','security'].includes(v)?v:'identity';errors='';render();return;}
  if(action==='auth-logout'){writeLocalSession(null);pinLoginBuf='';pinSetupFirst='';pinSetupConfirm='';playerHubTouched=false;trophyHubTouched=false;analyticsPlayer='';onlinePreviewOpen=false;errors='';notify('تم تسجيل الخروج.');render();return;}
  if(action==='clear-profile-photo'){
    const acc=loggedInAccount();if(!acc)return;
    transaction(s=>{
      s.accounts??={};
      const cur=getAccount(s,acc.id);
      cur.photo='';cur.updatedAt=new Date().toISOString();
      s.accounts[acc.id]=cur;
      queueAccountSync(s,cur,cur.updatedAt);
    },()=>notify('رجعت صورة البروفايل لشكل الأنونيمس.'),{recordUndo:false});
    return;
  }
  if(action==='set-account-prop'){
    const acc=loggedInAccount();if(!acc)return;
    transaction(s=>{
      s.accounts??={};
      const cur=getAccount(s,acc.id);
      cur[id]=v;cur.updatedAt=new Date().toISOString();
      s.accounts[acc.id]=cur;
      queueAccountSync(s,cur,cur.updatedAt);
    },null,{recordUndo:false});
    return;
  }
  if(action==='reset-member-pass'){
    if(!idMap[id] || !window.confirm('إعادة الـ PIN الخاص بـ '+playerName(id)+' للوضع الافتراضي (1234)؟ هيُطلب منه يختار PIN جديد أول ما يدخل.'))return;
    transaction(s=>{
      s.accounts??={};
      const cur=getAccount(s,id);
      cur.passHash=defaultPassHashFor(id);
      cur.passwordChanged=false;
      cur.updatedAt=new Date().toISOString();
      s.accounts[id]=cur;
      queueAccountSync(s,cur,cur.updatedAt);
    },()=>notify('رجع الـ PIN الخاص بـ '+playerName(id)+' إلى 1234.'),{recordUndo:false});
    return;
  }
  if(action==='toggle-online-guest'){onlineGuestMode=!onlineGuestMode;render();return;}
  if(action==='set-online-timer'){const n=Number(v);if([10,15,20].includes(n)){onlineTimerDraft=n;render();}return;}
  if(action==='set-online-length'){if(['micro','mini','full'].includes(v)){onlineLengthDraft=v;render();}return;}
  if(action==='create-online-room'){
    const scope=v==='friendly'?'friendly':'league';
    const mySeat=currentOnlineIdentity(scope==='friendly');
    if(!mySeat){notify('سجّل دخولك الأول عشان تفتح ترابيزة أونلاين.');navPage('profile');return;}
    const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code='';
    for(let i=0;i<4;i++)code+=chars[Math.floor(Math.random()*chars.length)];
    const sNum=scope==='league'?selectedSeason()?.number??1:null;
    const chosenLength=normalizeOnlineLength(onlineLengthDraft);
    transaction(s=>{
      s.onlineRooms??={};
      const now=new Date().toISOString();
      const room={code,scope,seasonNumber:sNum,lengthMode:chosenLength,timerSec:onlineTimerDraft,hostId:mySeat.id,status:'open',seats:[mySeat,null,null,null],updatedAt:now};
      s.onlineRooms[code]=room;
      queueRoomSync(s,room,now);
    },()=>{activeRoomCode=code;liveOnlineMatch=null;onlineUserExited=false;onlinePreviewOpen=false;onlineSpectating=false;notify('اتفتحت الترابيزة · كود الروم: '+code);},{recordUndo:false});
    return;
  }
  if(action==='set-bot-speed'){
    if(['1x','2x','instant'].includes(v)){
      savePrefs({botSpeed:v});
      if(liveOnlineMatch && (activeRoomCode==='DEMO' || activeRoomCode==='DAILY' || liveOnlineMatch.withBots)){
        const raw=readLocalRawMatch(activeRoomCode);
        if(raw){raw.botSpeed=v;writeLocalRawMatch(activeRoomCode,raw);liveOnlineMatch.botSpeed=v;}
        else sendOnlineMatchAction({type:'set_bot_prefs',botSpeed:v});
      }
      render();
    }
    return;
  }
  if(action==='set-bot-difficulty'){
    if(['calm','balanced','gambler'].includes(v)){
      savePrefs({botDifficulty:v});
      render();
    }
    return;
  }
  if(action==='start-daily-challenge'){startDailyChallengeMatch();return;}
  if(action==='send-spectator-react'){
    const myIdent=currentOnlineIdentity(true);
    const sender=myIdent?.nickname||myIdent?.name||'متفرج';
    sendOnlineMatchAction({type:'spectator_react',key:String(v||''),sender});
    haptic(6);
    return;
  }
  if(action==='pick-key-round'){keyRoundStep=Math.max(0,Number(v)||0);render();return;}
  if(action==='step-key-round'){keyRoundStep=Math.max(0,keyRoundStep+(Number(v)||0));render();return;}
  if(action==='enable-notifications'){
    requestBolaNotificationPermission().then(res=>{
      if(res==='granted'){notify('اتفعلت إشعارات البولة وتذكير الـ ٧ أيام!');sendTestBolaNotification();}
      else if(res==='denied')problem('المتصفح رافض الإشعارات — افتح إعدادات الموقع في المتصفح واسمح بـ Notifications.');
      render();
    });
    return;
  }
  if(action==='test-notification'){
    sendTestBolaNotification().then(ok=>{
      if(ok)notify('اتبعث إشعار تجريبي لموبايلك!');
      else problem('فعّل سماحية الإشعارات الأول.');
    });
    return;
  }
  if(action==='open-daily-modal'){topQuickModal=topQuickModal==='daily'?'':'daily';playUiSound('click');haptic(6);render();return;}
  if(action==='open-training-modal'){topQuickModal=topQuickModal==='training'?'':'training';playUiSound('click');haptic(6);render();return;}
  if(action==='close-top-modal'){topQuickModal='';render();return;}
  if(action==='tut-open'){topQuickModal='';tutorialState={open:true,stepIdx:0,picked:''};render();return;}
  if(action==='tut-close'){tutorialState={open:false,stepIdx:0,picked:''};render();return;}
  if(action==='tut-pick-choice'){
    tutorialState={...tutorialState,picked:String(v||'')};
    const st=TUTORIAL_STEPS[tutorialState.stepIdx];
    const ch=st?.choices?.find(x=>x.id===tutorialState.picked);
    playUiSound(ch?.correct?'lock':'nope');
    haptic(ch?.correct?10:18);
    render();
    return;
  }
  if(action==='tut-next-step'){
    tutorialState={open:true,stepIdx:Math.min(TUTORIAL_STEPS.length-1,(tutorialState.stepIdx||0)+1),picked:''};
    render();
    return;
  }
  if(action==='tut-prev-step'){
    tutorialState={open:true,stepIdx:Math.max(0,(tutorialState.stepIdx||0)-1),picked:''};
    render();
    return;
  }
  if(action==='tut-finish-play'){
    tutorialState={open:false,stepIdx:0,picked:''};
    topQuickModal='';
    startPracticeDemoMatch('micro');
    return;
  }
  if(action==='start-practice-bots'){startPracticeDemoMatch();return;}
  if(action==='enter-room'){
    activeRoomCode=id;onlineSpectating=false;onlineUserExited=false;
    const r=state.onlineRooms?.[id];
    if(r?.status==='playing'){onlinePreviewOpen=true;tryLockLandscape();onlineApiPoll(id);}
    render();return;
  }
  if(action==='spectate-room'){
    activeRoomCode=id;onlineSpectating=true;onlineUserExited=false;
    const r=state.onlineRooms?.[id];
    if(r?.status==='playing'){onlinePreviewOpen=true;tryLockLandscape();onlineApiPoll(id);}
    render();return;
  }
  if(action==='resume-online-match'){
    topQuickModal='';
    const code=id||activeRoomCode||'DEMO';
    activeRoomCode=code;onlineUserExited=false;onlineSpectating=false;
    onlinePreviewOpen=true;onlineSheetOpen=false;onlineSettingsOpen=false;
    if(code==='DEMO' || code==='DAILY'){
      const raw=readLocalRawMatch(code);
      if(raw){
        tryLockLandscape();
        liveOnlineMatch=redactOnlineMatch(raw,getOnlineSeatToken());
        applyIncomingOnlineMatch(liveOnlineMatch,{forceRender:true});
        return;
      }
    }
    tryLockLandscape();
    if(pageName()==='friendly' && pageId()!=='online'){navPage('friendly/online');onlineApiPoll(code);return;}
    onlineApiPoll(code);
    render();return;
  }
  if(action==='delete-online-match'){
    const code=id||activeRoomCode;
    if(!code)return;
    if(!window.confirm('مسح البولة الأونلاين الجارية نهائيًا؟'))return;
    clearTimeout(onlineLocalWakeTimer);
    clearTimeout(onlineSweepTimer);
    closeOnlineRoomSocket();
    writeLocalRawMatch(code,null);
    if(liveOnlineMatch?.code===code)liveOnlineMatch=null;
    if(activeRoomCode===code)activeRoomCode='';
    onlinePreviewOpen=false;onlineUserExited=true;onlineSheetOpen=false;onlineSettingsOpen=false;
    tryUnlockOrientation();
    if(code==='DEMO' || code==='DAILY'){
      notify('اتمسحت بولة التدريب.');
      render();
      return;
    }
    if(hostedLeague && navigator.onLine!==false){
      fetch('./api/online',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({op:'close',code})}).catch(()=>{});
    }
    transaction(s=>{
      const r=s.onlineRooms?.[code];
      const now=new Date().toISOString();
      const closed={code,scope:r?.scope||'friendly',timerSec:r?.timerSec||15,status:'closed',seats:[null,null,null,null],updatedAt:now};
      if(s.onlineRooms)delete s.onlineRooms[code];
      queueRoomSync(s,closed,now);
    },()=>notify('اتمسحت الترابيزة الأونلاين.'),{recordUndo:false});
    return;
  }
  if(action==='exit-room'){closeOnlineRoomSocket();activeRoomCode='';liveOnlineMatch=null;onlineUserExited=true;onlineSpectating=false;onlinePreviewOpen=false;tryUnlockOrientation();render();return;}
  if(action==='copy-room-code'){
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(v).then(()=>notify('اتنسخ كود الروم: '+v),()=>notify('كود الروم: '+v));
    else notify('كود الروم: '+v);
    return;
  }
  if(action==='room-sit' || action==='room-reconfirm'){
    const idx=Number(v);
    const room=state.onlineRooms?.[activeRoomCode];if(!room || idx<0 || idx>3)return;
    const mySeat=currentOnlineIdentity(room.scope==='friendly');
    if(!mySeat){navPage('profile');return;}
    transaction(s=>{
      const r=s.onlineRooms?.[activeRoomCode];if(!r)return;
      r.seats=r.seats.map(st=>st?.id===mySeat.id?null:st);
      if(!r.seats[idx] || r.seats[idx]?.id===mySeat.id || r.seats[idx]?.kind==='bot'){
        r.seats[idx]=mySeat;
      }
      r.updatedAt=new Date().toISOString();
      queueRoomSync(s,r,r.updatedAt);
    },()=>notify('اتثبّت كرسيك على الترابيزة.'),{recordUndo:false});
    return;
  }
  if(action==='room-leave-seat'){
    const myIdent=currentOnlineIdentity(true);
    const myId=myIdent?.id;if(!myId)return;
    transaction(s=>{
      const r=s.onlineRooms?.[activeRoomCode];if(!r)return;
      r.seats=r.seats.map(st=>st?.id===myId?null:st);
      r.updatedAt=new Date().toISOString();
      queueRoomSync(s,r,r.updatedAt);
    },null,{recordUndo:false});
    return;
  }
  if(action==='room-fill-bots'){
    transaction(s=>{
      const r=s.onlineRooms?.[activeRoomCode];if(!r || r.scope!=='friendly')return;
      const usedTints=new Set(r.seats.filter(x=>x?.kind==='bot' && Number.isInteger(x.botTint)).map(x=>x.botTint));
      const usedNames=new Set(r.seats.filter(Boolean).flatMap(x=>[x.name,x.nickname]).filter(Boolean));
      const sNames=pickRandomSaidiNames(4,usedNames);
      const pool=shuffled([0,1,2,3,4,5].filter(t=>!usedTints.has(t)));
      let bNum=1, pIdx=0, sIdx=0;
      r.seats=r.seats.map(st=>{
        if(st)return st;
        const nm=sNames[sIdx++]||('بوت '+bNum);
        return {kind:'bot',id:'bot_'+(bNum++),name:nm,nickname:nm,botTint:pool[pIdx++%pool.length]??bNum};
      });
      r.updatedAt=new Date().toISOString();
      queueRoomSync(s,r,r.updatedAt);
    },()=>notify('اتكمّلت الكراسي الفاضية ببوتات.'),{recordUndo:false});
    return;
  }
  if(action==='room-remove-bot'){
    const idx=Number(v);
    transaction(s=>{
      const r=s.onlineRooms?.[activeRoomCode];if(!r || r.seats[idx]?.kind!=='bot')return;
      r.seats[idx]=null;r.updatedAt=new Date().toISOString();
      queueRoomSync(s,r,r.updatedAt);
    },null,{recordUndo:false});
    return;
  }
  if(action==='room-toggle-spectate'){onlineSpectating=!onlineSpectating;closeOnlineRoomSocket();render();return;}
  if(action==='close-room'){
    transaction(s=>{
      const r=s.onlineRooms?.[id];if(!r)return;
      const closed={...r,status:'closed',updatedAt:new Date().toISOString()};
      delete s.onlineRooms[id];
      queueRoomSync(s,closed,closed.updatedAt);
    },()=>{activeRoomCode='';liveOnlineMatch=null;onlinePreviewOpen=false;tryUnlockOrientation();notify('اتقفلت الترابيزة.');},{recordUndo:false});
    return;
  }
  if(action==='start-online-match'){
    const room=state.onlineRooms?.[activeRoomCode];
    if(!room || room.seats.some(s=>!s)){problem('لازم الـ ٤ كراسي يكتملوا الأول.');return;}
    let enriched={...room};
    if(room.scope==='league'){
      try{
        if(room.seats.some(s=>s.kind!=='member'))throw Error('مباراة الدوري لازم تكون بـ ٤ أعضاء مسجّلين.');
        const seatIds=room.seats.map(s=>s.id);
        const entry=leagueLineup(state,seatIds,{seasons:[room.seasonNumber||selectedSeason().number]});
        enriched={...enriched,...entry};
      }catch(err){problem(err.message);return;}
    }
    onlineUserExited=false;onlinePreviewOpen=true;onlineSheetOpen=false;onlineSettingsOpen=false;
    tryLockLandscape();
    onlineApiStart(enriched).then(started=>{
      transaction(s=>{
        const r=s.onlineRooms?.[room.code];
        if(r){
          r.status='playing';
          r.matchId=started.id;
          r.updatedAt=new Date().toISOString();
          queueRoomSync(s,r,r.updatedAt);
        }
      },()=>applyIncomingOnlineMatch(started,{forceRender:true}),{recordUndo:false});
    }).catch(err=>{onlinePreviewOpen=false;problem(err.message);render();});
    return;
  }
  if(action==='enter-live-match'){
    onlineUserExited=false;onlinePreviewOpen=true;onlineSheetOpen=false;onlineSettingsOpen=false;
    tryLockLandscape();
    if(activeRoomCode)onlineApiPoll(activeRoomCode);
    render();return;
  }
  if(action==='open-online-preview'){startPracticeDemoMatch();return;}
  if(action==='close-online-preview'){
    clearTimeout(onlineLocalWakeTimer);
    clearTimeout(onlineSweepTimer);
    closeOnlineRoomSocket();
    const wasDailyDone=activeRoomCode==='DAILY' && liveOnlineMatch?.stage==='done';
    if(wasDailyDone)writeLocalRawMatch('DAILY',null);
    onlineUserExited=true;
    onlinePreviewOpen=false;onlineSheetOpen=false;onlineSettingsOpen=false;
    if(activeRoomCode==='DEMO' || activeRoomCode==='DAILY'){activeRoomCode='';liveOnlineMatch=null;}
    tryUnlockOrientation();
    notify(wasDailyDone?'رجعت لقسم التدريب.':'خرجت — تقدر تكمّل من مكان ما وقفت في أي وقت.');
    render();return;
  }
  if(action==='share-room-wa'){shareRoomWhatsApp(id||v,v||'friendly');return;}
  if(action==='copy-room-link'){
    const url=buildRoomInviteUrl(id||v,v||'friendly');
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(url).then(()=>notify('اتنسخ لينك الدعوة المباشر للترابيزة!'),()=>notify(url));
    else notify(url);
    return;
  }
  if(action==='retry-join-sync'){
    pendingJoinCode=String(v||'').trim().toUpperCase();
    scheduleLeagueSync();
    render();
    return;
  }
  if(action==='toggle-online-sheet'){onlineSheetOpen=!onlineSheetOpen;render();return;}
  if(action==='close-online-sheet'){onlineSheetOpen=false;render();return;}
  if(action==='toggle-online-gear'){onlineSettingsOpen=!onlineSettingsOpen;if(onlineSettingsOpen)onlineBanterOpen=false;render();return;}
  if(action==='toggle-online-banter'){onlineBanterOpen=!onlineBanterOpen;if(onlineBanterOpen)onlineSettingsOpen=false;render();return;}
  if(action==='send-online-banter'){
    onlineBanterOpen=false;
    sendOnlineMatchAction({type:'banter',key:String(v||'')});
    render();
    return;
  }
  if(action==='toggle-mute-banter'){const curM=readPrefs().muteBanter;savePrefs({muteBanter:!curM});render();return;}
  if(action==='set-card-play-mode'){
    if(['double','swipe','single'].includes(v)){
      onlineArmedCard='';
      savePrefs({cardPlayMode:v});
      render();
    }
    return;
  }
  if(action==='toggle-quick-sort'){
    const next=!currentTableCardPrefs().sortAsc;
    savePrefs({sortAsc:next});
    const acc=loggedInAccount();
    if(acc){
      transaction(s=>{
        s.accounts??={};const curA=getAccount(s,acc.id);curA.sortAsc=next;curA.updatedAt=new Date().toISOString();
        s.accounts[acc.id]=curA;queueAccountSync(s,curA,curA.updatedAt);
      },null,{recordUndo:false});
    }else render();
    return;
  }
  if(action==='toggle-quick-fourcol'){
    const next=!currentTableCardPrefs().fourColor;
    savePrefs({fourColor:next});
    const acc=loggedInAccount();
    if(acc){
      transaction(s=>{
        s.accounts??={};const curA=getAccount(s,acc.id);curA.fourColor=next;curA.updatedAt=new Date().toISOString();
        s.accounts[acc.id]=curA;queueAccountSync(s,curA,curA.updatedAt);
      },null,{recordUndo:false});
    }else render();
    return;
  }
  if(action==='toggle-quick-numerals'){
    const next=readPrefs().numerals==='en'?'ar':'en';
    savePrefs({numerals:next});
    render();
    return;
  }
  if(action==='toggle-quick-wakelock'){
    const next=!readPrefs().wakeLock;
    savePrefs({wakeLock:next});
    syncWakeLock(next);
    render();
    return;
  }
  if(action==='toggle-force-landscape'){onlineForceLandscape=!onlineForceLandscape;render();return;}
  if(action==='toggle-quick-sound'){const cur=readPrefs().soundFx;savePrefs({soundFx:!cur});render();return;}
  if(action==='online-rematch'){
    const m=liveOnlineMatch;
    if(!m)return;
    if(m.code==='DEMO'){
      startPracticeDemoMatch();
      return;
    }
    const prevRoom=state.onlineRooms?.[m.code];
    const baseSeats=(prevRoom?.seats?.every(Boolean)?prevRoom.seats:m.seats).map(s=>({
      kind:s.kind||'member',
      id:s.id,
      name:s.name,
      nickname:s.nickname,
      ...(s.tokenCommit?{tokenCommit:s.tokenCommit}:{}),
      ...(Number.isInteger(s.botTint)?{botTint:s.botTint}:{})
    }));
    const myIdent=currentOnlineIdentity(m.scope==='friendly');
    const refreshedSeats=shuffled(baseSeats).map(s=>{
      if(myIdent && s.kind!=='bot' && s.id===myIdent.id){
        return {...s,deviceId:myIdent.deviceId,tokenCommit:myIdent.tokenCommit};
      }
      return s;
    });
    const newMatchId='online-'+String(m.code).toLowerCase()+'-'+Date.now().toString(36);
    let enrichedRoom={
      code:m.code,
      scope:m.scope||'friendly',
      seasonNumber:m.seasonNumber??null,
      lengthMode:normalizeOnlineLength(m.lengthMode),
      timerSec:m.timerSec||15,
      hostId:myIdent?.id||refreshedSeats[0]?.id,
      status:'playing',
      matchId:newMatchId,
      seats:refreshedSeats,
      updatedAt:new Date().toISOString()
    };
    if(enrichedRoom.scope==='league'){
      try{
        const entry=leagueLineup(state,refreshedSeats.map(s=>s.id),{seasons:[m.seasonNumber||selectedSeason().number]});
        enrichedRoom={...enrichedRoom,...entry};
      }catch(err){
        onlinePreviewOpen=false;
        tryUnlockOrientation();
        notify(err.message||'انتهى الدوري الحالي!');
        navPage('league');
        return;
      }
    }
    onlineApiStart(enrichedRoom).then(started=>{
      transaction(s=>{
        s.onlineRooms??={};
        const nowIso=new Date().toISOString();
        s.onlineRooms[m.code]={...enrichedRoom,matchId:started.id,updatedAt:nowIso};
        queueRoomSync(s,s.onlineRooms[m.code],nowIso);
      },()=>{
        notify('بدأت بولة جديدة بنفس القعدة مع تبديل الكراسي!');
        applyIncomingOnlineMatch(started,{forceRender:true});
      },{recordUndo:false});
    }).catch(err=>problem(err.message));
    return;
  }
  if(action==='online-pick-num'){onlineBidNum=Number(v);render();return;}
  if(action==='online-pick-suit'){onlineBidSuit=String(v||'sans');render();return;}
  if(action==='online-dash'){sendOnlineMatchAction({type:'dash',yes:v==='yes'});return;}
  if(action==='online-auction-pass'){sendOnlineMatchAction({type:'auction_bid',kind:'pass'});return;}
  if(action==='online-auction-with'){sendOnlineMatchAction({type:'auction_bid',kind:'with'});return;}
  if(action==='online-auction-hold'){sendOnlineMatchAction({type:'auction_hold'});return;}
  if(action==='online-auction-call'){playUiSound('lock');sendOnlineMatchAction({type:'auction_bid',kind:'call',bid:onlineBidNum,suit:onlineBidSuit});return;}
  if(action==='online-confirm-call'){playUiSound('lock');sendOnlineMatchAction({type:'confirm_bid',bid:onlineBidNum,suit:onlineBidSuit});return;}
  if(action==='online-pick-tricks'){sendOnlineMatchAction({type:'pick_tricks',bid:onlineBidNum});return;}
  if(action==='online-color-pick'){playUiSound('lock');sendOnlineMatchAction({type:'color_pick',bid:onlineBidNum,suit:onlineBidSuit});return;}
  if(action==='online-tap-card'){
    const cardCode=String(v||'');
    const btnEl=b.closest('.pk-card');
    const cur=liveOnlineMatch?.cur;
    const vSeat=liveOnlineMatch?.viewerSeat??-1;
    const isMyTurn=cur?.phase==='playing' && cur.turnSeat===vSeat && !cur.trickPauseUntil && !cur.restartVote && !liveOnlineMatch?.seats?.[vSeat]?.botReplaced;
    const playMode=readPrefs().cardPlayMode||'double';
    if(playMode==='swipe'){
      if(isMyTurn){
        notify('اسحب الكارت لفوق ناحية الترابيزة لرميه ↑');
        haptic(6);
      }
      return;
    }
    if(!isMyTurn)return;
    if(playMode==='single'){
      executeOnlinePlayCard(cardCode,btnEl);
      return;
    }
    // Double-Tap ('double'): 1st tap checks legality & lifts card; 2nd tap on lifted card throws it!
    if(onlineArmedCard===cardCode){
      executeOnlinePlayCard(cardCode,btnEl);
      return;
    }
    const {sortAsc}=currentTableCardPrefs();
    const myCurrent=sortHandCards(cur.myHand||[],sortAsc);
    const legal=legalCardsForHand(myCurrent,cur.trick);
    if(!legal.includes(cardCode)){
      executeOnlinePlayCard(cardCode,btnEl);
      return;
    }
    onlineArmedCard=cardCode;
    playUiSound('cardLift');
    haptic(8);
    for(const el of app.querySelectorAll('.pk-card.is-armed'))el.classList.remove('is-armed');
    if(btnEl)btnEl.classList.add('is-armed');
    return;
  }
  if(action==='online-request-restart'){onlineSettingsOpen=false;sendOnlineMatchAction({type:'request_restart'});return;}
  if(action==='online-vote-restart'){sendOnlineMatchAction({type:'vote_restart',yes:v==='yes'});return;}
  if(action==='online-vote-decision'){sendOnlineMatchAction({type:'vote_decision',choice:v});return;}
  if(action==='online-rejoin'){
    onlineSpectating=false;
    const myIdent=currentOnlineIdentity(true);
    sendOnlineMatchAction({type:'rejoin',playerId:myIdent?.id||''});
    return;
  }
  if(action==='online-takeover-seat'){
    const isLeagueMatch=liveOnlineMatch?.scope==='league';
    let myIdent=currentOnlineIdentity(!isLeagueMatch);
    if(!myIdent){
      if(isLeagueMatch){
        notify('سجّل دخولك بأكونتك الأول عشان تستلم الكرسي في بولة الدوري.');
        onlinePreviewOpen=false;
        tryUnlockOrientation();
        navPage('profile');
        return;
      }
      myIdent={kind:'guest',id:'guest:PLAYER',name:'لاعب',nickname:'PLAYER'};
    }
    onlineSpectating=false;
    const sIdx=Number(v);
    sendOnlineMatchAction({
      type:'takeover_seat',
      seatIndex:sIdx,
      targetSeatId:String(id||''),
      playerId:myIdent.id,
      name:myIdent.name,
      nickname:myIdent.nickname,
      playerKind:myIdent.kind||'member',
      allowIdleTakeover:true
    });
    return;
  }
  if(action==='online-skip-summary'){sendOnlineMatchAction({type:'skip_summary'});return;}
  if(action==='edit-player'){editingPlayerId=id;render();return;}
  if(action==='cancel-edit-player'){editingPlayerId='';render();return;}
  if(action==='remove-player'){
    if(!window.confirm('إزالة '+playerName(id)+' من قائمة اللعيبة النشطين؟ (أرقامه وبولاته القديمة هتفضل محفوظة في السجل والأرشيف)'))return;
    transaction(s=>removeRosterPlayer(s,id),()=>{editingPlayerId='';notify('اتشال '+playerName(id)+' من القائمة النشطة.');},{label:'إزالة لاعب'});
    return;
  }
  if(action==='restore-player'){
    transaction(s=>restoreRosterPlayer(s,id),()=>notify('رجع '+playerName(id)+' لقائمة اللعيبة.'),{label:'استعادة لاعب'});
    return;
  }
  if(action==='arena-options')document.querySelector('#arena-options input:not(:checked)')?.focus();
  if(action==='ledger' && state.active){historyRound=Math.max(0,state.active.rounds.length-1);navPage('ledger/'+state.active.id);}
  if(action==='current-score-row')revealCurrentScoreRow();
  if(action==='lock')gameTx(g=>lockCalls(g),()=>{playUiSound('lock');haptic(14);navPage('results');},{label:'تثبيت الكولات'});
  if(action==='reopen-calls')gameTx(g=>reopenCalls(g),()=>navPage('calls'),{label:'رجوع للكولات'});
  if(action==='outcome'&&state.active?.stage==='results'){
    if(b.getAttribute('aria-pressed')==='true')return;
    gameTx(g=>{
      if(!g.seats.includes(id) || !['win','loss'].includes(v))return;
      g.draft.results[id]={outcome:v};
      if(!canDistributeDouble(g.seats,g.draft,currentSpec(g),g.rounds))delete g.draft.doubleChoice;
      if(!replayChoices(g).length)delete g.draft.replayChoice;
    },null,{label:'تحديد نتيجة اللاعب'});
  }
  if(action==='rest-outcome'&&state.active?.stage==='results'){
    if(!['win','loss'].includes(v))return;
    gameTx(g=>{
      const unset=g.seats.filter(sid=>!['win','loss'].includes(g.draft.results[sid]?.outcome));
      if(!unset.length)return;
      if(v==='win' && !g.seats.some(sid=>g.draft.results[sid]?.outcome==='loss'))return;
      for(const sid of unset)g.draft.results[sid]={outcome:v};
      if(!canDistributeDouble(g.seats,g.draft,currentSpec(g),g.rounds))delete g.draft.doubleChoice;
      if(!replayChoices(g).length)delete g.draft.replayChoice;
    },()=>{playUiSound('click');haptic(10);},{label:v==='win'?'الباقي كسب':'الباقي خسر'});
    return;
  }
  if(action==='record'){
    const gameId=state.active?.id;
    const friendly=state.active&&(hasGuest(state.active)||state.active.exhibition);
    transaction(s=>approveRound(s),()=>{
      clearTransient();
      const doneRound=(state.active||state.games.find(g=>g.id===gameId))?.rounds?.at(-1);
      if(doneRound && isSaeeda((state.active||state.games.find(g=>g.id===gameId)).seats,doneRound))playUiSound('saeeda');
      else if(doneRound?.onlyOutcome?.type==='onlyWin')playUiSound('onlyWin');
      else playUiSound('round');
      haptic(18);
      if(state.active){
        notify('اتسجّلت نتيجة الراوند.');navPage(resume());
      } else {
        const game=state.games.find(g=>g.id===gameId);
        const winner=game?.placementWins && game.finalOrder.find(id=>Object.hasOwn(game.placementWins,id));
        notify(winner?playerName(winner)+' حسم الـ'+placementNames[game.finalOrder.indexOf(winner)]+' بعدد الراوندات.':
          friendly?'اتحفظت البُولة الودّية في السجل.':'البُولة خلصت. النقط اتضافت تلقائيًا لترتيب الدوري.');
        navPage('detail/'+gameId);
      }
      window.scrollTo(0,0);
    },{guardGame:true,label:'اعتماد نتيجة الراوند'});
  }
  if(action==='move-up'){
    const i=finishOrder.indexOf(id),{ranks}=placementDecision(state.active);
    if(i>0 && ranks[id]===ranks[finishOrder[i-1]]){
      pushUiUndo('تعديل ترتيب التعادل');
      [finishOrder[i-1],finishOrder[i]]=[finishOrder[i],finishOrder[i-1]];
      tieConfirmed=false;render();
    }
  }
  if(action==='finish'){const ranks=[...finishOrder],gameId=state.active.id,friendly=hasGuest(state.active)||state.active.exhibition;transaction(s=>finalise(s,ranks),()=>{clearTransient();notify(friendly?'اتحفظت البُولة الودّية في السجل.':'اتحفظت البُولة واتحدّث ترتيب الدوري.');navPage('detail/'+gameId);},{guardGame:true,label:'اعتماد المراكز النهائية'});}
});
app.addEventListener('change',event=>{
  const e=event.target;
  if(e.hasAttribute('data-profile-photo')){
    const file=e.files?.[0];e.value='';
    const acc=loggedInAccount();
    if(!file || !acc)return;
    compressProfileImage(file).then(dataUrl=>{
      transaction(s=>{
        s.accounts??={};
        const cur=getAccount(s,acc.id);
        cur.photo=dataUrl;cur.updatedAt=new Date().toISOString();
        s.accounts[acc.id]=cur;
        queueAccountSync(s,cur,cur.updatedAt);
      },()=>notify('اتحدّثت صورة البروفايل بنجاح!'),{recordUndo:false});
    }).catch(err=>problem(err.message));
    return;
  }
  if(e.hasAttribute('data-notif-check')){
    const prop=e.dataset.notifCheck;
    saveNotifSettings({[prop]:Boolean(e.checked)});
    render();
    return;
  }
  if(e.hasAttribute('data-account-check')){
    const prop=e.dataset.accountCheck;
    const acc=loggedInAccount();if(!acc)return;
    transaction(s=>{
      s.accounts??={};
      const cur=getAccount(s,acc.id);
      cur[prop]=e.checked;cur.updatedAt=new Date().toISOString();
      s.accounts[acc.id]=cur;
      queueAccountSync(s,cur,cur.updatedAt);
    },null,{recordUndo:false});
    return;
  }
  if(e.hasAttribute('data-mobile-import')){
    const file=e.files?.[0];if(!file)return;
    e.value='';
    file.text().then(raw=>{
      const games=readMobileTables(raw);let count=0;
      transaction(s=>{count=importMobileTables(s,games);},()=>{
        if(count){installFeedback='';notify('اتحفظت البُولات المفتوحة على الجهاز ده.');navPage('resume');}
        else notify('البُولات دي موجودة عندك بالفعل.');
      });
    }).catch(error=>{installFeedback=error.message;render();});
    return;
  }
  if(e.hasAttribute('data-pref')){
    const key=e.dataset.pref;
    savePrefs({[key]:e.checked});
    if(key==='wakeLock')syncWakeLock(e.checked && ['calls','results','ledger'].includes(pageName()));
    if(key==='soundFx' && e.checked)playUiSound('test');
    else haptic(10);
    render();
    return;
  }
  if(e.hasAttribute('data-creator')){
    const kind=e.dataset.creator;
    if(!creatorDraft)creatorDraft={name:'',format:'combo',players:players.map(p=>p.id),multiplier:1,target:state.settings.target||20};
    if(kind==='player'){
      if(e.checked){if(!creatorDraft.players.includes(e.value))creatorDraft.players.push(e.value);}
      else creatorDraft.players=creatorDraft.players.filter(x=>x!==e.value);
      render();
    }else if(kind==='mult'){
      creatorDraft.multiplier=Math.max(1,Math.min(10,Number(e.value)||1));
      render();
    }else if(kind==='target'){
      creatorDraft.target=Math.max(1,Number(e.value)||20);
      render();
    }
    return;
  }
  if(e.hasAttribute('data-tie-check')){pushUiUndo('تأكيد التعادل');tieConfirmed=e.checked;render();return;}
  const f=e.dataset.field,v=e.value,id=e.dataset.id;if(!f)return;
  if(f==='seat-player' || f==='opening-seat'){
    const order=f==='opening-seat'?seatOrder:seatEdit?.order;
    if(!order)return;
    const index=Number(e.dataset.index),other=order.indexOf(v);
    if(Number.isInteger(index) && index>=0 && index<order.length && other>=0 && other!==index){
      pushUiUndo('تبديل الكراسي');
      [order[index],order[other]]=[order[other],order[index]];
      render();
    }
    return;
  }
  if(f==='matchup-player'){
    const ids=matchupSelection();
    const selected=e.checked?[...new Set([...ids,v])].slice(0,4):ids.filter(player=>player!==v);
    const next=matchupPath(selected);
    try{window.history.replaceState(null,'',next);}catch{location.replace(next);return;}
    render();
    return;
  }
  if(f==='pick-season'){
    const num=Number(v);
    pickTouched=true;
    if(e.checked){
      pickFriendly=false;
      if(!pickSeasons.includes(num))pickSeasons.push(num);
    }else{
      pickSeasons=pickSeasons.filter(n=>n!==num);
    }
    render();return;
  }
  if(f==='pick-friendly'){
    pickTouched=true;
    pickFriendly=e.checked;
    if(pickFriendly)pickSeasons=[];
    render();return;
  }
  if(f==='analytics-matchup-player'){
    const cur=analyticsMatchups.filter(pid=>players.some(p=>p.id===pid));
    analyticsMatchups=e.checked?[...new Set([...cur,v])].slice(0,4):cur.filter(pid=>pid!==v);
    render();return;
  }
  if(f==='analytics-graph-game'){analyticsGraphGame=v;trendRound=null;render();return;}
  if(f==='analytics-scope'){analyticsScope=v;trendRound=null;render();return;}
  if(f==='analytics-call'){analyticsCallFilter=v;render();return;}
  if(f==='filter'){sessionFilter=v;render();return;}
  if(f==='call-stat-player' || f==='call-stat-type'){
    const player=document.getElementById('call-stat-player').value,type=document.getElementById('call-stat-type').value;
    const path='#league-calls'+(player||type?'/'+(player?playerRoute(player):'all'):'')+(type?'/'+type:'');
    try{window.history.replaceState(null,'',path);}catch{navPage(path.slice(1));return;}
    render();return;
  }
  if(f==='stats-scope'){trendRound=null;analyticsGraphGame=v||'__all__';analyticsTab='graphs';navPage('analytics');return;}
  if(f==='trend-round'){
    const pool=[...statisticsGames(state),state.active,...completedLeagueGames(state)].filter(Boolean);
    const game=pool.find(item=>item.id===trendGame || item.sourceGameId===trendGame);
    if(game){trendRound=Number(v);drawTrend(game,trendRound);}
    return;
  }
  if(f==='ledger-round'){historyRound=Number(v);render();return;}
  if(f==='double-choice'){gameTx(g=>{if(g.stage==='results' && canDistributeDouble(g.seats,g.draft,currentSpec(g),g.rounds)){const opts=doubleDistributionChoices(g.seats,g.draft,currentSpec(g),g.rounds);if(opts.some(o=>o.key===v))g.draft.doubleChoice=v;}},null,{label:'توزيع الدابل'});return;}
  if(f==='replay-choice'){gameTx(g=>{if(replayChoices(g).includes(v))g.draft.replayChoice=v;},null,{label:'طريقة إعادة اللون'});return;}
  if(f==='color-holder'){gameTx(g=>chooseColorRiskHolder(g,v),null,{label:'صاحب الـ٢ تريفل'});return;}
  const checked=e.checked;
  gameTx(g=>{
    const d=g.draft;
    if(g.stage!=='calls')return;
    if(f==='suit'&&canPickSuit(currentSpec(g),d.calls[id].role))d.calls[id].suit=v;
    if(f==='change-caller')setChangeCaller(g,checked?id:'');
    if(f==='change-suit'&&changeCaller(g)===id)d.changeSuit=v;
  },null,{label:f==='change-caller'?'تفعيل Change':'تعديل الكول'});
});
app.addEventListener('input',event=>{
  const e=event.target;
  if(e.hasAttribute('data-guest-name')){guestDraft=e.value;return;}
  if(e.dataset.creator==='name' && creatorDraft){creatorDraft.name=e.value;return;}
});
app.addEventListener('submit',event=>{
  event.preventDefault();const form=event.target, data=new FormData(form);
  if(form.id==='playoff-winner'){
    const id=String(data.get('champion')||'');
    const sNum=form.dataset.season?Number(form.dataset.season):selectedSeason().number;
    transaction(s=>recordPlayoffWinner(s,id,sNum),()=>{notify('اتسجّل بطل الدوري.');navPage('league');},{label:'تسجيل بطل الفاصلة'});
  }
  if(form.id==='create-season-form'){
    const draft=creatorDraft||{name:'',format:'combo',playMode:'mix',players:players.map(p=>p.id),multiplier:1,target:state.settings.target||20};
    const customName=String(data.get('customName')||draft.name||'').trim();
    const targetVal=draft.format==='target'?integer(data.get('seasonTarget')||draft.target):null;
    if(draft.format==='target' && (!targetVal || targetVal<1)){problem('اكتب هدف نقط صحيح.');return;}
    const chosenMode=draft.playMode||'mix';
    transaction(s=>{
      const created=createCustomSeason(s,{customName,format:draft.format,playMode:chosenMode,memberIds:[...draft.players],multiplier:draft.multiplier,target:targetVal});
      viewSeason=created.number;
      creatorDraft=null;
    },()=>{leagueCreatorOpen=false;leagueStartPrompt=null;notify('بدأ الدوري الجديد بنجاح!');navPage('league');},{label:'إنشاء دوري جديد'});
    return;
  }
  if(form.id==='auth-login-form'){
    attemptPinLogin(data.get('username'),data.get('password'));
    return;
  }
  if(form.id==='auth-register-form'){
    const rName=String(data.get('regName')||'').trim();
    const rAlias=String(data.get('regAlias')||'').trim().toUpperCase().replace(/[^A-Z0-9 _-]/g,'').slice(0,14);
    const rPass=normalizePinDigits(data.get('regPass')||'');
    if(!rName || !rAlias){problem('اكتب اسمك الكامل والنيك نيم.');return;}
    if(rPass!==DEFAULT_PASS_CODE){problem('اكتب الـ PIN المبدئي الديفولت (1234) وهتختار الـ PIN الخاص بيك في الخطوة الجاية فورًا.');return;}
    let createdPlayer=null;
    transaction(s=>{
      createdPlayer=addRosterPlayer(s,{name:rName,alias:rAlias});
      s.accounts??={};
      const cur=getAccount(s,createdPlayer.id);
      cur.updatedAt=new Date().toISOString();
      s.accounts[createdPlayer.id]=cur;
      queueAccountSync(s,cur,cur.updatedAt);
    },()=>{
      if(createdPlayer){
        pinSetupFirst='';pinSetupConfirm='';
        writeLocalSession({isGuest:false,id:createdPlayer.id,passHash:defaultPassHashFor(createdPlayer.id)});
        authMode='login';
        notify('اتسجّل '+rName+' (@'+rAlias+') — اختار PIN من ٤ أرقام دلوقتي.');
      }
    },{label:'تسجيل لاعب جديد',recordUndo:false});
    return;
  }
  if(form.id==='first-pass-form'){
    const acc=loggedInAccount();if(!acc)return;
    const np=normalizePinDigits(data.get('newPass')||''),cp=normalizePinDigits(data.get('confirmPass')||'');
    if(!isFourDigitPin(np)){problem('الـ PIN لازم يكون ٤ أرقام بالظبط.');return;}
    if(np!==cp){problem('تأكيد الـ PIN مش مطابق.');return;}
    completeFirstPinSetup(acc,np);
    return;
  }
  if(form.id==='profile-identity-form'){
    const acc=loggedInAccount();if(!acc)return;
    const dName=String(data.get('dispName')||'').trim();
    const dAlias=String(data.get('dispAlias')||'').trim().toUpperCase().replace(/[^A-Z0-9 _-]/g,'').slice(0,14);
    const dTitle=String(data.get('dispTitle')||'').slice(0,40);
    const dBio=String(data.get('dispBio')||'').trim().slice(0,48);
    if(!dAlias){problem('النيك نيم مطلوب عشان بتسجّل دخول بيه.');return;}
    transaction(s=>{
      updateRosterPlayer(s,acc.id,{name:dName,alias:dAlias});
      s.accounts??={};
      const cur=getAccount(s,acc.id);
      cur.title=dTitle;cur.bio=dBio;cur.updatedAt=new Date().toISOString();
      s.accounts[acc.id]=cur;
      queueAccountSync(s,cur,cur.updatedAt);
    },()=>notify('اتحفظت بيانات البروفايل!'),{recordUndo:false});
    return;
  }
  if(form.id==='profile-pass-form'){
    const acc=loggedInAccount();if(!acc)return;
    const rawOld=String(data.get('oldPass')||'');
    const normOld=normalizePinDigits(rawOld);
    const np=normalizePinDigits(data.get('newPass')||'');
    const cp=normalizePinDigits(data.get('confirmPass')||'');
    if(hashPin(normOld,'acct:'+acc.id)!==acc.passHash && hashPin(rawOld,'acct:'+acc.id)!==acc.passHash){
      problem('الـ PIN الحالي غير صحيح.');
      return;
    }
    if(!isFourDigitPin(np)){problem('الـ PIN الجديد لازم يكون ٤ أرقام بالظبط.');return;}
    if(np===DEFAULT_PASS_CODE){problem('اختار PIN جديد مختلف عن 1234.');return;}
    if(np!==cp){problem('تأكيد الـ PIN الجديد غير مطابق.');return;}
    const nextHash=hashPin(np,'acct:'+acc.id);
    transaction(s=>{
      s.accounts??={};
      const cur=getAccount(s,acc.id);
      cur.passHash=nextHash;cur.passwordChanged=true;cur.updatedAt=new Date().toISOString();
      s.accounts[acc.id]=cur;
      queueAccountSync(s,cur,cur.updatedAt);
    },()=>{
      writeLocalSession({isGuest:false,id:acc.id,passHash:nextHash});
      playUiSound('lock');
      notify('اتحدّث الـ PIN الجديد (٤ أرقام) بنجاح.');
    },{recordUndo:false});
    return;
  }
  if(form.id==='online-guest-form'){
    const gNick=String(data.get('guestNick')||'').trim();
    const gFull=String(data.get('guestFull')||'').trim();
    let entry=null;
    transaction(s=>{entry=registerGuestAlias(s,gNick,gFull);},()=>{
      if(entry){
        writeLocalSession({isGuest:true,nickname:entry.nickname,name:entry.name});
        onlineGuestMode=false;
        notify('أهلاً يا '+entry.name+' — اتسجّل اسمك في سكشن الضيوف.');
        tryAutoCompletePendingJoin();
      }
    },{recordUndo:false});
    return;
  }
  if(form.id==='join-room-code-form'){
    const code=String(data.get('roomCode')||'').trim().toUpperCase();
    const found=state.onlineRooms?.[code];
    if(!found || found.status==='closed'){problem('مفيش ترابيزة مفتوحة بالكود ده حاليًا. اتأكد من الكود أو اعمل مزامنة.');return;}
    activeRoomCode=code;onlineUserExited=false;onlineSpectating=false;
    navPage(found.scope==='friendly'?'friendly/online':'league/online');
    return;
  }
  if(form.id==='add-player-form'){
    const pname=String(data.get('pname')||'').trim(), palias=String(data.get('palias')||'').trim();
    transaction(s=>{
      const added=addRosterPlayer(s,{name:pname,alias:palias});
      if(creatorDraft && !creatorDraft.players.includes(added.id))creatorDraft.players.push(added.id);
    },()=>{notify('اتضاف '+pname+' لقائمة اللعيبة.');render();},{label:'إضافة لاعب'});
    return;
  }
  if(form.dataset.rosterEdit){
    const pid=form.dataset.rosterEdit;
    const pname=String(data.get('pname')||'').trim(), palias=String(data.get('palias')||'').trim();
    transaction(s=>{updateRosterPlayer(s,pid,{name:pname,alias:palias});editingPlayerId='';},()=>{notify('اتحفظت بيانات '+pname+'.');render();},{label:'تعديل لاعب'});
    return;
  }
  if(form.id==='settings-form'){
    const cfg=blankSettings();cfg.name=String(data.get('league')).trim();cfg.target=integer(data.get('target'));cfg.streakBonus=integer(data.get('bonus'));cfg.absence=integer(data.get('absence'));cfg.extraRounds=data.has('extra');
    if(!cfg.name||!cfg.target||cfg.target>999999||[cfg.streakBonus,cfg.absence,...cfg.awards].some(n=>n===null||Math.abs(n)>999999)){problem('راجع أرقام معطيات الدوري.');return;}
    transaction(s=>{s.settings={...s.settings,...cfg,opening:{...(s.settings?.opening||cfg.opening)},roster:s.settings?.roster};},()=>{notify('اتحفظت القوانين العامة.');navPage('league');},{label:'تعديل معطيات الدوري'});
  }
  if(form.id==='absence-form'){
    const id=data.get('absentee');if(!idMap[id]){notify('اختار اللاعب الأول.');return;}
    if(!window.confirm('تسجيل غياب '+state.settings.names[id]+' وخصم '+fmt(state.settings.absence)+' نقطة من الدوري؟'))return;
    const targetSeason=data.get('season')?Number(data.get('season')):selectedSeason().number;
    transaction(s=>{
      const season=getSeason(s,targetSeason);
      if(season?.winner && season?.ended)throw Error('الدوري ده انتهى. اختار دوري شغّال.');
      s.adjustments.push({key:uniqueId(),id,delta:-s.settings.absence,seasonNumber:season.number,at:new Date().toISOString()});
    },()=>notify('اتسجّل الغياب.'),{label:'تسجيل غياب'});
  }
});
function leagueSaveStatus(){
  if(!hostedLeague)return 'السكور محفوظ على الجهاز ده';
  if(navigator.onLine===false)return 'اللعب من غير نت. الراوندات بتتحفظ على الجهاز، وهتتزامن لما النت يرجع.';
  if(syncState==='pending')return 'النتايج محفوظة على الجهاز، ومستنية تتسجّل في الدوري. <button class="text-btn" type="button" data-action="retry-sync">مزامنة دلوقتي</button>';
  if(syncState==='offline')return 'تعذّر الاتصال بسجل الدوري. <button class="text-btn" type="button" data-action="retry-sync">حاول تاني</button>';
  if(syncState==='checking')return 'بنتصل بسجل الدوري…';
  return 'الراوندات المعتمدة ونتايج البُولات محفوظة في سجل الدوري';
}
function paintLeagueStatus(){
  const node=document.getElementById('league-save-status');
  if(node)node.innerHTML=leagueSaveStatus();
  const watch=document.getElementById('watch-status');
  if(watch)watch.textContent=watchStatus();
}
function scheduleLeagueSync(){
  if(!hostedLeague || loadError || navigator.onLine===false)return;
  if(syncRunning){syncAgain=true;return;}
  clearTimeout(syncTimer);
  syncTimer=setTimeout(refreshLeague,30);
}
async function refreshLeague(){
  if(syncRunning)return;
  const previous=syncState;
  const previouslyReady=sharedLiveReady;
  const beforeWinners=seasonWinnersSnapshot();
  let landingChanged=false;
  syncRunning=true;
  try{
    await syncLeagueResults(mutate=>{
      queue=queue.then(async()=>{
        const activeId=state.active?.id;
        state=await writeState(null,mutate,{remote:true});
        if(document.getElementById('watch-link'))landingChanged=true;
        else if(!state.active || state.active.id!==activeId || !['results','calls','ledger'].includes(pageName()))render();
      });
      // A failed sync write must not prevent the next local input from being saved.
      const result=queue;
      queue=queue.catch(()=>{});
      return result;
    });
    syncState=pendingLeagueSave(readState())?'pending':'saved';
    sharedLiveReady=navigator.onLine!==false;
  }catch{
    sharedLiveReady=false;
    syncState=pendingLeagueSave(readState())?'pending':'offline';
  }
  finally{
    syncRunning=false;paintLeagueStatus();
    if(document.getElementById('watch-link') && (landingChanged || previouslyReady!==sharedLiveReady))render();
    else if(watchRoute() && previous!==syncState && (!pageId() || document.querySelector('.watch-list .empty-block')))render();
    if(activeRoomCode && activeRoomCode!=='DEMO' && activeRoomCode!=='DAILY'){
      const rm=state?.onlineRooms?.[activeRoomCode];
      if(rm && rm.status==='open' && rm.seats?.filter(Boolean).length===4 && !notifiedFullRooms.has(activeRoomCode)){
        notifiedFullRooms.add(activeRoomCode);
        notifyRoomFullBackground(activeRoomCode,rm.scope);
      }
    }
    maybeCelebrateChampion(beforeWinners);
    if(syncAgain){syncAgain=false;scheduleLeagueSync();}
  }
}
setInterval(()=>{
  if(document.hidden)return;
  const nowServer=Date.now()+onlineClockOffset;
  for(const bub of document.querySelectorAll('[data-pk-deadline]')){
    const dl=Number(bub.dataset.pkDeadline||0);
    if(dl<=0)continue;
    const rem=Math.max(0,Math.ceil((dl-nowServer)/1000));
    bub.textContent=fmt(rem);
    bub.classList.toggle('is-urgent',rem>0 && rem<=5);
    if(bub.dataset.pkMyTurn==='1' && rem>=1 && rem<=5 && onlinePreviewOpen && !onlineUserExited && liveOnlineMatch?.cur){
      const c=liveOnlineMatch.cur;
      const tKey=liveOnlineMatch.id+':'+c.roundIndex+':'+c.phase+':'+c.trickNum+':'+(c.trick?.length||0)+':'+dl+':'+rem;
      if(tKey!==onlineLastTickKey){
        onlineLastTickKey=tKey;
        playUiSound('tick',rem);
        if(rem<=3)haptic(10);
      }
    }
  }
},250);

setInterval(()=>{
  if(document.hidden)return;
  const now=new Date().toISOString();
  for(const timer of document.querySelectorAll('time[data-running-clock]')){
    const elapsed=elapsedTime(timer.dataset.runningClock,now,Number(timer.dataset.pauseMs));
    if(elapsed!==null)timer.textContent=durationLabel(elapsed);
  }
  if(onlinePreviewOpen && !onlineUserExited && activeRoomCode){
    onlineApiPoll(activeRoomCode);
  }else if(!onlineUserExited && activeRoomCode && (activeRoomCode!=='DEMO' && activeRoomCode!=='DAILY') && state?.onlineRooms?.[activeRoomCode]?.status==='playing'){
    onlinePreviewOpen=true;
    tryLockLandscape();
    onlineApiPoll(activeRoomCode);
  }else if(onlineWs){
    closeOnlineRoomSocket();
  }
},850);

setInterval(()=>{
  if(document.hidden)return;
  if(onlineWsConnected && onlineWs && onlineWs.readyState===WebSocket.OPEN){
    const tok=onlineSpectating?'':getOnlineSeatToken();
    try{onlineWs.send(JSON.stringify({op:'ping',token:tok}));}catch{}
  }
},20000);
setInterval(()=>{if(!document.hidden)syncDailyClockFramesInDom();},15000);

(()=>{
  let dragOrigin=null, cardSwipe=null, suppressNextClick=false;
  function tableDeltas(ev,start){
    const overlay=document.getElementById('pk-live-overlay');
    const rotated=overlay?.classList.contains('force-landscape') && window.innerWidth<window.innerHeight && window.innerWidth<=920;
    return rotated
      ?{dx:ev.clientY-start.y,dy:-(ev.clientX-start.x)}
      :{dx:ev.clientX-start.x,dy:ev.clientY-start.y};
  }
  document.addEventListener('click',ev=>{
    if(suppressNextClick){
      suppressNextClick=false;
      ev.stopPropagation();
      ev.preventDefault();
    }
  },true);
  document.addEventListener('pointerdown',ev=>{
    const rootCl=document.documentElement.classList;
    if(rootCl.contains('at-table') || rootCl.contains('at-online-table'))syncWakeLock(true);
    const cardBtn=ev.target.closest('.pk-card');
    if(cardBtn && onlinePreviewOpen && !onlineUserExited){
      const mode=readPrefs().cardPlayMode||'double';
      const cur=liveOnlineMatch?.cur;
      const vSeat=liveOnlineMatch?.viewerSeat??-1;
      const isMyTurn=cur?.phase==='playing' && cur.turnSeat===vSeat && !cur.trickPauseUntil && !cur.restartVote && !liveOnlineMatch?.seats?.[vSeat]?.botReplaced;
      if(mode==='swipe' && isMyTurn){
        cardBtn.dataset.swiping='1';
        cardSwipe={x:ev.clientX,y:ev.clientY,dx:0,dy:0,raf:0,el:cardBtn,code:cardBtn.dataset.value||'',moved:false};
        return;
      }
    }
    const handle=ev.target.closest('.pk-round-cal,.pk-sheet-lip,.pk-scoresheet');
    if(!handle)return;
    if(handle.classList.contains('pk-scoresheet') && !onlineSheetOpen)return;
    dragOrigin={x:ev.clientX,y:ev.clientY,fromCal:Boolean(ev.target.closest('.pk-round-cal'))};
  },{passive:true});
  document.addEventListener('pointermove',ev=>{
    if(cardSwipe){
      const {dx,dy}=tableDeltas(ev,cardSwipe);
      cardSwipe.dx=dx;cardSwipe.dy=dy;
      if(Math.abs(dy)>5 || Math.abs(dx)>5)cardSwipe.moved=true;
      if(!cardSwipe.raf){
        cardSwipe.raf=requestAnimationFrame(()=>{
          if(!cardSwipe)return;
          cardSwipe.raf=0;
          if(cardSwipe.dy<0){
            cardSwipe.el.style.transition='none';
            cardSwipe.el.style.transform='translate3d('+(cardSwipe.dx*0.32).toFixed(1)+'px,'+Math.max(-140,cardSwipe.dy).toFixed(1)+'px,0) scale(1.035)';
          }else{
            cardSwipe.el.style.transform='';
          }
        });
      }
      return;
    }
    if(!dragOrigin)return;
    const {dy}=tableDeltas(ev,dragOrigin);
    if(!onlineSheetOpen && dy>22){
      if(dragOrigin.fromCal)suppressNextClick=true;
      dragOrigin=null;onlineSheetOpen=true;haptic(6);render();
    }else if(onlineSheetOpen && dy<-24){
      if(dragOrigin.fromCal)suppressNextClick=true;
      dragOrigin=null;onlineSheetOpen=false;haptic(5);render();
    }
  },{passive:true});
  const finishCardSwipe=ev=>{
    if(!cardSwipe)return;
    const sw=cardSwipe;
    cardSwipe=null;
    if(sw.raf)cancelAnimationFrame(sw.raf);
    delete sw.el.dataset.swiping;
    const {dx,dy}=ev?tableDeltas(ev,sw):{dx:sw.dx,dy:sw.dy};
    if(sw.moved)suppressNextClick=true;
    if(dy<=-28){
      const played=executeOnlinePlayCard(sw.code,sw.el,{dx,dy});
      if(!played){sw.el.style.transition='';sw.el.style.transform='';}
    }else{
      sw.el.style.transition='';
      sw.el.style.transform='';
    }
  };
  document.addEventListener('pointerup',ev=>{dragOrigin=null;finishCardSwipe(ev);},{passive:true});
  document.addEventListener('pointercancel',()=>{
    dragOrigin=null;
    if(cardSwipe){
      if(cardSwipe.raf)cancelAnimationFrame(cardSwipe.raf);
      delete cardSwipe.el.dataset.swiping;
      cardSwipe.el.style.transition='';cardSwipe.el.style.transform='';
      cardSwipe=null;
    }
  },{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden){
      const rootCl=document.documentElement.classList;
      if(rootCl.contains('at-table') || rootCl.contains('at-online-table'))syncWakeLock(true);
    }
  });
})();
window.addEventListener('hashchange',()=>{
  errors='';
  leagueCreatorOpen=false;leagueStartPrompt=null;friendlyStartPrompt=false;topQuickModal='';
  if(pageName()==='menu'){playerHubTouched=false;trophyHubTouched=false;}
  if(pageName()==='trial' && !state?.active){pick=[];seatOrder=[];guestDraft='';}
  render({top:true});
  if(followsLiveTables())scheduleLeagueSync();
});
window.addEventListener('storage',ev=>{if(ev.key===memoryKey){const bw=seasonWinnersSnapshot();state=readState();finishOrder=[];render();maybeCelebrateChampion(bw);if(hostedLeague && pendingLeagueSave(state))scheduleLeagueSync();}});
if(hostedLeague){
  scheduleLeagueSync();
  window.addEventListener('online',scheduleLeagueSync);
  window.addEventListener('offline',()=>{
    sharedLiveReady=false;
    if(document.getElementById('watch-link'))render();else paintLeagueStatus();
  });
  window.addEventListener('focus',scheduleLeagueSync);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)scheduleLeagueSync();});
  setInterval(()=>{if(!document.hidden && !followsLiveTables())scheduleLeagueSync();},30000);
  setInterval(()=>{if(!document.hidden && followsLiveTables())scheduleLeagueSync();},5000);
}
if(hostedLeague){
  requestMobileInstall=watchMobileInstall(window,info=>{
    installState=info;
    if(['install','menu'].includes(pageName())&&app.childElementCount)render();
  });
  if('serviceWorker' in navigator){
    const markReady=()=>{offlineReady=true;if(pageName()==='install')render();};
    navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(markReady).catch(()=>{});
  }
}
window.addEventListener('keydown',ev=>{
  if(ev.key==='Escape' && topQuickModal){topQuickModal='';render();return;}
  if((ev.ctrlKey||ev.metaKey) && !ev.shiftKey && !ev.altKey && ev.key.toLowerCase()==='z'){
    if(document.activeElement?.matches('input,textarea'))return;
    if(document.querySelector('[data-action="undo"]:not(:disabled)')){ev.preventDefault();performUndo();}
    return;
  }
  if(!ev.ctrlKey && !ev.metaKey && !ev.altKey && !document.activeElement?.matches('input,textarea,select')){
    const padEl=document.querySelector('[data-pin-pad]');
    if(padEl){
      const normK=normalizePinDigits(ev.key);
      let btnVal='';
      if(/^[0-9]$/.test(normK))btnVal=normK;
      else if(ev.key==='Backspace')btnVal='back';
      else if(ev.key==='Escape')btnVal='clear';
      if(btnVal){
        const btn=padEl.querySelector('[data-action="pin-key"][data-value="'+btnVal+'"]:not(:disabled)');
        if(btn){ev.preventDefault();btn.click();}
      }
    }
  }
});
function showEmergencyRecoveryScreen(errMsg){
  if(!app)return;
  app.innerHTML='<main class="wrap"><section class="panel" style="padding:20px;margin-top:24px;display:grid;gap:12px">'+
    '<h1>البولة · استعادة التشغيل</h1>'+
    '<p class="form-error" style="margin:0">'+esc(errMsg||'حصل خطأ غير متوقع أثناء التحميل.')+'</p>'+
    '<p style="color:var(--muted);margin:0;font-size:.9rem">اضغط تحديث الكاش لسحب آخر نسخة نظيفة من السيرفر من غير ما تخسر أي داتا محفوظة.</p>'+
    '<div class="action-bar">'+
      '<button type="button" class="btn primary" id="bola-emergency-reload">تحديث الكاش وإعادة التشغيل</button>'+
    '</div></section></main>';
  document.getElementById('bola-emergency-reload')?.addEventListener('click',async()=>{
    try{
      if('serviceWorker' in navigator){
        const regs=await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map(r=>r.unregister()));
      }
      if('caches' in window){
        const keys=await caches.keys();
        await Promise.all(keys.filter(k=>!k.includes('media')).map(k=>caches.delete(k)));
      }
    }catch{}
    location.reload();
  });
}

window.addEventListener('error',ev=>{
  if(!app?.childElementCount){
    showEmergencyRecoveryScreen(ev?.message||'خطأ في تحميل ملفات الصفحة.');
  }
});
window.addEventListener('unhandledrejection',ev=>{
  if(!app?.childElementCount){
    showEmergencyRecoveryScreen(ev?.reason?.message||String(ev?.reason||'خطأ اتصال غير متوقع.'));
  }
});

try{
  applyPrefs();
  render();
  if(!loadError){maybeCelebrateChampion();checkAndRecordAppVisit(msg=>setTimeout(()=>notify(msg),650));}
}catch(bootErr){
  showEmergencyRecoveryScreen(bootErr?.message||String(bootErr));
}
