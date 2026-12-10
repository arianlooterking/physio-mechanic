/**
 * The special-tests library: well-known orthopaedic clinical tests, how to do them, what counts as positive,
 * and how accurate they are, in English, Persian and Turkish. Like the other clinic data, a first draft until
 * a physiotherapist has read it; the Turkish has not been read by a native speaker.
 *
 * Every sensitivity, specificity, confidence interval and likelihood ratio below was read in the source cited
 * next to it (December 2026): the abstract, or the full text where the abstract does not give the number
 * (each source constant says which). Nothing was filled in from memory or computed by us; a value a source
 * does not print is simply absent (the page then computes likelihood ratios itself and says so).
 *
 * Conventions:
 * - `reference` says "varied across included studies" for reviews whose readable text does not name one
 *   reference standard.
 * - `studies` is given only where the source prints the number of studies behind that pooled value.
 * - Where a review only tabulates one study's numbers (Rubinstein 2007, cervical radiculopathy), `kind` stays
 *   'systematic-review' (where the numbers were read), `studies` is 1, and the condition names the study.
 * - Procedures and explanations are our own words. Angles in the steps describe the usual way to perform a
 *   test; they are not diagnostic thresholds.
 */
import type { Source, SpecialTest } from '../types';

/* ------------------------------------------------------------------ sources */

/** Shoulder meta-analysis update. Neer, Hawkins–Kennedy and painful arc pooled Sn/Sp: abstract. */
const HEGEDUS_2012: Source = {
  cite: 'Hegedus EJ, Goode AP, Cook CE, et al. Br J Sports Med. 2012;46(14):964–978',
  doi: '10.1136/bjsports-2012-091066',
  pmid: '22773322',
};

/** Shoulder meta-analysis. Table 2 (full text, PMC5267375): studies, Sn and Sp with 95% CI, LR+/LR−. */
const GISMERVIK_2017: Source = {
  cite: 'Gismervik SØ, Drogset JO, Granviken F, Rø M, Leivseth G. BMC Musculoskelet Disord. 2017;18:41',
  doi: '10.1186/s12891-017-1400-0',
  pmid: '28122541',
};

/** ROW cohort, 187 shoulders analysed, MRI plus clinician certainty. Table 3 (full text, PMC5218987). */
const JAIN_2017: Source = {
  cite: 'Jain NB, Luz J, Higgins LD, et al. Am J Phys Med Rehabil. 2017;96(3):176–183',
  doi: '10.1097/PHM.0000000000000566',
  pmid: '27386812',
};

/** 363 patients examined before arthroscopy. Sn, Sp and LR+ with apprehension as the criterion: abstract. */
const FARBER_2006: Source = {
  cite: 'Farber AJ, Castillo R, Clough M, Bahk M, McFarland EG. J Bone Joint Surg Am. 2006;88(7):1467–1474',
  doi: '10.2106/JBJS.E.00594',
};

/** ACL meta-analysis. Lachman, pivot shift and anterior drawer (chronic) Sn/Sp with 95% CI: abstract. */
const BENJAMINSE_2006: Source = {
  cite: 'Benjaminse A, Gokeler A, van der Schans CP. J Orthop Sports Phys Ther. 2006;36(5):267–288',
  doi: '10.2519/jospt.2006.2011',
  pmid: '16715828',
};

/** Meniscus meta-analysis. McMurray, Apley and joint line tenderness pooled Sn/Sp: abstract. */
const HEGEDUS_2007: Source = {
  cite: 'Hegedus EJ, Cook C, Hasselblad V, Goode A, McCrory DC. J Orthop Sports Phys Ther. 2007;37(9):541–550',
  doi: '10.2519/jospt.2007.2560',
  pmid: '17939613',
};

/** Meniscus meta-analysis (9 studies, n = 1234). McMurray, joint line tenderness, Thessaly 20°: abstract. */
const SMITH_2015: Source = {
  cite: 'Smith BE, Thacker D, Crewesmith A, Hall M. Evid Based Med. 2015;20(3):88–97',
  doi: '10.1136/ebmed-2014-110160',
};

/** FAI syndrome, 63 patients (69 hips). Table 4 (full text, PMC7511272). */
const PALSSON_2020: Source = {
  cite: 'Pålsson A, Kostogiannis I, Ageberg E. Knee Surg Sports Traumatol Arthrosc. 2020;28(10):3382–3392',
  doi: '10.1007/s00167-020-06005-5',
  pmid: '32335699',
};

/** Hip meta-analysis. Patellar–pubic percussion pooled Sn/Sp with 95% CI: abstract. */
const REIMAN_2013: Source = {
  cite: 'Reiman MP, Goode AP, Hegedus EJ, Cook CE, Wright AA. Br J Sports Med. 2013;47(14):893–902',
  doi: '10.1136/bjsports-2012-091035',
  pmid: '22773321',
};

/** Straight leg raise review with pooling, surgery as reference. Pooled Sn/Sp with 95% CI: abstract. */
const DEVILLE_2000: Source = {
  cite: 'Devillé WL, van der Windt DA, Dzaferagic A, Bezemer PD, Bouter LM. Spine. 2000;25(9):1140–1147',
  doi: '10.1097/00007632-200005010-00016',
};

/** Case–control study, 75 patients, MRI. Slump and SLR Sn/Sp: abstract. */
const MAJLESI_2008: Source = {
  cite: 'Majlesi J, Togay H, Ünalan H, Toprak S. J Clin Rheumatol. 2008;14(2):87–91',
  doi: '10.1097/RHU.0b013e31816b2f99',
};

/** 48 patients, intra-articular injection. 3 of 6 Sn/Sp: abstract; 2 of 4 and single tests: Tables 2 and 5 (full text). */
const LASLETT_2005: Source = {
  cite: 'Laslett M, Aprill CN, McDonald B, Young SB. Man Ther. 2005;10(3):207–218',
  doi: '10.1016/j.math.2005.01.003',
  pmid: '16038856',
};

/** Review of neck provocation tests (no pooling). Table 4 (full text, PMC2200707), Wainner et al. 2003 rows. */
const RUBINSTEIN_2007: Source = {
  cite: 'Rubinstein SM, Pool JJ, van Tulder MW, Riphagen II, de Vet HC. Eur Spine J. 2007;16(3):307–319',
  doi: '10.1007/s00586-006-0225-6',
  pmid: '17013656',
};

/** 60 people with headache (20 CGH, 20 migraine, 20 mixed). Sn, Sp, LRs with 95% CI: full text. */
const HALL_2010: Source = {
  cite: 'Hall TM, Briffa K, Hopper D, Robinson K. J Headache Pain. 2010;11(5):391–397',
  doi: '10.1007/s10194-010-0222-3',
  pmid: '20508964',
};

/** 174 ruptures and 28 intact tendons. Calf squeeze and Matles Sn/Sp: abstract. */
const MAFFULLI_1998: Source = {
  cite: 'Maffulli N. Am J Sports Med. 1998;26(2):266–270',
  doi: '10.1177/03635465980260021801',
  pmid: '9548122',
};

/** 160 patients after inversion trauma. Delayed and early examination Sn/Sp: full text. */
const VAN_DIJK_1996: Source = {
  cite: 'van Dijk CN, Mol BW, Lim LS, Marti RK, Bossuyt PM. Acta Orthop Scand. 1996;67(6):566–570',
  doi: '10.3109/17453679608997757',
};

/** 87 ankle sprains, MRI. Table 3 (full text): Sn, Sp and LRs with 95% CI. */
const SMAN_2015: Source = {
  cite: 'Sman AD, Hiller CE, Rae K, et al. Br J Sports Med. 2015;49(5):323–329',
  doi: '10.1136/bjsports-2013-092787',
  pmid: '24255766',
};

/** Carpal tunnel review (sample-size-weighted averages). Phalen, Tinel, carpal compression Sn/Sp: abstract. */
const MACDERMID_2004: Source = {
  cite: 'MacDermid JC, Wessel J. J Hand Ther. 2004;17(2):309–319',
  doi: '10.1197/j.jht.2004.02.015',
  pmid: '15162113',
};

/** 958 adults and 778 children with elbow injury. Sn, Sp with 95% CI and LR−: full text (PMC2600962). */
const APPELBOAM_2008: Source = {
  cite: 'Appelboam A, Reuben AD, Benger JR, et al. BMJ. 2008;337:a2428',
  doi: '10.1136/bmj.a2428',
  pmid: '19066257',
};

const VARIED = 'varied across included studies';

/* ------------------------------------------------------------------ tests */

