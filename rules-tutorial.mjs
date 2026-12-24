import { fmt, placementNames as placeLabels } from './game.mjs?v=93';
import { icon, svgIcon } from './icons.mjs?v=93';
import { parseCard } from './online-engine.mjs?v=93';

export const TUTORIAL_STEPS = Object.freeze([
  Object.freeze({
    step: 1,
    badge: 'الخطوة ١ من ٥ · قرار الـ Dash Call',
    title: 'أول سؤال قبل المزايدة: تطلب Dash Call؟',
    lesson: 'أول ما الـ ١٣ ورقة يتوزعوا في الراوندات العادية، اللعبة بتسأل الأربعة في نفس اللحظة: تطلب Dash (يعني صفر لمّات) ولا لأ؟ بتطلبها لما ورقك كله صغير ومفيهوش آسات أو ورق عالي مكشوف.',
    hand: ['S-6', 'S-3', 'S-2', 'H-7', 'H-4', 'H-2', 'C-8', 'C-5', 'C-3', 'D-6', 'D-5', 'D-3', 'D-2'],
    tableNote: 'بص على ورقك تحت: ولا آس ولا كينج وكله ورق صغير مغطّي بعضه!',
    question: 'ورقك مفيهوش ولا ورقة عالية خطيرة.. أنسب قرار هنا إيه؟',
    choices: [
      { id: 'yes_dash', label: 'أطلب Dash Call (٠ لمّات)', correct: true, feedback: 'صح جدًا! الداش الناجح بيدّيك +٣٣ نقطة لو الراوند أندر (< ١٣) أو +٢٣ نقطة لو أوفر (> ١٣)، ولو اتكسرت بلمّة واحدة بتخسر -٢٣.' },
      { id: 'no_dash', label: 'أرفض الداش وأدخل المزايدة', correct: false, feedback: 'ورقك أضعف من إنك تفتح مزايدة (أقل كول ٤ لمّات). الإيد دي مثالية للـ Dash Call عشان تكسب +٣٣ مستريح!' }
    ]
  }),
  Object.freeze({
    step: 2,
    badge: 'الخطوة ٢ من ٥ · المزايدة وترتيب الألوان',
    title: 'إزاي تكسب الكول؟ (Main Call و Super Call)',
    lesson: 'المزايدة بتلف عكس عقارب الساعة (لليمين) وبتبدأ من ٤ لمّات. ترتيب قوة الألوان من الأقل للأعلى: تريفل ♣ ← كارو ♦ ← هارت ♥ ← سبيد ♠ ← صنز ☀ (بدون قاطوع). عشان تعلّي على حد، يا تزوّد عدد اللمّات، يا تقول نفس العدد بلون أقوى! من ٤ لـ ٧ اسمه Main Call، ومن ٨ لـ ١٣ اسمه Super Call.',
    hand: ['S-14', 'S-13', 'S-12', 'S-10', 'S-8', 'S-4', 'H-14', 'H-13', 'C-14', 'C-5', 'D-9', 'D-4', 'D-2'],
    tableNote: 'اللي قبلك فتح المزايدة بـ «٥ هارت ♥».. وإنت معاك ٦ ورقات سبيد فيهم A-K-Q وآسين بره!',
    question: 'إيه الكول القانوني الصح اللي يعلّي على «٥ هارت ♥» ويناسب قوة ورقك؟',
    choices: [
      { id: '5_diamonds', label: '٥ كارو ♦', correct: false, feedback: 'ما ينفعش! الكارو ♦ أضعف من الهارت ♥، فعشان تقول كارو لازم تعلّي العدد لـ ٦ على الأقل.' },
      { id: '6_spades', label: '٦ سبيد ♠ (Main Call)', correct: true, feedback: 'معلّم! السبيد ♠ أقوى من الهارت وكمان معاك ٦ لمّات شبه مضمونة (قواطيع + آسات)، ولو كسبت تاخد ١٠ أساسي + ١٠ بونص المين + ٦ لمّات = +٢٦ نقطة!' },
      { id: 'pass_hand', label: 'أعمل Pass وأسيبله الهارت', correct: false, feedback: 'حرام تسيب إيد تشيل ٦ سبيد مستريح! صاحب الكول بياخد +١٠ بونص زيادة وهو اللي بيختار قاطوع الراوند.' }
    ]
  }),
  Object.freeze({
    step: 3,
    badge: 'الخطوة ٣ من ٥ · ممنوع ١٣ وحسبة الـ Risk والـ With',
    title: 'طلب اللمّات: قاعدة «ملكش كذا» والريسك الزوجي',
    lesson: 'بعد ما صاحب الكول يثبّت اللون والعدد، التلاتة التانيين بيطلبوا لمّاتهم بالترتيب (ولو حد طلب نفس عدد صاحب الكول أو دخل معاه في المزايدة يبقى With Call بنفس بونص +١٠/-١١). آخر واحد يطلب هو صاحب الريسك: ممنوع مجموع الـ ٤ لعيبة يساوي ١٣! ولو الفرق عن ١٣ طلع رقم زوجي (±٢، ±٤، ±٦..) صاحب آخر كرسي بيشيل ريسك (±١٠ نقط لكل مستوى).',
    hand: ['S-13', 'S-9', 'H-14', 'H-11', 'H-6', 'C-13', 'C-12', 'C-4', 'D-12', 'D-10', 'D-8', 'D-6', 'D-3'],
    tableNote: 'الكول ٥ سبيد ♠ · مجموع طلبات التلاتة قبلك = ١١ لمّة · وإنت آخر واحد تطلب وورقك يلمّ لمّتين أو واحدة.',
    question: 'بما إن مجموع التلاتة ١١ من ١٣، إيه الرقم الممنوع عليك وإيه اللي يحصل لو طلبت ٠؟',
    choices: [
      { id: 'bid_2_13', label: 'أطلب ٢ عشان نقفل ١٣ بالظبط', correct: false, feedback: 'ممنوع في الاستيميشن مجموع الطلبات يساوي ١٣! اللعبة هتطلعلك تنبيه «ملكش اتنين (٢)» لأن الراوند لازم يبقى أوفر (>١٣) أو أندر (<١٣).' },
      { id: 'bid_0_risk', label: 'ملكش ٢ · لو طلبت ٠ المجموع يبقى ١١ (أندر -٢ = ريسك ×١)', correct: true, feedback: 'بالظبط! مجموع ١١ معناه فرق ٢ عن ١٣ (فرق زوجي)، فبتاخد Call Risk ×1 (+١٠ لو كسبت، و-١٠ زيادة لو خسرت). أما لو طلبت ١ يبقى المجموع ١٢ (فرق ١ فردي = بدون ريسك).' }
    ]
  }),
  Object.freeze({
    step: 4,
    badge: 'الخطوة ٤ من ٥ · رمي الورق وقفل اللمّات',
    title: 'اتبع اللون المسحوب.. واحرق العالي أول ما تقفل!',
    lesson: 'صاحب الكول بيبدأ أول لمّة. لازم تلعب ورقة من نفس اللون المسحوب على الأرض (وفي «البولة» الورق الممنوع بيتعتّم تلقائيًا لـ 75% عشان متغلطش). لو معندكش من اللون المسحوب خالص، تقدر ترمي أي ورقة أو تقطع بالقاطوع. أهم سر: أول ما تجيب عدد لمّاتك المطلوب بالظبط، لازم تحرق ورقك العالي تحت ورق أعلى منه عشان متلبسش لمّة زيادة تكسرك!',
    hand: ['H-13', 'H-4', 'S-9', 'C-14', 'C-2'],
    tableNote: 'القاطوع سبيد ♠ · إنت طالب ٢ ولمّيت ٢ خلاص (قفّلت!) · اللاعب اللي قبلك سحب «آس هارت A♥» على الأرض.',
    question: 'معاك في الهارت K♥ و 4♥ وإنت قفّلت لمّاتك خلاص.. ترمي أنهي ورقة على الـ A♥؟',
    choices: [
      { id: 'burn_kh', label: 'أحرق الـ K♥ فورًا تحت الـ A♥!', correct: true, feedback: 'لعيب كبير! لأن الـ A♥ كده كده واكلة اللمّة، فترمي تحتها الـ K♥ الخطر وتخلّي معاك الـ 4♥ الصغيرة تحميك في اللمّات الجاية.' },
      { id: 'keep_kh', label: 'ألعب الـ 4♥ وأشيل الـ K♥ للآخر', correct: false, feedback: 'خطر جدًا! لو شيلت الـ K♥ واتلعب هارت صغير بعد كده هتضطر تاكل اللمّة غصب عنك وتتكسر (Bust)!' }
    ]
  }),
  Object.freeze({
    step: 5,
    badge: 'الخطوة ٥ من ٥ · الألوان، الـ Change، والصعايدة',
    title: 'الألوان الإجبارية وتراكم الدبلات (الصعايدة)',
    lesson: 'بعد راوند ١٤ الدبل (×٢)، بنلعب ٥ راوندات ألوان إجبارية بالترتيب (صنز ☀ ← سبيد ♠ ← هارت ♥ ← كارو ♦ ← تريفل ♣)، واللي معاه الـ ٢ تريفل 2♣ هو صاحب ريسك الصنز واللي على يمينه يبدأ الكلام. لو معاك إيد خارقة (٨+ لمّات) في لون غير اللون الإجباري تقدر تطلب Change واللون الأصلي يترحّل للآخر. ولو الـ ٤ خسروا سوا في أي راوند تبقى «صعايدة»: الراوند يتشطب بصفر واللي بعده يتضرب في ×٢ (وبتتراكم ×٤، ×٨ مع خيار تقسيم الدبلات بالتصويت)!',
    hand: ['S-14', 'S-13', 'S-12', 'S-11', 'S-10', 'S-9', 'S-7', 'S-5', 'H-14', 'C-14', 'D-6', 'D-3', 'C-2'],
    tableNote: 'راوند اللون الإجباري «كارو ♦» · كاروك ضعيف بس معاك ٨ سبيد مقفولين وآسين (١٠ لمّات سبيد)!',
    question: 'تتصرف إزاي في راوند الكارو الإجباري بالورق ده؟',
    choices: [
      { id: 'do_change', label: 'أطلب Change (١٠ سبيد ♠ · Super Call) والكارو يتأجّل لآخر البولة', correct: true, feedback: 'تقفيلة أستاذ! الـ Change بيبدأ من ٨ لمّات بلون مختلف، وبيفتح لباقي اللعيبة سؤال Dash جديد، وراوند الكارو الأصلي مش بيضيع — بيتلعب مؤجّل بعد التريفل بنفس صاحب ريسكه.' },
      { id: 'play_diamonds', label: 'أطلب ٢ كارو وأستسلم للون الإجباري', correct: false, feedback: 'تضييع لمكسب ضخم (+١٠٠ نقطة في السوبر)! طالما معاك ٨ لمّات أو أكتر في لون تاني في راوند ألوان أصلي، اطلب Change علطول.' }
    ]
  })
]);

