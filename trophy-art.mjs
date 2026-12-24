import {trophyDefinitions,trophyGroups} from './trophies.mjs?v=87';

export const artGroups={...trophyGroups,league:'ألقاب الدوري'};
export const trophyStyles=[
  {id:'enamel',label:'معدن ومينا'},
  {id:'ink',label:'حبر الكوتشينة'},
  {id:'neon',label:'نيون السهرة'}
];
const leagueHonours=[
  {id:'threeKings',title:'Three Kings',group:'league',rule:'٣ كينجات ورا بعض في البُولات الرسمية اللي لعبها نفس اللاعب.'},
  {id:'leagueChampion',title:'League Champion',group:'league',rule:'كل دوري تكسبه يزوّد نجمة فوق كارتك. المثال هنا لبطولتين.'}
];
// Each slot has the same position on all three artwork sheets.
const artCaptions={
  king:['تاج السبيت','تلات ورقات كينج','عرش الكينج'],
  perfect:['الآس في نص الهدف','حلقة العشرة','عشرة بلفة واحدة'],
  comeback:['التاج بيقوم','إيد بتنهّض الكينج','طائر الفينيق'],
  flawless:['كارت الألماس','الكينج رقم ١٩','ماسة الـ١٩'],
  allRounder:['وردة الكولات','مروحة الورق','عجلة الكولات'],
  trick:['إيد بتلمّ الورق','آس فوق تلات ورقات','قبعة الساحر'],
  colors:['وردة الألوان','مروحة الألوان الخمسة','قوس الألوان'],
  daily:['شمس التحدي','تاج اليوم','نجمة الـ ٥٠ يوم'],
  legendary:['خاتم الترابيزة','الكينج وإكليل الغار','ملك النيون'],
  'wins-normal':['التريفل','لمسة الواثق','الكارت في مكانه'],
  'wins-main':['الآس المتصدّر','أول ورقة على الترابيزة','مايك المين'],
  'wins-with':['نصّين قلب','إيدين وقلب واحد','قطعتين راكبين'],
  'wins-risk':['الميزان المظبوط','الماشي على الحبل','سهم في الهدف'],
  'wins-dash':['صفر معدن','إيد فاضية','صندوق اللمّات الفاضي'],
  'wins-change':['كارت بيلفّ','تبديل بالإيد','تحويلة اللون'],
  'wins-super':['سبيت طالع','ألعاب نارية من الورق','صاروخ الكوتشينة'],
  'losses-normal':['رمز واقع من الكارت','ورقة فلتت','كارت فوّت مكانه'],
  'losses-main':['آس بتاج مائل','كارت وقع من الترابيزة','مايك مفصول'],
  'losses-with':['قلب مكسور','إيدين مفترقين','قطعتين مفكوكين'],
  'losses-risk':['الميزان المايل','الحبل المقطوع','سهم برّه الهدف'],
  'losses-dash':['صفر مكسور','ورقة في الإيد الفاضية','ورقة في الصندوق'],
  'losses-change':['مفصلة الكارت','ورقة فلتت في التبديل','تحويلة مفصولة'],
  'losses-super':['سبيت نازل','بيت الورق بيقع','صاروخ نازل'],
  threeKings:['سلسلة تلات تيجان','تلات ملوك','تلات تيجان منوّرين'],
  leagueChampion:['نجوم دهبي بارزة','نجوم بالحبر الأحمر','نجوم نيون دهبي']
};

const artDefinitions=new Map([...trophyDefinitions,...leagueHonours].map(item=>[item.id,item]));
export const trophyArtItems=Object.entries(artCaptions).map(([id,captions],idx)=>{
  const slot=id==='daily'?0:(idx>7 && id!=='daily' && idx<=25 ? idx-1 : Math.min(24,idx));
  const {title,group,rule}=artDefinitions.get(id);
  return {id,title,group,rule,slot,captions};
});
const artById=new Map(trophyArtItems.map(item=>[item.id,item]));
export function artItem(id){return artById.get(id);}
export function selectedTrophyStyle(state,id){
  const saved=state.trophyStyles?.[id];
  return artById.has(id)&&trophyStyles.some(style=>style.id===saved)?saved:null;
}
export function chooseTrophyStyle(state,id,style){
  if(!artById.has(id)||!trophyStyles.some(item=>item.id===style))throw Error('اختار رسمة من التلاتة للتروفي ده.');
  state.trophyStyles??={};
  state.trophyStyles[id]=style;
}
