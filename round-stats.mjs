import {completedLeagueGames,savedLeagueScores,hasGuest,hasInitialBots,isFillerSeat,players,isSaeeda,recordedCallTypes,fmt} from './game.mjs?v=88';
import {watchTables} from './league-sync.mjs?v=88';

// The shared feed may contain the same score sheet as the phone recording it.
export function statisticsGames(state){
  const completed=completedLeagueGames(state),seen=new Set();
  const games=[];
  for(const g of [...completed,...watchTables(state),state.active,...state.paused]){
    if(!g || hasInitialBots(g) || seen.has(g.id) || seen.has(g.sourceGameId))continue;
    seen.add(g.id);
    if(g.sourceGameId)seen.add(g.sourceGameId);
    games.push(g);
  }
  const date=g=>Date.parse(g.startedAt||g.finishedAt||g.recordedAt)||0;
  return games.sort((a,b)=>date(b)-date(a));
}

export const callStatKinds=['main','with','super','dash','risk','normal','change'];
const emptyRoleCounts=()=>Object.fromEntries(callStatKinds.map(role=>[role,0]));
function playerRoundStats(id){
  return {id,led:0,notLed:0,wins:0,losses:0,roles:emptyRoleCounts(),winsByRole:emptyRoleCounts()};
}
export function leagueCallStatistics(state){
  const {games,ongoing}=savedLeagueScores(state);
  return roundStatistics([...games,...ongoing].filter(g=>!hasInitialBots(g)),{league:true});
}
export function roundStatistics(games,{league=false,excludeFillers=league}={}){
  const byPlayer=new Map(league?players.map(({id})=>[id,playerRoundStats(id)]):[]);
  let counted=0,scratched=0;
  for(const g of games){
    if(!g.seats || g.placementsOnly || (league && (hasGuest(g) || g.exhibition)))continue;
    const members=excludeFillers?g.seats.filter(id=>!isFillerSeat(g,id)):g.seats;
    if(!members.length)continue;
    for(const id of members)if(!byPlayer.has(id))byPlayer.set(id,playerRoundStats(id));
    for(const round of g.rounds??[]){
      if(isSaeeda(g.seats,round)){scratched++;continue;}
      counted++;
      for(const id of members){
        const row=byPlayer.get(id),types=recordedCallTypes(round,id);
        const called=types.some(type=>type!=='normal'),won=round.results[id].outcome==='win';
        row[called?'led':'notLed']++;
        row[won?'wins':'losses']++;
        for(const type of types){
          row.roles[type]++;
          if(won)row.winsByRole[type]++;
        }
      }
    }
  }
  return {rows:[...byPlayer.values()].map(row=>({...row,risk:row.roles.risk})),counted,scratched};
}

export const trendColors=['#f4c86c','#72d8d1','#d8a3f3','#95c2ff'];
export function plotScoreTrend(canvas,series,roundIndex){
  const rect=canvas.getBoundingClientRect(),w=Math.round(rect.width),h=Math.round(rect.height);
  if(w<1 || h<1 || !series.length)return;
  const scale=Math.min(window.devicePixelRatio||1,3);
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  const ctx=canvas.getContext('2d');if(!ctx)return;
  ctx.scale(scale,scale);
  const last=series[0].length-1,left=48,right=w-12,top=12,bottom=h-24;
  let low=0,high=0;
  for(const values of series)for(const n of values){low=Math.min(low,n);high=Math.max(high,n);}
  const rough=Math.max(1,(high-low)/4),power=10**Math.floor(Math.log10(rough));
  const step=([1,2,5,10].find(n=>n*power>=rough)??10)*power;
  low=Math.floor(low/step)*step;high=Math.max(low+step,Math.ceil(high/step)*step);
  const x=i=>left+(right-left)*i/Math.max(1,last),y=n=>bottom-(bottom-top)*(n-low)/(high-low);
  ctx.font='12px Cairo, sans-serif';ctx.direction='ltr';ctx.textAlign='right';ctx.textBaseline='middle';
  for(let n=low;n<=high;n+=step){
    ctx.strokeStyle=n===0?'#68796f':'#344038';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(left,y(n));ctx.lineTo(right,y(n));ctx.stroke();
    ctx.fillStyle='#cad4c9';ctx.fillText(fmt(n),left-7,y(n));
  }
  ctx.fillStyle='#cad4c9';ctx.textAlign='center';
  for(const i of new Set([0,Math.round(last/2),last]))ctx.fillText(fmt(i),x(i),h-9);
  ctx.strokeStyle='#89998c';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(x(roundIndex),top);ctx.lineTo(x(roundIndex),bottom);ctx.stroke();ctx.setLineDash([]);
  series.forEach((values,i)=>{
    ctx.strokeStyle=trendColors[i];ctx.fillStyle=trendColors[i];ctx.lineWidth=2.5;ctx.lineJoin='round';
    ctx.beginPath();values.forEach((v,j)=>j===0?ctx.moveTo(x(j),y(v)):ctx.lineTo(x(j),y(v)));ctx.stroke();
    ctx.beginPath();ctx.arc(x(roundIndex),y(values[roundIndex]),3.5,0,Math.PI*2);ctx.fill();
  });
}