export function renderInteractiveTutorialModal(tutState) {
  if (!tutState || !tutState.open) return '';
  const stepIdx = Math.max(0, Math.min(TUTORIAL_STEPS.length - 1, tutState.stepIdx || 0));
  const st = TUTORIAL_STEPS[stepIdx];
  const pickedId = tutState.picked || '';
  const pickedChoice = st.choices.find(c => c.id === pickedId) || null;
  const isDoneAll = stepIdx === TUTORIAL_STEPS.length - 1 && pickedChoice?.correct;

  const progressDots = TUTORIAL_STEPS.map((s, idx) =>
    '<span class="tut-dot' + (idx === stepIdx ? ' is-cur' : idx < stepIdx ? ' is-done' : '') + '">' + fmt(idx + 1) + '</span>'
  ).join('');

  const cardsHtml = st.hand.map(code => {
    const pc = parseCard(code);
    return '<span class="tut-mini-card' + (pc.warm ? ' warm' : '') + '" dir="ltr"><b>' + pc.label + '</b><i>' + pc.mark + '</i></span>';
  }).join('');

  const choicesHtml = st.choices.map(ch => {
    const isSel = pickedId === ch.id;
    const stateCls = isSel ? (ch.correct ? ' is-correct' : ' is-wrong') : '';
    return '<button type="button" class="tut-choice-btn' + stateCls + '" data-action="tut-pick-choice" data-value="' + ch.id + '">' +
      '<span class="tut-choice-mark">' + (isSel ? (ch.correct ? svgIcon('check', 15) : svgIcon('close', 15)) : svgIcon('play', 13)) + '</span>' +
      '<span>' + ch.label + '</span></button>';
  }).join('');

  const feedbackHtml = pickedChoice
    ? '<div class="tut-feedback ' + (pickedChoice.correct ? 'is-ok' : 'is-err') + '">' +
        svgIcon(pickedChoice.correct ? 'check' : 'info', 18) +
        '<p>' + pickedChoice.feedback + '</p>' +
      '</div>'
    : '';

  const nextActionBtn = isDoneAll
    ? '<button type="button" class="btn primary" data-action="tut-finish-play">' + icon('play', 16) + 'خلصت! ابدأ جولة تدريب عملي دلوقتي</button>'
    : (pickedChoice?.correct
      ? '<button type="button" class="btn primary" data-action="tut-next-step">' + icon('back', 16) + 'الخطوة الجاية (' + fmt(stepIdx + 2) + '/' + fmt(TUTORIAL_STEPS.length) + ')</button>'
      : '');

  return '<div class="bola-modal-backdrop tut-backdrop" data-action="tut-close" role="dialog" aria-modal="true" aria-label="التوتوريال التفاعلي">' +
    '<div class="bola-modal-card tut-modal-card" data-stop-modal>' +
      '<div class="bola-modal-head">' +
        '<div><span class="chip gold">' + st.badge + '</span><h2>' + st.title + '</h2></div>' +
        '<button type="button" class="icon-nav-btn bola-modal-x" data-action="tut-close" aria-label="إغلاق">' + icon('close', 18) + '</button>' +
      '</div>' +
      '<div class="bola-modal-body tut-body">' +
        '<div class="tut-dots-bar">' + progressDots + '</div>' +
        '<p class="tut-lesson">' + st.lesson + '</p>' +
        '<div class="tut-felt-box">' +
          '<div class="tut-table-note">' + svgIcon('cards', 15) + '<span>' + st.tableNote + '</span></div>' +
          '<div class="tut-hand-strip" dir="ltr">' + cardsHtml + '</div>' +
        '</div>' +
        '<div class="tut-question"><strong>' + st.question + '</strong></div>' +
        '<div class="tut-choices">' + choicesHtml + '</div>' +
        feedbackHtml +
        '<div class="tut-footer-bar">' +
          (stepIdx > 0 ? '<button type="button" class="btn quiet" data-action="tut-prev-step">السابق</button>' : '<span></span>') +
          nextActionBtn +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';
}

