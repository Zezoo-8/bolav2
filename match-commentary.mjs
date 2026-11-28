import {fmt,findOnlyOutcome,isSaeeda,recordedCallTypes} from './game.mjs?v=48';

const studioArchive={
  'a17a5a2c-b38a-48e0-98da-6accc9c7aafa':{
    zezo:[
      'في راوند ١٢ زيزو طلب خمسة وجابهم لوحده. التلاتة بيرفعوا إيدهم تسلّل، وهو راجع يسنتر ومعاه ٣٥ نقطة.',
      'دخل الدابل ورا أحمد بأربع نقط، وخرج قدّامه بأربعة وتمانين. ده ريسك بـ٤٦ نقطة يستاهل ياخد كورة الماتش تحت باطه.'
    ],
    afify:[
      'عفيفي طلب تمنية في التاني فدفع ٣٢، وطلب صفر في الدابل فقبض ٦٦. أخيرًا لقينا مهاجم سعره يعلى لما يسيب الكورة تعدّي.',
      'في السادس والتاسع قال «هاتوا ستة»، وفي الاتنين رجع بـ٢٦ نقطة. لو أنا مدربه أطبع له رقم ٦ على الضهر وأسيبه يلعب.'
    ],
    awas:[
      'القواس في الدابل كسب ٤٨ بالـWith، وأحمد صاحب الـMain دفع ٤٢. أول هجمة صاحب الأسيست يقبض وصاحب الشوطة يدفع إيجار الملعب!',
      'دخل الألوان ومعاه ٩٧ نقطة وخرج منها بـ٨١. خمس ألوان يا قواس، ولا واحد فيهم فتح لك الإشارة!'
    ],
    dola:[
      'في الخامس والسابع والعاشر، كل ما أحمد مسك الـMain سجّل. بعد راوند ١٣ كان الأول بـ١٣٨، ودي كانت اللحظة المناسبة جدًا يفتكر إن عنده مشوار.',
      'من الدابل للتريفل ست راوندات وست خساير. الكرسي اللي كان متصدّر وصل للكوز برحلة مباشرة من غير ولا محطة.'
    ]
  },
  '911a521f-c9ee-40cf-a97c-d1de4f5b0d94':{
    touka:[
      'البيه دخل راوند ٨ ومعاه نقطة يتيمة، طلب خمسة وطلع الوحيد اللي كسب. في هجمة واحدة بقى معاه ٣٦، لسه المعلّق بيدوّر على ورقة التشكيل.',
      'في التريفل الأخير طلب سبعة وجاب السبعة وقفّل على ٢٠٣. كان ممكن يكتفي بالكاس، بس الظاهر إنه كان عايز جون يتذاع في التتر كمان.'
    ],
    boda:[
      'عبدالوهاب طلب صفر عادي في التاني وكسب عشرة. الراجل ساب الكورة تطلع تماس وخد عليها مكافأة إجادة.',
      'إعادة الكارو جابت له ٢٦ وعدّى عفيفي للوصافة. وفي التريفل دفع ١١ ريسك، تقولش مواقف كرسي الوصيف بقت بتحاسب بالساعة؟'
    ],
    afify:[
      'عفيفي خلّص راوند ١٣ متعادل مع البيه على ٨٩، وبعدها حط ست لمّات في الدابل وخد ٥٢. دي لقطة تتعمل لها صورة بروفايل قبل ما حد يقلّب الصفحة.',
      'الكارو الأول اتشطب للترابيزة كلها. في الإعادة عفيفي بقى الوحيد اللي خسر ودفع ٤٢، كأن الحكم لغى الإنذار الجماعي ورجع طلّع له هو الأحمر.'
    ],
    zezo:[
      'زيزو طلب سبعة في التاني وطلع الوحيد اللي خسر، وفي راوند ١٢ رجع طلب السبعة وجاب ٢٧. ضيّع ضربة الجزاء وحجز اللي بعدها قبل ما حد يقرب من الكورة.',
      'في إعادة الكارو زيزو لمّ ٢٤ وقرّب من عفيفي لأربع نقط. كاميرا الاستاد كانت جاهزة تصوّر الهروب من الكوز، بس التريفل طلّع المشهد من المونتاج.'
    ]
  }
};
export function archivedStudio(game){
  const rows=studioArchive[game?.sourceGameId??game?.id];
  return game?.finalOrder?.length===4 && game.finalOrder.every(id=>Array.isArray(rows?.[id]))?
    game.finalOrder.map(id=>({id,lines:[...rows[id]]})):null;
}
const studioRoles={normal:'نورمال',main:'مين',with:'وِذ',super:'سوبر',risk:'ريسك',dash:'داش',change:'تشينج'};
const studioPlaces=['كينج','صب كينج','أب كوز','كوز'];
// Numbers and seat slots only. A guest's name or other user-entered text never enters the model context.
export function commentaryFacts(game){
  if(game?.finalOrder?.length!==4)return [];
  const seats=game.seats??game.finalOrder;
  return game.finalOrder.map((id,place)=>{
    let total=0,wins=0;
    const plays=[];
    for(const [i,r] of (game.rounds??[]).entries()){
      const result=r.results?.[id],call=r.calls?.[id];
      if(!call || !['win','loss'].includes(result?.outcome) || isSaeeda(seats,r))continue;
      const delta=Number.isFinite(result.delta)?result.delta:null;
      if(delta!==null)total+=delta;
      const won=result.outcome==='win',only=r.onlyOutcome??findOnlyOutcome(seats,r.results);
      if(won)wins++;
      const roles=recordedCallTypes(r,id);
      plays.push({round:i+1,roles,bid:Number.isInteger(call.bid)?call.bid:null,won,delta,total,
        only:only?.playerId===id?only.type:null,risk:call.riskLevel??0,x:r.factor??1,
        suit:['sans','spades','hearts','diamonds','clubs'].includes(r.spec?.suit)?r.spec.suit:null});
    }
    return {slot:place+1,place:studioPlaces[place],total:plays.length?total:null,wins,losses:plays.length-wins,plays};
  });
}
const placementNotes=[
  ['اتصور بالكاس وخلّى التلاتة يختلفوا على مين كان بيراقبه.','لو اتسأل عن خطة الماتش، يكفيه يشاور على الكرسي الأول.'],
  ['شاف التتويج من الصف الأول. تذكرة الوصيف طلع فيها ميزة أهي.','الفضية في رقبته ولسه عينه على إيد الحكم، يمكن يأجّل الصافرة.'],
  ['طلع التالت. في المؤتمر الصحفي عنده كل الحق يقول «ضمنّا مكان عالمنصّة».','قفل باب الرابع وراه، ورمى المفتاح لآخر واحد في الجدول.'],
  ['دفاعيًا مركزه مضمون، مستحيل حد يتسلل وراه في الجدول.','الكوز يطلب من المخرج يعرض الترتيب من تحت لفوق ولو مرة.']
];
const finishReads=[
  (f,n)=>'قفلها كينج بـ'+n+' نقطة. كسب '+fmt(f.wins)+' راوند، والباقي سابهم للاستوديو يحلّلهم براحتهم.',
  (f,n)=>'رصيده وقف عند '+n+' ومعاه '+fmt(f.wins)+' راوند كسبان. بطاقة الوصيف اتطبعت، ولسه باصص على كرسي الكينج.',
  (f,n)=>'جمع '+n+' نقطة من بولة كسب فيها '+fmt(f.wins)+' راوند. الأب كوز هيقول في المؤتمر «المهم إننا على المنصّة».',
  (f,n)=>'طلع كوز بـ'+n+' نقطة بعد '+fmt(f.losses)+' راوند خسرهم. ورقة تحليل المباراة محتاجة وش وضهر.'
];
const replayReads=[
  x=>x.won?'الحارس طلع يهاجم ورجع شايل كورة الماتش.':'طلع يلعب على التسلل ونسي يقول لخط الدفاع.',
  x=>x.won?'الجملة الملعوبة دي تتذاع بين الشوطين.':'كان شايفها في المقص، الكورة كان لها رأي تاني.',
  x=>x.won?'المدرب أخيرًا عنده لقطة يجمّد عليها الشاشة.':'الإعادة البطيئة مش هتعمل في النقط حاجة يا كابتن.',
  x=>x.won?'لو الكاميرا كانت مع الجمهور، كان زمانها فوّتت الجون.':'اعتراضه مفهوم، بس لوحة النتيجة مبتردّش على حد.'
];
export function matchCommentary(game){
  if(game?.finalOrder?.length!==4)return [];
  const written=archivedStudio(game);
  if(written)return written;
  const usedRounds=new Set();
  return commentaryFacts(game).map((f,i)=>{
    if(!f.plays.length)return {id:game.finalOrder[i],lines:[...placementNotes[i]]};
    const weight=p=>(p.only?35:0)+(p.roles.includes('super')?25:0)+(p.risk?12:0)+Math.abs(p.delta??0);
    const best=[...f.plays].sort((a,b)=>weight(b)-weight(a) || b.round-a.round);
    const r=best.find(p=>!usedRounds.has(p.round))??best[0];usedRounds.add(r.round);
    const moment=r.only==='onlyWin'?'هو الوحيد اللي كسب':r.only==='onlyLose'?'هو الوحيد اللي خسر':r.won?'جاب طلبه':'ضيّع طلبه';
    const action=r.roles.map(k=>studioRoles[k]).join(' و');
    const label='راوند '+fmt(r.round)+'، '+moment+' في '+action+(r.bid!==null?' على '+fmt(r.bid):'')+
      (r.delta!=null?' ('+(r.delta>0?'+':'')+fmt(r.delta)+' نقطة)':'')+'. ';
    return {id:game.finalOrder[i],lines:[finishReads[i](f,fmt(f.total)),label+replayReads[i](r)]};
  });
}
