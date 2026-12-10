/**
 * Clinical decision rules for imaging after acute injury, as small yes/no trees.
 *
 * Where the wording of each rule was read (December 2026):
 * - Ottawa ankle rules (refined rules of Stiell 1993): malleolar and midfoot criteria, distal 6 cm and the
 *   four-step weight-bearing test as printed on the NHS Scotland emergency medicine sheet
 *   (www.cem.scot.nhs.uk/adult/ottawa.pdf) and in Bachmann 2003; the original exclusions as reported by Jenkin, Sitler and Kelly,
 *   J Athl Train 2010;45(5):480–482 (doi 10.4085/1062-6050-45.5.480), citing Stiell 1992.
 * - Ottawa knee rule: criteria, "regardless of limp" and the exclusions of the validation studies as described
 *   by Beutel BG, et al. West J Emerg Med 2012;13(4):366–372 (doi 10.5811/westjem.2012.2.6892), citing Stiell 1995.
 * - Canadian C-spine rule: the three questions and the high- and low-risk factors from the abstract of
 *   Stiell 2001; the definitions of dangerous mechanism and simple rear-end collision from the figure
 *   footnotes of Stiell IG, et al. CMAJ 2010;182(11):1173–1179 (doi 10.1503/cmaj.091430, adapted from the 2001
 *   rule); who it is for and the exclusions from Stiell IG, et al. BMJ 2009;339:b4146 (doi 10.1136/bmj.b4146).
 *
 * Accuracy: after inspecting the ROC plot, Bachmann 2003 pooled sensitivity but not specificity; the
 * specificity given for the ankle rules is therefore the median across studies, and its `condition` says so.
 * Not added: the 2003 NEJM validation of the C-spine rule (sensitivity 99.4%, specificity 45.1%, indeterminate
 * cases excluded), because its confidence intervals and reference standard could not be read.
 */
import type { Accuracy, DecisionRule, RuleNode, Source, T3 } from '../types';

/* ------------------------------------------------------------------ sources */

const STIELL_1993_ANKLE: Source = {
  cite: 'Stiell IG, Greenberg GH, McKnight RD, et al. Decision rules for the use of radiography in acute ankle injuries: refinement and prospective validation. JAMA. 1993;269(9):1127–1132',
  doi: '10.1001/jama.269.9.1127',
  pmid: '8433468',
};
const BACHMANN_2003: Source = {
  cite: 'Bachmann LM, Kolb E, Koller MT, Steurer J, ter Riet G. Accuracy of Ottawa ankle rules to exclude fractures of the ankle and mid-foot: systematic review. BMJ. 2003;326(7386):417',
  doi: '10.1136/bmj.326.7386.417',
  pmid: '12595378',
};
const STIELL_1995_KNEE: Source = {
  cite: 'Stiell IG, et al. Derivation of a decision rule for the use of radiography in acute knee injuries. Ann Emerg Med. 1995',
  pmid: '7574120',
};
const BACHMANN_2004: Source = {
  cite: 'Bachmann LM, Haberzeth S, Steurer J, ter Riet G. The accuracy of the Ottawa knee rule to rule out knee fractures: a systematic review. Ann Intern Med. 2004;140(2):121–124',
  pmid: '14734335',
};
const STIELL_2001_CSPINE: Source = {
  cite: 'Stiell IG, Wells GA, Vandemheen KL, et al. The Canadian C-spine rule for radiography in alert and stable trauma patients. JAMA. 2001;286(15):1841–1848',
  doi: '10.1001/jama.286.15.1841',
  pmid: '11597285',
};

/* ------------------------------------------------------------------ shared words */

const WEIGHT_BEARING_Q: T3 = {
  en: 'Was the patient unable to bear weight for four steps, both immediately after the injury and now at the examination?',
  fa: 'آیا بیمار هم بلافاصله پس از آسیب و هم اکنون در معاینه نتوانسته است چهار قدم با تحمل وزن روی پا بردارد؟',
  tr: 'Hasta hem yaralanmanın hemen ardından hem de şimdiki muayenede dört adım boyunca ayağına yük veremedi mi?',
};
const WEIGHT_BEARING_HELP: T3 = {
  en: 'Both must be true. In the original studies the second check was made in the emergency department.',
  fa: 'هر دو باید درست باشد. در مطالعه‌های اصلی، بررسی دوم در اورژانس انجام می‌شد.',
  tr: 'İkisi de doğru olmalı. Özgün çalışmalarda ikinci değerlendirme acil serviste yapılmıştı.',
};

