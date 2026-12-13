import {pauseTableClock,resumeTableClock} from './timing.mjs?v=37';
import {players,placementPoints,kingStreakTarget,completedLeagueGames,leagueRows,hasGuest,newGame,fmt} from './game.mjs?v=52';

export const currentSeason = state => state.seasons?.at(-1);
export function seasonTable(state,games){
  const season=currentSeason(state);
  if(!games && season?.ended && season.finalTable)return season.finalTable;
  return leagueRows(state,games??completedLeagueGames(state));
}
export function titleCount(state,id){
  return (state.seasons||[]).filter(season=>season.winner===id).length;
}
function makeRace(rows,target){
  const leaders=rows.filter(row=>row.points===rows[0].points);
  if(leaders[0].points<target || !rows.some(row=>row.games))return null;
  const first=leaders.reduce((a,b)=>b.games>a.games?b:a);
  return {first:first.id, games:first.games, target};
}
function scoreDistribution(points,streak,remaining,bonus){
  const step=1/placementPoints.length, target=kingStreakTarget;
  let states=new Map([[points+':'+(streak%target),1]]);
  for(let game=0;game<remaining;game++){
    const next=new Map();
    for(const [key,prob] of states){
      const sep=key.indexOf(':');
      const pts=Number(key.slice(0,sep));
      const run=Number(key.slice(sep+1));
      for(let place=0;place<placementPoints.length;place++){
        const nextRun=place===0?run+1:0;
        const extra=place===0 && nextRun%target===0?bonus:0;
        const nextKey=(pts+placementPoints[place]+extra)+':'+(nextRun%target);
        next.set(nextKey,(next.get(nextKey)||0)+prob*step);
      }
    }
    states=next;
  }
  const totals=new Map();
  for(const [key,prob] of states){
    const pts=Number(key.slice(0,key.indexOf(':')));
    totals.set(pts,(totals.get(pts)||0)+prob);
  }
  const entries=[...totals.entries()].sort((a,b)=>a[0]-b[0]);
  const below=new Map();
  let acc=0;
  for(const [pts,prob] of entries){below.set(pts,acc);acc+=prob;}
  return {entries,totals,below};
}
function probBelow(dist,score){
  if(dist.below.has(score))return dist.below.get(score);
  const {entries}=dist;
  if(!entries.length || score<=entries[0][0])return 0;
  if(score>entries[entries.length-1][0])return 1;
  let lo=0, hi=entries.length-1;
  while(lo<hi){
    const mid=(lo+hi)>>1;
    if(entries[mid][0]<score)lo=mid+1;
    else hi=mid;
  }
  return dist.below.get(entries[lo][0]);
}
function titleWinProbabilities(contenders,bonus){
  const n=contenders.length;
  if(!n)return new Map();
  if(n===1)return new Map([[contenders[0].id,1]]);
  const dists=contenders.map(row=>scoreDistribution(row.points,row.streak,row.remaining,bonus));
  const probs=new Map();
  for(let i=0;i<n;i++){
    let win=0;
    for(const [score,pScore] of dists[i].entries){
      let ties=[1], dead=false;
      for(let j=0;j<n;j++){
        if(i===j)continue;
        const less=probBelow(dists[j],score);
        const equal=dists[j].totals.get(score)||0;
        if(less===0 && equal===0){dead=true;break;}
        const next=new Array(ties.length+(equal>0?1:0)).fill(0);
        for(let t=0;t<ties.length;t++){
          if(less>0)next[t]+=ties[t]*less;
          if(equal>0)next[t+1]+=ties[t]*equal;
        }
        ties=next;
      }
      if(dead)continue;
      let share=0;
      for(let t=0;t<ties.length;t++)share+=ties[t]/(t+1);
      win+=pScore*share;
    }
    probs.set(contenders[i].id,win);
  }
  return probs;
}
export function titleRace(state,rows=seasonTable(state)){
  const season=currentSeason(state);
  if(!season?.race)return {phase:'open',ended:false,cap:null,chasing:[],underCap:[],contenders:[],probabilities:new Map()};
  const cap=season.race.games, bonus=Number(state.settings.streakBonus||0);
  const chances=rows.map(row=>{
    const remaining=Math.max(0,cap-row.games);
    const streak=row.streak??0;
    const triples=Math.floor((streak%kingStreakTarget+remaining)/kingStreakTarget);
    return {id:row.id,points:row.points,games:row.games,streak,remaining,
      isFirst:row.id===season.race.first,
      maximum:row.points+remaining*placementPoints[0]+triples*bonus};
  });
  const ended=Boolean(season.winner && season.ended);
  const underCap=ended?[]:chances.filter(row=>row.remaining>0);
  if(season.winner)return {phase:'won',ended,cap,chasing:[],underCap,contenders:[],probabilities:new Map([[season.winner,1]]),winner:season.winner};
  // Someone with games in hand can still lose a point per game. A provisional lead may shrink.
  const benchmark=Math.max(...chances.map(row=>row.points+row.remaining*placementPoints[3]));
  const chasing=chances.filter(row=>row.remaining>0 && row.maximum>=benchmark);
  const alive=chances.filter(row=>row.maximum>=benchmark);
  const probabilities=titleWinProbabilities(alive,bonus);
  const contenders=chances
    .filter(row=>row.isFirst || row.maximum>=benchmark)
    .map(row=>({...row,probability:probabilities.get(row.id)??0}))
    .sort((a,b)=>b.probability-a.probability || b.points-a.points || b.maximum-a.maximum);
  const leaders=rows.filter(row=>row.points===rows[0].points).map(row=>row.id);
  const phase=chasing.length?'catchup':leaders.length===1?'decided':'tie';
  const decider=phase==='tie'?state.games.slice().reverse().find(g=>g.seasonNumber===season.number && g.titlePlayoff &&
    !hasGuest(g) && !g.exhibition && leaders.length===g.titlePlayoff.length &&
    leaders.every(id=>g.titlePlayoff.includes(id) && g.finalOrder?.includes(id))):null;
  return {phase,ended:false,cap,chasing,underCap,contenders,probabilities,leaders,benchmark,decider};
}
export function syncChampionship(state,at){
  const legacy=!state.seasons;
  state.seasons??=[{number:1}];
  const season=currentSeason(state);
  if(season.winner && season.ended){
    if(!season.finalTable)season.finalTable=leagueRows(state,completedLeagueGames(state));
    return;
  }
  const rows=leagueRows(state,completedLeagueGames(state));
  if(season.winner){
    season.finalTable=rows;
    return;
  }
  if(!season.race){
    let race=makeRace(rows,state.settings.target);
    if(!race)return;
    // Previous versions saved match results without the moment the title chase began.
    if(legacy){
      const games=completedLeagueGames(state).filter(g=>g.finalOrder?.length===4 && !hasGuest(g));
      for(let i=0;i<games.length;i++){
        const end=games[i].finishedAt;
        const adjustments=state.adjustments.filter(a=>!end || !a.at || Date.parse(a.at)<=Date.parse(end));
        const atGame=leagueRows({...state,adjustments},games.slice(0,i+1));
        const first=makeRace(atGame,state.settings.target);
        if(first){race=first;break;}
      }
    }
    season.race=race;
  }
  const status=titleRace(state,rows);
  let winner=status.phase==='decided'?status.leaders[0]:null;
  if(status.decider && status.leaders.includes(status.decider.finalOrder[0])){
    winner=status.decider.finalOrder[0];
    season.deciderId=status.decider.id;
  }
  if(status.phase==='tie' && status.leaders.includes(season.playoffWinner))winner=season.playoffWinner;
  if(winner){
    season.winner=winner;
    season.finalTable=rows;
    season.name=state.settings.name;
    if(at)season.wonAt=at;
  }
}
export function recordPlayoffWinner(state,id){
  const race=titleRace(state),season=currentSeason(state);
  if(race.phase!=='tie' || !race.leaders.includes(id) || (!race.decider && race.leaders.length<=4))
    throw Error('اختار بطل الفاصلة من المتعادلين بعد ما تخلص.');
  season.playoffWinner=id;
  if(race.decider)season.deciderId=race.decider.id;
}
export function leagueLineup(state,seats){
  const season=currentSeason(state),number=season?.number??1;
  if(hasGuest({seats}))return {seasonNumber:number};
  const race=titleRace(state);
  const eligible=race.underCap.filter(row=>seats.includes(row.id)).map(row=>row.id);
  if(race.phase==='won'){
    if(race.ended)throw Error('الدوري الحالي انتهى واتقفل ترتيبه. ابدأ دوري جديد من صفحة الترتيب أو اختار ضيف لبُولة ودّية.');
    if(eligible.length)return {seasonNumber:number,leaguePlayers:eligible};
    throw Error('الكل كمّل '+fmt(race.cap)+' بولة والدوري اتحسم. ابدأ دوري جديد من صفحة الترتيب أو اختار ضيف لبُولة ودّية.');
  }
  if(race.phase==='tie'){
    if(race.leaders.every(id=>seats.includes(id))){
      return {seasonNumber:number,titlePlayoff:[...race.leaders],leaguePlayers:eligible};
    }
    if(eligible.length)return {seasonNumber:number,leaguePlayers:eligible};
    throw Error('اختار كل المتعادلين على الدوري في البُولة الفاصلة.');
  }
  if(race.phase==='catchup'){
    if(!eligible.length)throw Error('الأربعة كمّلوا الحد الأقصى ('+fmt(race.cap)+' بولة). اختار لاعب على الأقل لسه ما كمّلش العدد.');
    return {seasonNumber:number,leaguePlayers:eligible};
  }
  return {seasonNumber:number};
}
export function parkActiveTable(state,at=new Date().toISOString()){
  if(!state.active)return;
  pauseTableClock(state.active,at);
  state.paused.push(state.active);
  state.active=null;
}
export function startLeagueGame(state,seats,parkGameId=null){
  if((state.active?.id??null)!==parkGameId)throw Error('البُولة المفتوحة اتغيّرت. ارجع للقائمة واختار البُولة من جديد.');
  const entry=leagueLineup(state,seats);
  const next=Object.assign(newGame(seats,state.settings),entry);
  parkActiveTable(state,next.startedAt);
  state.active=next;
}
export function resumeLeagueGame(state,game){
  if(hasGuest(game))return;
  const season=currentSeason(state),race=titleRace(state);
  game.seasonNumber??=1;
  if(game.exhibition || game.seasonNumber!==(season?.number??1) || (season?.winner && season?.ended)){
    game.exhibition=true;game.leaguePlayers=[];return;
  }
  const previous=game.leaguePlayers||game.seats;
  const eligible=race.underCap.filter(row=>previous.includes(row.id)).map(row=>row.id);
  if(race.phase==='won' || race.phase==='catchup'){
    game.leaguePlayers=eligible;
    if(!game.leaguePlayers.length)game.exhibition=true;
  }else if(race.phase==='tie'){
    const isPlayoff=Array.isArray(game.titlePlayoff) && game.titlePlayoff.length>0 && race.leaders.every(id=>game.titlePlayoff.includes(id));
    if(isPlayoff){
      game.leaguePlayers=race.underCap.filter(row=>!game.titlePlayoff.includes(row.id) && game.seats.includes(row.id)).map(row=>row.id);
    }else{
      game.leaguePlayers=eligible;
      if(!game.leaguePlayers.length)game.exhibition=true;
    }
  }
}
export function continueSavedGame(state,id,parkGameId=null){
  if(state.active?.id===id)return;
  if((state.active?.id??null)!==parkGameId)throw Error('البُولة المفتوحة اتغيّرت. راجع البُولات المحفوظة.');
  const index=state.paused.findIndex(game=>game.id===id);
  if(index<0)throw Error('البُولة دي مبقتش في البُولات المحفوظة.');
  const game=state.paused[index];
  resumeLeagueGame(state,game);
  state.paused.splice(index,1);
  const at=new Date().toISOString();
  parkActiveTable(state,at);
  resumeTableClock(game,at);
  state.active=game;
}
export function endCurrentSeason(state,at=new Date().toISOString()){
  const season=currentSeason(state);
  if(!season?.winner)throw Error('لازم المركز الأول يتحسم قبل إنهاء الدوري.');
  if(season.ended)return;
  season.finalTable=leagueRows(state,completedLeagueGames(state));
  season.ended=true;
  season.endedAt=at;
  for(const game of [...(state.paused||[]),state.active]){
    if(game && !hasGuest(game) && (game.seasonNumber??1)===season.number){
      game.exhibition=true;
      game.leaguePlayers=[];
    }
  }
}
export function followingSeason(state){
  const previous=currentSeason(state);
  if(!previous?.winner)throw Error('لازم الدوري الحالي يتحسم الأول.');
  if(!previous.ended || !previous.finalTable)previous.finalTable=leagueRows(state,completedLeagueGames(state));
  previous.ended=true;
  state.seasons.push({number:previous.number+1});
  state.settings.opening=Object.fromEntries(players.map(p=>[p.id,0]));
}
