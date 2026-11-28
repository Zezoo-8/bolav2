import {pauseTableClock,resumeTableClock} from './timing.mjs?v=37';
import {players,placementPoints,kingStreakTarget,completedLeagueGames,leagueRows,hasGuest,newGame} from './game.mjs?v=43';

export const currentSeason = state => state.seasons?.at(-1);
export function seasonTable(state,games=completedLeagueGames(state)){
  return currentSeason(state)?.finalTable ?? leagueRows(state,games);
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
export function titleRace(state,rows=seasonTable(state)){
  const season=currentSeason(state);
  if(!season?.race)return {phase:'open',chasing:[]};
  if(season.winner)return {phase:'won',chasing:[],winner:season.winner};
  const cap=season.race.games, bonus=state.settings.streakBonus;
  const chances=rows.map(row=>{
    const remaining=Math.max(0,cap-row.games);
    const triples=Math.floor((row.streak%kingStreakTarget+remaining)/kingStreakTarget);
    return {id:row.id,points:row.points,games:row.games,remaining,
      maximum:row.points+remaining*placementPoints[0]+triples*bonus};
  });
  // Someone with games in hand can still lose a point per game. A provisional lead may shrink.
  const benchmark=Math.max(...chances.map(row=>row.points+row.remaining*placementPoints[3]));
  const chasing=chances.filter(row=>row.remaining>0 && row.maximum>=benchmark);
  const leaders=rows.filter(row=>row.points===rows[0].points).map(row=>row.id);
  const phase=chasing.length?'catchup':leaders.length===1?'decided':'tie';
  const decider=phase==='tie'?state.games.slice().reverse().find(g=>g.seasonNumber===season.number && g.titlePlayoff &&
    !hasGuest(g) && !g.exhibition && leaders.length===g.titlePlayoff.length &&
    leaders.every(id=>g.titlePlayoff.includes(id) && g.finalOrder?.includes(id))):null;
  return {phase,chasing,leaders,benchmark,decider};
}
export function syncChampionship(state,at){
  const legacy=!state.seasons;
  state.seasons??=[{number:1}];
  const season=currentSeason(state);
  if(season.winner)return;
  const rows=seasonTable(state);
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
  if(race.phase==='won')throw Error('الدوري اتحسم. ابدأ دوري جديد من صفحة الترتيب أو اختار ضيف لبُولة ودّية.');
  if(race.phase==='tie'){
    if(!race.leaders.every(id=>seats.includes(id)))throw Error('اختار كل المتعادلين على الدوري في البُولة الفاصلة.');
    return {seasonNumber:number,titlePlayoff:[...race.leaders],leaguePlayers:[]};
  }
  if(race.phase==='catchup'){
    if(seats.includes(season.race.first))throw Error('اللي وصل لهدف الدوري موقف لعب رسمي لحد الحسم.');
    const eligible=race.chasing.filter(row=>seats.includes(row.id)).map(row=>row.id);
    if(!eligible.length)throw Error('اختار لاعب على الأقل عنده بُولة مؤجّلة ومنافس على الدوري.');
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
  if(game.exhibition || game.seasonNumber!==(season?.number??1) || race.phase==='won'){
    game.exhibition=true;game.leaguePlayers=[];return;
  }
  if(race.phase==='catchup'){
    const previous=game.leaguePlayers||game.seats;
    game.leaguePlayers=race.chasing.filter(row=>previous.includes(row.id)).map(row=>row.id);
    if(!game.leaguePlayers.length)game.exhibition=true;
  }else if(race.phase==='tie' && (!game.titlePlayoff || !race.leaders.every(id=>game.titlePlayoff.includes(id)))){
    game.exhibition=true;game.leaguePlayers=[];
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
export function followingSeason(state){
  const previous=currentSeason(state);
  if(!previous?.winner)throw Error('لازم الدوري الحالي يتحسم الأول.');
  state.seasons.push({number:previous.number+1});
  state.settings.opening=Object.fromEntries(players.map(p=>[p.id,0]));
}