const BACHMANN_2003_NOTE = {
  en: 'sensitivity pooled; specificity is the median across studies, not pooled',
  fa: 'حساسیت تجمیع‌شده است؛ ویژگی میانهٔ مطالعه‌هاست و تجمیع نشده است',
  tr: 'duyarlılık havuzlanmış; özgüllük çalışmaların ortancasıdır, havuzlanmamıştır',
} satisfies T3;

/* ------------------------------------------------------------------ Ottawa ankle rules */

const ANKLE_APPLIES: T3 = {
  en: 'Adults (18 and over) with an acute ankle injury, to decide whether X-rays are needed.',
  fa: 'بزرگسالان ۱۸ سال و بالاتر با آسیب حاد مچ پا، برای تصمیم‌گیری دربارهٔ لزوم رادیوگرافی.',
  tr: 'Akut ayak bileği yaralanması olan yetişkinler (18 yaş ve üzeri); grafi gerekip gerekmediğine karar vermek için.',
};
const ANKLE_NOT_FOR: T3 = {
  en: 'Not for people under 18, pregnant patients, injuries of the skin alone (cuts, grazes, burns), or injuries more than 10 days old.',
  fa: 'برای افراد زیر ۱۸ سال، بیماران باردار، آسیب‌هایی که فقط پوستی‌اند (بریدگی، خراشیدگی، سوختگی) یا آسیب‌های قدیمی‌تر از ۱۰ روز به کار نمی‌رود.',
  tr: '18 yaş altındakiler, gebeler, yalnızca deriyi ilgilendiren yaralanmalar (kesik, sıyrık, yanık) ve 10 günden eski yaralanmalar için kullanılmaz.',
};

const ankleNodes: RuleNode[] = [
  {
    kind: 'ask',
    id: 'malleolar-pain',
    q: {
      en: 'Is there pain in the malleolar zone (around the medial or lateral malleolus)?',
      fa: 'آیا در ناحیهٔ قوزک‌ها (اطراف قوزک داخلی یا خارجی) درد وجود دارد؟',
      tr: 'Malleol bölgesinde (iç ya da dış malleol çevresinde) ağrı var mı?',
    },
    yes: 'lateral-malleolus',
    no: 'no-xray-zone',
  },
  {
    kind: 'ask',
    id: 'lateral-malleolus',
    q: {
      en: 'Is there bone tenderness along the posterior edge of the distal 6 cm of the fibula, or at the tip of the lateral malleolus?',
      fa: 'آیا روی لبهٔ خلفی ۶ سانتی‌متر انتهایی فیبولا یا روی نوک قوزک خارجی، استخوان به لمس حساس است؟',
      tr: 'Fibulanın distal 6 cm’lik arka kenarı boyunca ya da lateral malleolün ucunda kemikte palpasyonla hassasiyet var mı?',
    },
    yes: 'xray',
    no: 'medial-malleolus',
  },
  {
    kind: 'ask',
    id: 'medial-malleolus',
    q: {
      en: 'Is there bone tenderness along the posterior edge of the distal 6 cm of the tibia, or at the tip of the medial malleolus?',
      fa: 'آیا روی لبهٔ خلفی ۶ سانتی‌متر انتهایی تیبیا یا روی نوک قوزک داخلی، استخوان به لمس حساس است؟',
      tr: 'Tibianın distal 6 cm’lik arka kenarı boyunca ya da medial malleolün ucunda kemikte palpasyonla hassasiyet var mı?',
    },
    yes: 'xray',
    no: 'weight-bearing',
  },
  { kind: 'ask', id: 'weight-bearing', q: WEIGHT_BEARING_Q, help: WEIGHT_BEARING_HELP, yes: 'xray', no: 'no-xray' },
  {
    kind: 'end',
    id: 'xray',
    verdict: 'image',
    text: {
      en: 'At least one criterion is met: the rule says an ankle X-ray series is indicated.',
      fa: 'دست‌کم یکی از معیارها وجود دارد: طبق این قانون، رادیوگرافی مچ پا لازم است.',
      tr: 'En az bir ölçüt var: kurala göre ayak bileği grafisi gerekli.',
    },
  },
  {
    kind: 'end',
    id: 'no-xray',
    verdict: 'no-image',
    text: {
      en: 'No criterion is met: the rule says an ankle X-ray series is not needed. If there is also pain in the midfoot, apply the foot rule.',
      fa: 'هیچ‌یک از معیارها وجود ندارد: طبق این قانون رادیوگرافی مچ پا لازم نیست. اگر در میانهٔ پا هم درد هست، قانون پا را هم به کار ببرید.',
      tr: 'Ölçütlerin hiçbiri yok: kurala göre ayak bileği grafisi gerekmiyor. Orta ayakta da ağrı varsa ayak kuralını da uygulayın.',
    },
  },
  {
    kind: 'end',
    id: 'no-xray-zone',
    verdict: 'no-image',
    text: {
      en: 'There is no pain in the malleolar zone, so this rule does not call for an ankle X-ray series. If the pain is in the midfoot, use the foot rule.',
      fa: 'در ناحیهٔ قوزک‌ها دردی نیست، پس این قانون رادیوگرافی مچ پا را لازم نمی‌داند. اگر درد در میانهٔ پاست، قانون پا را به کار ببرید.',
      tr: 'Malleol bölgesinde ağrı yok; bu kural ayak bileği grafisi gerektirmiyor. Ağrı orta ayaktaysa ayak kuralını kullanın.',
    },
  },
];