export const SPECIAL_TESTS: readonly SpecialTest[] = [
  /* ---------------------------------------------------------------- cervical */
  {
    id: 'spurling-test',
    name: { en: 'Spurling test', fa: 'تست اسپرلینگ', tr: 'Spurling testi' },
    aka: ['Foraminal compression test', 'Spurling’s manoeuvre'],
    region: 'cervical',
    purpose: {
      en: 'Narrows the intervertebral foramen to reproduce arm symptoms from cervical radiculopathy.',
      fa: 'تنگ کردن سوراخ بین‌مهره‌ای برای ایجاد علائم بازو در رادیکولوپاتی گردنی.',
      tr: 'Servikal radikülopatide koldaki belirtileri oluşturmak için intervertebral foramenı daraltır.',
    },
    position: {
      en: 'Patient sitting. The examiner stands behind the patient.',
      fa: 'بیمار نشسته است. درمانگر پشت سر بیمار می‌ایستد.',
      tr: 'Hasta oturur. Terapist hastanın arkasında durur.',
    },
    steps: {
      en: [
        'Side-bend the patient’s head towards the symptomatic side.',
        'Place your hands on top of the head and press gently downwards.',
        'Hold briefly and ask about symptoms in the arm.',
        'Release at once if the pressure causes severe pain or new neurological symptoms.',
      ],
      fa: [
        'سر بیمار را به سمت علامت‌دار خم کنید (لترال فلکشن).',
        'دست‌ها را روی سر بیمار بگذارید و آرام به پایین فشار بیاورید.',
        'کوتاه نگه دارید و دربارهٔ علائم بازو بپرسید.',
        'اگر فشار باعث درد شدید یا علائم عصبی تازه شد، فوراً رها کنید.',
      ],
      tr: [
        'Hastanın başını belirtili tarafa doğru lateral fleksiyona getirin.',
        'Ellerinizi başın üstüne koyun ve nazikçe aşağı doğru bastırın.',
        'Kısa süre tutun ve koldaki belirtileri sorun.',
        'Basınç şiddetli ağrıya ya da yeni nörolojik belirtilere yol açarsa hemen bırakın.',
      ],
    },
    positive: {
      en: 'Reproduction of the patient’s arm pain, tingling or numbness. Neck pain alone is not a positive result.',
      fa: 'بروز درد، گزگز یا بی‌حسی آشنای بیمار در بازو. درد گردن به‌تنهایی نتیجهٔ مثبت نیست.',
      tr: 'Hastanın koldaki bildik ağrısının, karıncalanmasının ya da uyuşukluğunun ortaya çıkması. Tek başına boyun ağrısı pozitif sonuç değildir.',
    },
    accuracy: [
      {
        condition: {
          en: 'cervical radiculopathy (one study in the review: Wainner et al. 2003, Spurling test without rotation)',
          fa: 'رادیکولوپاتی گردنی (یک مطالعه در این مرور: Wainner و همکاران ۲۰۰۳، تست اسپرلینگ بدون چرخش)',
          tr: 'servikal radikülopati (derlemedeki tek çalışma: Wainner ve ark. 2003, rotasyonsuz Spurling testi)',
        },
        reference: 'needle EMG and nerve conduction studies',
        sn: 0.5,
        sp: 0.86,
        snCI: [0.27, 0.73],
        spCI: [0.77, 0.94],
        kind: 'systematic-review',
        studies: 1,
        participants: 82,
        source: RUBINSTEIN_2007,
      },
    ],
    note: {
      en: 'Specific but not sensitive: a positive test supports cervical radiculopathy, a negative one does not rule it out. Do not perform it when instability, fracture or myelopathy is suspected.',
      fa: 'ویژگی خوب ولی حساسیت کمی دارد: نتیجهٔ مثبت از رادیکولوپاتی گردنی پشتیبانی می‌کند، اما نتیجهٔ منفی آن را رد نمی‌کند. در شک به ناپایداری، شکستگی یا میلوپاتی آن را انجام ندهید.',
      tr: 'Özgüllüğü iyi, duyarlılığı düşüktür: pozitif sonuç servikal radikülopatiyi destekler, negatif sonuç ise dışlamaz. İnstabilite, kırık ya da miyelopati şüphesinde uygulamayın.',
    },
  },
  {
    id: 'neck-distraction-test',
    name: { en: 'Neck distraction test', fa: 'تست دیستراکشن گردن', tr: 'Boyun distraksiyon testi' },
    aka: ['Cervical distraction test', 'Traction test'],
    region: 'cervical',
    purpose: {
      en: 'Lifts the head to open the intervertebral foramina and see whether arm symptoms ease, for cervical radiculopathy.',
      fa: 'کشیدن سر برای باز کردن سوراخ‌های بین‌مهره‌ای و دیدن اینکه آیا علائم بازو کم می‌شود؛ برای رادیکولوپاتی گردنی.',
      tr: 'Servikal radikülopatide intervertebral foramenleri açmak için başı çeker ve koldaki belirtilerin azalıp azalmadığına bakar.',
    },
    position: {
      en: 'Patient supine. The examiner stands at the head of the bed.',
      fa: 'بیمار طاق‌باز است. درمانگر بالای سر بیمار می‌ایستد.',
      tr: 'Hasta sırtüstü. Terapist yatağın baş ucunda durur.',
    },
    steps: {
      en: [
        'Cradle the head with one hand under the back of the skull and the other under the chin.',
        'Bring the neck into slight, comfortable flexion.',
        'Gradually pull the head upwards, in line with the spine.',
        'Ask whether the arm symptoms change.',
      ],
      fa: [
        'سر را طوری بگیرید که یک دست زیر پس‌سر و دست دیگر زیر چانه باشد.',
        'گردن را در فلکشن مختصر و راحت قرار دهید.',
        'سر را به‌تدریج و در امتداد ستون فقرات به سمت بالا بکشید.',
        'بپرسید آیا علائم بازو تغییر می‌کند.',
      ],
      tr: [
        'Bir eliniz kafatasının arkasının altında, diğeri çenenin altında olacak şekilde başı kavrayın.',
        'Boynu hafif ve rahat bir fleksiyona getirin.',
        'Başı omurga doğrultusunda kademeli olarak yukarı doğru çekin.',
        'Koldaki belirtilerin değişip değişmediğini sorun.',
      ],
    },
    positive: {
      en: 'The arm symptoms ease or disappear during the pull.',
      fa: 'علائم بازو در حین کشش کم می‌شود یا از بین می‌رود.',
      tr: 'Çekme sırasında koldaki belirtilerin azalması ya da kaybolması.',
    },
    accuracy: [
      {
        condition: {
          en: 'cervical radiculopathy (one study in the review: Wainner et al. 2003)',
          fa: 'رادیکولوپاتی گردنی (یک مطالعه در این مرور: Wainner و همکاران ۲۰۰۳)',
          tr: 'servikal radikülopati (derlemedeki tek çalışma: Wainner ve ark. 2003)',
        },
        reference: 'needle EMG and nerve conduction studies',
        sn: 0.44,
        sp: 0.9,
        snCI: [0.21, 0.67],
        spCI: [0.82, 0.98],
        kind: 'systematic-review',
        studies: 1,
        participants: 82,
        source: RUBINSTEIN_2007,
      },
    ],
    note: {
      en: 'Specific but not sensitive: relief supports cervical radiculopathy, but no change does not rule it out.',
      fa: 'ویژگی خوب ولی حساسیت کمی دارد: کم شدن علائم از رادیکولوپاتی گردنی پشتیبانی می‌کند، اما تغییر نکردن علائم آن را رد نمی‌کند.',
      tr: 'Özgüllüğü iyi, duyarlılığı düşüktür: rahatlama servikal radikülopatiyi destekler, ama değişiklik olmaması onu dışlamaz.',
    },
  },
  {
    id: 'upper-limb-tension-test-a',
    name: {
      en: 'Upper limb tension test A (median nerve)',
      fa: 'تست کششی اندام فوقانی A (عصب مدیان)',
      tr: 'Üst ekstremite gerilim testi A (median sinir)',
    },
    aka: ['ULTT A', 'ULTT1', 'ULNT1', 'Elvey test', 'Median nerve tension test'],
    region: 'cervical',
    purpose: {
      en: 'Tensions the median nerve and the lower cervical nerve roots in sequence; mainly used to rule out cervical radiculopathy.',
      fa: 'کشش پی‌درپی عصب مدیان و ریشه‌های عصبی گردنی تحتانی؛ بیشتر برای رد رادیکولوپاتی گردنی به کار می‌رود.',
      tr: 'Median siniri ve alt servikal sinir köklerini sırayla gerer; esas olarak servikal radikülopatiyi dışlamak için kullanılır.',
    },
    position: {
      en: 'Patient supine near the edge of the bed. The examiner stands at the tested side, facing the patient’s head.',
      fa: 'بیمار طاق‌باز و نزدیک لبهٔ تخت است. درمانگر در سمت مورد آزمون، رو به سر بیمار می‌ایستد.',
      tr: 'Hasta sırtüstü, yatağın kenarına yakın. Terapist test edilen tarafta, hastanın başına dönük durur.',
    },
    steps: {
      en: [
        'Hold the shoulder girdle down (scapular depression).',
        'Abduct the shoulder to about 90° with the elbow bent.',
        'Supinate the forearm, extend the wrist and fingers, and rotate the shoulder externally.',
        'Slowly straighten the elbow.',
        'Add neck side-bending away from, then towards, the tested side, and ask how the symptoms change.',
      ],
      fa: [
        'کمربند شانه‌ای را به پایین نگه دارید (دپرشن کتف).',
        'شانه را با آرنج خم تا حدود ۹۰ درجه ابداکشن دهید.',
        'ساعد را سوپینه کنید، مچ و انگشتان را اکستنشن دهید و شانه را به چرخش خارجی ببرید.',
        'آرنج را آهسته صاف کنید.',
        'گردن را ابتدا به سمت مخالف و سپس به سمت مورد آزمون خم کنید و بپرسید علائم چگونه تغییر می‌کند.',
      ],
      tr: [
        'Omuz kuşağını aşağıda tutun (skapula depresyonu).',
        'Dirsek bükülüyken omzu yaklaşık 90° abdüksiyona getirin.',
        'Önkolu supinasyona, el bileğini ve parmakları ekstansiyona getirin, omzu dış rotasyona götürün.',
        'Dirseği yavaşça düzleştirin.',
        'Boynu önce karşı tarafa, sonra test edilen tarafa doğru lateral fleksiyona getirin ve belirtilerin nasıl değiştiğini sorun.',
      ],
    },
    positive: {
      en: 'Reproduction of the patient’s arm symptoms, a clear side-to-side difference in elbow extension, or symptoms that increase with neck side-bending away from the tested side and ease with side-bending towards it.',
      fa: 'بروز علائم آشنای بیمار در بازو، تفاوت آشکار اکستنشن آرنج بین دو طرف، یا علائمی که با خم کردن گردن به سمت مخالف بیشتر و با خم کردن به همان سمت کمتر می‌شود.',
      tr: 'Hastanın koldaki bildik belirtilerinin ortaya çıkması, iki taraf arasında dirsek ekstansiyonunda belirgin fark ya da boynun karşı tarafa eğilmesiyle artan, aynı tarafa eğilmesiyle azalan belirtiler.',
    },
    accuracy: [
      {
        condition: {
          en: 'cervical radiculopathy (one study in the review: Wainner et al. 2003)',
          fa: 'رادیکولوپاتی گردنی (یک مطالعه در این مرور: Wainner و همکاران ۲۰۰۳)',
          tr: 'servikal radikülopati (derlemedeki tek çalışma: Wainner ve ark. 2003)',
        },
        reference: 'needle EMG and nerve conduction studies',
        sn: 0.97,
        sp: 0.22,
        snCI: [0.9, 1.0],
        spCI: [0.12, 0.33],
        kind: 'systematic-review',
        studies: 1,
        participants: 82,
        source: RUBINSTEIN_2007,
      },
    ],
    note: {
      en: 'Very sensitive but not specific: a negative test makes cervical radiculopathy unlikely, while a positive test proves little. Use it to rule out, and confirm with other tests.',
      fa: 'حساسیت بسیار بالا ولی ویژگی پایینی دارد: نتیجهٔ منفی رادیکولوپاتی گردنی را بعید می‌کند، اما نتیجهٔ مثبت چیز زیادی را ثابت نمی‌کند. از آن برای رد کردن استفاده کنید و برای تأیید سراغ تست‌های دیگر بروید.',
      tr: 'Duyarlılığı çok yüksek, özgüllüğü düşüktür: negatif sonuç servikal radikülopati olasılığını çok düşürür, pozitif sonuç ise pek bir şey kanıtlamaz. Dışlamak için kullanın, doğrulamak için diğer testlere başvurun.',
    },
  },
  {
    id: 'cervical-flexion-rotation-test',
    name: {
      en: 'Cervical flexion–rotation test',
      fa: 'تست فلکشن-روتیشن گردن',
      tr: 'Servikal fleksiyon-rotasyon testi',
    },
    aka: ['Flexion–rotation test', 'FRT', 'CFRT'],
    region: 'cervical',
    purpose: {
      en: 'Assesses rotation at C1–C2 with the lower neck held in full flexion, for cervicogenic headache.',
      fa: 'ارزیابی چرخش در سطح C1–C2 با نگه داشتن گردن تحتانی در فلکشن کامل، برای سردرد گردنی (سرویکوژنیک).',
      tr: 'Servikojenik baş ağrısı için alt boyun tam fleksiyonda tutulurken C1–C2 düzeyindeki rotasyonu değerlendirir.',
    },
    position: {
      en: 'Patient supine and relaxed. The examiner sits or stands at the head of the bed.',
      fa: 'بیمار طاق‌باز و شل است. درمانگر بالای سر بیمار می‌نشیند یا می‌ایستد.',
      tr: 'Hasta sırtüstü ve gevşek. Terapist yatağın baş ucunda oturur ya da durur.',
    },
    steps: {
      en: [
        'Flex the neck fully and hold it at end range.',
        'Keeping the flexion, rotate the head passively to one side, then to the other.',
        'Stop on each side at firm resistance or when the patient reports pain, whichever comes first.',
        'Estimate (or measure) the range to each side and compare.',
      ],
      fa: [
        'گردن را به فلکشن کامل ببرید و در انتهای دامنه نگه دارید.',
        'با حفظ فلکشن، سر را به‌صورت غیرفعال به یک سمت و سپس به سمت دیگر بچرخانید.',
        'در هر سمت با رسیدن به مقاومت محکم یا شروع درد، هر کدام زودتر رخ داد، متوقف شوید.',
        'دامنهٔ چرخش هر سمت را تخمین بزنید (یا اندازه بگیرید) و مقایسه کنید.',
      ],
      tr: [
        'Boynu tam fleksiyona getirin ve hareket sonunda tutun.',
        'Fleksiyonu koruyarak başı pasif olarak önce bir tarafa, sonra diğer tarafa döndürün.',
        'Her iki tarafta da sert dirence ulaştığınızda ya da hasta ağrı bildirdiğinde (hangisi önce olursa) durun.',
        'Her iki taraftaki hareket açıklığını tahmin edin (ya da ölçün) ve karşılaştırın.',
      ],
    },
    positive: {
      en: 'Clearly less rotation to one side. In the cited study, a visually estimated loss of more than 10° from an expected 44° counted as positive.',
      fa: 'چرخش به یک سمت به‌وضوح کمتر است. در مطالعهٔ مورد استناد، کاهش بیش از ۱۰ درجه نسبت به دامنهٔ مورد انتظار ۴۴ درجه (با تخمین چشمی) مثبت در نظر گرفته شد.',
      tr: 'Bir tarafa rotasyonun belirgin şekilde az olması. Kaynak çalışmada, beklenen 44° değerinden gözle tahmin edilen 10°’den fazla kayıp pozitif kabul edildi.',
    },
    accuracy: [
      {
        condition: {
          en: 'cervicogenic headache, compared with migraine and mixed headache',
          fa: 'سردرد گردنی در مقایسه با میگرن و سردرد مختلط',
          tr: 'migren ve karma baş ağrısına karşı servikojenik baş ağrısı',
        },
        reference: 'headache classification criteria (no diagnostic nerve blocks)',
        sn: 0.7,
        sp: 0.7,
        snCI: [0.46, 0.87],
        spCI: [0.53, 0.83],
        lrPos: 2.33,
        lrNeg: 0.43,
        kind: 'diagnostic-study',
        participants: 60,
        source: HALL_2010,
      },
    ],
    note: {
      en: 'Accuracy was only moderate when people with cervicogenic headache were compared with people with migraine or mixed headaches. Use it together with the headache history and other upper cervical findings.',
      fa: 'وقتی افراد دارای سردرد گردنی با افراد دارای میگرن یا سردردهای مختلط مقایسه شدند، دقت تست فقط متوسط بود. آن را همراه شرح حال سردرد و یافته‌های دیگر گردن فوقانی تفسیر کنید.',
      tr: 'Servikojenik baş ağrısı olanlar migren ya da karma baş ağrısı olanlarla karşılaştırıldığında doğruluk yalnızca orta düzeydeydi. Baş ağrısı öyküsü ve diğer üst servikal bulgularla birlikte kullanın.',
    },
  },

  /* ---------------------------------------------------------------- shoulder */
  {
    id: 'neer-test',
    name: { en: 'Neer test', fa: 'تست نیر', tr: 'Neer testi' },
    aka: ['Neer sign', 'Neer impingement sign'],
    region: 'shoulder',
    purpose: {
      en: 'Provokes pain from the subacromial space, for subacromial pain (impingement).',
      fa: 'برانگیختن درد فضای ساب‌آکرومیال، برای درد ساب‌آکرومیال (ایمپینجمنت).',
      tr: 'Subakromiyal sıkışmada (subakromiyal ağrı) subakromiyal aralıktan gelen ağrıyı provoke eder.',
    },
    position: {
      en: 'Patient sitting or standing. The examiner stands behind and to the side being tested.',
      fa: 'بیمار نشسته یا ایستاده است. درمانگر پشت سر بیمار و کمی به سمت شانهٔ مورد آزمون می‌ایستد.',
      tr: 'Hasta oturur ya da ayakta. Terapist hastanın arkasında, test edilen tarafa yakın durur.',
    },
    steps: {
      en: [
        'Fix the scapula with one hand on top of the shoulder so that it cannot elevate.',
        'With the other hand, turn the arm into internal rotation (thumb pointing down).',
        'Raise the straight arm passively forwards, in the plane of the scapula, to the end of range.',
        'Ask whether, and where, the movement reproduces the patient’s pain.',
      ],
      fa: [
        'با یک دست روی شانه، کتف را ثابت کنید تا بالا نرود.',
        'با دست دیگر بازو را در چرخش داخلی نگه دارید (شست رو به پایین).',
        'بازوی صاف را به‌صورت غیرفعال در صفحهٔ کتف به جلو و بالا ببرید تا انتهای دامنه.',
        'بپرسید آیا این حرکت درد آشنای بیمار را ایجاد می‌کند و درد کجاست.',
      ],
      tr: [
        'Bir elinizi omzun üstüne koyarak skapulayı sabitleyin; elevasyon yapmasına izin vermeyin.',
        'Diğer elinizle kolu iç rotasyona getirin (başparmak aşağıya bakar).',
        'Düz kolu skapula düzleminde pasif olarak öne ve yukarı, hareket açıklığının sonuna kadar kaldırın.',
        'Hareketin hastanın bildik ağrısını oluşturup oluşturmadığını ve ağrının yerini sorun.',
      ],
    },
    positive: {
      en: 'The patient’s familiar pain in the front or side of the shoulder near the end of the passive elevation.',
      fa: 'بروز درد آشنای بیمار در جلو یا کنار شانه نزدیک انتهای بالا بردن غیرفعال بازو.',
      tr: 'Pasif elevasyonun sonuna doğru omzun ön ya da yan yüzünde hastanın bildik ağrısının ortaya çıkması.',
    },
    accuracy: [
      {
        condition: {
          en: 'subacromial impingement',
          fa: 'سندرم ایمپینجمنت ساب‌آکرومیال',
          tr: 'subakromiyal sıkışma sendromu',
        },
        reference: VARIED,
        sn: 0.72,
        sp: 0.6,
        kind: 'meta-analysis',
        source: HEGEDUS_2012,
      },
      {
        condition: {
          en: 'subacromial impingement',
          fa: 'سندرم ایمپینجمنت ساب‌آکرومیال',
          tr: 'subakromiyal sıkışma sendromu',
        },
        reference: VARIED,
        sn: 0.59,
        sp: 0.6,
        snCI: [0.52, 0.67],
        spCI: [0.4, 0.77],
        lrPos: 1.48,
        lrNeg: 0.68,
        kind: 'meta-analysis',
        studies: 2,
        source: GISMERVIK_2017,
      },
    ],
    note: {
      en: 'Moderately sensitive and poorly specific: a positive test is common in many painful shoulders, and a negative test does not exclude subacromial pain. Read it together with other tests, never alone.',
      fa: 'حساسیت متوسط و ویژگی پایینی دارد: نتیجهٔ مثبت در بسیاری از شانه‌های دردناک دیده می‌شود و نتیجهٔ منفی هم درد ساب‌آکرومیال را رد نمی‌کند. همیشه آن را همراه تست‌های دیگر تفسیر کنید، نه به‌تنهایی.',
      tr: 'Duyarlılığı orta, özgüllüğü düşüktür: pozitif sonuç birçok ağrılı omuzda görülür, negatif sonuç da subakromiyal ağrıyı dışlamaz. Tek başına değil, her zaman diğer testlerle birlikte yorumlayın.',
    },
  },
  {
    id: 'hawkins-kennedy-test',
    name: { en: 'Hawkins–Kennedy test', fa: 'تست هاوکینز-کندی', tr: 'Hawkins-Kennedy testi' },
    aka: ['Hawkins test', 'Hawkins sign'],
    region: 'shoulder',
    purpose: {
      en: 'Provokes subacromial pain by turning the greater tuberosity under the coracoacromial arch.',
      fa: 'برانگیختن درد ساب‌آکرومیال با چرخاندن توبروزیتهٔ بزرگ استخوان بازو به زیر قوس کوراکوآکرومیال.',
      tr: 'Tuberculum majusu korakoakromiyal arkın altına döndürerek subakromiyal ağrıyı provoke eder.',
    },
    position: {
      en: 'Patient sitting or standing. The examiner stands at the side being tested, facing the patient.',
      fa: 'بیمار نشسته یا ایستاده است. درمانگر در سمت مورد آزمون و رو به بیمار می‌ایستد.',
      tr: 'Hasta oturur ya da ayakta. Terapist test edilen tarafta, hastaya dönük durur.',
    },
    steps: {
      en: [
        'Raise the arm forwards to 90° of flexion and bend the elbow to 90°.',
        'Support the arm under the elbow with one hand and hold the wrist with the other.',
        'Turn the shoulder passively into internal rotation by lowering the forearm, keeping the arm at shoulder height.',
        'Stop at the end of range or when pain appears, and ask where it is felt.',
      ],
      fa: [
        'بازو را تا ۹۰ درجه فلکشن به جلو ببرید و آرنج را ۹۰ درجه خم کنید.',
        'با یک دست زیر آرنج را نگه دارید و با دست دیگر مچ را بگیرید.',
        'با پایین آوردن ساعد، شانه را به‌صورت غیرفعال به چرخش داخلی ببرید و بازو را در ارتفاع شانه نگه دارید.',
        'در انتهای دامنه یا با شروع درد متوقف شوید و بپرسید درد کجا حس می‌شود.',
      ],
      tr: [
        'Kolu 90° fleksiyona kaldırın ve dirseği 90° bükün.',
        'Bir elinizle dirseğin altından kolu destekleyin, diğer elinizle el bileğini tutun.',
        'Kolu omuz hizasında tutarak önkolu aşağı indirin ve omzu pasif olarak iç rotasyona götürün.',
        'Hareket sonunda ya da ağrı başladığında durun ve ağrının nerede hissedildiğini sorun.',
      ],
    },
    positive: {
      en: 'The patient’s familiar pain in the front or side of the shoulder during the internal rotation.',
      fa: 'بروز درد آشنای بیمار در جلو یا کنار شانه هنگام چرخش داخلی.',
      tr: 'İç rotasyon sırasında omzun ön ya da yan yüzünde hastanın bildik ağrısının ortaya çıkması.',
    },
    accuracy: [
      {
        condition: {
          en: 'subacromial impingement',
          fa: 'سندرم ایمپینجمنت ساب‌آکرومیال',
          tr: 'subakromiyal sıkışma sendromu',
        },
        reference: VARIED,
        sn: 0.79,
        sp: 0.59,
        kind: 'meta-analysis',
        source: HEGEDUS_2012,
      },
      {
        condition: {
          en: 'subacromial impingement',
          fa: 'سندرم ایمپینجمنت ساب‌آکرومیال',
          tr: 'subakromiyal sıkışma sendromu',
        },
        reference: VARIED,
        sn: 0.58,
        sp: 0.67,
        snCI: [0.5, 0.66],
        spCI: [0.47, 0.83],
        lrPos: 1.76,
        lrNeg: 0.63,
        kind: 'meta-analysis',
        studies: 2,
        source: GISMERVIK_2017,
      },
    ],
    note: {
      en: 'Sensitive but poorly specific: a negative test makes subacromial pain somewhat less likely, while a positive test proves little on its own.',
      fa: 'حساس است ولی ویژگی کمی دارد: نتیجهٔ منفی احتمال درد ساب‌آکرومیال را تا حدی کم می‌کند، اما نتیجهٔ مثبت به‌تنهایی چیز زیادی را ثابت نمی‌کند.',
      tr: 'Duyarlı ama özgüllüğü düşük bir testtir: negatif sonuç subakromiyal ağrı olasılığını bir miktar azaltır, pozitif sonuç ise tek başına pek bir şey kanıtlamaz.',
    },
  },
  {
    id: 'painful-arc',
    name: { en: 'Painful arc', fa: 'قوس دردناک', tr: 'Ağrılı ark' },
    aka: ['Painful arc sign'],
    region: 'shoulder',
    purpose: {
      en: 'Looks for pain in the middle of active elevation, typical of subacromial pain.',
      fa: 'جست‌وجوی درد در میانهٔ دامنهٔ بالا بردن فعال بازو، که ویژگی درد ساب‌آکرومیال است.',
      tr: 'Aktif elevasyonun orta bölümünde, subakromiyal ağrıya özgü ağrıyı arar.',
    },
    position: {
      en: 'Patient standing. The examiner watches from the front or the side.',
      fa: 'بیمار ایستاده است. درمانگر از جلو یا کنار حرکت را نگاه می‌کند.',
      tr: 'Hasta ayakta. Terapist hareketi önden ya da yandan izler.',
    },
    steps: {
      en: [
        'Ask the patient to raise the arm actively out to the side (or in the plane of the scapula) as high as possible.',
        'Ask the patient to lower it slowly along the same path.',
        'Note where in the range pain starts and stops, on the way up and on the way down.',
      ],
      fa: [
        'از بیمار بخواهید بازو را به‌صورت فعال از کنار (یا در صفحهٔ کتف) تا جایی که می‌تواند بالا ببرد.',
        'از بیمار بخواهید بازو را از همان مسیر آهسته پایین بیاورد.',
        'ببینید درد در کجای دامنه شروع و در کجا تمام می‌شود، هم در رفت و هم در برگشت.',
      ],
      tr: [
        'Hastadan kolunu aktif olarak yandan (ya da skapula düzleminde) yapabildiği kadar yukarı kaldırmasını isteyin.',
        'Hastadan kolu aynı yoldan yavaşça indirmesini isteyin.',
        'Hem çıkışta hem inişte ağrının hareketin hangi noktasında başlayıp bittiğini not edin.',
      ],
    },
    positive: {
      en: 'Pain that appears in the middle part of elevation and eases again higher up or lower down.',
      fa: 'دردی که در میانهٔ دامنهٔ بالا بردن بازو ظاهر می‌شود و بالاتر یا پایین‌تر دوباره کم می‌شود.',
      tr: 'Elevasyonun orta bölümünde ortaya çıkan, daha yukarıda ya da aşağıda yeniden azalan ağrı.',
    },
    accuracy: [
      {
        condition: {
          en: 'subacromial impingement',
          fa: 'سندرم ایمپینجمنت ساب‌آکرومیال',
          tr: 'subakromiyal sıkışma sendromu',
        },
        reference: VARIED,
        sn: 0.53,
        sp: 0.76,
        kind: 'meta-analysis',
        source: HEGEDUS_2012,
      },
    ],
    note: {
      en: 'Fairly specific but not sensitive: a painful arc supports subacromial pain, but its absence does not exclude it.',
      fa: 'ویژگی نسبتاً خوب ولی حساسیت پایینی دارد: وجود قوس دردناک از درد ساب‌آکرومیال پشتیبانی می‌کند، اما نبودن آن این تشخیص را رد نمی‌کند.',
      tr: 'Özgüllüğü görece iyi, duyarlılığı düşüktür: ağrılı ark subakromiyal ağrıyı destekler, ancak olmaması bu tanıyı dışlamaz.',
    },
  },
  {
    id: 'empty-can-test',
    name: { en: 'Empty can test (Jobe test)', fa: 'تست قوطی خالی (تست جاب)', tr: 'Boş kutu testi (Jobe testi)' },
    aka: ['Jobe test', 'Supraspinatus test'],
    region: 'shoulder',
    purpose: {
      en: 'Loads the supraspinatus to look for weakness or pain from a rotator cuff tear.',
      fa: 'وارد کردن بار بر عضلهٔ سوپرااسپیناتوس برای یافتن ضعف یا درد ناشی از پارگی روتاتور کاف.',
      tr: 'Rotator manşet yırtığına bağlı güçsüzlük ya da ağrıyı aramak için supraspinatusu yükler.',
    },
    position: {
      en: 'Patient standing or sitting. The examiner stands in front of the patient.',
      fa: 'بیمار ایستاده یا نشسته است. درمانگر روبه‌روی بیمار می‌ایستد.',
      tr: 'Hasta ayakta ya da oturur. Terapist hastanın karşısında durur.',
    },
    steps: {
      en: [
        'Ask the patient to raise both arms to shoulder height in the plane of the scapula, elbows straight.',
        'Turn both arms into full internal rotation, thumbs pointing to the floor, as if emptying a can.',
        'Press down on both forearms just above the wrists while the patient resists.',
        'Compare strength and pain between the two sides.',
      ],
      fa: [
        'از بیمار بخواهید هر دو بازو را با آرنج صاف در صفحهٔ کتف تا ارتفاع شانه بالا ببرد.',
        'هر دو بازو را به چرخش داخلی کامل ببرید، طوری که شست‌ها رو به زمین باشند، مثل خالی کردن یک قوطی.',
        'روی هر دو ساعد، کمی بالاتر از مچ، به پایین فشار بیاورید و از بیمار بخواهید مقاومت کند.',
        'قدرت و درد دو طرف را با هم مقایسه کنید.',
      ],
      tr: [
        'Hastadan dirsekler düz, iki kolunu skapula düzleminde omuz hizasına kaldırmasını isteyin.',
        'İki kolu da tam iç rotasyona getirin; başparmaklar yere baksın, bir kutuyu boşaltır gibi.',
        'Hasta direnirken iki önkola, el bileklerinin hemen üstünden aşağı doğru bastırın.',
        'İki taraf arasında güç ve ağrıyı karşılaştırın.',
      ],
    },
    positive: {
      en: 'Weakness on the tested side compared with the other side; pain may also be reported.',
      fa: 'ضعف سمت مورد آزمون در مقایسه با سمت دیگر؛ ممکن است درد هم گزارش شود.',
      tr: 'Test edilen tarafta diğer tarafa göre güçsüzlük; ağrı da bildirilebilir.',
    },
    accuracy: [
      {
        condition: {
          en: 'full-thickness rotator cuff tear',
          fa: 'پارگی تمام‌ضخامت روتاتور کاف',
          tr: 'tam kat rotator manşet yırtığı',
        },
        reference: VARIED,
        sn: 0.74,
        sp: 0.77,
        snCI: [0.39, 0.92],
        spCI: [0.69, 0.83],
        kind: 'meta-analysis',
        studies: 2,
        source: GISMERVIK_2017,
      },
      {
        condition: {
          en: 'any rotator cuff tear (partial or full thickness)',
          fa: 'هر نوع پارگی روتاتور کاف (نسبی یا تمام‌ضخامت)',
          tr: 'herhangi bir rotator manşet yırtığı (kısmi ya da tam kat)',
        },
        reference: 'MRI (read blind) combined with clinician certainty',
        sn: 0.88,
        sp: 0.62,
        snCI: [0.8, 0.96],
        spCI: [0.53, 0.71],
        lrPos: 2.3,
        kind: 'diagnostic-study',
        participants: 187,
        source: JAIN_2017,
      },
    ],
    note: {
      en: 'Moderate accuracy; it cannot show the size or depth of a tear. Use imaging when the result would change management.',
      fa: 'دقت متوسطی دارد و اندازه یا عمق پارگی را نشان نمی‌دهد. اگر نتیجه در تصمیم درمانی اثر دارد، از تصویربرداری کمک بگیرید.',
      tr: 'Doğruluğu orta düzeydedir ve yırtığın boyutunu ya da derinliğini göstermez. Sonuç tedavi kararını değiştirecekse görüntülemeye başvurun.',
    },
  },
  {
    id: 'drop-arm-test',
    name: { en: 'Drop arm test', fa: 'تست افتادن بازو (Drop arm)', tr: 'Kol düşme testi' },
    aka: ['Drop arm sign'],
    region: 'shoulder',
    purpose: {
      en: 'Checks whether the patient can control lowering of the raised arm, for rotator cuff tears.',
      fa: 'بررسی توانایی بیمار در کنترل پایین آوردن بازوی بالا برده‌شده، برای پارگی روتاتور کاف.',
      tr: 'Rotator manşet yırtığı için hastanın kaldırılmış kolu kontrollü indirip indiremediğini değerlendirir.',
    },
    position: {
      en: 'Patient standing or sitting. The examiner stands beside the tested arm.',
      fa: 'بیمار ایستاده یا نشسته است. درمانگر کنار بازوی مورد آزمون می‌ایستد.',
      tr: 'Hasta ayakta ya da oturur. Terapist test edilen kolun yanında durur.',
    },
    steps: {
      en: [
        'Lift the patient’s straight arm passively out to the side, well above shoulder height.',
        'Ask the patient to hold it there, then let go.',
        'Ask the patient to lower the arm slowly to the side.',
        'Watch for a sudden drop, especially as the arm passes shoulder height.',
      ],
      fa: [
        'بازوی صاف بیمار را به‌صورت غیرفعال از کنار، تا بالاتر از ارتفاع شانه بالا ببرید.',
        'از بیمار بخواهید بازو را همان‌جا نگه دارد و سپس دستتان را بردارید.',
        'از بیمار بخواهید بازو را آهسته تا کنار بدن پایین بیاورد.',
        'به افتادن ناگهانی بازو، به‌ویژه هنگام عبور از ارتفاع شانه، دقت کنید.',
      ],
      tr: [
        'Hastanın düz kolunu pasif olarak yandan, omuz hizasının belirgin şekilde üstüne kaldırın.',
        'Hastadan kolu orada tutmasını isteyin, sonra kolu bırakın.',
        'Hastadan kolunu yavaşça yanına indirmesini isteyin.',
        'Özellikle kol omuz hizasından geçerken ani bir düşme olup olmadığını izleyin.',
      ],
    },
    positive: {
      en: 'The arm drops suddenly, cannot be lowered smoothly, or cannot be held at shoulder height.',
      fa: 'بازو ناگهان می‌افتد، نرم و کنترل‌شده پایین نمی‌آید یا در ارتفاع شانه نگه داشته نمی‌شود.',
      tr: 'Kol aniden düşer, düzgün biçimde indirilemez ya da omuz hizasında tutulamaz.',
    },
    accuracy: [
      {
        condition: {
          en: 'any rotator cuff tear (partial or full thickness)',
          fa: 'هر نوع پارگی روتاتور کاف (نسبی یا تمام‌ضخامت)',
          tr: 'herhangi bir rotator manşet yırtığı (kısmi ya da tam kat)',
        },
        reference: 'MRI (read blind) combined with clinician certainty',
        sn: 0.24,
        sp: 0.96,
        snCI: [0.14, 0.34],
        spCI: [0.93, 1.0],
        lrPos: 6.45,
        kind: 'diagnostic-study',
        participants: 187,
        source: JAIN_2017,
      },
    ],
    note: {
      en: 'Very specific but insensitive: a positive test makes a tear much more likely, but most people with a tear have a negative test.',
      fa: 'ویژگی بالا ولی حساسیت کمی دارد: نتیجهٔ مثبت احتمال پارگی را بسیار بالا می‌برد، اما بیشتر افرادی که پارگی دارند تست منفی دارند.',
      tr: 'Özgüllüğü çok yüksek ama duyarlılığı düşüktür: pozitif sonuç yırtık olasılığını belirgin şekilde artırır, ancak yırtığı olanların çoğunda test negatiftir.',
    },
  },
  {
    id: 'apprehension-test',
    name: {
      en: 'Apprehension test',
      fa: 'تست اپری‌هنشن (ترس از دررفتگی)',
      tr: 'Endişe (apprehension) testi',
    },
    aka: ['Anterior apprehension test'],
    region: 'shoulder',
    purpose: {
      en: 'Reproduces the feeling that the shoulder is about to slip out forwards, for traumatic anterior instability.',
      fa: 'ایجاد دوبارهٔ احساس در رفتن شانه به جلو، برای ناپایداری قدامی تروماتیک شانه.',
      tr: 'Travmatik anterior instabilitede omzun öne doğru çıkacakmış hissini yeniden oluşturur.',
    },
    position: {
      en: 'Patient supine with the shoulder at the edge of the bed. The examiner stands beside the tested shoulder.',
      fa: 'بیمار طاق‌باز است و شانه‌اش لبهٔ تخت قرار دارد. درمانگر کنار شانهٔ مورد آزمون می‌ایستد.',
      tr: 'Hasta sırtüstü, omzu yatağın kenarında. Terapist test edilen omzun yanında durur.',
    },
    steps: {
      en: [
        'Abduct the shoulder to 90° and bend the elbow to 90°.',
        'Hold the wrist and support the elbow, then slowly rotate the shoulder externally.',
        'Watch the patient’s face and muscles, and ask how the shoulder feels as you near end range.',
        'Stop as soon as the patient shows or reports apprehension.',
      ],
      fa: [
        'شانه را ۹۰ درجه ابداکشن و آرنج را ۹۰ درجه فلکشن دهید.',
        'مچ را بگیرید و زیر آرنج را نگه دارید، سپس شانه را آهسته به چرخش خارجی ببرید.',
        'هنگام نزدیک شدن به انتهای دامنه، چهره و عضلات بیمار را زیر نظر بگیرید و بپرسید شانه چه حسی دارد.',
        'به محض اینکه بیمار نشانهٔ ترس نشان داد یا آن را گزارش کرد، متوقف شوید.',
      ],
      tr: [
        'Omzu 90° abdüksiyona, dirseği 90° fleksiyona getirin.',
        'El bileğini tutup dirseği destekleyin, ardından omzu yavaşça dış rotasyona götürün.',
        'Hareketin sonuna yaklaşırken hastanın yüzünü ve kaslarını izleyin, omzunun nasıl hissettiğini sorun.',
        'Hasta endişe gösterir ya da bildirir bildirmez durun.',
      ],
    },
    positive: {
      en: 'Apprehension: the patient feels the shoulder is about to come out, or resists further movement. Pain alone is not a positive result.',
      fa: 'ترس از دررفتگی: بیمار حس می‌کند شانه در حال بیرون آمدن است یا در برابر ادامهٔ حرکت مقاومت می‌کند. درد به‌تنهایی نتیجهٔ مثبت حساب نمی‌شود.',
      tr: 'Endişe: hasta omzun çıkacakmış gibi olduğunu hisseder ya da harekete devam edilmesine direnir. Tek başına ağrı pozitif sonuç sayılmaz.',
    },
    accuracy: [
      {
        condition: {
          en: 'traumatic anterior shoulder instability (apprehension as the criterion)',
          fa: 'ناپایداری قدامی تروماتیک شانه (با معیار ترس)',
          tr: 'travmatik anterior omuz instabilitesi (ölçüt: endişe)',
        },
        reference: 'arthroscopy, or radiographs taken after the trauma',
        sn: 0.72,
        sp: 0.96,
        lrPos: 20.2,
        kind: 'diagnostic-study',
        participants: 363,
        source: FARBER_2006,
      },
    ],
    note: {
      en: 'Judge apprehension, not pain: with pain as the criterion the test was clearly less accurate. If it is positive, go on to the relocation test.',
      fa: 'معیار را ترس بیمار بگذارید، نه درد؛ وقتی درد معیار بود، دقت تست به‌وضوح کمتر شد. اگر مثبت بود، تست ری‌لوکیشن را انجام دهید.',
      tr: 'Ölçüt olarak ağrıyı değil endişeyi kullanın; ağrı ölçüt alındığında testin doğruluğu belirgin şekilde düştü. Pozitifse relokasyon testine geçin.',
    },
  },
  {
    id: 'relocation-test',
    name: { en: 'Relocation test', fa: 'تست ری‌لوکیشن (جااندازی)', tr: 'Relokasyon testi' },
    aka: ['Jobe relocation test', 'Fowler test'],
    region: 'shoulder',
    purpose: {
      en: 'Shows that pushing the humeral head backwards relieves apprehension, confirming anterior instability.',
      fa: 'نشان دادن اینکه فشار سر بازو به عقب ترس بیمار را برطرف می‌کند؛ برای تأیید ناپایداری قدامی.',
      tr: 'Humerus başını geriye itmenin endişeyi gidermesiyle anterior instabiliteyi doğrular.',
    },
    position: {
      en: 'Patient supine with the shoulder at the edge of the bed, straight after a positive apprehension test.',
      fa: 'بیمار طاق‌باز است و شانه‌اش لبهٔ تخت قرار دارد؛ بلافاصله بعد از مثبت شدن تست اپری‌هنشن.',
      tr: 'Hasta sırtüstü, omzu yatağın kenarında; pozitif bir endişe testinin hemen ardından.',
    },
    steps: {
      en: [
        'Bring the arm back to the position of abduction and external rotation that caused apprehension.',
        'Place a hand over the front of the humeral head and push it gently backwards.',
        'Keeping this pressure, rotate the shoulder a little further into external rotation.',
        'Ask whether the feeling of instability has eased.',
      ],
      fa: [
        'بازو را به همان وضعیت ابداکشن و چرخش خارجی که ترس را ایجاد کرد برگردانید.',
        'کف دست را روی جلوی سر بازو بگذارید و آن را آرام به عقب فشار دهید.',
        'در حالی که فشار را نگه داشته‌اید، شانه را کمی بیشتر به چرخش خارجی ببرید.',
        'بپرسید آیا احساس ناپایداری کم شده است.',
      ],
      tr: [
        'Kolu endişeye yol açan abdüksiyon ve dış rotasyon pozisyonuna geri getirin.',
        'Elinizi humerus başının ön yüzüne koyun ve hafifçe geriye doğru itin.',
        'Bu basıncı korurken omzu biraz daha dış rotasyona götürün.',
        'İnstabilite hissinin azalıp azalmadığını sorun.',
      ],
    },
    positive: {
      en: 'Apprehension disappears or clearly eases with the backward pressure, and more external rotation is tolerated.',
      fa: 'با فشار به عقب، ترس بیمار از بین می‌رود یا به‌وضوح کم می‌شود و چرخش خارجی بیشتر تحمل می‌شود.',
      tr: 'Geriye doğru basınçla endişe kaybolur ya da belirgin şekilde azalır ve daha fazla dış rotasyon tolere edilir.',
    },
    accuracy: [
      {
        condition: {
          en: 'traumatic anterior shoulder instability (apprehension as the criterion)',
          fa: 'ناپایداری قدامی تروماتیک شانه (با معیار ترس)',
          tr: 'travmatik anterior omuz instabilitesi (ölçüt: endişe)',
        },
        reference: 'arthroscopy, or radiographs taken after the trauma',
        sn: 0.81,
        sp: 0.92,
        lrPos: 10.4,
        kind: 'diagnostic-study',
        participants: 363,
        source: FARBER_2006,
      },
    ],
    note: {
      en: 'As with the apprehension test, judge the relief of apprehension, not the relief of pain.',
      fa: 'مانند تست اپری‌هنشن، کم شدن ترس را معیار بگذارید، نه کم شدن درد را.',
      tr: 'Endişe testinde olduğu gibi ağrının değil endişenin azalmasını ölçüt alın.',
    },
  },
  {
    id: 'speed-test',
    name: { en: 'Speed’s test', fa: 'تست اسپید', tr: 'Speed testi' },
    aka: ['Speed test', 'Biceps straight-arm test'],
    region: 'shoulder',
    purpose: {
      en: 'Loads the long head of biceps; used for biceps tendon and superior labral (SLAP) problems.',
      fa: 'وارد کردن بار بر سر بلند عضلهٔ دوسر بازو؛ برای مشکلات تاندون دوسر و پارگی لابروم فوقانی (SLAP).',
      tr: 'Biseps uzun başını yükler; biseps tendonu ve üst labrum (SLAP) sorunlarında kullanılır.',
    },
    position: {
      en: 'Patient standing or sitting. The examiner stands in front of the patient.',
      fa: 'بیمار ایستاده یا نشسته است. درمانگر روبه‌روی بیمار می‌ایستد.',
      tr: 'Hasta ayakta ya da oturur. Terapist hastanın karşısında durur.',
    },
    steps: {
      en: [
        'Ask the patient to hold the arm forward at shoulder height, elbow straight and palm up.',
        'Press down on the forearm while the patient resists.',
        'Ask where any pain is felt.',
      ],
      fa: [
        'از بیمار بخواهید بازو را با آرنج صاف و کف دست رو به بالا، در ارتفاع شانه جلوی بدن نگه دارد.',
        'روی ساعد به پایین فشار بیاورید و از بیمار بخواهید مقاومت کند.',
        'بپرسید درد کجا حس می‌شود.',
      ],
      tr: [
        'Hastadan dirseği düz ve avuç içi yukarıda olacak şekilde kolunu omuz hizasında önde tutmasını isteyin.',
        'Hasta direnirken önkola aşağı doğru bastırın.',
        'Ağrının nerede hissedildiğini sorun.',
      ],
    },
    positive: {
      en: 'Pain in the bicipital groove or deep in the front of the shoulder.',
      fa: 'درد در ناودان دوسر بازو یا در عمق جلوی شانه.',
      tr: 'Bisipital olukta ya da omzun önünde derinde ağrı.',
    },
    accuracy: [
      {
        condition: {
          en: 'SLAP lesion',
          fa: 'ضایعهٔ SLAP (پارگی لابروم فوقانی)',
          tr: 'SLAP lezyonu',
        },
        reference: VARIED,
        sn: 0.2,
        sp: 0.88,
        snCI: [0.11, 0.32],
        spCI: [0.73, 0.95],
        lrPos: 1.67,
        lrNeg: 0.91,
        kind: 'meta-analysis',
        studies: 3,
        source: GISMERVIK_2017,
      },
    ],
    note: {
      en: 'Poor for SLAP lesions: sensitivity is very low, so a negative test rules out almost nothing, and a positive test raises the probability only slightly.',
      fa: 'برای ضایعهٔ SLAP تست ضعیفی است: حساسیت آن بسیار پایین است، پس نتیجهٔ منفی تقریباً هیچ چیز را رد نمی‌کند و نتیجهٔ مثبت هم احتمال را فقط اندکی بالا می‌برد.',
      tr: 'SLAP lezyonları için zayıf bir testtir: duyarlılığı çok düşük olduğundan negatif sonuç neredeyse hiçbir şeyi dışlamaz, pozitif sonuç da olasılığı yalnızca biraz artırır.',
    },
  },
  {
    id: 'active-compression-test',
    name: {
      en: 'Active compression test (O’Brien test)',
      fa: 'تست فشار فعال (اوبراین)',
      tr: 'Aktif kompresyon testi (O’Brien testi)',
    },
    aka: ['O’Brien test', 'O’Brien’s test'],
    region: 'shoulder',
    purpose: {
      en: 'Used to look for superior labral (SLAP) lesions, and to separate them from acromioclavicular joint pain.',
      fa: 'برای جست‌وجوی ضایعهٔ لابروم فوقانی (SLAP) و جدا کردن آن از درد مفصل آکرومیوکلاویکولار.',
      tr: 'Üst labrum (SLAP) lezyonlarını aramak ve bunları akromiyoklaviküler eklem ağrısından ayırmak için kullanılır.',
    },
    position: {
      en: 'Patient standing. The examiner stands beside or behind the tested arm.',
      fa: 'بیمار ایستاده است. درمانگر کنار یا پشت بازوی مورد آزمون می‌ایستد.',
      tr: 'Hasta ayakta. Terapist test edilen kolun yanında ya da arkasında durur.',
    },
    steps: {
      en: [
        'Ask the patient to raise the straight arm forwards to shoulder height and bring it slightly across the body.',
        'Turn the arm into full internal rotation (thumb down) and press down on the forearm while the patient resists.',
        'Repeat in the same position with the palm turned up.',
        'Ask where the pain is in each position.',
      ],
      fa: [
        'از بیمار بخواهید بازوی صاف را تا ارتفاع شانه به جلو ببرد و کمی به سمت مقابل، از جلوی بدن عبور دهد.',
        'بازو را به چرخش داخلی کامل ببرید (شست رو به پایین) و در حالی که بیمار مقاومت می‌کند روی ساعد به پایین فشار بیاورید.',
        'همین کار را در همان وضعیت با کف دست رو به بالا تکرار کنید.',
        'بپرسید درد در هر وضعیت کجاست.',
      ],
      tr: [
        'Hastadan düz kolunu omuz hizasında öne kaldırmasını ve hafifçe karşı tarafa, gövdenin önüne doğru getirmesini isteyin.',
        'Kolu tam iç rotasyona getirin (başparmak aşağıda) ve hasta direnirken önkola aşağı doğru bastırın.',
        'Aynı pozisyonda avuç içi yukarı bakacak şekilde tekrarlayın.',
        'Her pozisyonda ağrının nerede olduğunu sorun.',
      ],
    },
    positive: {
      en: 'Pain or a painful click deep in the shoulder with the thumb down that eases or disappears with the palm up. Pain on top of the shoulder points to the acromioclavicular joint instead.',
      fa: 'درد یا تق دردناک در عمق شانه با شست رو به پایین، که با کف دست رو به بالا کم می‌شود یا از بین می‌رود. درد روی سطح بالای شانه بیشتر به مفصل آکرومیوکلاویکولار اشاره دارد.',
      tr: 'Başparmak aşağıdayken omzun derininde ağrı ya da ağrılı bir klik olması ve avuç içi yukarıdayken azalması ya da kaybolması. Omzun üstündeki ağrı ise daha çok akromiyoklaviküler ekleme işaret eder.',
    },
    accuracy: [
      {
        condition: {
          en: 'SLAP lesion',
          fa: 'ضایعهٔ SLAP (پارگی لابروم فوقانی)',
          tr: 'SLAP lezyonu',
        },
        reference: VARIED,
        sn: 0.66,
        sp: 0.36,
        snCI: [0.55, 0.75],
        spCI: [0.21, 0.55],
        lrPos: 1.03,
        lrNeg: 0.94,
        kind: 'meta-analysis',
        studies: 3,
        source: GISMERVIK_2017,
      },
    ],
    note: {
      en: 'Pooled data show it does no better than chance for SLAP lesions (positive likelihood ratio about 1). Do not use it to confirm or exclude a labral tear.',
      fa: 'داده‌های تجمیع‌شده نشان می‌دهد این تست برای ضایعهٔ SLAP بهتر از شانس عمل نمی‌کند (نسبت درست‌نمایی مثبت حدود ۱). از آن برای تأیید یا رد پارگی لابروم استفاده نکنید.',
      tr: 'Havuzlanmış veriler, SLAP lezyonlarında bu testin şanstan daha iyi olmadığını gösteriyor (pozitif olabilirlik oranı yaklaşık 1). Labrum yırtığını doğrulamak ya da dışlamak için kullanmayın.',
    },
  },

  /* ---------------------------------------------------------------- elbow and wrist */
  {
    id: 'elbow-extension-test',
    name: { en: 'Elbow extension test', fa: 'تست اکستنشن آرنج', tr: 'Dirsek ekstansiyon testi' },
    region: 'elbow-wrist',
    purpose: {
      en: 'A bedside test to decide whether an injured elbow needs radiographs, by ruling out fracture.',
      fa: 'تستی بالینی برای تصمیم‌گیری دربارهٔ نیاز آرنج آسیب‌دیده به رادیوگرافی، با رد کردن شکستگی.',
      tr: 'Kırığı dışlayarak yaralı bir dirseğin röntgene ihtiyacı olup olmadığına karar vermek için yatak başı testi.',
    },
    position: {
      en: 'Patient sitting with both arms uncovered. The examiner stands in front.',
      fa: 'بیمار نشسته و هر دو بازو برهنه است. درمانگر روبه‌روی بیمار می‌ایستد.',
      tr: 'Hasta oturur, iki kolu da açıkta. Terapist karşısında durur.',
    },
    steps: {
      en: [
        'Ask the patient to raise both arms forwards to shoulder height, palms up.',
        'Ask them to straighten and lock both elbows fully.',
        'Compare the injured elbow with the other side.',
      ],
      fa: [
        'از بیمار بخواهید هر دو بازو را با کف دست رو به بالا تا ارتفاع شانه به جلو بیاورد.',
        'از بیمار بخواهید هر دو آرنج را کاملاً صاف و قفل کند.',
        'آرنج آسیب‌دیده را با سمت دیگر مقایسه کنید.',
      ],
      tr: [
        'Hastadan iki kolunu avuç içleri yukarı bakacak şekilde omuz hizasına kadar öne kaldırmasını isteyin.',
        'Hastadan iki dirseğini de tamamen düzleştirip kilitlemesini isteyin.',
        'Yaralı dirseği diğer tarafla karşılaştırın.',
      ],
    },
    positive: {
      en: 'The injured elbow does not straighten as fully as the other: refer for radiographs. Full extension equal to the other side is a negative test.',
      fa: 'آرنج آسیب‌دیده به اندازهٔ سمت دیگر صاف نمی‌شود: بیمار را برای رادیوگرافی ارجاع دهید. اکستنشن کامل و برابر با سمت دیگر یعنی تست منفی است.',
      tr: 'Yaralı dirsek diğer taraf kadar düzleşmiyorsa röntgen için yönlendirin. Diğer tarafla eşit tam ekstansiyon negatif testtir.',
    },
    accuracy: [
      {
        condition: {
          en: 'elbow fracture in adults',
          fa: 'شکستگی آرنج در بزرگسالان',
          tr: 'erişkinlerde dirsek kırığı',
        },
        reference: 'radiography, orthopaedic clinic diagnosis, or structured telephone follow-up',
        sn: 0.984,
        sp: 0.477,
        snCI: [0.963, 0.995],
        spCI: [0.437, 0.516],
        lrNeg: 0.03,
        kind: 'diagnostic-study',
        participants: 958,
        source: APPELBOAM_2008,
      },
      {
        condition: {
          en: 'elbow fracture in children',
          fa: 'شکستگی آرنج در کودکان',
          tr: 'çocuklarda dirsek kırığı',
        },
        reference: 'radiography, orthopaedic clinic diagnosis, or structured telephone follow-up',
        sn: 0.946,
        sp: 0.495,
        snCI: [0.907, 0.972],
        spCI: [0.452, 0.537],
        lrNeg: 0.11,
        kind: 'diagnostic-study',
        participants: 778,
        source: APPELBOAM_2008,
      },
    ],
    note: {
      en: 'In adults a negative test makes a fracture very unlikely. In children it missed more fractures (see the second set of figures), so keep a lower threshold for radiographs.',
      fa: 'در بزرگسالان، نتیجهٔ منفی شکستگی را بسیار بعید می‌کند. در کودکان شکستگی‌های بیشتری از دست رفت (گروه دوم اعداد را ببینید)؛ پس در کودکان آستانهٔ درخواست رادیوگرافی را پایین‌تر نگه دارید.',
      tr: 'Erişkinlerde negatif sonuç kırık olasılığını çok düşürür. Çocuklarda daha fazla kırık atlandı (ikinci değer grubuna bakın); bu nedenle çocuklarda röntgen eşiğini daha düşük tutun.',
    },
  },
  {
    id: 'phalen-test',
    name: { en: 'Phalen test', fa: 'تست فالن', tr: 'Phalen testi' },
    aka: ['Phalen’s manoeuvre', 'Wrist flexion test'],
    region: 'elbow-wrist',
    purpose: {
      en: 'Raises pressure in the carpal tunnel with sustained wrist flexion, for carpal tunnel syndrome.',
      fa: 'افزایش فشار تونل کارپال با فلکشن پایدار مچ دست، برای سندرم تونل کارپال.',
      tr: 'Karpal tünel sendromu için el bileğini sürekli fleksiyonda tutarak karpal tünel basıncını artırır.',
    },
    position: {
      en: 'Patient sitting. The examiner sits in front of the patient.',
      fa: 'بیمار نشسته است. درمانگر روبه‌روی بیمار می‌نشیند.',
      tr: 'Hasta oturur. Terapist hastanın karşısında oturur.',
    },
    steps: {
      en: [
        'Ask the patient to press the backs of the hands together with both wrists fully flexed, forearms horizontal.',
        'Hold the position for up to one minute.',
        'Ask the patient to report any tingling or numbness and where it is felt.',
      ],
      fa: [
        'از بیمار بخواهید پشت دو دست را با مچ‌های کاملاً خم به هم فشار دهد، در حالی که ساعدها افقی هستند.',
        'این وضعیت را تا یک دقیقه نگه دارید.',
        'از بیمار بخواهید هر گزگز یا بی‌حسی و محل آن را گزارش کند.',
      ],
      tr: [
        'Hastadan önkolları yatay, iki el bileği tam fleksiyonda olacak şekilde el sırtlarını birbirine bastırmasını isteyin.',
        'Bu pozisyonu en fazla bir dakika koruyun.',
        'Hastadan karıncalanma ya da uyuşukluk olursa bunu ve yerini bildirmesini isteyin.',
      ],
    },
    positive: {
      en: 'Tingling or numbness in the median nerve area (thumb, index, middle and the thumb side of the ring finger) during the hold.',
      fa: 'گزگز یا بی‌حسی در ناحیهٔ عصب مدیان (شست، انگشت اشاره، انگشت میانی و نیمهٔ سمت شست انگشت حلقه) در حین نگه داشتن.',
      tr: 'Pozisyon korunurken median sinir alanında (başparmak, işaret, orta parmak ve yüzük parmağının başparmak tarafı) karıncalanma ya da uyuşukluk.',
    },
    accuracy: [
      {
        condition: { en: 'carpal tunnel syndrome', fa: 'سندرم تونل کارپال', tr: 'karpal tünel sendromu' },
        reference: VARIED,
        sn: 0.68,
        sp: 0.73,
        kind: 'systematic-review',
        source: MACDERMID_2004,
      },
    ],
    note: {
      en: 'Moderate accuracy. Use it with the history, a hand symptom diagram and other tests; nerve conduction studies help when the diagnosis is uncertain or surgery is being considered.',
      fa: 'دقت متوسطی دارد. آن را همراه شرح حال، نمودار علائم دست و تست‌های دیگر به کار ببرید؛ وقتی تشخیص قطعی نیست یا جراحی مطرح است، بررسی هدایت عصبی کمک می‌کند.',
      tr: 'Doğruluğu orta düzeydedir. Öykü, el belirti diyagramı ve diğer testlerle birlikte kullanın; tanı belirsizse ya da cerrahi düşünülüyorsa sinir iletim çalışmaları yardımcı olur.',
    },
  },
  {
    id: 'tinel-sign-wrist',
    name: { en: 'Tinel sign at the wrist', fa: 'علامت تینل در مچ دست', tr: 'El bileğinde Tinel bulgusu' },
    aka: ['Tinel test', 'Hoffmann–Tinel sign'],
    region: 'elbow-wrist',
    purpose: {
      en: 'Taps over the median nerve at the carpal tunnel to provoke tingling, for carpal tunnel syndrome.',
      fa: 'ضربه زدن روی عصب مدیان در محل تونل کارپال برای ایجاد گزگز، در سندرم تونل کارپال.',
      tr: 'Karpal tünel sendromu için karpal tünel hizasında median sinire vurarak karıncalanma oluşturur.',
    },
    position: {
      en: 'Patient sitting with the forearm supinated and the wrist in neutral, resting on a table. The examiner sits in front.',
      fa: 'بیمار نشسته است، ساعد در سوپیناسیون و مچ در وضعیت خنثی روی میز قرار دارد. درمانگر روبه‌روی بیمار می‌نشیند.',
      tr: 'Hasta oturur; önkol supinasyonda, el bileği nötralde, masanın üzerinde. Terapist karşısında oturur.',
    },
    steps: {
      en: [
        'Find the median nerve at the wrist crease, between the palmaris longus and flexor carpi radialis tendons.',
        'Tap lightly over it several times with a finger or a reflex hammer.',
        'Ask whether tingling is felt, and where.',
      ],
      fa: [
        'عصب مدیان را روی چین مچ دست، بین تاندون‌های پالماریس لونگوس و فلکسور کارپی رادیالیس پیدا کنید.',
        'با انگشت یا چکش رفلکس چند بار آرام روی آن ضربه بزنید.',
        'بپرسید آیا گزگز حس می‌شود و در کجا.',
      ],
      tr: [
        'Median siniri el bileği çizgisinde, palmaris longus ile fleksör karpi radialis tendonları arasında bulun.',
        'Parmağınızla ya da refleks çekiciyle üzerine birkaç kez hafifçe vurun.',
        'Karıncalanma hissedilip hissedilmediğini ve nerede olduğunu sorun.',
      ],
    },
    positive: {
      en: 'Tingling that spreads into the fingers supplied by the median nerve.',
      fa: 'گزگزی که به انگشتان تحت عصب‌دهی عصب مدیان کشیده می‌شود.',
      tr: 'Median sinirin innerve ettiği parmaklara yayılan karıncalanma.',
    },
    accuracy: [
      {
        condition: { en: 'carpal tunnel syndrome', fa: 'سندرم تونل کارپال', tr: 'karpal tünel sendromu' },
        reference: VARIED,
        sn: 0.5,
        sp: 0.77,
        kind: 'systematic-review',
        source: MACDERMID_2004,
      },
    ],
    note: {
      en: 'Insensitive: a negative Tinel sign does not rule out carpal tunnel syndrome.',
      fa: 'حساسیت پایینی دارد: منفی بودن علامت تینل سندرم تونل کارپال را رد نمی‌کند.',
      tr: 'Duyarlılığı düşüktür: negatif Tinel bulgusu karpal tünel sendromunu dışlamaz.',
    },
  },
  {
    id: 'carpal-compression-test',
    name: {
      en: 'Carpal compression test (Durkan test)',
      fa: 'تست فشار کارپال (دورکان)',
      tr: 'Karpal kompresyon testi (Durkan testi)',
    },
    aka: ['Durkan test', 'Median nerve compression test'],
    region: 'elbow-wrist',
    purpose: {
      en: 'Applies direct pressure over the carpal tunnel to provoke median nerve symptoms, for carpal tunnel syndrome.',
      fa: 'وارد کردن فشار مستقیم روی تونل کارپال برای ایجاد علائم عصب مدیان، در سندرم تونل کارپال.',
      tr: 'Karpal tünel sendromu için median sinir belirtilerini oluşturmak amacıyla karpal tünelin üzerine doğrudan basınç uygular.',
    },
    position: {
      en: 'Patient sitting with the forearm supinated and the wrist in neutral. The examiner sits in front.',
      fa: 'بیمار نشسته است، ساعد در سوپیناسیون و مچ در وضعیت خنثی. درمانگر روبه‌روی بیمار می‌نشیند.',
      tr: 'Hasta oturur; önkol supinasyonda, el bileği nötralde. Terapist karşısında oturur.',
    },
    steps: {
      en: [
        'Place both thumbs over the carpal tunnel, just beyond the wrist crease.',
        'Press firmly and steadily for up to 30 seconds.',
        'Ask the patient to say when symptoms start and where they are felt.',
      ],
      fa: [
        'هر دو شست را روی تونل کارپال، کمی دیستال‌تر از چین مچ، قرار دهید.',
        'تا ۳۰ ثانیه محکم و یکنواخت فشار دهید.',
        'از بیمار بخواهید زمان شروع علائم و محل آن‌ها را بگوید.',
      ],
      tr: [
        'İki başparmağınızı el bileği çizgisinin hemen distalinde, karpal tünelin üzerine yerleştirin.',
        'En fazla 30 saniye boyunca sıkı ve sabit biçimde bastırın.',
        'Hastadan belirtilerin ne zaman başladığını ve nerede hissedildiğini söylemesini isteyin.',
      ],
    },
    positive: {
      en: 'Pain, tingling or numbness in the median nerve area during the pressure.',
      fa: 'درد، گزگز یا بی‌حسی در ناحیهٔ عصب مدیان در حین فشار.',
      tr: 'Basınç sırasında median sinir alanında ağrı, karıncalanma ya da uyuşukluk.',
    },
    accuracy: [
      {
        condition: { en: 'carpal tunnel syndrome', fa: 'سندرم تونل کارپال', tr: 'karpal tünel sendromu' },
        reference: VARIED,
        sn: 0.64,
        sp: 0.83,
        kind: 'systematic-review',
        source: MACDERMID_2004,
      },
    ],
    note: {
      en: 'The most specific of the three common provocation tests in this review, but a negative result still does not exclude carpal tunnel syndrome.',
      fa: 'در این مرور، بیشترین ویژگی را در میان سه تست تحریکی رایج داشت، اما نتیجهٔ منفی همچنان سندرم تونل کارپال را رد نمی‌کند.',
      tr: 'Bu derlemede üç yaygın provokasyon testi arasında özgüllüğü en yüksek olandır, ancak negatif sonuç yine de karpal tünel sendromunu dışlamaz.',
    },
  },

  /* ---------------------------------------------------------------- lumbar, sacroiliac and neural tension */
  {
    id: 'straight-leg-raise',
    name: {
      en: 'Straight leg raise (Lasègue test)',
      fa: 'تست بالا بردن پای صاف (SLR، تست لازگ)',
      tr: 'Düz bacak kaldırma testi (Lasègue)',
    },
    aka: ['SLR', 'Lasègue sign', 'Lasègue test'],
    region: 'lumbar',
    purpose: {
      en: 'Tensions the lower lumbar and sacral nerve roots to detect radiculopathy from a disc herniation.',
      fa: 'کشش ریشه‌های عصبی کمری تحتانی و ساکرال برای تشخیص رادیکولوپاتی ناشی از فتق دیسک.',
      tr: 'Disk hernisine bağlı radikülopatiyi saptamak için alt lomber ve sakral sinir köklerini gerer.',
    },
    position: {
      en: 'Patient supine with both legs straight and the head flat. The examiner stands beside the tested leg.',
      fa: 'بیمار طاق‌باز است، هر دو پا صاف و سر روی تخت. درمانگر کنار پای مورد آزمون می‌ایستد.',
      tr: 'Hasta sırtüstü, iki bacak düz ve baş yatakta. Terapist test edilen bacağın yanında durur.',
    },
    steps: {
      en: [
        'Hold the heel with one hand and keep the knee straight with the other.',
        'Slowly raise the straight leg by flexing the hip.',
        'Stop when the patient reports leg symptoms and note the hip angle.',
        'Lower the leg slightly until the symptoms ease, then dorsiflex the ankle or flex the neck to see whether they return.',
      ],
      fa: [
        'با یک دست پاشنه را بگیرید و با دست دیگر زانو را صاف نگه دارید.',
        'پای صاف را با فلکشن هیپ آهسته بالا ببرید.',
        'وقتی بیمار علائم پا را گزارش کرد متوقف شوید و زاویهٔ هیپ را ثبت کنید.',
        'پا را کمی پایین بیاورید تا علائم کم شود، سپس مچ پا را دورسی‌فلکشن دهید یا گردن را خم کنید تا ببینید علائم برمی‌گردد یا نه.',
      ],
      tr: [
        'Bir elinizle topuğu tutun, diğer elinizle dizi düz tutun.',
        'Kalçayı fleksiyona getirerek düz bacağı yavaşça kaldırın.',
        'Hasta bacakta belirti bildirdiğinde durun ve kalça açısını not edin.',
        'Belirtiler azalana kadar bacağı biraz indirin, sonra belirtilerin geri gelip gelmediğini görmek için ayak bileğini dorsifleksiyona getirin ya da boynu fleksiyona alın.',
      ],
    },
    positive: {
      en: 'Reproduction of the patient’s radiating leg pain, usually below the knee, which returns or worsens with ankle dorsiflexion or neck flexion. Back pain or hamstring tightness alone is not a positive result.',
      fa: 'بروز درد انتشاری آشنای بیمار در پا، معمولاً پایین‌تر از زانو، که با دورسی‌فلکشن مچ پا یا خم کردن گردن برمی‌گردد یا بیشتر می‌شود. کمردرد یا کشیدگی همسترینگ به‌تنهایی نتیجهٔ مثبت نیست.',
      tr: 'Hastanın bildik, bacağa yayılan ağrısının (genellikle diz altına) ortaya çıkması ve ayak bileği dorsifleksiyonu ya da boyun fleksiyonuyla geri gelmesi veya artması. Tek başına bel ağrısı ya da hamstring gerginliği pozitif sonuç değildir.',
    },
    accuracy: [
      {
        condition: {
          en: 'lumbar disc herniation (confirmed at surgery)',
          fa: 'فتق دیسک کمری (تأییدشده در جراحی)',
          tr: 'lomber disk hernisi (cerrahide doğrulanmış)',
        },
        reference: 'surgery',
        sn: 0.91,
        sp: 0.26,
        snCI: [0.82, 0.94],
        spCI: [0.16, 0.38],
        kind: 'meta-analysis',
        studies: 11,
        source: DEVILLE_2000,
      },
      {
        condition: {
          en: 'lumbar disc herniation on MRI (case–control design)',
          fa: 'فتق دیسک کمری در MRI (طراحی مورد-شاهدی)',
          tr: 'MR görüntülemede lomber disk hernisi (vaka-kontrol tasarımı)',
        },
        reference: 'MRI',
        sn: 0.52,
        sp: 0.89,
        kind: 'diagnostic-study',
        participants: 75,
        source: MAJLESI_2008,
      },
    ],
    note: {
      en: 'Sensitive but not specific in surgical patients: a negative test makes a disc herniation with nerve root involvement less likely, while a positive test confirms little. The pooled studies were all surgical case series in secondary care, so accuracy in primary care may differ.',
      fa: 'در بیماران جراحی حساس است ولی ویژگی پایینی دارد: نتیجهٔ منفی احتمال فتق دیسک با درگیری ریشهٔ عصبی را کم می‌کند، اما نتیجهٔ مثبت چیز زیادی را تأیید نمی‌کند. مطالعات تجمیع‌شده همه سری‌های جراحی در سطح دوم درمان بودند؛ دقت تست در مراقبت‌های اولیه ممکن است متفاوت باشد.',
      tr: 'Cerrahi hastalarında duyarlı ama özgüllüğü düşüktür: negatif sonuç sinir kökü tutulumlu disk hernisi olasılığını azaltır, pozitif sonuç ise pek bir şey doğrulamaz. Havuzlanan çalışmaların tümü ikinci basamaktaki cerrahi olgu serileriydi; birinci basamakta doğruluk farklı olabilir.',
    },
  },
  {
    id: 'crossed-straight-leg-raise',
    name: {
      en: 'Crossed straight leg raise',
      fa: 'تست SLR متقاطع',
      tr: 'Çapraz düz bacak kaldırma testi',
    },
    aka: ['Crossed SLR', 'Well leg raise', 'Crossed Lasègue sign'],
    region: 'lumbar',
    purpose: {
      en: 'Raises the pain-free leg to see whether it reproduces pain in the painful leg, for disc herniation.',
      fa: 'بالا بردن پای بدون درد برای دیدن اینکه آیا درد پای دردناک را ایجاد می‌کند؛ برای فتق دیسک.',
      tr: 'Disk hernisi için ağrısız bacağı kaldırarak ağrılı bacakta ağrı oluşup oluşmadığına bakar.',
    },
    position: {
      en: 'Patient supine with both legs straight. The examiner stands beside the pain-free leg.',
      fa: 'بیمار طاق‌باز است و هر دو پا صاف هستند. درمانگر کنار پای بدون درد می‌ایستد.',
      tr: 'Hasta sırtüstü, iki bacak düz. Terapist ağrısız bacağın yanında durur.',
    },
    steps: {
      en: [
        'Hold the heel of the pain-free leg and keep the knee straight.',
        'Slowly raise the leg by flexing the hip.',
        'Ask whether pain is felt in the other, painful leg.',
      ],
      fa: [
        'پاشنهٔ پای بدون درد را بگیرید و زانو را صاف نگه دارید.',
        'پا را با فلکشن هیپ آهسته بالا ببرید.',
        'بپرسید آیا در پای دیگر، یعنی پای دردناک، درد حس می‌شود.',
      ],
      tr: [
        'Ağrısız bacağın topuğunu tutun ve dizi düz tutun.',
        'Kalçayı fleksiyona getirerek bacağı yavaşça kaldırın.',
        'Diğer, ağrılı bacakta ağrı hissedilip hissedilmediğini sorun.',
      ],
    },
    positive: {
      en: 'Reproduction of the patient’s sciatic pain in the painful leg when the pain-free leg is raised.',
      fa: 'بروز درد سیاتیک آشنای بیمار در پای دردناک هنگام بالا بردن پای بدون درد.',
      tr: 'Ağrısız bacak kaldırıldığında ağrılı bacakta hastanın bildik siyatik ağrısının ortaya çıkması.',
    },
    accuracy: [
      {
        condition: {
          en: 'lumbar disc herniation (confirmed at surgery)',
          fa: 'فتق دیسک کمری (تأییدشده در جراحی)',
          tr: 'lomber disk hernisi (cerrahide doğrulanmış)',
        },
        reference: 'surgery',
        sn: 0.29,
        sp: 0.88,
        snCI: [0.24, 0.34],
        spCI: [0.86, 0.9],
        kind: 'meta-analysis',
        source: DEVILLE_2000,
      },
    ],
    note: {
      en: 'Insensitive but fairly specific: a positive test makes a disc herniation more likely, a negative test does not exclude it. Use it together with the straight leg raise.',
      fa: 'حساسیت پایین ولی ویژگی نسبتاً بالایی دارد: نتیجهٔ مثبت احتمال فتق دیسک را بیشتر می‌کند، اما نتیجهٔ منفی آن را رد نمی‌کند. آن را همراه تست SLR به کار ببرید.',
      tr: 'Duyarlılığı düşük, özgüllüğü görece yüksektir: pozitif sonuç disk hernisi olasılığını artırır, negatif sonuç ise dışlamaz. Düz bacak kaldırma testiyle birlikte kullanın.',
    },
  },
  {
    id: 'slump-test',
    name: { en: 'Slump test', fa: 'تست اسلامپ', tr: 'Slump testi' },
    region: 'lumbar',
    purpose: {
      en: 'Tensions the whole neural system in sitting, for lumbar radiculopathy and neural mechanosensitivity.',
      fa: 'کشش کل سیستم عصبی در حالت نشسته، برای رادیکولوپاتی کمری و حساسیت مکانیکی عصب.',
      tr: 'Lomber radikülopati ve sinir mekanosensitivitesi için oturur pozisyonda tüm sinir sistemini gerer.',
    },
    position: {
      en: 'Patient sitting on the edge of the bed with the thighs fully supported and the hands behind the back. The examiner stands beside the patient.',
      fa: 'بیمار لبهٔ تخت نشسته، ران‌ها کاملاً روی تخت تکیه دارند و دست‌ها پشت کمر است. درمانگر کنار بیمار می‌ایستد.',
      tr: 'Hasta yatağın kenarında, uyluklar tamamen destekli ve eller arkada birleşik oturur. Terapist hastanın yanında durur.',
    },
    steps: {
      en: [
        'Ask the patient to slump, rounding the thoracic and lumbar spine, while keeping the head up.',
        'Add neck flexion (chin to chest) and hold the slumped posture with light overpressure.',
        'Ask the patient to straighten the knee of the tested leg, then pull the foot up (dorsiflexion).',
        'Note the symptoms, then release the neck flexion and ask whether they change.',
      ],
      fa: [
        'از بیمار بخواهید ستون فقرات سینه‌ای و کمری را خم کند و وا برود، در حالی که سر بالا می‌ماند.',
        'فلکشن گردن (چانه به سینه) اضافه کنید و وضعیت خمیده را با فشار ملایم نگه دارید.',
        'از بیمار بخواهید زانوی پای مورد آزمون را صاف کند و سپس پنجهٔ پا را بالا بکشد (دورسی‌فلکشن).',
        'علائم را ثبت کنید، سپس فلکشن گردن را رها کنید و بپرسید آیا علائم تغییر می‌کند.',
      ],
      tr: [
        'Hastadan başını dik tutarken torakal ve lomber omurgayı yuvarlayarak çökmesini isteyin.',
        'Boyun fleksiyonu (çene göğse) ekleyin ve çökük postürü hafif bir basınçla koruyun.',
        'Hastadan test edilen bacağın dizini düzleştirmesini, ardından ayağını yukarı çekmesini (dorsifleksiyon) isteyin.',
        'Belirtileri not edin, sonra boyun fleksiyonunu bırakın ve belirtilerin değişip değişmediğini sorun.',
      ],
    },
    positive: {
      en: 'Reproduction of the patient’s leg symptoms that ease when the neck is released from flexion.',
      fa: 'بروز علائم آشنای بیمار در پا که با رها کردن فلکشن گردن کم می‌شود.',
      tr: 'Hastanın bacaktaki bildik belirtilerinin ortaya çıkması ve boyun fleksiyonu bırakıldığında azalması.',
    },
    accuracy: [
      {
        condition: {
          en: 'lumbar disc herniation on MRI (case–control design)',
          fa: 'فتق دیسک کمری در MRI (طراحی مورد-شاهدی)',
          tr: 'MR görüntülemede lomber disk hernisi (vaka-kontrol tasarımı)',
        },
        reference: 'MRI',
        sn: 0.84,
        sp: 0.83,
        kind: 'diagnostic-study',
        participants: 75,
        source: MAJLESI_2008,
      },
    ],
    note: {
      en: 'The single study behind these figures compared people with clear herniations on MRI with people whose scans were normal (a case–control design), which tends to overestimate accuracy. Treat the values as optimistic.',
      fa: 'تنها مطالعهٔ پشتوانهٔ این اعداد، افراد دارای فتق واضح در MRI را با افراد دارای تصویر طبیعی مقایسه کرده است (طراحی مورد-شاهدی)؛ این طراحی معمولاً دقت را بیش از واقع نشان می‌دهد. این اعداد را خوش‌بینانه بدانید.',
      tr: 'Bu değerlerin dayandığı tek çalışma, MR görüntülemede belirgin hernisi olanları görüntülemesi normal olanlarla karşılaştırmıştır (vaka-kontrol tasarımı); bu tasarım doğruluğu olduğundan yüksek gösterme eğilimindedir. Değerleri iyimser kabul edin.',
    },
  },
  {
    id: 'sacroiliac-provocation-cluster',
    name: {
      en: 'Sacroiliac provocation cluster (Laslett)',
      fa: 'خوشهٔ تست‌های تحریکی ساکروایلیاک (لاسلت)',
      tr: 'Sakroiliak provokasyon test kümesi (Laslett)',
    },
    aka: ['Laslett cluster', 'SIJ provocation tests', 'Distraction test', 'Thigh thrust', 'Compression test', 'Sacral thrust'],
    region: 'lumbar',
    purpose: {
      en: 'Combines four pain provocation tests to decide whether the sacroiliac joint is the source of low back and buttock pain.',
      fa: 'ترکیب چهار تست تحریک درد برای تعیین اینکه آیا مفصل ساکروایلیاک منشأ کمردرد و درد باسن است.',
      tr: 'Sakroiliak eklemin bel ve gluteal bölge ağrısının kaynağı olup olmadığına karar vermek için dört ağrı provokasyon testini birleştirir.',
    },
    position: {
      en: 'Supine for distraction and thigh thrust, side-lying for compression, prone for sacral thrust. The examiner stands beside the bed.',
      fa: 'برای دیستراکشن و تراست ران طاق‌باز، برای کمپرشن به پهلو و برای تراست ساکروم دمر. درمانگر کنار تخت می‌ایستد.',
      tr: 'Distraksiyon ve uyluk itme için sırtüstü, kompresyon için yan yatış, sakral itme için yüzüstü. Terapist yatağın yanında durur.',
    },
    steps: {
      en: [
        'Distraction (supine): press on both anterior superior iliac spines, directing the force backwards and outwards.',
        'Thigh thrust (supine): bend the hip on the painful side to 90°, steady the sacrum with one hand and push along the femur towards the bed.',
        'Compression (side-lying, painful side up): press straight down on the iliac crest towards the floor.',
        'Sacral thrust (prone): press down firmly on the middle of the sacrum.',
        'Count the tests that reproduce the patient’s familiar pain.',
      ],
      fa: [
        'دیستراکشن (طاق‌باز): روی هر دو خار خاصره‌ای قدامی فوقانی فشار بیاورید و نیرو را به عقب و خارج هدایت کنید.',
        'تراست ران (طاق‌باز): هیپ سمت دردناک را ۹۰ درجه خم کنید، ساکروم را با یک دست ثابت نگه دارید و در امتداد استخوان ران به سمت تخت فشار دهید.',
        'کمپرشن (به پهلو، سمت دردناک رو به بالا): روی ستیغ ایلیاک مستقیم به سمت زمین فشار بیاورید.',
        'تراست ساکروم (دمر): روی وسط ساکروم محکم به پایین فشار بیاورید.',
        'تعداد تست‌هایی را که درد آشنای بیمار را ایجاد می‌کنند بشمارید.',
      ],
      tr: [
        'Distraksiyon (sırtüstü): iki spina iliaca anterior superiora bastırın, kuvveti geriye ve dışa doğru yönlendirin.',
        'Uyluk itme (sırtüstü): ağrılı taraftaki kalçayı 90° bükün, bir elinizle sakrumu sabitleyin ve femur boyunca yatağa doğru itin.',
        'Kompresyon (yan yatış, ağrılı taraf üstte): krista iliakaya doğrudan yere doğru bastırın.',
        'Sakral itme (yüzüstü): sakrumun ortasına sıkıca aşağı doğru bastırın.',
        'Hastanın bildik ağrısını oluşturan testleri sayın.',
      ],
    },
    positive: {
      en: 'Two or more of the four tests reproduce the patient’s familiar pain. When no provocation test reproduces it, the sacroiliac joint is unlikely to be the source.',
      fa: 'دو تست یا بیشتر از چهار تست، درد آشنای بیمار را ایجاد می‌کنند. اگر هیچ تست تحریکی درد را ایجاد نکند، بعید است منشأ درد مفصل ساکروایلیاک باشد.',
      tr: 'Dört testten iki ya da daha fazlasının hastanın bildik ağrısını oluşturması. Hiçbir provokasyon testi ağrıyı oluşturmuyorsa sakroiliak eklemin kaynak olması olası değildir.',
    },
    accuracy: [
      {
        condition: {
          en: 'sacroiliac joint pain: 2 or more of the 4 tests positive',
          fa: 'درد مفصل ساکروایلیاک: مثبت بودن ۲ تست یا بیشتر از ۴ تست',
          tr: 'sakroiliak eklem ağrısı: 4 testten 2 ya da daha fazlası pozitif',
        },
        reference: 'intra-articular anaesthetic injection into the sacroiliac joint',
        sn: 0.88,
        sp: 0.78,
        snCI: [0.64, 0.97],
        spCI: [0.61, 0.89],
        lrPos: 4.0,
        lrNeg: 0.16,
        kind: 'diagnostic-study',
        participants: 48,
        source: LASLETT_2005,
      },
      {
        condition: {
          en: 'sacroiliac joint pain: 3 or more of 6 tests positive (the 4 tests plus Gaenslen’s test on each side)',
          fa: 'درد مفصل ساکروایلیاک: مثبت بودن ۳ تست یا بیشتر از ۶ تست (چهار تست بالا به‌علاوهٔ تست گنزلن در هر دو طرف)',
          tr: 'sakroiliak eklem ağrısı: 6 testten 3 ya da daha fazlası pozitif (dört test ve her iki tarafta Gaenslen testi)',
        },
        reference: 'intra-articular anaesthetic injection into the sacroiliac joint',
        sn: 0.94,
        sp: 0.78,
        snCI: [0.72, 0.99],
        spCI: [0.61, 0.89],
        lrPos: 4.29,
        kind: 'diagnostic-study',
        participants: 48,
        source: LASLETT_2005,
      },
    ],
    note: {
      en: 'The evidence comes from one study of 48 patients, with an anaesthetic injection into the joint as the reference. Apply each force steadily, and count only the patient’s familiar pain.',
      fa: 'شواهد از یک مطالعه روی ۴۸ بیمار است که در آن تزریق داروی بی‌حسی داخل مفصل مرجع تشخیص بود. هر نیرو را یکنواخت وارد کنید و فقط درد آشنای بیمار را به حساب بیاورید.',
      tr: 'Kanıt, referans olarak ekleme anestezik enjeksiyonun kullanıldığı 48 hastalık tek bir çalışmaya dayanır. Her kuvveti düzenli uygulayın ve yalnızca hastanın bildik ağrısını sayın.',
    },
  },
  {
    id: 'thigh-thrust-test',
    name: {
      en: 'Thigh thrust test',
      fa: 'تست تراست ران (Thigh thrust)',
      tr: 'Uyluk itme testi (thigh thrust)',
    },
    aka: ['Posterior shear test'],
    region: 'lumbar',
    purpose: {
      en: 'Applies a backward shear force through the femur to the sacroiliac joint, to provoke sacroiliac joint pain.',
      fa: 'وارد کردن نیروی برشی رو به عقب از طریق استخوان ران به مفصل ساکروایلیاک، برای برانگیختن درد این مفصل.',
      tr: 'Sakroiliak eklem ağrısını provoke etmek için femur aracılığıyla eklem üzerine geriye doğru makaslama kuvveti uygular.',
    },
    position: {
      en: 'Patient supine. The examiner stands on the painful side.',
      fa: 'بیمار طاق‌باز است. درمانگر در سمت دردناک می‌ایستد.',
      tr: 'Hasta sırtüstü. Terapist ağrılı tarafta durur.',
    },
    steps: {
      en: [
        'Bend the hip on the painful side to 90° with the knee bent; leave the other leg straight.',
        'Place one hand under the sacrum to steady it.',
        'With the other hand and your body over the knee, push along the line of the femur towards the bed.',
        'Build the force gradually and ask whether it reproduces the familiar pain.',
      ],
      fa: [
        'هیپ سمت دردناک را با زانوی خم ۹۰ درجه خم کنید؛ پای دیگر صاف بماند.',
        'یک دست را زیر ساکروم بگذارید تا آن را ثابت نگه دارد.',
        'با دست دیگر و وزن بدن روی زانو، در امتداد استخوان ران به سمت تخت فشار دهید.',
        'نیرو را به‌تدریج زیاد کنید و بپرسید آیا درد آشنای بیمار ایجاد می‌شود.',
      ],
      tr: [
        'Ağrılı taraftaki kalçayı diz bükülü olarak 90° fleksiyona getirin; diğer bacak düz kalsın.',
        'Sakrumu sabitlemek için bir elinizi altına yerleştirin.',
        'Diğer elinizle ve vücudunuzu dizin üzerine vererek femur doğrultusunda yatağa doğru itin.',
        'Kuvveti kademeli artırın ve bildik ağrının ortaya çıkıp çıkmadığını sorun.',
      ],
    },
    positive: {
      en: 'Reproduction of the patient’s familiar buttock or low back pain.',
      fa: 'بروز درد آشنای بیمار در باسن یا پایین کمر.',
      tr: 'Hastanın gluteal bölgedeki ya da beldeki bildik ağrısının ortaya çıkması.',
    },
    accuracy: [
      {
        condition: {
          en: 'sacroiliac joint pain',
          fa: 'درد مفصل ساکروایلیاک',
          tr: 'sakroiliak eklem ağrısı',
        },
        reference: 'intra-articular anaesthetic injection into the sacroiliac joint',
        sn: 0.88,
        sp: 0.69,
        snCI: [0.64, 0.97],
        lrPos: 2.8,
        lrNeg: 0.18,
        kind: 'diagnostic-study',
        participants: 48,
        source: LASLETT_2005,
      },
    ],
    note: {
      en: 'The most sensitive single test in the cluster: a negative result makes sacroiliac joint pain less likely. Use it within the cluster rather than alone.',
      fa: 'حساس‌ترین تست تکی در این خوشه است: نتیجهٔ منفی احتمال درد مفصل ساکروایلیاک را کم می‌کند. آن را در کنار بقیهٔ خوشه به کار ببرید، نه به‌تنهایی.',
      tr: 'Kümedeki en duyarlı tek testtir: negatif sonuç sakroiliak eklem ağrısı olasılığını azaltır. Tek başına değil, kümenin bir parçası olarak kullanın.',
    },
  },

  /* ---------------------------------------------------------------- hip */
  {
    id: 'fadir-test',
    name: { en: 'FADIR test', fa: 'تست فادیر (FADIR)', tr: 'FADIR testi' },
    aka: ['Flexion–adduction–internal rotation test', 'FADDIR test'],
    region: 'hip',
    purpose: {
      en: 'Provokes anterior hip pain; used to screen for femoroacetabular impingement (FAI) syndrome and labral problems.',
      fa: 'برانگیختن درد قدام هیپ؛ برای غربالگری سندرم ایمپینجمنت فموراستابولار (FAI) و مشکلات لابروم.',
      tr: 'Ön kalça ağrısını provoke eder; femoroasetabular sıkışma (FAI) sendromu ve labrum sorunlarını taramak için kullanılır.',
    },
    position: {
      en: 'Patient supine. The examiner stands beside the tested hip.',
      fa: 'بیمار طاق‌باز است. درمانگر کنار هیپ مورد آزمون می‌ایستد.',
      tr: 'Hasta sırtüstü. Terapist test edilen kalçanın yanında durur.',
    },
    steps: {
      en: [
        'Bend the hip and knee, and take the hip into full flexion.',
        'Add adduction, bringing the knee towards the opposite shoulder.',
        'Add internal rotation at the end of the range.',
        'Ask whether this reproduces the patient’s usual hip or groin pain.',
      ],
      fa: [
        'هیپ و زانو را خم کنید و هیپ را به فلکشن کامل ببرید.',
        'اداکشن اضافه کنید و زانو را به سمت شانهٔ مقابل ببرید.',
        'در انتهای دامنه، چرخش داخلی اضافه کنید.',
        'بپرسید آیا این حرکت درد همیشگی هیپ یا کشالهٔ ران بیمار را ایجاد می‌کند.',
      ],
      tr: [
        'Kalçayı ve dizi bükün, kalçayı tam fleksiyona getirin.',
        'Dizi karşı omuza doğru götürerek addüksiyon ekleyin.',
        'Hareketin sonunda iç rotasyon ekleyin.',
        'Bunun hastanın her zamanki kalça ya da kasık ağrısını oluşturup oluşturmadığını sorun.',
      ],
    },
    positive: {
      en: 'Reproduction of the patient’s typical hip or groin pain.',
      fa: 'بروز درد معمول بیمار در هیپ یا کشالهٔ ران.',
      tr: 'Hastanın tipik kalça ya da kasık ağrısının ortaya çıkması.',
    },
    accuracy: [
      {
        condition: {
          en: 'FAI syndrome (69 hips)',
          fa: 'سندرم FAI (۶۹ هیپ)',
          tr: 'FAI sendromu (69 kalça)',
        },
        reference: 'symptoms, imaging (cam or pincer morphology) and response to an intra-articular anaesthetic injection',
        sn: 0.8,
        sp: 0.24,
        snCI: [0.67, 0.93],
        spCI: [0.09, 0.38],
        kind: 'diagnostic-study',
        participants: 63,
        source: PALSSON_2020,
      },
    ],
    note: {
      en: 'Specificity is very low: pain in this position is common in many hip and groin problems and does not confirm FAI syndrome. In this study a negative test lowered the probability only a little, so use it as one part of a fuller examination.',
      fa: 'ویژگی آن بسیار پایین است: درد در این وضعیت در بسیاری از مشکلات هیپ و کشاله دیده می‌شود و سندرم FAI را تأیید نمی‌کند. در این مطالعه نتیجهٔ منفی هم احتمال را فقط اندکی کم کرد؛ پس آن را فقط بخشی از یک معاینهٔ کامل‌تر بدانید.',
      tr: 'Özgüllüğü çok düşüktür: bu pozisyonda ağrı birçok kalça ve kasık sorununda görülür ve FAI sendromunu doğrulamaz. Bu çalışmada negatif sonuç da olasılığı yalnızca biraz azalttı; testi daha kapsamlı bir muayenenin bir parçası olarak kullanın.',
    },
  },
  {
    id: 'faber-test',
    name: { en: 'FABER test (Patrick test)', fa: 'تست فابر (پاتریک)', tr: 'FABER testi (Patrick testi)' },
    aka: ['Patrick test', 'Figure-of-four test', 'Flexion–abduction–external rotation test'],
    region: 'hip',
    purpose: {
      en: 'Stresses the hip in flexion, abduction and external rotation; used for hip joint pain, including FAI syndrome.',
      fa: 'وارد کردن استرس به هیپ در فلکشن، ابداکشن و چرخش خارجی؛ برای درد مفصل هیپ، از جمله سندرم FAI.',
      tr: 'Kalçayı fleksiyon, abdüksiyon ve dış rotasyonda zorlar; FAI sendromu dahil kalça eklemi ağrısında kullanılır.',
    },
    position: {
      en: 'Patient supine. The examiner stands beside the tested side.',
      fa: 'بیمار طاق‌باز است. درمانگر کنار سمت مورد آزمون می‌ایستد.',
      tr: 'Hasta sırtüstü. Terapist test edilen tarafın yanında durur.',
    },
    steps: {
      en: [
        'Place the foot of the tested leg on the opposite leg just above the knee, making a figure four.',
        'Steady the opposite side of the pelvis with one hand.',
        'With the other hand, lower the bent knee gently towards the bed.',
        'Ask where any pain is felt, and compare the range with the other side.',
      ],
      fa: [
        'کف پای سمت مورد آزمون را کمی بالاتر از زانوی پای مقابل بگذارید تا شکل عدد ۴ ساخته شود.',
        'با یک دست، طرف مقابل لگن را ثابت نگه دارید.',
        'با دست دیگر، زانوی خم‌شده را آرام به سمت تخت پایین ببرید.',
        'بپرسید درد کجا حس می‌شود و دامنهٔ حرکت را با سمت دیگر مقایسه کنید.',
      ],
      tr: [
        'Test edilen bacağın ayağını karşı bacağın diz üstüne koyarak 4 rakamı şekli oluşturun.',
        'Bir elinizle pelvisin karşı tarafını sabitleyin.',
        'Diğer elinizle bükülü dizi nazikçe yatağa doğru indirin.',
        'Ağrının nerede hissedildiğini sorun ve hareket açıklığını diğer tarafla karşılaştırın.',
      ],
    },
    positive: {
      en: 'Reproduction of the patient’s typical hip or groin pain. Pain at the back of the pelvis suggests the sacroiliac joint instead.',
      fa: 'بروز درد معمول بیمار در هیپ یا کشالهٔ ران. درد در پشت لگن بیشتر به مفصل ساکروایلیاک اشاره دارد.',
      tr: 'Hastanın tipik kalça ya da kasık ağrısının ortaya çıkması. Pelvisin arkasındaki ağrı ise daha çok sakroiliak eklemi düşündürür.',
    },
    accuracy: [
      {
        condition: {
          en: 'FAI syndrome (69 hips)',
          fa: 'سندرم FAI (۶۹ هیپ)',
          tr: 'FAI sendromu (69 kalça)',
        },
        reference: 'symptoms, imaging (cam or pincer morphology) and response to an intra-articular anaesthetic injection',
        sn: 0.54,
        sp: 0.38,
        snCI: [0.38, 0.71],
        spCI: [0.22, 0.54],
        kind: 'diagnostic-study',
        participants: 63,
        source: PALSSON_2020,
      },
    ],
    note: {
      en: 'In this study neither a positive nor a negative result helped to identify FAI syndrome. Use it to locate pain, not to make the diagnosis.',
      fa: 'در این مطالعه نه نتیجهٔ مثبت و نه نتیجهٔ منفی به شناسایی سندرم FAI کمکی نکرد. از آن برای یافتن محل درد استفاده کنید، نه برای تشخیص.',
      tr: 'Bu çalışmada ne pozitif ne de negatif sonuç FAI sendromunu belirlemeye yardımcı oldu. Testi tanı koymak için değil, ağrının yerini bulmak için kullanın.',
    },
  },
  {
    id: 'patellar-pubic-percussion-test',
    name: {
      en: 'Patellar–pubic percussion test',
      fa: 'تست دق پاتلار-پوبیک',
      tr: 'Patellar-pubik perküsyon testi',
    },
    aka: ['Auscultatory patellar–pubic percussion test'],
    region: 'hip',
    purpose: {
      en: 'Screens for a hip fracture, including one not visible on the first radiographs, by listening to sound conducted along the femur.',
      fa: 'غربالگری شکستگی هیپ، حتی شکستگی‌ای که در رادیوگرافی اول دیده نمی‌شود، با گوش دادن به صدایی که در طول استخوان ران منتقل می‌شود.',
      tr: 'Femur boyunca iletilen sesi dinleyerek, ilk grafilerde görünmeyenler dahil kalça kırığını tarar.',
    },
    position: {
      en: 'Patient supine with both legs straight and symmetrical. The examiner stands beside the bed with a stethoscope.',
      fa: 'بیمار طاق‌باز است و هر دو پا صاف و قرینه قرار دارند. درمانگر با گوشی پزشکی کنار تخت می‌ایستد.',
      tr: 'Hasta sırtüstü, iki bacak düz ve simetrik. Terapist stetoskopla yatağın yanında durur.',
    },
    steps: {
      en: [
        'Place the stethoscope diaphragm on the pubic symphysis (the patient can hold it there).',
        'Tap each patella in turn with a finger, using the same force.',
        'Compare the loudness and pitch of the sound from the two sides.',
      ],
      fa: [
        'دیافراگم گوشی را روی سمفیز پوبیس بگذارید (بیمار می‌تواند آن را نگه دارد).',
        'با یک انگشت و با نیروی یکسان، به‌نوبت روی هر کشکک ضربه بزنید.',
        'بلندی و زیر و بمی صدای دو طرف را مقایسه کنید.',
      ],
      tr: [
        'Stetoskopun diyaframını simfizis pubisin üzerine koyun (hasta tutabilir).',
        'Aynı kuvvetle, sırayla her iki patellaya parmağınızla vurun.',
        'İki taraftan gelen sesin şiddetini ve tonunu karşılaştırın.',
      ],
    },
    positive: {
      en: 'The sound is duller or quieter on the injured side.',
      fa: 'صدا در سمت آسیب‌دیده گنگ‌تر یا آهسته‌تر است.',
      tr: 'Yaralı tarafta sesin daha boğuk ya da daha zayıf olması.',
    },
    accuracy: [
      {
        condition: { en: 'hip fracture', fa: 'شکستگی هیپ', tr: 'kalça kırığı' },
        reference: VARIED,
        sn: 0.95,
        sp: 0.86,
        snCI: [0.92, 0.97],
        spCI: [0.78, 0.92],
        kind: 'meta-analysis',
        source: REIMAN_2013,
      },
    ],
    note: {
      en: 'Pooled from a small number of studies. A suspected hip fracture still needs imaging: the test can raise or lower suspicion but does not replace it.',
      fa: 'نتایج از تعداد کمی مطالعه تجمیع شده است. در شک به شکستگی هیپ همچنان تصویربرداری لازم است: این تست می‌تواند شک را بیشتر یا کمتر کند، اما جای تصویربرداری را نمی‌گیرد.',
      tr: 'Değerler az sayıda çalışmadan havuzlanmıştır. Kalça kırığından şüpheleniliyorsa görüntüleme yine gereklidir: test şüpheyi artırabilir ya da azaltabilir, ama görüntülemenin yerini tutmaz.',
    },
  },

  /* ---------------------------------------------------------------- knee */
  {
    id: 'lachman-test',
    name: { en: 'Lachman test', fa: 'تست لاکمن', tr: 'Lachman testi' },
    region: 'knee',
    purpose: {
      en: 'Tests forward translation of the tibia with the knee slightly bent, for ACL rupture.',
      fa: 'بررسی جابه‌جایی تیبیا به جلو در فلکشن اندک زانو، برای پارگی رباط صلیبی قدامی (ACL).',
      tr: 'Diz hafif fleksiyondayken tibianın öne kaymasını değerlendirir; ön çapraz bağ (ÖÇB) yırtığı için.',
    },
    position: {
      en: 'Patient supine and relaxed. The examiner stands beside the tested knee.',
      fa: 'بیمار طاق‌باز و کاملاً شل است. درمانگر کنار زانوی مورد آزمون می‌ایستد.',
      tr: 'Hasta sırtüstü ve gevşek. Terapist test edilen dizin yanında durur.',
    },
    steps: {
      en: [
        'Bend the knee slightly, to about 20–30°, with the patient fully relaxed.',
        'Hold the lower thigh firmly from the outside with one hand.',
        'Grip the upper tibia from the inside with the other hand, thumb on the joint line.',
        'Pull the tibia briskly forwards while keeping the thigh still.',
        'Feel the amount of movement and the end point, and compare with the other knee.',
      ],
      fa: [
        'زانو را کمی، حدود ۲۰ تا ۳۰ درجه، خم کنید؛ بیمار باید کاملاً شل باشد.',
        'با یک دست پایین ران را از سمت خارج محکم بگیرید.',
        'با دست دیگر بالای تیبیا را از سمت داخل بگیرید، طوری که شست روی خط مفصلی باشد.',
        'در حالی که ران را ثابت نگه داشته‌اید، تیبیا را سریع به جلو بکشید.',
        'میزان حرکت و کیفیت حس انتهایی را بسنجید و با زانوی دیگر مقایسه کنید.',
      ],
      tr: [
        'Hasta tamamen gevşekken dizi hafifçe, yaklaşık 20–30° bükün.',
        'Bir elinizle uyluğun alt kısmını dış yandan sıkıca tutun.',
        'Diğer elinizle tibianın üst kısmını iç yandan, başparmağınız eklem aralığında olacak şekilde kavrayın.',
        'Uyluğu sabit tutarken tibiayı hızlıca öne çekin.',
        'Hareketin miktarını ve son hissi değerlendirin, diğer dizle karşılaştırın.',
      ],
    },
    positive: {
      en: 'More forward movement than on the other side, and/or a soft or absent end point.',
      fa: 'جابه‌جایی بیشتر تیبیا به جلو نسبت به سمت مقابل، و/یا حس انتهایی نرم یا نامشخص.',
      tr: 'Diğer tarafa göre daha fazla öne hareket ve/veya yumuşak ya da belirsiz son his.',
    },
    accuracy: [
      {
        condition: { en: 'ACL rupture', fa: 'پارگی رباط صلیبی قدامی (ACL)', tr: 'ön çapraz bağ (ÖÇB) yırtığı' },
        reference: VARIED,
        sn: 0.85,
        sp: 0.94,
        snCI: [0.83, 0.87],
        spCI: [0.92, 0.95],
        kind: 'meta-analysis',
        source: BENJAMINSE_2006,
      },
    ],
    note: {
      en: 'Both sensitivity and specificity are high in pooled data, so a positive test strongly suggests an ACL rupture and a negative test makes one much less likely. Hamstring guarding in a fresh, painful knee can hide a positive result.',
      fa: 'در داده‌های تجمیع‌شده هم حساسیت و هم ویژگی بالاست؛ پس نتیجهٔ مثبت به‌شدت به نفع پارگی ACL است و نتیجهٔ منفی احتمال آن را بسیار کم می‌کند. انقباض محافظتی همسترینگ در زانوی تازه آسیب‌دیده و دردناک ممکن است نتیجهٔ مثبت را پنهان کند.',
      tr: 'Havuzlanmış verilerde hem duyarlılık hem özgüllük yüksektir; pozitif sonuç ÖÇB yırtığını güçlü biçimde düşündürür, negatif sonuç ise olasılığı belirgin şekilde azaltır. Yeni yaralanmış, ağrılı bir dizde hamstring koruması pozitif bulguyu gizleyebilir.',
    },
  },
  {
    id: 'anterior-drawer-test-knee',
    name: { en: 'Anterior drawer test (knee)', fa: 'تست کشوی قدامی زانو', tr: 'Ön çekmece testi (diz)' },
    region: 'knee',
    purpose: {
      en: 'Tests forward translation of the tibia with the knee bent to 90°, for ACL rupture.',
      fa: 'بررسی جابه‌جایی تیبیا به جلو با زانوی ۹۰ درجه خم، برای پارگی رباط صلیبی قدامی (ACL).',
      tr: 'Diz 90° fleksiyondayken tibianın öne kaymasını değerlendirir; ön çapraz bağ yırtığı için.',
    },
    position: {
      en: 'Patient supine with the hip bent to about 45°, the knee to 90° and the foot flat on the bed. The examiner sits lightly on the foot.',
      fa: 'بیمار طاق‌باز است، هیپ حدود ۴۵ درجه و زانو ۹۰ درجه خم و کف پا روی تخت. درمانگر به‌آرامی روی پای بیمار می‌نشیند.',
      tr: 'Hasta sırtüstü; kalça yaklaşık 45°, diz 90° fleksiyonda, ayak tabanı yatakta. Terapist hastanın ayağının üzerine hafifçe oturur.',
    },
    steps: {
      en: [
        'Grip the upper tibia with both hands, thumbs on the joint line and fingers behind the knee.',
        'Check with your fingers that the hamstrings are relaxed.',
        'Pull the tibia forwards.',
        'Compare the amount of movement and the end point with the other knee.',
      ],
      fa: [
        'بالای تیبیا را با هر دو دست بگیرید؛ شست‌ها روی خط مفصلی و انگشتان پشت زانو.',
        'با انگشتان مطمئن شوید که عضلات همسترینگ شل هستند.',
        'تیبیا را به جلو بکشید.',
        'میزان حرکت و حس انتهایی را با زانوی دیگر مقایسه کنید.',
      ],
      tr: [
        'Tibianın üst kısmını iki elinizle kavrayın; başparmaklar eklem aralığında, diğer parmaklar dizin arkasında.',
        'Parmaklarınızla hamstring kaslarının gevşek olduğunu kontrol edin.',
        'Tibiayı öne doğru çekin.',
        'Hareket miktarını ve son hissi diğer dizle karşılaştırın.',
      ],
    },
    positive: {
      en: 'More forward movement of the tibia than on the other side, with a soft end point.',
      fa: 'حرکت تیبیا به جلو بیشتر از سمت مقابل، همراه با حس انتهایی نرم.',
      tr: 'Diğer tarafa göre tibianın daha fazla öne hareket etmesi ve yumuşak son his.',
    },
    accuracy: [
      {
        condition: {
          en: 'ACL rupture (chronic injuries)',
          fa: 'پارگی ACL (آسیب‌های مزمن)',
          tr: 'ÖÇB yırtığı (kronik yaralanmalar)',
        },
        reference: VARIED,
        sn: 0.92,
        sp: 0.91,
        snCI: [0.88, 0.95],
        spCI: [0.87, 0.94],
        kind: 'meta-analysis',
        source: BENJAMINSE_2006,
      },
    ],
    note: {
      en: 'These pooled values are for chronic injuries. In a recent, painful, swollen knee the position is hard to reach and guarding interferes; the Lachman test is preferred there.',
      fa: 'این اعداد تجمیع‌شده مربوط به آسیب‌های مزمن است. در زانوی تازه آسیب‌دیده، دردناک و متورم، رسیدن به این وضعیت دشوار است و انقباض محافظتی در نتیجه اثر می‌گذارد؛ در این حالت تست لاکمن ارجح است.',
      tr: 'Bu havuzlanmış değerler kronik yaralanmalara aittir. Yeni, ağrılı ve şiş bir dizde bu pozisyona ulaşmak zordur ve kas koruması sonucu etkiler; bu durumda Lachman testi tercih edilir.',
    },
  },
  {
    id: 'pivot-shift-test',
    name: { en: 'Pivot shift test', fa: 'تست پیوت شیفت', tr: 'Pivot shift testi' },
    region: 'knee',
    purpose: {
      en: 'Reproduces the anterolateral rotatory subluxation of the tibia that occurs when the ACL is torn.',
      fa: 'ایجاد دوبارهٔ نیمه‌دررفتگی چرخشی قدامی-خارجی تیبیا که با پارگی ACL رخ می‌دهد.',
      tr: 'ÖÇB yırtığında görülen tibianın anterolateral rotatuar subluksasyonunu yeniden oluşturur.',
    },
    position: {
      en: 'Patient supine and completely relaxed. The examiner stands beside the tested leg.',
      fa: 'بیمار طاق‌باز و کاملاً شل است. درمانگر کنار پای مورد آزمون می‌ایستد.',
      tr: 'Hasta sırtüstü ve tamamen gevşek. Terapist test edilen bacağın yanında durur.',
    },
    steps: {
      en: [
        'Hold the foot with one hand and rotate the tibia internally, with the knee straight.',
        'Place the other hand on the outside of the upper tibia and push inwards, applying a valgus force.',
        'Keeping the rotation and the valgus force, slowly bend the knee.',
        'Feel and watch for a sudden shift or clunk in early flexion.',
      ],
      fa: [
        'با زانوی صاف، با یک دست پا را بگیرید و تیبیا را به چرخش داخلی ببرید.',
        'دست دیگر را روی سطح خارجی بالای تیبیا بگذارید و با فشار به داخل، نیروی والگوس وارد کنید.',
        'در حالی که چرخش و نیروی والگوس را حفظ کرده‌اید، زانو را آهسته خم کنید.',
        'در ابتدای فلکشن به جابه‌جایی ناگهانی یا صدای تق دقت کنید.',
      ],
      tr: [
        'Diz düzken bir elinizle ayağı tutun ve tibiayı iç rotasyona getirin.',
        'Diğer elinizi tibianın üst kısmının dış yüzüne koyun ve içe doğru iterek valgus kuvveti uygulayın.',
        'Rotasyonu ve valgus kuvvetini koruyarak dizi yavaşça bükün.',
        'Fleksiyonun başlarında ani bir kayma ya da yerine oturma hissini izleyin.',
      ],
    },
    positive: {
      en: 'A sudden jump or clunk as the subluxed lateral tibial plateau slips back into place during flexion.',
      fa: 'جهش یا تق ناگهانی هنگام فلکشن، وقتی پلاتوی خارجی تیبیای نیمه‌دررفته به جای خود برمی‌گردد.',
      tr: 'Fleksiyon sırasında subluksasyondaki lateral tibia platosunun yerine oturmasıyla ani bir sıçrama ya da tok bir ses.',
    },
    accuracy: [
      {
        condition: { en: 'ACL rupture', fa: 'پارگی رباط صلیبی قدامی (ACL)', tr: 'ön çapraz bağ (ÖÇB) yırtığı' },
        reference: VARIED,
        sn: 0.24,
        sp: 0.98,
        snCI: [0.21, 0.27],
        spCI: [0.96, 0.99],
        kind: 'meta-analysis',
        source: BENJAMINSE_2006,
      },
    ],
    note: {
      en: 'Very specific but poorly sensitive, especially in an awake patient who guards: a positive test almost confirms an ACL rupture, while a negative test does not rule one out.',
      fa: 'ویژگی بسیار بالا ولی حساسیت پایینی دارد، به‌خصوص در بیمار بیداری که عضلاتش را منقبض می‌کند: نتیجهٔ مثبت تقریباً پارگی ACL را تأیید می‌کند، اما نتیجهٔ منفی آن را رد نمی‌کند.',
      tr: 'Özgüllüğü çok yüksek, duyarlılığı düşüktür; özellikle kaslarını kasan uyanık bir hastada: pozitif sonuç ÖÇB yırtığını neredeyse doğrular, negatif sonuç ise dışlamaz.',
    },
  },
  {
    id: 'mcmurray-test',
    name: { en: 'McMurray test', fa: 'تست مک‌موری', tr: 'McMurray testi' },
    region: 'knee',
    purpose: {
      en: 'Rotates the tibia while the knee straightens, to provoke a click or pain from a meniscal tear.',
      fa: 'چرخاندن تیبیا هم‌زمان با صاف شدن زانو، برای ایجاد صدای تق یا درد ناشی از پارگی منیسک.',
      tr: 'Diz düzleşirken tibiayı döndürerek menisküs yırtığına bağlı klik ya da ağrıyı provoke eder.',
    },
    position: {
      en: 'Patient supine. The examiner stands beside the tested knee.',
      fa: 'بیمار طاق‌باز است. درمانگر کنار زانوی مورد آزمون می‌ایستد.',
      tr: 'Hasta sırtüstü. Terapist test edilen dizin yanında durur.',
    },
    steps: {
      en: [
        'Bend the knee fully, holding the heel with one hand and the knee with the other, fingers along the joint line.',
        'For the medial meniscus, rotate the tibia externally and slowly straighten the knee.',
        'For the lateral meniscus, rotate the tibia internally and slowly straighten the knee.',
        'Feel the joint line for a click or clunk and ask about pain.',
      ],
      fa: [
        'زانو را کاملاً خم کنید؛ با یک دست پاشنه و با دست دیگر زانو را بگیرید، طوری که انگشتان روی خط مفصلی باشند.',
        'برای منیسک داخلی، تیبیا را به چرخش خارجی ببرید و زانو را آهسته صاف کنید.',
        'برای منیسک خارجی، تیبیا را به چرخش داخلی ببرید و زانو را آهسته صاف کنید.',
        'روی خط مفصلی به دنبال تق یا جهش باشید و دربارهٔ درد بپرسید.',
      ],
      tr: [
        'Dizi tam olarak bükün; bir elinizle topuğu, diğer elinizle dizi tutun, parmaklarınız eklem aralığı boyunca olsun.',
        'Medial menisküs için tibiayı dış rotasyona getirin ve dizi yavaşça düzleştirin.',
        'Lateral menisküs için tibiayı iç rotasyona getirin ve dizi yavaşça düzleştirin.',
        'Eklem aralığında klik ya da sıçrama hissedin ve ağrıyı sorun.',
      ],
    },
    positive: {
      en: 'A click or clunk felt or heard at the joint line, or the patient’s familiar pain, as the knee straightens.',
      fa: 'تق یا جهشی که روی خط مفصلی حس یا شنیده می‌شود، یا بروز درد آشنای بیمار هنگام صاف شدن زانو.',
      tr: 'Diz düzleşirken eklem aralığında hissedilen ya da duyulan klik, ya da hastanın bildik ağrısı.',
    },
    accuracy: [
      {
        condition: { en: 'meniscal tear', fa: 'پارگی منیسک', tr: 'menisküs yırtığı' },
        reference: VARIED,
        sn: 0.7,
        sp: 0.71,
        kind: 'meta-analysis',
        source: HEGEDUS_2007,
      },
      {
        condition: { en: 'meniscal tear', fa: 'پارگی منیسک', tr: 'menisküs yırtığı' },
        reference: VARIED,
        sn: 0.61,
        sp: 0.84,
        snCI: [0.45, 0.74],
        spCI: [0.69, 0.92],
        kind: 'meta-analysis',
        source: SMITH_2015,
      },
    ],
    note: {
      en: 'Moderate accuracy: a positive test raises the probability of a tear, but a negative test does not exclude one. Read it together with joint line tenderness and the history.',
      fa: 'دقت متوسطی دارد: نتیجهٔ مثبت احتمال پارگی را بالا می‌برد، اما نتیجهٔ منفی آن را رد نمی‌کند. آن را همراه حساسیت لمسی خط مفصلی و شرح حال تفسیر کنید.',
      tr: 'Doğruluğu orta düzeydedir: pozitif sonuç yırtık olasılığını artırır, negatif sonuç ise dışlamaz. Eklem aralığı hassasiyeti ve öyküyle birlikte yorumlayın.',
    },
  },
  {
    id: 'joint-line-tenderness',
    name: { en: 'Joint line tenderness', fa: 'حساسیت لمسی خط مفصلی', tr: 'Eklem aralığı hassasiyeti' },
    region: 'knee',
    purpose: {
      en: 'Palpates the tibiofemoral joint line for tenderness from a meniscal tear.',
      fa: 'لمس خط مفصلی تیبیوفمورال برای یافتن حساسیت به لمس ناشی از پارگی منیسک.',
      tr: 'Menisküs yırtığına bağlı hassasiyet için tibiofemoral eklem aralığını palpe eder.',
    },
    position: {
      en: 'Patient supine or sitting with the knee bent to about 90°. The examiner sits or stands in front of the knee.',
      fa: 'بیمار طاق‌باز یا نشسته است و زانو حدود ۹۰ درجه خم است. درمانگر روبه‌روی زانو می‌نشیند یا می‌ایستد.',
      tr: 'Hasta sırtüstü ya da oturur, diz yaklaşık 90° fleksiyonda. Terapist dizin önünde oturur ya da durur.',
    },
    steps: {
      en: [
        'Bend the knee to about 90° so that the joint line is easy to feel.',
        'Find the medial and lateral joint lines on either side of the patellar tendon.',
        'Press along each joint line from front to back with your thumb, using firm, even pressure.',
        'Ask where it is tender and compare with the other knee.',
      ],
      fa: [
        'زانو را حدود ۹۰ درجه خم کنید تا خط مفصلی راحت لمس شود.',
        'خط مفصلی داخلی و خارجی را در دو طرف تاندون کشکک پیدا کنید.',
        'با شست، با فشار محکم و یکنواخت، هر خط مفصلی را از جلو به عقب لمس کنید.',
        'بپرسید کجا حساس است و با زانوی دیگر مقایسه کنید.',
      ],
      tr: [
        'Eklem aralığının kolayca hissedilmesi için dizi yaklaşık 90° bükün.',
        'Patellar tendonun iki yanında medial ve lateral eklem aralığını bulun.',
        'Başparmağınızla sıkı ve eşit bir basınçla her eklem aralığını önden arkaya doğru palpe edin.',
        'Nerenin hassas olduğunu sorun ve diğer dizle karşılaştırın.',
      ],
    },
    positive: {
      en: 'Local tenderness on the joint line that reproduces the patient’s pain.',
      fa: 'حساسیت موضعی روی خط مفصلی که درد بیمار را ایجاد می‌کند.',
      tr: 'Eklem aralığında hastanın ağrısını oluşturan lokal hassasiyet.',
    },
    accuracy: [
      {
        condition: { en: 'meniscal tear', fa: 'پارگی منیسک', tr: 'menisküs yırtığı' },
        reference: VARIED,
        sn: 0.63,
        sp: 0.77,
        kind: 'meta-analysis',
        source: HEGEDUS_2007,
      },
      {
        condition: { en: 'meniscal tear', fa: 'پارگی منیسک', tr: 'menisküs yırtığı' },
        reference: VARIED,
        sn: 0.83,
        sp: 0.83,
        snCI: [0.73, 0.9],
        spCI: [0.61, 0.94],
        kind: 'meta-analysis',
        source: SMITH_2015,
      },
    ],
    note: {
      en: 'Estimates vary widely between reviews. Tenderness can also come from ligaments, osteophytes or synovitis, so interpret it with the other tests and the history.',
      fa: 'برآوردها در مرورهای مختلف بسیار متفاوت است. حساسیت به لمس می‌تواند از رباط‌ها، استئوفیت‌ها یا سینوویت هم باشد؛ پس آن را همراه تست‌های دیگر و شرح حال تفسیر کنید.',
      tr: 'Tahminler derlemeler arasında büyük farklılık gösterir. Hassasiyet bağlardan, osteofitlerden ya da sinovitten de kaynaklanabilir; bu nedenle diğer testler ve öyküyle birlikte yorumlayın.',
    },
  },
  {
    id: 'thessaly-test',
    name: { en: 'Thessaly test', fa: 'تست تسالی', tr: 'Thessaly testi' },
    region: 'knee',
    purpose: {
      en: 'A weight-bearing rotation test that loads the menisci, for meniscal tears.',
      fa: 'تست چرخشی در حالت تحمل وزن که بر منیسک‌ها بار وارد می‌کند، برای پارگی منیسک.',
      tr: 'Menisküsleri yükleyen, yük altında yapılan bir rotasyon testi; menisküs yırtığı için.',
    },
    position: {
      en: 'Patient standing on the leg to be tested. The examiner stands in front, holding the patient’s outstretched hands.',
      fa: 'بیمار روی پای مورد آزمون می‌ایستد. درمانگر روبه‌روی او می‌ایستد و دست‌های کشیدهٔ بیمار را می‌گیرد.',
      tr: 'Hasta test edilecek bacağın üzerinde ayakta durur. Terapist karşısında durur ve hastanın uzattığı elleri tutar.',
    },
    steps: {
      en: [
        'Test the healthy leg first so that the patient learns the movement.',
        'Ask the patient to stand on the affected leg with the knee bent to about 20°.',
        'Holding your hands for balance, the patient turns the knee and body inwards and outwards, three times.',
        'Ask about pain at the joint line or a feeling of locking or catching.',
      ],
      fa: [
        'ابتدا پای سالم را بیازمایید تا بیمار حرکت را یاد بگیرد.',
        'از بیمار بخواهید روی پای آسیب‌دیده بایستد و زانو را حدود ۲۰ درجه خم کند.',
        'بیمار در حالی که برای حفظ تعادل دست‌های شما را گرفته، زانو و بدن را سه بار به داخل و خارج می‌چرخاند.',
        'دربارهٔ درد روی خط مفصلی یا احساس قفل شدن یا گیر کردن بپرسید.',
      ],
      tr: [
        'Hastanın hareketi öğrenmesi için önce sağlam bacağı test edin.',
        'Hastadan etkilenen bacağın üzerinde, dizi yaklaşık 20° bükülü olarak durmasını isteyin.',
        'Hasta, denge için ellerinizi tutarak dizini ve gövdesini üç kez içe ve dışa döndürür.',
        'Eklem aralığında ağrı ya da kilitlenme veya takılma hissi olup olmadığını sorun.',
      ],
    },
    positive: {
      en: 'Pain at the medial or lateral joint line, or a sense of locking or catching.',
      fa: 'درد روی خط مفصلی داخلی یا خارجی، یا احساس قفل شدن یا گیر کردن زانو.',
      tr: 'Medial ya da lateral eklem aralığında ağrı ya da kilitlenme veya takılma hissi.',
    },
    accuracy: [
      {
        condition: {
          en: 'meniscal tear (test at 20° of knee flexion)',
          fa: 'پارگی منیسک (تست در ۲۰ درجه فلکشن زانو)',
          tr: 'menisküs yırtığı (diz 20° fleksiyonda test)',
        },
        reference: VARIED,
        sn: 0.75,
        sp: 0.87,
        snCI: [0.53, 0.89],
        spCI: [0.65, 0.96],
        kind: 'meta-analysis',
        source: SMITH_2015,
      },
    ],
    note: {
      en: 'The pooled figures come from a small number of studies. Do not use it if the patient cannot bear weight on the leg or the knee is acutely painful.',
      fa: 'اعداد تجمیع‌شده از تعداد کمی مطالعه به دست آمده است. اگر بیمار نمی‌تواند روی پا وزن بگذارد یا زانو به‌شدت دردناک است، از این تست استفاده نکنید.',
      tr: 'Havuzlanmış değerler az sayıda çalışmadan elde edilmiştir. Hasta bacağına yük veremiyorsa ya da diz akut olarak ağrılıysa kullanmayın.',
    },
  },

  /* ---------------------------------------------------------------- ankle and foot */
  {
    id: 'anterior-drawer-test-ankle',
    name: { en: 'Anterior drawer test (ankle)', fa: 'تست کشوی قدامی مچ پا', tr: 'Ön çekmece testi (ayak bileği)' },
    aka: ['Ankle anterior drawer'],
    region: 'ankle-foot',
    purpose: {
      en: 'Tests forward translation of the talus, for rupture of the anterior talofibular ligament after an inversion sprain.',
      fa: 'بررسی جابه‌جایی تالوس به جلو، برای پارگی رباط تالوفیبولار قدامی پس از پیچ‌خوردگی اینورژن.',
      tr: 'İnversiyon burkulması sonrası anterior talofibular bağ rüptürü için talusun öne kaymasını değerlendirir.',
    },
    position: {
      en: 'Patient supine (or sitting) with the knee bent and the heel free. The examiner faces the foot.',
      fa: 'بیمار طاق‌باز (یا نشسته) است، زانو خم و پاشنه آزاد. درمانگر رو به پا قرار می‌گیرد.',
      tr: 'Hasta sırtüstü (ya da oturur), diz bükülü ve topuk serbest. Terapist ayağa dönük durur.',
    },
    steps: {
      en: [
        'Hold the ankle in slight plantarflexion (about 10–15°) with the muscles relaxed.',
        'Steady the lower leg with one hand just above the ankle.',
        'Cup the heel in the other hand and draw it gently forwards.',
        'Feel the amount of movement and the end point, look for a dimple in front of the lateral malleolus, and compare with the other side.',
      ],
      fa: [
        'مچ پا را با عضلات شل در کمی پلانتارفلکشن (حدود ۱۰ تا ۱۵ درجه) نگه دارید.',
        'با یک دست، ساق را کمی بالاتر از مچ ثابت کنید.',
        'پاشنه را در کف دست دیگر بگیرید و آرام به جلو بکشید.',
        'میزان حرکت و حس انتهایی را بسنجید، به فرورفتگی پوست جلوی قوزک خارجی دقت کنید و با سمت دیگر مقایسه کنید.',
      ],
      tr: [
        'Kaslar gevşekken ayak bileğini hafif plantar fleksiyonda (yaklaşık 10–15°) tutun.',
        'Bir elinizle bacağı ayak bileğinin hemen üstünden sabitleyin.',
        'Topuğu diğer avucunuza alın ve nazikçe öne doğru çekin.',
        'Hareket miktarını ve son hissi değerlendirin, lateral malleolün önünde ciltte çukurlaşma olup olmadığına bakın ve diğer tarafla karşılaştırın.',
      ],
    },
    positive: {
      en: 'More forward movement of the talus than on the other side, often with a soft end point or a skin dimple in front of the lateral malleolus.',
      fa: 'حرکت تالوس به جلو بیشتر از سمت دیگر، اغلب همراه با حس انتهایی نرم یا فرورفتگی پوست جلوی قوزک خارجی.',
      tr: 'Talusun diğer tarafa göre daha fazla öne hareket etmesi; sıklıkla yumuşak son his ya da lateral malleolün önünde ciltte çukurlaşma ile birlikte.',
    },
    accuracy: [
      {
        condition: {
          en: 'lateral ankle ligament rupture: whole examination at 5 days by an experienced examiner (anterior drawer, ligament tenderness, haematoma)',
          fa: 'پارگی رباط‌های خارجی مچ پا: کل معاینه در روز پنجم توسط معاینه‌گر باتجربه (کشوی قدامی، حساسیت رباط به لمس، خون‌مردگی)',
          tr: 'lateral ayak bileği bağ rüptürü: deneyimli bir muayene edenin 5. gündeki tüm muayenesi (ön çekmece, bağ hassasiyeti, hematom)',
        },
        reference: 'surgical findings (135 patients) or follow-up of at least 6 months (25)',
        sn: 0.96,
        sp: 0.84,
        kind: 'diagnostic-study',
        participants: 160,
        source: VAN_DIJK_1996,
      },
      {
        condition: {
          en: 'lateral ankle ligament rupture: physical examination within 48 hours of injury',
          fa: 'پارگی رباط‌های خارجی مچ پا: معاینهٔ بالینی در ۴۸ ساعت اول پس از آسیب',
          tr: 'lateral ayak bileği bağ rüptürü: yaralanmadan sonraki ilk 48 saatte fizik muayene',
        },
        reference: 'surgical findings (135 patients) or follow-up of at least 6 months (25)',
        sn: 0.71,
        sp: 0.33,
        kind: 'diagnostic-study',
        participants: 160,
        source: VAN_DIJK_1996,
      },
    ],
    note: {
      en: 'The examination is far more accurate about five days after the injury than within the first 48 hours, when pain and swelling get in the way. The figures are for the whole delayed examination: anterior drawer, tenderness over the anterior talofibular ligament and haematoma.',
      fa: 'معاینه حدود پنج روز پس از آسیب بسیار دقیق‌تر از ۴۸ ساعت اول است، که درد و تورم مانع می‌شوند. اعداد مربوط به کل معاینهٔ تأخیری است: کشوی قدامی، حساسیت به لمس روی رباط تالوفیبولار قدامی و خون‌مردگی.',
      tr: 'Muayene, ağrı ve şişliğin engel olduğu ilk 48 saate göre yaralanmadan yaklaşık beş gün sonra çok daha doğrudur. Değerler gecikmeli muayenenin bütününe aittir: ön çekmece, anterior talofibular bağ üzerinde hassasiyet ve hematom.',
    },
  },
  {
    id: 'syndesmosis-squeeze-test',
    name: {
      en: 'Squeeze test (syndesmosis)',
      fa: 'تست فشردن (اسکوئیز) سیندسموز',
      tr: 'Sıkıştırma (squeeze) testi (sindesmoz)',
    },
    aka: ['Fibular compression test', 'Syndesmosis squeeze test'],
    region: 'ankle-foot',
    purpose: {
      en: 'Compresses the fibula against the tibia at mid-calf to provoke pain from the distal tibiofibular syndesmosis (high ankle sprain).',
      fa: 'فشردن فیبولا به تیبیا در وسط ساق برای برانگیختن درد سیندسموز تیبیوفیبولار تحتانی (پیچ‌خوردگی بالای مچ).',
      tr: 'Distal tibiofibular sindesmozdan kaynaklanan ağrıyı (yüksek ayak bileği burkulması) provoke etmek için baldır ortasında fibulayı tibiaya doğru sıkıştırır.',
    },
    position: {
      en: 'Patient sitting with the leg hanging over the edge of the bed. The examiner sits or kneels beside the leg.',
      fa: 'بیمار لبهٔ تخت نشسته و ساق آویزان است. درمانگر کنار ساق می‌نشیند یا زانو می‌زند.',
      tr: 'Hasta, bacağı yatağın kenarından sarkarak oturur. Terapist bacağın yanında oturur ya da diz çöker.',
    },
    steps: {
      en: [
        'Place one or both hands around the leg above the middle of the calf.',
        'Squeeze the fibula towards the tibia.',
        'Release, and ask where any pain was felt.',
      ],
      fa: [
        'یک یا هر دو دست را بالاتر از وسط ساق، دور ساق قرار دهید.',
        'فیبولا را به سمت تیبیا فشار دهید.',
        'رها کنید و بپرسید درد کجا حس شد.',
      ],
      tr: [
        'Bir ya da iki elinizi baldırın orta noktasının üstünden bacağın çevresine yerleştirin.',
        'Fibulayı tibiaya doğru sıkıştırın.',
        'Bırakın ve ağrının nerede hissedildiğini sorun.',
      ],
    },
    positive: {
      en: 'Pain in the area of the ankle syndesmosis, away from where you are squeezing.',
      fa: 'درد در ناحیهٔ سیندسموز مچ پا، دور از محل فشردن.',
      tr: 'Sıkıştırılan yerden uzakta, ayak bileği sindesmozu bölgesinde ağrı.',
    },
    accuracy: [
      {
        condition: {
          en: 'ankle syndesmosis injury on MRI (ankle sprains seen within 2 weeks)',
          fa: 'آسیب سیندسموز مچ پا در MRI (پیچ‌خوردگی‌های مچ در ۲ هفتهٔ اول)',
          tr: 'MR görüntülemede ayak bileği sindesmoz yaralanması (ilk 2 haftada görülen burkulmalar)',
        },
        reference: 'MRI',
        sn: 0.26,
        sp: 0.88,
        snCI: [0.15, 0.42],
        spCI: [0.76, 0.94],
        lrPos: 2.15,
        lrNeg: 0.84,
        kind: 'diagnostic-study',
        participants: 87,
        source: SMAN_2015,
      },
    ],
    note: {
      en: 'Insensitive: a negative test does not rule out a syndesmosis injury, and a positive one raises the probability only modestly. Tenderness over the syndesmosis ligaments and the dorsiflexion–external rotation stress test add information.',
      fa: 'حساسیت پایینی دارد: نتیجهٔ منفی آسیب سیندسموز را رد نمی‌کند و نتیجهٔ مثبت هم احتمال را فقط اندکی بالا می‌برد. حساسیت به لمس روی رباط‌های سیندسموز و تست استرس دورسی‌فلکشن-چرخش خارجی اطلاعات بیشتری می‌دهند.',
      tr: 'Duyarlılığı düşüktür: negatif sonuç sindesmoz yaralanmasını dışlamaz, pozitif sonuç da olasılığı yalnızca biraz artırır. Sindesmoz bağları üzerinde hassasiyet ve dorsifleksiyon-dış rotasyon stres testi ek bilgi verir.',
    },
  },
  {
    id: 'dorsiflexion-external-rotation-test',
    name: {
      en: 'Dorsiflexion–external rotation stress test',
      fa: 'تست استرس دورسی‌فلکشن-چرخش خارجی',
      tr: 'Dorsifleksiyon-dış rotasyon stres testi',
    },
    aka: ['External rotation stress test'],
    region: 'ankle-foot',
    purpose: {
      en: 'Stresses the distal tibiofibular syndesmosis by turning the dorsiflexed foot outwards.',
      fa: 'وارد کردن استرس به سیندسموز تیبیوفیبولار تحتانی با چرخاندن پای دورسی‌فلکس‌شده به خارج.',
      tr: 'Dorsifleksiyondaki ayağı dışa döndürerek distal tibiofibular sindesmozu zorlar.',
    },
    position: {
      en: 'Patient sitting with the knee bent to 90° and the leg hanging. The examiner sits in front of the foot.',
      fa: 'بیمار نشسته است، زانو ۹۰ درجه خم و ساق آویزان. درمانگر روبه‌روی پا می‌نشیند.',
      tr: 'Hasta oturur, diz 90° bükülü ve bacak sarkık. Terapist ayağın karşısında oturur.',
    },
    steps: {
      en: [
        'Steady the lower leg with one hand.',
        'Take the ankle into full dorsiflexion with the other hand.',
        'Rotate the foot outwards while keeping the dorsiflexion.',
        'Ask where any pain is felt.',
      ],
      fa: [
        'با یک دست ساق را ثابت کنید.',
        'با دست دیگر مچ پا را به دورسی‌فلکشن کامل ببرید.',
        'با حفظ دورسی‌فلکشن، پا را به خارج بچرخانید.',
        'بپرسید درد کجا حس می‌شود.',
      ],
      tr: [
        'Bir elinizle bacağı sabitleyin.',
        'Diğer elinizle ayak bileğini tam dorsifleksiyona getirin.',
        'Dorsifleksiyonu koruyarak ayağı dışa doğru döndürün.',
        'Ağrının nerede hissedildiğini sorun.',
      ],
    },
    positive: {
      en: 'Pain over the front and outside of the ankle, at the syndesmosis.',
      fa: 'درد در جلو و خارج مچ پا، روی سیندسموز.',
      tr: 'Ayak bileğinin ön-dış yüzünde, sindesmoz üzerinde ağrı.',
    },
    accuracy: [
      {
        condition: {
          en: 'ankle syndesmosis injury on MRI (ankle sprains seen within 2 weeks)',
          fa: 'آسیب سیندسموز مچ پا در MRI (پیچ‌خوردگی‌های مچ در ۲ هفتهٔ اول)',
          tr: 'MR görüntülemede ayak bileği sindesmoz yaralanması (ilk 2 haftada görülen burkulmalar)',
        },
        reference: 'MRI',
        sn: 0.71,
        sp: 0.63,
        snCI: [0.55, 0.83],
        spCI: [0.49, 0.75],
        lrPos: 1.93,
        lrNeg: 0.46,
        kind: 'diagnostic-study',
        participants: 87,
        source: SMAN_2015,
      },
    ],
    note: {
      en: 'Only moderately accurate either way: a negative test makes a syndesmosis injury somewhat less likely, but neither result settles the question on its own.',
      fa: 'دقت آن در هر دو جهت فقط متوسط است: نتیجهٔ منفی احتمال آسیب سیندسموز را تا حدی کم می‌کند، اما هیچ‌کدام از نتایج به‌تنهایی تکلیف را روشن نمی‌کند.',
      tr: 'Doğruluğu her iki yönde de yalnızca orta düzeydedir: negatif sonuç sindesmoz yaralanması olasılığını bir miktar azaltır, ancak hiçbir sonuç tek başına soruyu yanıtlamaz.',
    },
  },
  {
    id: 'thompson-test',
    name: {
      en: 'Thompson test (calf squeeze test)',
      fa: 'تست تامپسون (فشردن ساق)',
      tr: 'Thompson testi (baldır sıkma testi)',
    },
    aka: ['Calf squeeze test', 'Simmonds test', 'Simmonds–Thompson test'],
    region: 'ankle-foot',
    purpose: {
      en: 'Checks the continuity of the Achilles tendon, for complete Achilles tendon rupture.',
      fa: 'بررسی پیوستگی تاندون آشیل، برای پارگی کامل تاندون آشیل.',
      tr: 'Tam Aşil tendonu rüptüründe Aşil tendonunun devamlılığını kontrol eder.',
    },
    position: {
      en: 'Patient prone with both feet over the end of the bed (or kneeling on a chair). The examiner stands beside the leg.',
      fa: 'بیمار دمر است و هر دو پا از لبهٔ تخت آویزان‌اند (یا روی صندلی زانو می‌زند). درمانگر کنار ساق می‌ایستد.',
      tr: 'Hasta yüzüstü, iki ayağı yatağın ucundan sarkar (ya da bir sandalyede diz çöker). Terapist bacağın yanında durur.',
    },
    steps: {
      en: [
        'Let both feet hang relaxed.',
        'Squeeze the calf muscles firmly with one hand, just below their widest part.',
        'Watch the foot for plantarflexion.',
        'Repeat on the other side and compare.',
      ],
      fa: [
        'بگذارید هر دو پا شل آویزان باشند.',
        'عضلات ساق را با یک دست، کمی پایین‌تر از پهن‌ترین قسمتشان، محکم فشار دهید.',
        'به پلانتارفلکشن پا دقت کنید.',
        'در سمت دیگر تکرار و مقایسه کنید.',
      ],
      tr: [
        'İki ayağın da gevşek biçimde sarkmasını sağlayın.',
        'Baldır kaslarını bir elinizle, en geniş yerlerinin hemen altından sıkıca sıkın.',
        'Ayakta plantar fleksiyon olup olmadığını izleyin.',
        'Diğer tarafta tekrarlayın ve karşılaştırın.',
      ],
    },
    positive: {
      en: 'No plantarflexion of the foot, or clearly less than on the other side, when the calf is squeezed.',
      fa: 'با فشردن ساق، پا پلانتارفلکشن نمی‌شود یا به‌وضوح کمتر از سمت دیگر حرکت می‌کند.',
      tr: 'Baldır sıkıldığında ayakta plantar fleksiyon olmaması ya da diğer tarafa göre belirgin şekilde az olması.',
    },
    accuracy: [
      {
        condition: {
          en: 'complete Achilles tendon rupture',
          fa: 'پارگی کامل تاندون آشیل',
          tr: 'tam Aşil tendonu rüptürü',
        },
        reference: 'clinical diagnosis (ruptures); imaging (intact tendons)',
        sn: 0.96,
        sp: 0.93,
        kind: 'diagnostic-study',
        participants: 202,
        source: MAFFULLI_1998,
      },
    ],
    note: {
      en: 'Highly accurate for complete ruptures. A partial tear can still move the foot, so a negative test does not exclude tendon damage.',
      fa: 'برای پارگی کامل دقت بالایی دارد. در پارگی نسبی پا ممکن است هنوز حرکت کند؛ پس نتیجهٔ منفی آسیب تاندون را رد نمی‌کند.',
      tr: 'Tam rüptürlerde doğruluğu yüksektir. Kısmi yırtıkta ayak yine de hareket edebilir; bu nedenle negatif sonuç tendon hasarını dışlamaz.',
    },
  },
  {
    id: 'matles-test',
    name: { en: 'Matles test', fa: 'تست ماتلز', tr: 'Matles testi' },
    aka: ['Knee flexion test'],
    region: 'ankle-foot',
    purpose: {
      en: 'Compares the resting angle of the feet with the knees bent, for complete Achilles tendon rupture.',
      fa: 'مقایسهٔ زاویهٔ استراحت دو پا با زانوهای خم، برای پارگی کامل تاندون آشیل.',
      tr: 'Tam Aşil tendonu rüptüründe dizler bükülüyken iki ayağın dinlenme açısını karşılaştırır.',
    },
    position: {
      en: 'Patient prone with the feet over the end of the bed. The examiner stands at the foot of the bed.',
      fa: 'بیمار دمر است و پاها از لبهٔ تخت بیرون‌اند. درمانگر پایین تخت می‌ایستد.',
      tr: 'Hasta yüzüstü, ayakları yatağın ucundan dışarıda. Terapist yatağın ayak ucunda durur.',
    },
    steps: {
      en: [
        'Ask the patient to bend both knees actively to 90°.',
        'Watch the position of both feet during the movement and at 90°.',
        'Compare the two sides.',
      ],
      fa: [
        'از بیمار بخواهید هر دو زانو را به‌صورت فعال تا ۹۰ درجه خم کند.',
        'وضعیت هر دو پا را در طول حرکت و در ۹۰ درجه نگاه کنید.',
        'دو طرف را با هم مقایسه کنید.',
      ],
      tr: [
        'Hastadan iki dizini aktif olarak 90° bükmesini isteyin.',
        'Hareket boyunca ve 90°’de iki ayağın pozisyonunu izleyin.',
        'İki tarafı karşılaştırın.',
      ],
    },
    positive: {
      en: 'On the injured side the foot falls into neutral or dorsiflexion, instead of staying in slight plantarflexion like the healthy foot.',
      fa: 'در سمت آسیب‌دیده پا به وضعیت خنثی یا دورسی‌فلکشن می‌افتد، به جای اینکه مثل پای سالم در کمی پلانتارفلکشن بماند.',
      tr: 'Yaralı tarafta ayağın, sağlam ayak gibi hafif plantar fleksiyonda kalmak yerine nötrale ya da dorsifleksiyona düşmesi.',
    },
    accuracy: [
      {
        condition: {
          en: 'complete Achilles tendon rupture',
          fa: 'پارگی کامل تاندون آشیل',
          tr: 'tam Aşil tendonu rüptürü',
        },
        reference: 'clinical diagnosis (ruptures); imaging (intact tendons)',
        sn: 0.88,
        sp: 0.85,
        kind: 'diagnostic-study',
        participants: 202,
        source: MAFFULLI_1998,
      },
    ],
    note: {
      en: 'Quick and painless. Combine it with the Thompson test and palpation for a gap in the tendon.',
      fa: 'سریع و بدون درد است. آن را همراه تست تامپسون و لمس فرورفتگی در مسیر تاندون انجام دهید.',
      tr: 'Hızlı ve ağrısızdır. Thompson testi ve tendonda boşluk palpasyonuyla birlikte uygulayın.',
    },
  },
];
