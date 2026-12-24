import {completedLeagueGames,savedLeagueScores,hasGuest,hasInitialBots,isFillerSeat,players,isSaeeda,recordedCallTypes,fmt} from './game.mjs?v=93';
import {watchTables} from './league-sync.mjs?v=93';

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

export const chartPalette=['#efc265','#72d8d1','#d8a3f3','#95c2ff','#f0a28c','#a9d89c','#f59ec4','#c9d48b'];

function setupStatsCanvas(canvas){
  const rect=canvas.getBoundingClientRect();
  const w=Math.round(rect.width),h=Math.round(rect.height);
  if(w<10 || h<10)return null;
  const scale=Math.min(window.devicePixelRatio||1,3);
  canvas.width=Math.round(w*scale);
  canvas.height=Math.round(h*scale);
  const ctx=canvas.getContext('2d');
  if(!ctx)return null;
  ctx.scale(scale,scale);
  ctx.clearRect(0,0,w,h);
  return {ctx,w,h};
}

export function buildAnalyticsProgression(games,reportPlayers,{seasonNumber=null,includeFriendly=false,friendlyOnly=false,openingMap=null}={}){
  const awards=[3,1,0,-1];
  const activePs=reportPlayers.filter(p=>p.games>0);
  if(!activePs.length)return {labels:[],series:[],isFriendlyMode:friendlyOnly};
  const filtered=games.filter(g=>{
    if(!g || hasInitialBots(g) || !Array.isArray(g.finalOrder) || g.finalOrder.length!==4)return false;
    const isFr=hasGuest(g) || !!g.exhibition;
    if(friendlyOnly)return isFr;
    if(isFr)return includeFriendly && seasonNumber==null;
    if(seasonNumber!=null){
      const gs=Array.isArray(g.seasons)?g.seasons:[g.seasonNumber??1];
      return gs.includes(seasonNumber);
    }
    return true;
  });
  if(filtered.length<2)return {labels:[],series:[],isFriendlyMode:friendlyOnly};

  const useOpening=!friendlyOnly && !includeFriendly && (seasonNumber===1 || seasonNumber===null) && openingMap;
  const running=Object.fromEntries(activePs.map(p=>[p.id,useOpening?(Number(openingMap[p.id])||0):0]));
  const seriesMap=Object.fromEntries(activePs.map((p,i)=>[p.id,{id:p.id,color:chartPalette[i%chartPalette.length],values:[running[p.id]]}]));
  const labels=['٠'];

  filtered.forEach((g,gIdx)=>{
    const order=g.finalOrder;
    const isFr=hasGuest(g) || !!g.exhibition;
    order.forEach((pid,place)=>{
      if(!seriesMap[pid])return;
      if(!isFr && isFillerSeat(g,pid,seasonNumber??undefined))return;
      const pts=g.leagueRules?.awards?.[place]??awards[place]??0;
      running[pid]+=pts;
    });
    for(const p of activePs){
      seriesMap[p.id].values.push(running[p.id]);
    }
    labels.push(fmt(gIdx+1));
  });

  return {labels,series:Object.values(seriesMap),isFriendlyMode:friendlyOnly};
}

