import {roles,suits,hasGuest,hasInitialBots,isFillerSeat,recordedCallTypes,findOnlyOutcome,isSaeeda} from './game.mjs?v=89';

export const trophyGroups={general:'الإنجازات العامة',wins:'نجاح الكولات',losses:'فشل الكولات'};
const medals=['برونزي','فضي','ذهبي'];
const generalTrophies=[
  ['king','King Streak','كل بولة رسمية تخلّصها كينج بتتحسب مرة.',[10,50,100]],
  ['perfect','Perfect Round','اكسب ١٠ راوندات ورا بعض في بولة واحدة. كل مجموعة كاملة بتتحسب مرة.',[1,5,10]],
  ['comeback','Comeback King','تبقى الأخير بعد راوند ١٠ بفارق ١٠٠ نقطة على الأقل عن الأول، وتخلّص البولة كينج.',[1,5,10]],
  ['flawless','Flawless Būla','اكسب الراوندات الـ١٩ كلها في بولة واحدة.',[1]],
  ['allRounder','All-Rounder','اكسب مرة على الأقل بكل واحد من أنواع الكولات السبعة في نفس البولة، بما فيها Change.',[5,10,20]],
  ['trick','Trick Master','كل Only Win يتحسب مرة لما تكون الوحيد اللي كسب الراوند.',[10,50,100]],
  ['colors','Color Conqueror','اكسب الألوان الإجبارية الخمسة في نفس البولة. اللون المؤجّل يتحسب لما يتلعب.',[1,5,10]],
  ['daily','Daily Champion','اكسب التحدي اليومي بأعلى سكور بين اللي لعبوه في نفس اليوم (٥ برونزي · ١٠ فضي · ٥٠ ذهبي يفتح لقب وضهر خاص).',[5,10,50]]
];
const callTargets={normal:[50,100,200],main:[50,100,200],with:[50,100,200],risk:[15,50,100],dash:[10,50,100],change:[10,50,100],super:[25,50,100]};
const trophyCatalog=generalTrophies.map(([id,title,rule,levels])=>({id,title,rule,levels,group:'general'}));
for(const group of ['wins','losses']){
  for(const [role,levels] of Object.entries(callTargets)){
    const title=roles[role]||'Change';
    const rule=group==='wins'?'كل مرة تطلب الكول ده وتكسب الراوند.':'كل مرة تطلب الكول ده وتخسر الراوند.';
    trophyCatalog.push({id:group+'-'+role,title,rule,levels,group});
  }
}
const otherLevels=trophyCatalog.reduce((sum,t)=>sum+t.levels.length,0);
const legendary={id:'legendary',title:'Legendary Player',group:'general',rule:'اجمع كل مستويات التروفيات التانية، بما فيها البلاتيني.',levels:[otherLevels]};
export const trophyDefinitions=[...trophyCatalog.slice(0,generalTrophies.length),legendary,...trophyCatalog.slice(generalTrophies.length)];

function comebackAfterTen(rounds,seats,id){
  if(rounds.length<10 || seats.length!==4)return false;
  const scores=seats.map(()=>0);
  for(const round of rounds.slice(0,10)){
    for(const [i,seat] of seats.entries()){
      const delta=round.results?.[seat]?.delta;
      if(!Number.isFinite(delta))return false;
      scores[i]+=Math.round(delta*1000);
    }
  }
  const own=scores[seats.indexOf(id)];
  return own===Math.min(...scores) && Math.max(...scores)-own>=100000;
}

function countBola(counts,game,id,finished){
  const seats=game.seats||game.finalOrder||[];
  if(hasInitialBots(game) || hasGuest(game) || game.exhibition || !seats.includes(id) || isFillerSeat(game,id))return false;
  const king=finished && game.finalOrder[0]===id;
  if(king)counts.king++;
  const rounds=(game.rounds||[]).filter(round=>round.scoring!=='outcomes' || !isSaeeda(seats,round));
  const wonRoles=new Set(), colorsWon=new Set(), baseColorsWon=new Set();
  let streak=0, ordinaryWins=0, doubleWon=false,wonEveryRound=true;
  for(const round of rounds){
    const outcome=round.results?.[id]?.outcome;
    const win=outcome==='win';
    if(!win)wonEveryRound=false;
    streak=win?streak+1:0;
    if(streak===10){counts.perfect++;streak=0;}
    if(!win && outcome!=='loss')continue;
    const group=win?'wins':'losses';
    for(const role of recordedCallTypes(round,id)){
      counts[group+'-'+role]++;
      if(win)wonRoles.add(role);
    }
    if(!win)continue;
    const only=round.onlyOutcome??findOnlyOutcome(seats,round.results);
    if(only?.type==='onlyWin' && only.playerId===id)counts.trick++;
    const spec=round.spec;
    if(spec?.kind==='normal')ordinaryWins++;
    if(spec?.kind==='double')doubleWon=true;
    // A replay of a changed trump is still a replacement round, not an original suit win.
    if(spec?.kind==='color' && !round.change && !spec.rotationSuit && suits.some(s=>s.id===spec.suit)){
      colorsWon.add(spec.suit);
      if(!spec.saeedaReplay && !spec.deferred)baseColorsWon.add(spec.suit);
    }
  }
  if(wonRoles.size===Object.keys(callTargets).length)counts.allRounder++;
  if(colorsWon.size===suits.length)counts.colors++;
  if(king && comebackAfterTen(rounds,seats,id))counts.comeback++;
  if(finished && !game.partialRounds && wonEveryRound && ordinaryWins>=13 && doubleWon && baseColorsWon.size===5)counts.flawless=1;
  return finished && !game.rounds?.length;
}

function trophyStatus(item,value){
  const earned=item.levels.filter(target=>value>=target).length;
  const next=item.levels[earned]??null;
  const labels=item.levels.length===1?['بلاتيني']:medals;
  return {...item,value,earned,labels,next,remaining:next===null?0:next-value};
}

function allTrophyLevels(counts){
  const trophies=trophyCatalog.map(t=>trophyStatus(t,counts[t.id]));
  const completed=trophies.reduce((sum,t)=>sum+t.earned,0);
  trophies.splice(generalTrophies.length,0,trophyStatus(legendary,completed));
  return trophies;
}
export function playerTrophies(id,games,ongoing=[],withHistory=false,extraCounts=null){
  const counts=Object.fromEntries(trophyCatalog.map(t=>[t.id,0]));
  if(extraCounts && Number.isFinite(extraCounts.daily))counts.daily=Math.max(0,Math.floor(extraCounts.daily));
  const seen=new Set();
  const levels=new Map(),milestones={};
  let placementsOnly=0;
  for(const game of [...games,...ongoing]){
    if(!game || (game.id && seen.has(game.id)))continue;
    if(game.id)seen.add(game.id);
    if(countBola(counts,game,id,Array.isArray(game.finalOrder)))placementsOnly++;
    if(withHistory && game.id && !hasInitialBots(game) && !hasGuest(game) && !game.exhibition && !isFillerSeat(game,id) && (game.seats||game.finalOrder||[]).includes(id)){
      const awards=[];
      for(const t of allTrophyLevels(counts)){
        const prior=levels.get(t.id)||0;
        for(let i=prior;i<t.earned;i++)awards.push({title:t.title,group:t.group,level:t.labels[i]});
        levels.set(t.id,t.earned);
      }
      if(awards.length)milestones[game.id]=awards;
    }
  }
  const trophies=allTrophyLevels(counts);
  return {trophies,placementsOnly,unlocked:trophies.filter(t=>t.earned>0).length,milestones};
}