const ankleAccuracy: Accuracy[] = [
  {
    condition: {
      en: `Ankle fracture (${BACHMANN_2003_NOTE.en})`,
      fa: `شکستگی مچ پا (${BACHMANN_2003_NOTE.fa})`,
      tr: `Ayak bileği kırığı (${BACHMANN_2003_NOTE.tr})`,
    },
    reference: 'radiography',
    sn: 0.98,
    snCI: [0.963, 0.993],
    sp: 0.398,
    lrNeg: 0.08,
    kind: 'meta-analysis',
    source: BACHMANN_2003,
  },
];

const footNodes: RuleNode[] = [
  {
    kind: 'ask',
    id: 'midfoot-pain',
    q: {
      en: 'Is there pain in the midfoot zone?',
      fa: 'آیا در ناحیهٔ میانهٔ پا درد وجود دارد؟',
      tr: 'Orta ayak bölgesinde ağrı var mı?',
    },
    yes: 'fifth-metatarsal',
    no: 'no-xray-zone',
  },
  {
    kind: 'ask',
    id: 'fifth-metatarsal',
    q: {
      en: 'Is there bone tenderness at the base of the fifth metatarsal?',
      fa: 'آیا قاعدهٔ متاتارس پنجم به لمس حساس است؟',
      tr: 'Beşinci metatarsın tabanında kemik hassasiyeti var mı?',
    },
    yes: 'xray',
    no: 'navicular',
  },
  {
    kind: 'ask',
    id: 'navicular',
    q: {
      en: 'Is there bone tenderness at the navicular?',
      fa: 'آیا استخوان ناویکولار به لمس حساس است؟',
      tr: 'Naviküler kemikte hassasiyet var mı?',
    },
    yes: 'xray',
    no: 'weight-bearing',
  },
  { kind: 'ask', id: 'weight-bearing', q: WEIGHT_BEARING_Q, help: WEIGHT_BEARING_HELP, yes: 'xray', no: 'no-xray' },
  {
    kind: 'end',
    id: 'xray',
    verdict: 'image',
    text: {
      en: 'At least one criterion is met: the rule says a foot X-ray series is indicated.',
      fa: 'دست‌کم یکی از معیارها وجود دارد: طبق این قانون، رادیوگرافی پا لازم است.',
      tr: 'En az bir ölçüt var: kurala göre ayak grafisi gerekli.',
    },
  },
  {
    kind: 'end',
    id: 'no-xray',
    verdict: 'no-image',
    text: {
      en: 'No criterion is met: the rule says a foot X-ray series is not needed. If there is also pain in the malleolar zone, apply the ankle rule.',
      fa: 'هیچ‌یک از معیارها وجود ندارد: طبق این قانون رادیوگرافی پا لازم نیست. اگر در ناحیهٔ قوزک‌ها هم درد هست، قانون مچ پا را هم به کار ببرید.',
      tr: 'Ölçütlerin hiçbiri yok: kurala göre ayak grafisi gerekmiyor. Malleol bölgesinde de ağrı varsa ayak bileği kuralını da uygulayın.',
    },
  },
  {
    kind: 'end',
    id: 'no-xray-zone',
    verdict: 'no-image',
    text: {
      en: 'There is no pain in the midfoot zone, so this rule does not call for a foot X-ray series. If the pain is around the malleoli, use the ankle rule.',
      fa: 'در میانهٔ پا دردی نیست، پس این قانون رادیوگرافی پا را لازم نمی‌داند. اگر درد اطراف قوزک‌هاست، قانون مچ پا را به کار ببرید.',
      tr: 'Orta ayakta ağrı yok; bu kural ayak grafisi gerektirmiyor. Ağrı malleoller çevresindeyse ayak bileği kuralını kullanın.',
    },
  },
];