export function plotPointsProgression(canvas,seriesList,labels,{highlightId=''}={}){
  const env=setupStatsCanvas(canvas);
  if(!env || !seriesList.length || seriesList[0].values.length<2)return;
  const {ctx,w,h}=env;
  const count=seriesList[0].values.length;
  const left=42,right=w-14,top=16,bottom=h-26;
  let low=0,high=0;
  for(const s of seriesList)for(const v of s.values){low=Math.min(low,v);high=Math.max(high,v);}
  const span=Math.max(2,high-low);
  const rough=span/4,power=10**Math.floor(Math.log10(rough));
  const step=([1,2,5,10].find(n=>n*power>=rough)??10)*power;
  low=Math.floor(low/step)*step;
  high=Math.max(low+step,Math.ceil(high/step)*step);

  const x=i=>left+(right-left)*i/Math.max(1,count-1);
  const y=v=>bottom-(bottom-top)*(v-low)/(high-low);

  ctx.font='11px Cairo, sans-serif';
  ctx.direction='ltr';
  ctx.textAlign='right';
  ctx.textBaseline='middle';
  for(let n=low;n<=high;n+=step){
    ctx.strokeStyle=n===0?'#65786c':'#29322c';
    ctx.lineWidth=n===0?1.25:1;
    ctx.beginPath();ctx.moveTo(left,y(n));ctx.lineTo(right,y(n));ctx.stroke();
    ctx.fillStyle='#aeb9ae';
    ctx.fillText(fmt(n),left-7,y(n));
  }

  ctx.textAlign='center';
  ctx.fillStyle='#aeb9ae';
  const tickSet=new Set([0,Math.floor((count-1)/2),count-1]);
  if(count>6){
    tickSet.add(Math.floor((count-1)/4));
    tickSet.add(Math.floor(3*(count-1)/4));
  }
  for(const idx of tickSet){
    ctx.fillText(idx===0?fmt(0):fmt(idx),x(idx),h-10);
  }

  const ordered=seriesList.slice().sort((a,b)=>(a.id===highlightId?1:0)-(b.id===highlightId?1:0));
  const hasHighlight=Boolean(highlightId && seriesList.some(s=>s.id===highlightId));

  for(const s of ordered){
    const isMe=s.id===highlightId;
    ctx.save();
    ctx.strokeStyle=s.color;
    ctx.fillStyle=s.color;
    ctx.globalAlpha=hasHighlight?(isMe?1:0.5):0.92;
    ctx.lineWidth=isMe?3.3:2.1;
    ctx.lineJoin='round';
    ctx.lineCap='round';
    if(isMe){ctx.shadowColor=s.color;ctx.shadowBlur=8;}
    ctx.beginPath();
    s.values.forEach((v,j)=>j===0?ctx.moveTo(x(j),y(v)):ctx.lineTo(x(j),y(v)));
    ctx.stroke();
    const lastIdx=s.values.length-1;
    ctx.shadowBlur=0;
    ctx.beginPath();
    ctx.arc(x(lastIdx),y(s.values[lastIdx]),isMe?4.6:3.1,0,Math.PI*2);
    ctx.fill();
    ctx.restore();
  }
}

export function plotPlacementBars(canvas,rows,{nameOf,highlightId=''}={}){
  const activeRows=rows.filter(r=>r.games>0).slice(0,10);
  const env=setupStatsCanvas(canvas);
  if(!env || !activeRows.length)return;
  const {ctx,w,h}=env;
  const colors=['#efc265','#6ec9c2','#8295a8','#dc877f'];
  const labelW=Math.min(112,Math.max(76,Math.round(w*0.27)));
  const padL=10,padR=8,top=8,bottom=8;
  const barW=Math.max(50,w-labelW-padL-padR);
  const rowH=(h-top-bottom)/activeRows.length;
  const barH=Math.min(23,Math.max(13,rowH*0.58));

  ctx.textBaseline='middle';
  activeRows.forEach((r,idx)=>{
    const cy=top+rowH*idx+rowH/2;
    const by=cy-barH/2;
    const isMe=r.id===highlightId;

    ctx.direction='rtl';
    ctx.textAlign='right';
    ctx.fillStyle=isMe?'#ffd47a':'#e4e8e1';
    ctx.font=(isMe?'800 ':'600 ')+'12px Cairo, sans-serif';
    const rawName=String(nameOf?nameOf(r.id):r.id);
    const label=rawName.length>13?rawName.slice(0,12)+'…':rawName;
    ctx.fillText(label,w-padR,cy);

    let cursorX=w-labelW-padR;
    r.finishes.forEach((count,place)=>{
      if(!count)return;
      const frac=count/r.games;
      const segW=frac*barW;
      cursorX-=segW;
      ctx.fillStyle=colors[place];
      ctx.fillRect(cursorX,by,Math.max(1,segW-1),barH);
      if(frac>=0.15 && segW>=25){
        ctx.direction='ltr';
        ctx.textAlign='center';
        ctx.font='700 10.5px Cairo, sans-serif';
        ctx.fillStyle='#111613';
        ctx.fillText(fmt(Math.round(frac*100))+'٪',cursorX+segW/2,cy+0.5);
      }
    });

    if(isMe){
      ctx.strokeStyle='#ffd47a';
      ctx.lineWidth=1.3;
      ctx.strokeRect(w-labelW-padR-barW-0.5,by-0.5,barW+1,barH+1);
    }
  });
}