function panelWrap(cls, heading, icName, inner) {
  return '<section class="panel ' + cls + '"><div class="box-head"><h2>' + icon(icName, 22) + heading + '</h2></div>' + inner + '</section>';
}

export function renderNewcomerRulesPage({ settings, formatCardHtml, sTagFn, nTagFn }) {
  const c = settings;
  const detail = (heading, body, openAttr = '') =>
    '<details' + openAttr + '><summary>' + heading + icon('down', 17) + '</summary><div class="rule-detail-body">' + body + '</div></details>';

  const heroBanner =
    '<section class="panel rules-hero-panel">' +
      '<div class="rules-hero-copy">' +
        '<span class="chip gold">دليل المبتدئين والشلة · خطوة بخطوة</span>' +
        '<h2>اتعلّم «البولة» في دقيقة واحدة عملي!</h2>' +
        '<p>الاستيميشن لعبة ٤ لعيبة بـ ٥٢ ورقة (١٣ كارت لكل لاعب). الفكرة ببساطة: <strong>توقّع هتاخد كام لمّة بالظبط</strong> — لو جبت رقمك بالمللي تكسب نقط، ولو زوّدت أو نقصت لمّة واحدة تخسر الراوند!</p>' +
        '<div class="action-bar">' +
          '<button type="button" class="btn primary" data-action="tut-open">' + icon('play', 16) + 'ابدأ التوتوريال التفاعلي (٥ خطوات بالورق)</button>' +
          '<a class="btn quiet" href="#friendly">' + icon('bot', 16) + 'جرّب في قسم التدريب مع البوتات</a>' +
        '</div>' +
      '</div>' +
    '</section>';

  const quickCheatGrid =
    '<div class="rules-cheat-grid">' +
      '<article class="panel rule-cheat-card">' +
        '<div class="rcc-head">' + svgIcon('crown', 20) + '<strong>ترتيب الألوان والورق</strong></div>' +
        '<p>الألوان من الأقل للأعلى: <strong>تريفل ♣ ← كارو ♦ ← هارت ♥ ← سبيد ♠ ← صنز ☀</strong> (بدون قاطوع).</p>' +
        '<p>ترتيب الورق من الأعلى للأقل: <bdi dir="ltr">A · K · Q · J · 10 … 2</bdi>.</p>' +
      '</article>' +
      '<article class="panel rule-cheat-card">' +
        '<div class="rcc-head">' + svgIcon('ban', 20) + '<strong>قاعدة الـ ١٣ والـ Risk</strong></div>' +
        '<p>ممنوع مجموع طلبات الـ ٤ لعيبة يساوي <strong>١٣</strong> (لازم أوفر &gt;١٣ أو أندر &lt;١٣).</p>' +
        '<p>لو الفرق عن ١٣ <strong>زوجي</strong> (±٢، ±٤، ±٦..) آخر لاعب بيطلب بيشيل <strong>ريسك</strong> (±١٠ نقط لكل مستوى).</p>' +
      '</article>' +
      '<article class="panel rule-cheat-card">' +
        '<div class="rcc-head">' + svgIcon('flame', 20) + '<strong>الصعايدة والمضاعفات</strong></div>' +
        '<p>لو الـ ٤ خسروا في نفس الراوند تبقى <strong>صعايدة</strong>: الراوند يتشطب بصفر واللي بعده يتضاعف <strong>×٢</strong>.</p>' +
        '<p>الدبلات بتتراكم (<strong>×٤، ×٨..</strong>) وتقدروا تقسّموها بالتصويت على الراوندات الجاية.</p>' +
      '</article>' +
    '</div>';

  const scoringSummary =
    panelWrap('rules-scoring-panel', 'جدول حساب النقط السريع (قبل أي دبل)', 'chart',
      '<div class="rules-score-cards">' +
        '<div class="rsc-item"><strong>Normal Call (طلب عادي)</strong><span>المكسب: <b dir="ltr">+10 + لمّاتك</b> · الخسارة: <b dir="ltr">-1</b> (مفيش خسارة بعدد الفرق، الخسارة ثابتة!).</span></div>' +
        '<div class="rsc-item"><strong>Main Call (صاحب الكول ٤–٧) و With Call (معاه)</strong><span>المكسب: <b dir="ltr">+20 + لمّاتك</b> · الخسارة: <b dir="ltr">-11</b>.</span></div>' +
        '<div class="rsc-item"><strong>Dash Call (طلب صفر قبل المزايدة)</strong><span>المكسب في الأندر (&lt;١٣): <b dir="ltr">+33</b> · في الأوفر (&gt;١٣): <b dir="ltr">+23</b> · الخسارة: <b dir="ltr">-23</b>.</span></div>' +
        '<div class="rsc-item"><strong>Super Call (من ٨ لـ ١٣ لمّة)</strong><span>المكسب في العادي/Change: <b dir="ltr">مربّع لمّاتك (64..169)</b>، والخسارة: <b dir="ltr">-32 / -40 / -50 / -60 / -72 / -85</b>.<br>وفي اللون الإجباري بدون Change: المكسب <b dir="ltr">100..150</b> والخسارة نصهم.</span></div>' +
        '<div class="rsc-item"><strong>Call Risk و Only Win / Only Lose</strong><span>الريسك بيزوّد <b dir="ltr">+10</b> لكل مستوى عند المكسب و<b dir="ltr">-10</b> عند الخسارة.<br>الـ <strong>Only Win</strong> (لو كسبت لوحدك والـ ٣ خسروا) بيدّيك <b dir="ltr">+10</b> إضافية، والـ <strong>Only Lose</strong> بيخصم <b dir="ltr">-10</b> (ما عدا الداش والسوبر).</span></div>' +
      '</div>'
    );

  const detailedAccordion =
    panelWrap('rules-panel', 'تفاصيل القوانين خطوة بخطوة (مرجع الترابيزة الكامل)', 'book',
      detail('١. أشكال البولة (مايكرو ٦ · ميني ١١ · فول ١٩)',
        'تقدروا تلعبوا <strong>فول بولة (١٩ راوند)</strong>: ١٣ راوند عادي + راوند ١٤ دبل ×٢ + ٥ راوندات ألوان إجبارية. وفي الأونلاين متاح كمان <strong>بولة ميني (١١ راوند)</strong>: ٥ عادي + السادس دبل + ٥ ألوان، أو <strong>مايكرو سريعة (٦ راوندات)</strong>: ٥ عادي + السادس دبل بدون ألوان.',
        ' open') +
      detail('٢. سؤال الـ Dash Call وبداية المزايدة',
        'في بداية أي راوند مزايدة، الكل بيجاوب سريًا على سؤال <strong>Dash Call؟</strong> قبل ما حد يتكلم. لو الـ ٤ طلبوا داش الورق بيتعاد توزيعه. غير كده، المزايدة بتبدأ من كرسي ١ في أول راوند وتلف لليمين (عكس عقارب الساعة) في كل راوند جديد، وأقل فتحة مزايدة <strong>٤ لمّات</strong>. لو الـ ٤ عملوا Pass من غير ولا كول، الراوند بيتعاد توزيعه.') +
      detail('٣. تثبيت الكول، الـ With، وقاعدة الريسك والـ ١٣',
        'لما المزايدة ترسى على لاعب، يقدر يثبّت رقمه ولونه أو يعلّي قبل التأكيد. بعدها التلاتة التانيين بيطلبوا لمّاتهم بالترتيب بسقف لا يتعدّى رقم صاحب الكول (إلا اللي طلب داش بيبقى مقفول على ٠). لو حد دخل <strong>With</strong> وقت المزايدة أو طلب نفس رقم صاحب الكول بياخد حكم الـ With (+٢٠+لمّات في المكسب و-١١ في الخسارة). آخر لاعب يطلب ممنوع يكمّل المجموع لـ ١٣، ولو الفرق النهائي عن ١٣ طلع زوجي بيشيل الريسك تلقائيًا.') +
      detail('٤. قواعد رمي الورق والأفويد (Avoid)',
        'صاحب الكول هو اللي بيفتح أول لمّة في الراوند، وبعدها اللي بياكل اللمّة يفتح اللي بعدها. <strong>لازم تتبع اللون المسحوب</strong> لو في إيدك منه؛ لو قاطع اللون ده تقدر تقطع بالقاطوع (Trump) أو ترمي أي ورقة من لون تاني. لو اتوزّعتلك إيد مفيهاش غير ٣ ألوان بس من الأول (قاطع لون كامل خلقة)، اللعبة بتسجّل <strong>أفويد</strong> تلقائيًا للتنبيه.') +
      detail('٥. ساقية الألوان الإجبارية والـ ٢ تريفل (2♣) والـ Change',
        'بعد راوند الدبل، بتبدأ الـ ٥ ألوان الإجبارية بالترتيب: <strong>صنز ☀ ← سبيد ♠ ← هارت ♥ ← كارو ♦ ← تريفل ♣</strong>. اللاعب اللي في إيده ورقة <strong>٢ تريفل (2♣)</strong> في أول الألوان بيبقى هو صاحب ريسك الصنز (آخر واحد يطلب في الصنز)، واللي على يمينه يطلب أول رقم، ومع كل لون جديد الساقية بتمشي خطوة لليمين. في اللون الإجباري أعلى رقم بيتطلب بياخد Main حتى لو أقل من ٤ (والتعادل معاه ياخد With). ولو لاعب معاه <strong>٨ لمّات أو أكتر</strong> في لون تاني، يقدر يعمل <strong>Change</strong> يقلب الراوند مزايدة من ٨+ واللون الأصلي يترحّل يتلعب في آخر الألوان بنفس صاحب ريسكه (أما لو الأربعة خسروا في الراوند بعد ما اتعمل Change، الراوند اللي بعدها بتتلعب فورًا <strong>اللون الأصلي الإجباري ×٢</strong> مش اللون اللي اتشنّجت له).') +
      detail('٦. حالات الدبل الإضافي، الـ ٤ ثلاثات، وتراكم الصعايدة',
        'الراوند بيتضاعف تلقائيًا (×٢) في ٤ حالات: <strong>راوند الدبل الأساسي</strong>، أو لو <strong>الأربعة كلهم معاهم كولات خاصة</strong> (مفيش ولا لاعب Normal بدون ريسك)، أو لو <strong>الأربعة طلبوا ٣ لمّات</strong> في لون إجباري، أو بعد راوند <strong>صعايدة</strong> (لما الأربعة يخسروا سوا فيتشطب الراوند بصفر ويترحّل ×٢). لو اجتمع دبلين أو أكتر (×٤، ×٨..)، اللعبة بتفتح <strong>تصويت بالأغلبية</strong> لتقسيم الدبلات على الراوندات الفاضلة أو لعبها كلها مرة واحدة. وفي صعايدة الـ ٤ ثلاثات في الألوان بتختاروا بين إعادة اللون فورًا ×٤، أو ×٢ وتوريث ×٢ للون الجاي، أو ×٢ ومزايدة إضافية ×٢ في الآخر.') +
      detail('٧. راوند الحسم الإضافي (فرق الـ ١٣ نقطة) وفك التعادل',
        'بعد نهاية كل راوندات البولة، لو قانون التمديد شغّال والفرق بين الأول (الكينج) والتاني (الصب كينج) <strong>١٣ نقطة أو أقل</strong>، بتتفتح راوند مزايدة إضافية أوتوماتيك لحسم الصدارة لحد ما الفرق يعدّي ١٣. ولو اتساوى لاعبين في السكور النهائي، اللي <strong>كسب عدد راوندات أكتر</strong> في نفس البولة بياخد المركز الأعلى.') +
      detail('٨. نقط الدوري، الثلاثية، وحسم البطولة',
        'في نهاية كل بولة دوري رسمية، المراكز الأربعة بتاخد نقط الدوري: ' + placeLabels.map((lbl, i) => '<strong>' + lbl + ' ' + sTagFn(c.awards[i]) + '</strong>').join('، ') +
        (c.streakBonus ? '، وكل <strong>٣ بولات رسمية ورا بعض تخلصهم كينج</strong> بيدّوك بونص ثلاثية +' + nTagFn(c.streakBonus) + ' في الدوري.' : '.') +
        ' البولات الودّية وبولات التدريب مع البوتات والتحدي اليومي مفصولين تمامًا ومبيأثّروش على جدول الدوري الرسمي.')
    );

  return '<div class="page-title"><div><h1>قواعد اللعب والتوتوريال</h1><p>شرح مبسّط للمبتدئين + مرجع قوانين البولة الكامل وتوتوريال عملي.</p></div>' +
    '<button type="button" class="btn primary" data-action="tut-open">' + icon('play', 16) + 'التوتوريال التفاعلي</button></div>' +
    heroBanner + quickCheatGrid +
    '<div class="home-grid"><div class="rules-main-col">' + scoringSummary + detailedAccordion + '</div><aside>' + formatCardHtml + '</aside></div>';
}