const footAccuracy: Accuracy[] = [
  {
    condition: {
      en: `Midfoot fracture (${BACHMANN_2003_NOTE.en})`,
      fa: `شکستگی میانهٔ پا (${BACHMANN_2003_NOTE.fa})`,
      tr: `Orta ayak kırığı (${BACHMANN_2003_NOTE.tr})`,
    },
    reference: 'radiography',
    sn: 0.99,
    snCI: [0.973, 1],
    sp: 0.378,
    lrNeg: 0.08,
    kind: 'meta-analysis',
    source: BACHMANN_2003,
  },
];

/* ------------------------------------------------------------------ Ottawa knee rule */

const kneeNodes: RuleNode[] = [
  {
    kind: 'ask',
    id: 'age-55',
    q: { en: 'Is the patient 55 or older?', fa: 'آیا بیمار ۵۵ سال یا بیشتر دارد؟', tr: 'Hasta 55 yaşında ya da daha büyük mü?' },
    yes: 'xray',
    no: 'fibular-head',
  },
  {
    kind: 'ask',
    id: 'fibular-head',
    q: {
      en: 'Is there tenderness at the head of the fibula?',
      fa: 'آیا سر فیبولا به لمس حساس است؟',
      tr: 'Fibula başında hassasiyet var mı?',
    },
    yes: 'xray',
    no: 'patella',
  },
  {
    kind: 'ask',
    id: 'patella',
    q: {
      en: 'Is there isolated tenderness of the patella?',
      fa: 'آیا فقط کشکک به لمس حساس است؟',
      tr: 'Yalnızca patellada hassasiyet var mı?',
    },
    help: {
      en: 'Isolated: the tenderness is on the patella alone.',
      fa: 'یعنی حساسیت فقط روی کشکک است.',
      tr: 'Yani hassasiyet yalnızca patella üzerinde.',
    },
    yes: 'xray',
    no: 'flexion-90',
  },
  {
    kind: 'ask',
    id: 'flexion-90',
    q: {
      en: 'Is the patient unable to flex the knee to 90°?',
      fa: 'آیا بیمار نمی‌تواند زانو را تا ۹۰ درجه خم کند؟',
      tr: 'Hasta dizini 90°’ye kadar bükemiyor mu?',
    },
    yes: 'xray',
    no: 'weight-bearing',
  },
  {
    kind: 'ask',
    id: 'weight-bearing',
    q: WEIGHT_BEARING_Q,
    help: {
      en: 'Both must be true. Four steps taken with a limp still count as bearing weight. In the original studies the second check was made in the emergency department.',
      fa: 'هر دو باید درست باشد. چهار قدمی که با لنگیدن برداشته شود هم تحمل وزن به حساب می‌آید. در مطالعه‌های اصلی، بررسی دوم در اورژانس انجام می‌شد.',
      tr: 'İkisi de doğru olmalı. Topallayarak atılan dört adım da yük verme sayılır. Özgün çalışmalarda ikinci değerlendirme acil serviste yapılmıştı.',
    },
    yes: 'xray',
    no: 'no-xray',
  },
  {
    kind: 'end',
    id: 'xray',
    verdict: 'image',
    text: {
      en: 'At least one criterion is met: the rule says a knee X-ray series is indicated.',
      fa: 'دست‌کم یکی از معیارها وجود دارد: طبق این قانون، رادیوگرافی زانو لازم است.',
      tr: 'En az bir ölçüt var: kurala göre diz grafisi gerekli.',
    },
  },
  {
    kind: 'end',
    id: 'no-xray',
    verdict: 'no-image',
    text: {
      en: 'No criterion is met: the rule says a knee X-ray series is not needed.',
      fa: 'هیچ‌یک از معیارها وجود ندارد: طبق این قانون رادیوگرافی زانو لازم نیست.',
      tr: 'Ölçütlerin hiçbiri yok: kurala göre diz grafisi gerekmiyor.',
    },
  },
];