export function plotCallSuccessChart(canvas,breakdown){
  const env=setupStatsCanvas(canvas);
  if(!env || !breakdown.length)return;
  const {ctx,w,h}=env;
  const shortLabels={main:'Main',with:'With',super:'Super',dash:'Dash',risk:'Risk',normal:'Norm',change:'Chg'};
  const barColors={main:'#efc265',with:'#72d8d1',super:'#f0a28c',dash:'#c39cf2',risk:'#f472b6',normal:'#96b3a0',change:'#95c2ff'};

  const padL=32,padR=8,top=22,bottom=40;
  const plotW=w-padL-padR,plotH=h-top-bottom;
  const slotW=plotW/breakdown.length;
  const barW=Math.min(34,Math.max(13,slotW*0.56));

  ctx.font='10.5px Cairo, sans-serif';
  ctx.direction='ltr';
  ctx.textAlign='right';
  ctx.textBaseline='middle';
  for(const pct of [0,50,100]){
    const yy=top+plotH*(1-pct/100);
    ctx.strokeStyle=pct===0?'#556358':'#2a332d';
    ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(padL,yy);ctx.lineTo(w-padR,yy);ctx.stroke();
    ctx.fillStyle='#9aa69b';
    ctx.fillText(fmt(pct)+'٪',padL-4,yy);
  }

  breakdown.forEach((item,i)=>{
    const cx=padL+slotW*i+slotW/2;
    const rate=item.rate??0;
    const bh=item.attempts?Math.max(3,(rate/100)*plotH):0;
    const bx=cx-barW/2;
    const by=top+plotH-bh;

    ctx.fillStyle='#1e2621';
    ctx.fillRect(bx,top,barW,plotH);

    if(item.attempts){
      ctx.fillStyle=barColors[item.kind]||'#efc265';
      ctx.fillRect(bx,by,barW,bh);
      ctx.fillStyle='#f3f1e9';
      ctx.font='700 10.5px Cairo, sans-serif';
      ctx.textAlign='center';
      ctx.fillText(fmt(rate)+'٪',cx,Math.max(10,by-8));
    }else{
      ctx.fillStyle='#737d75';
      ctx.font='600 10.5px Cairo, sans-serif';
      ctx.textAlign='center';
      ctx.fillText('—',cx,top+plotH-10);
    }

    ctx.fillStyle='#d3dbd2';
    ctx.font='700 10.5px Cairo, sans-serif';
    ctx.textAlign='center';
    ctx.fillText(shortLabels[item.kind]||item.kind,cx,top+plotH+13);
    ctx.fillStyle='#8f9b90';
    ctx.font='500 10px Cairo, sans-serif';
    ctx.fillText('('+fmt(item.attempts)+')',cx,top+plotH+27);
  });
}

export function plotSuitChart(canvas,suitRows){
  const env=setupStatsCanvas(canvas);
  if(!env || !suitRows.length)return;
  const {ctx,w,h}=env;
  const suitColors={sans:'#efc265',spades:'#a9c8dd',hearts:'#ea8d83',diamonds:'#f2a57c',clubs:'#8fd1a4'};
  const labelW=72,padL=42,padR=8,top=8,bottom=8;
  const barW=Math.max(50,w-labelW-padL-padR);
  const rowH=(h-top-bottom)/suitRows.length;
  const barH=Math.min(20,Math.max(12,rowH*0.52));

  suitRows.forEach((s,idx)=>{
    const cy=top+rowH*idx+rowH/2;
    const by=cy-barH/2;

    ctx.direction='rtl';
    ctx.textAlign='right';
    ctx.textBaseline='middle';
    ctx.font='700 12.5px Cairo, sans-serif';
    ctx.fillStyle='#ecefe8';
    ctx.fillText(s.mark+' '+s.name,w-padR,cy);

    const trackX=padL;
    ctx.fillStyle='#202823';
    ctx.fillRect(trackX,by,barW,barH);

    const fillW=s.rounds?(s.winRate/100)*barW:0;
    if(fillW>0){
      ctx.fillStyle=suitColors[s.id]||'#efc265';
      ctx.fillRect(trackX+barW-fillW,by,fillW,barH);
    }

    ctx.direction='ltr';
    ctx.textAlign='left';
    ctx.font='700 11.5px Cairo, sans-serif';
    ctx.fillStyle=s.rounds?(suitColors[s.id]||'#efc265'):'#7d887f';
    ctx.fillText(s.rounds?fmt(s.winRate)+'٪':'—',6,cy);
  });
}