/* ------------------------------------------------------------------ Canadian C-spine rule */

const cspineNodes: RuleNode[] = [
  {
    kind: 'ask',
    id: 'age-65',
    q: { en: 'Is the patient 65 or older?', fa: 'آیا بیمار ۶۵ سال یا بیشتر دارد؟', tr: 'Hasta 65 yaşında ya da daha büyük mü?' },
    help: {
      en: 'The first three questions are the high-risk factors: any one of them means imaging.',
      fa: 'سه پرسش نخست عوامل پرخطرند: وجود هر یک از آن‌ها یعنی تصویربرداری لازم است.',
      tr: 'İlk üç soru yüksek risk etkenleridir: herhangi biri varsa görüntüleme gerekir.',
    },
    yes: 'image',
    no: 'dangerous-mechanism',
  },
  {
    kind: 'ask',
    id: 'dangerous-mechanism',
    q: {
      en: 'Was the mechanism of injury dangerous?',
      fa: 'آیا مکانیسم آسیب خطرناک بوده است؟',
      tr: 'Yaralanma mekanizması tehlikeli miydi?',
    },
    help: {
      en: 'Dangerous: a fall from more than 3 ft (91 cm) or five stairs; an axial load to the head (for example diving); a high-speed motor vehicle collision (over 100 km/h), a rollover or an ejection; a crash on a motorized recreational vehicle; or a bicycle collision.',
      fa: 'خطرناک یعنی: سقوط از ارتفاع بیش از ۹۱ سانتی‌متر یا پنج پله؛ بار محوری روی سر (مثلاً شیرجه)؛ تصادف خودرو با سرعت بالا (بیش از ۱۰۰ کیلومتر در ساعت)، واژگونی یا پرت شدن از خودرو؛ تصادف با وسیلهٔ نقلیهٔ موتوری تفریحی؛ یا برخورد در دوچرخه‌سواری.',
      tr: 'Tehlikeli: 91 cm’den (3 ft) ya da beş basamaktan yüksekten düşme; başa eksenel yüklenme (örneğin suya atlama); yüksek hızlı motorlu taşıt kazası (100 km/sa üzeri), takla atma ya da araçtan fırlama; motorlu eğlence aracıyla kaza; ya da bisiklet çarpışması.',
    },
    yes: 'image',
    no: 'paresthesia',
  },
  {
    kind: 'ask',
    id: 'paresthesia',
    q: {
      en: 'Are there paresthesias in the extremities?',
      fa: 'آیا در اندام‌ها پارستزی (گزگز یا مورمور) وجود دارد؟',
      tr: 'Ekstremitelerde parestezi var mı?',
    },
    yes: 'image',
    no: 'low-risk',
  },
  {
    kind: 'ask',
    id: 'low-risk',
    q: {
      en: 'Is any low-risk factor present that allows the range of motion to be tested safely?',
      fa: 'آیا دست‌کم یک عامل کم‌خطر هست که بررسی ایمن دامنهٔ حرکت گردن را ممکن کند؟',
      tr: 'Hareket açıklığının güvenle değerlendirilmesine izin veren düşük risk etkenlerinden biri var mı?',
    },
    help: {
      en: 'Low-risk factors: a simple rear-end motor vehicle collision; sitting position in the emergency department; walking at any time since the injury; neck pain that did not start immediately after the injury; or no midline cervical spine tenderness. A rear-end collision is not simple if the vehicle was pushed into oncoming traffic, hit by a bus, a large truck or a high-speed vehicle, or rolled over.',
      fa: 'عوامل کم‌خطر: تصادف سادهٔ خودرو از پشت؛ نشسته بودن در اورژانس؛ راه رفتن در هر زمانی پس از آسیب؛ گردن‌دردی که بلافاصله پس از آسیب شروع نشده؛ یا نبودِ حساسیت در خط وسط ستون گردنی. تصادف از پشت ساده نیست اگر خودرو به مسیر خودروهای روبه‌رو رانده شده، با اتوبوس، کامیون بزرگ یا خودروی پرسرعت برخورد کرده یا واژگون شده باشد.',
      tr: 'Düşük risk etkenleri: basit arkadan çarpmalı motorlu taşıt kazası; acil serviste oturur durumda olmak; yaralanmadan bu yana herhangi bir anda yürümüş olmak; yaralanmadan hemen sonra başlamayan boyun ağrısı; ya da servikal omurgada orta hatta hassasiyet olmaması. Araç karşı şeritteki trafiğe itildiyse, otobüs, büyük kamyon ya da yüksek hızlı bir araç çarptıysa veya takla attıysa arkadan çarpma basit sayılmaz.',
    },
    yes: 'rotation',
    no: 'image',
  },
  {
    kind: 'ask',
    id: 'rotation',
    q: {
      en: 'Can the patient actively rotate the neck 45° to the left and to the right?',
      fa: 'آیا بیمار می‌تواند گردن را به‌طور فعال ۴۵ درجه به چپ و ۴۵ درجه به راست بچرخاند؟',
      tr: 'Hasta boynunu aktif olarak sola ve sağa 45° döndürebiliyor mu?',
    },
    yes: 'no-image',
    no: 'image',
  },
  {
    kind: 'end',
    id: 'image',
    verdict: 'image',
    text: {
      en: 'The rule says cervical spine radiography is indicated.',
      fa: 'طبق این قانون، رادیوگرافی ستون فقرات گردنی لازم است.',
      tr: 'Kurala göre servikal omurga grafisi gerekli.',
    },
  },
  {
    kind: 'end',
    id: 'no-image',
    verdict: 'no-image',
    text: {
      en: 'The rule says cervical spine radiography is not needed.',
      fa: 'طبق این قانون، رادیوگرافی ستون فقرات گردنی لازم نیست.',
      tr: 'Kurala göre servikal omurga grafisi gerekmiyor.',
    },
  },
];

/* ------------------------------------------------------------------ the rules */

export const DECISION_RULES: readonly DecisionRule[] = [
  {
    id: 'ottawa-ankle',
    name: {
      en: 'Ottawa ankle rules: ankle X-ray series',
      fa: 'قوانین مچ پای اتاوا: رادیوگرافی مچ پا',
      tr: 'Ottawa ayak bileği kuralları: ayak bileği grafisi',
    },
    appliesTo: ANKLE_APPLIES,
    notFor: ANKLE_NOT_FOR,
    start: 'malleolar-pain',
    nodes: ankleNodes,
    accuracy: ankleAccuracy,
    source: STIELL_1993_ANKLE,
  },
  {
    id: 'ottawa-foot',
    name: {
      en: 'Ottawa ankle rules: foot X-ray series',
      fa: 'قوانین مچ پای اتاوا: رادیوگرافی پا',
      tr: 'Ottawa ayak bileği kuralları: ayak grafisi',
    },
    appliesTo: ANKLE_APPLIES,
    notFor: ANKLE_NOT_FOR,
    start: 'midfoot-pain',
    nodes: footNodes,
    accuracy: footAccuracy,
    source: STIELL_1993_ANKLE,
  },
  {
    id: 'ottawa-knee',
    name: { en: 'Ottawa knee rule', fa: 'قانون زانوی اتاوا', tr: 'Ottawa diz kuralı' },
    appliesTo: {
      en: 'Adults (18 and over, as in the original validation studies) with an acute knee injury, to decide whether a knee X-ray series is needed.',
      fa: 'بزرگسالان ۱۸ سال و بالاتر (مانند مطالعه‌های اعتبارسنجی اصلی) با آسیب حاد زانو، برای تصمیم‌گیری دربارهٔ لزوم رادیوگرافی زانو.',
      tr: 'Akut diz yaralanması olan yetişkinler (özgün geçerlik çalışmalarındaki gibi 18 yaş ve üzeri); diz grafisi gerekip gerekmediğine karar vermek için.',
    },
    notFor: {
      en: 'Not for people under 18, injuries more than 7 days old, patients referred with X-rays already taken, a return visit for the same injury, injuries of the skin alone, multiple trauma, pregnancy, paraplegia, or an altered level of consciousness.',
      fa: 'برای افراد زیر ۱۸ سال، آسیب‌های قدیمی‌تر از ۷ روز، بیمارانی که با رادیوگرافیِ گرفته‌شده ارجاع شده‌اند، مراجعهٔ دوباره برای همان آسیب، آسیب‌هایی که فقط پوستی‌اند، ترومای متعدد، بارداری، پاراپلژی یا کاهش سطح هوشیاری به کار نمی‌رود.',
      tr: '18 yaş altındakiler, 7 günden eski yaralanmalar, grafisi çekilmiş olarak sevk edilenler, aynı yaralanma için yeniden başvuru, yalnızca deriyi ilgilendiren yaralanmalar, çoklu travma, gebelik, parapleji ya da bilinç düzeyinde değişiklik için kullanılmaz.',
    },
    start: 'age-55',
    nodes: kneeNodes,
    accuracy: [
      {
        condition: {
          en: 'Knee fracture after acute knee injury, adults',
          fa: 'شکستگی زانو پس از آسیب حاد زانو در بزرگسالان',
          tr: 'Yetişkinlerde akut diz yaralanması sonrası diz kırığı',
        },
        reference: 'radiography or follow-up',
        sn: 0.985,
        snCI: [0.932, 1],
        sp: 0.486,
        spCI: [0.434, 0.51],
        lrNeg: 0.05,
        kind: 'meta-analysis',
        studies: 6,
        participants: 4249,
        source: BACHMANN_2004,
      },
    ],
    source: STIELL_1995_KNEE,
  },
  {
    id: 'canadian-c-spine',
    name: {
      en: 'Canadian C-spine rule',
      fa: 'قانون ستون فقرات گردنی کانادایی',
      tr: 'Kanada servikal omurga kuralı',
    },
    appliesTo: {
      en: 'Alert (GCS 15), stable patients aged 16 or over within 48 hours of blunt trauma to the head or neck: those with neck pain, or without neck pain but with a visible injury above the clavicles, who have not walked and had a dangerous mechanism.',
      fa: 'بیماران هوشیار (GCS برابر ۱۵) و پایدار ۱۶ سال و بالاتر، در ۴۸ ساعت نخست پس از ترومای غیرنافذ به سر یا گردن: کسانی که گردن‌درد دارند، یا گردن‌درد ندارند ولی آسیب آشکاری بالای ترقوه دارند، راه نرفته‌اند و مکانیسم آسیبشان خطرناک بوده است.',
      tr: 'Baş ya da boyna künt travmadan sonraki 48 saat içinde, bilinci açık (GKS 15) ve stabil, 16 yaş ve üzeri hastalar: boyun ağrısı olanlar ya da boyun ağrısı olmayıp klavikulaların üstünde görünür yaralanması olan, yürümemiş ve tehlikeli mekanizmayla yaralanmış olanlar.',
    },
    notFor: {
      en: 'Not for people under 16, penetrating trauma, acute paralysis, known vertebral disease, or a return visit for the same injury; nor for patients who are not fully alert (GCS below 15), have abnormal vital signs, or were injured more than 48 hours ago.',
      fa: 'برای افراد زیر ۱۶ سال، ترومای نافذ، فلج حاد، بیماری شناخته‌شدهٔ ستون فقرات یا مراجعهٔ دوباره برای همان آسیب به کار نمی‌رود؛ همچنین برای بیمارانی که کاملاً هوشیار نیستند (GCS کمتر از ۱۵)، علائم حیاتی غیرطبیعی دارند یا بیش از ۴۸ ساعت از آسیبشان گذشته است.',
      tr: '16 yaş altındakiler, penetran travma, akut felç, bilinen omurga hastalığı ya da aynı yaralanma için yeniden başvuru için kullanılmaz; bilinci tam açık olmayan (GKS 15’in altında), yaşam bulguları anormal olan ya da 48 saatten önce yaralanmış hastalar için de kullanılmaz.',
    },
    start: 'age-65',
    nodes: cspineNodes,
    accuracy: [
      {
        condition: {
          en: 'Clinically important cervical spine injury (derivation study, cross-validated)',
          fa: 'آسیب مهم بالینی ستون فقرات گردنی (مطالعهٔ استخراج قانون، با اعتبارسنجی متقاطع)',
          tr: 'Klinik açıdan önemli servikal omurga yaralanması (türetme çalışması, çapraz doğrulamalı)',
        },
        reference: 'plain radiography, CT and a structured follow-up telephone interview',
        sn: 1,
        snCI: [0.98, 1],
        sp: 0.425,
        spCI: [0.4, 0.44],
        kind: 'diagnostic-study',
        participants: 8924,
        source: STIELL_2001_CSPINE,
      },
    ],
    source: STIELL_2001_CSPINE,
  },
];
