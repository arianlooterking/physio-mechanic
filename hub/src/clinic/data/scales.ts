/**
 * Outcome scales the clinician scores from the patient's paper form. Only counts, ranges and scoring rules
 * are kept here, never the wording of a questionnaire.
 *
 * Every number was read in the source cited with it (December 2026). Where a rule could not be written in
 * the fields of `OutcomeScale`, the comment above the entry says how the scorer must handle it.
 */
import type { OutcomeScale, Source, T3 } from '../types';

/* ------------------------------------------------------------------ sources */

const FAIRBANK_2000: Source = {
  cite: 'Fairbank JC, Pynsent PB. The Oswestry Disability Index. Spine. 2000;25(22):2940–2952',
  pmid: '11074683',
};
const OSTELO_2008: Source = {
  cite: 'Ostelo RW, Deyo RA, Stratford P, et al. Interpreting change scores for pain and functional status in low back pain: towards international consensus regarding minimal important change. Spine. 2008;33(1):90–94',
  doi: '10.1097/BRS.0b013e31815e3a10',
};
const VERNON_NDI_MANUAL: Source = {
  cite: 'Vernon H. The Neck Disability Index (user manual), Canadian Memorial Chiropractic College; instrument: Vernon H, Mior S. J Manipulative Physiol Ther. 1991;14:409–415',
  url: 'https://www.fysio.dk/globalassets/restricted/fafo/maaleredskaber/ndi_original_testmanual.pdf',
};
const BINKLEY_1999: Source = {
  cite: 'Binkley JM, Stratford PW, Lott SA, Riddle DL. The Lower Extremity Functional Scale (LEFS): scale development, measurement properties, and clinical application. Phys Ther. 1999;79(4):371–383',
  doi: '10.1093/ptj/79.4.371',
  pmid: '10201543',
};
const IWH_DASH: Source = {
  cite: 'Institute for Work & Health. Disabilities of the Arm, Shoulder and Hand (DASH): scoring the DASH',
  url: 'https://dash.iwh.on.ca/sites/default/files/downloads/DASH_scoring_2010.pdf',
};
const IWH_QUICKDASH: Source = {
  cite: 'Institute for Work & Health. The QuickDASH: information for users (scoring), © IWH & AAOS & COMSS 2003',
  url: 'https://www.wsib.ca/sites/default/files/2019-03/shoulderpoc_quickdashmeasure.pdf',
};
const GUMMESSON_2003: Source = {
  cite: 'Gummesson C, Atroshi I, Ekdahl C. The disabilities of the arm, shoulder and hand (DASH) outcome questionnaire: longitudinal construct validity and measuring self-rated health change after surgery. BMC Musculoskelet Disord. 2003;4:11',
  doi: '10.1186/1471-2474-4-11',
  pmid: '12809562',
};
const MINTKEN_2009: Source = {
  cite: 'Mintken PE, Glynn P, Cleland JA. Psychometric properties of the shortened disabilities of the Arm, Shoulder, and Hand Questionnaire (QuickDASH) and Numeric Pain Rating Scale in patients with shoulder pain. J Shoulder Elbow Surg. 2009;18(6):920–926',
  doi: '10.1016/j.jse.2008.12.015',
};
const ROACH_1991: Source = {
  cite: 'Roach KE, Budiman-Mak E, Songsiridej N, Lertratanakul Y. Development of a shoulder pain and disability index. Arthritis Care Res. 1991;4(4):143–149',
  pmid: '11188601',
};
const BRECKENRIDGE_2011: Source = {
  cite: 'Breckenridge JD, McAuley JH. Shoulder Pain and Disability Index (SPADI). J Physiother. 2011;57(3):197',
  doi: '10.1016/S1836-9553(11)70045-5',
};
const STRATFORD_1995: Source = {
  cite: 'Stratford P, Gill C, Westaway M, Binkley J. Assessing disability and change on individual patients: a report of a patient specific measure. Physiother Can. 1995;47:258–263',
  url: 'https://www.sralab.org/sites/default/files/2017-06/Patient-specific.pdf',
};
const ABBOTT_2014: Source = {
  cite: 'Abbott JH, Schmitt J. Minimum important differences for the Patient-Specific Functional Scale, 4 region-specific outcome measures, and the Numeric Pain Rating Scale. J Orthop Sports Phys Ther. 2014;44(8):560–564',
  doi: '10.2519/jospt.2014.5248',
};

const LOW_BACK_PAIN_CONSENSUS: T3 = {
  en: 'People with low back pain (international expert consensus)',
  fa: 'افراد مبتلا به کمردرد (اجماع بین‌المللی متخصصان)',
  tr: 'Bel ağrısı olan kişiler (uluslararası uzman uzlaşısı)',
};

/* ------------------------------------------------------------------ scales */

export const OUTCOME_SCALES: readonly OutcomeScale[] = [
  /*
   * ODI 2.1a: 10 sections scored 0–5; score = sum / (5 × sections answered) × 100 (Fairbank 2000 appendix:
   * 16/50 → 32%, one section missed 16/45 → 35.5%; the Mapi 2.1a scoring sheet gives the same in a chart).
   * Neither source sets a limit on missed sections (the Mapi chart runs down to one answered section);
   * `maxMissing: 1` is the case the authors spell out, a choice to be confirmed by the clinician.
   * If two boxes are marked in one section, the highest is scored (McGill copy of the 2.0 scoring).
   */
  {
    id: 'odi',
    abbr: 'ODI',
    name: {
      en: 'Oswestry Disability Index (version 2.1a)',
      fa: 'شاخص ناتوانی اوسوستری (نسخهٔ 2.1a)',
      tr: 'Oswestry Disabilite İndeksi (sürüm 2.1a)',
    },
    region: 'lumbar',
    items: 10,
    itemMin: 0,
    itemMax: 5,
    maxMissing: 1,
    scoring: { kind: 'percent' },
    scoreMin: 0,
    scoreMax: 100,
    better: 'lower',
    mcid: { value: 10, population: LOW_BACK_PAIN_CONSENSUS, source: OSTELO_2008 },
    bands: [
      { upTo: 20, label: { en: 'Minimal disability', fa: 'ناتوانی کم', tr: 'Minimal disabilite' } },
      { upTo: 40, label: { en: 'Moderate disability', fa: 'ناتوانی متوسط', tr: 'Orta düzey disabilite' } },
      { upTo: 60, label: { en: 'Severe disability', fa: 'ناتوانی شدید', tr: 'Ağır disabilite' } },
      { upTo: 80, label: { en: 'Crippled', fa: 'ناتوانی فلج‌کننده', tr: 'Sakatlayıcı düzeyde' } },
      {
        upTo: 100,
        label: {
          en: 'Bed-bound, or exaggerating symptoms',
          fa: 'زمین‌گیر، یا بزرگ‌نمایی علائم',
          tr: 'Yatağa bağımlı ya da belirtileri abartıyor',
        },
      },
    ],
    about: {
      en: 'How much low back pain limits everyday life, for adults with back pain: ten sections, each scored 0 to 5.',
      fa: 'میزان محدودیتی که کمردرد در زندگی روزمره ایجاد می‌کند، برای بزرگسالان مبتلا به کمردرد؛ ده بخش، هر کدام از ۰ تا ۵.',
      tr: 'Bel ağrısının günlük yaşamı ne kadar kısıtladığı, bel ağrısı olan yetişkinler için: her biri 0–5 puanlanan on bölüm.',
    },
    source: FAIRBANK_2000,
  },

  /*
   * NDI: 10 items scored 0–5, raw total 0–50 (Vernon's manual). Up to 2 missed items are allowed; with 1–2
   * missing, score out of 45 or 40 and convert to 100% (then divide by 2 for the raw scale), or substitute
   * the mean item score. Kept here as a percentage (raw × 2), so the manual's raw bands 0–4, 5–14, 15–24,
   * 25–34, 35+ are written as 8, 28, 48, 68, 100; the manual gives the clinically important change as
   * "5 or 10%", i.e. 10 on this scale. The driving item may be left out; the work item may be read as housework.
   */
  {
    id: 'ndi',
    abbr: 'NDI',
    name: { en: 'Neck Disability Index', fa: 'شاخص ناتوانی گردن', tr: 'Boyun Disabilite İndeksi' },
    region: 'cervical',
    items: 10,
    itemMin: 0,
    itemMax: 5,
    maxMissing: 2,
    scoring: { kind: 'percent' },
    scoreMin: 0,
    scoreMax: 100,
    better: 'lower',
    mcid: {
      value: 10,
      population: {
        en: 'Patients with neck pain scoring in the mild-to-moderate range (Riddle and Stratford 1998, as given in the NDI manual)',
        fa: 'بیماران مبتلا به گردن‌درد با نمرهٔ خفیف تا متوسط (ریدل و استرتفورد ۱۹۹۸، به نقل از راهنمای NDI)',
        tr: 'Hafif-orta aralıkta puan alan boyun ağrılı hastalar (Riddle ve Stratford 1998, NDI kılavuzunda bildirildiği gibi)',
      },
      source: VERNON_NDI_MANUAL,
    },
    bands: [
      { upTo: 8, label: { en: 'No disability', fa: 'بدون ناتوانی', tr: 'Disabilite yok' } },
      { upTo: 28, label: { en: 'Mild disability', fa: 'ناتوانی خفیف', tr: 'Hafif disabilite' } },
      { upTo: 48, label: { en: 'Moderate disability', fa: 'ناتوانی متوسط', tr: 'Orta düzey disabilite' } },
      { upTo: 68, label: { en: 'Severe disability', fa: 'ناتوانی شدید', tr: 'Ağır disabilite' } },
      { upTo: 100, label: { en: 'Complete disability', fa: 'ناتوانی کامل', tr: 'Tam disabilite' } },
    ],
    about: {
      en: 'Self-rated disability from neck pain or whiplash: ten items, each scored 0 to 5, shown here as a percentage.',
      fa: 'ناتوانی ناشی از گردن‌درد یا آسیب شلاقی گردن از دید خود بیمار؛ ده پرسش، هر کدام از ۰ تا ۵، که این‌جا به‌صورت درصد نشان داده می‌شود.',
      tr: 'Boyun ağrısı ya da whiplash nedeniyle hastanın kendi bildirdiği disabilite: her biri 0–5 puanlanan on madde, burada yüzde olarak gösterilir.',
    },
    source: VERNON_NDI_MANUAL,
  },

  /*
   * LEFS: 20 items scored 0 (extreme difficulty) to 4 (no difficulty), total = sum, 0–80. The authors give
   * no rule for missing items (the form asks for an answer to every activity), so none may be missing.
   */
  {
    id: 'lefs',
    abbr: 'LEFS',
    name: {
      en: 'Lower Extremity Functional Scale',
      fa: 'مقیاس عملکردی اندام تحتانی',
      tr: 'Alt Ekstremite Fonksiyonel Skalası',
    },
    region: 'general',
    items: 20,
    itemMin: 0,
    itemMax: 4,
    maxMissing: 0,
    scoring: { kind: 'sum' },
    scoreMin: 0,
    scoreMax: 80,
    better: 'higher',
    mcid: {
      value: 9,
      population: {
        en: 'Patients with lower-limb musculoskeletal problems in outpatient physiotherapy (107 people)',
        fa: 'بیماران دارای مشکلات اسکلتی‌عضلانی اندام تحتانی در فیزیوتراپی سرپایی (۱۰۷ نفر)',
        tr: 'Ayaktan fizyoterapi gören alt ekstremite kas-iskelet sorunlu hastalar (107 kişi)',
      },
      source: BINKLEY_1999,
    },
    about: {
      en: 'Function of the hip, knee, ankle and foot in daily activities, for people with a lower-limb problem: twenty activities, each scored 0 to 4.',
      fa: 'عملکرد ران، زانو، مچ و پا در فعالیت‌های روزمره، برای افراد دارای مشکل اندام تحتانی؛ بیست فعالیت، هر کدام از ۰ تا ۴.',
      tr: 'Alt ekstremite sorunu olanlarda kalça, diz, ayak bileği ve ayağın günlük etkinliklerdeki işlevi: her biri 0–4 puanlanan yirmi etkinlik.',
    },
    source: BINKLEY_1999,
  },

  /*
   * DASH: 30 items scored 1–5; score = ((sum of answered / number answered) − 1) × 25, 0–100.
   * At least 27 of 30 must be answered (no score if more than 3 are blank). The optional work and
   * sport/music modules (4 items each) are scored the same way, separately, and need all 4 answers.
   */
  {
    id: 'dash',
    abbr: 'DASH',
    name: {
      en: 'Disabilities of the Arm, Shoulder and Hand',
      fa: 'پرسش‌نامهٔ ناتوانی بازو، شانه و دست',
      tr: 'Kol, Omuz ve El Sorunları Anketi',
    },
    region: 'general',
    items: 30,
    itemMin: 1,
    itemMax: 5,
    maxMissing: 3,
    scoring: { kind: 'dash' },
    scoreMin: 0,
    scoreMax: 100,
    better: 'lower',
    mcid: {
      value: 10,
      population: {
        en: 'Adults after surgery for an upper-limb problem (109 people; a group-level estimate)',
        fa: 'بزرگسالان پس از جراحی برای مشکلی در اندام فوقانی (۱۰۹ نفر؛ برآورد در سطح گروه)',
        tr: 'Üst ekstremite sorunu nedeniyle ameliyat olmuş yetişkinler (109 kişi; grup düzeyinde tahmin)',
      },
      source: GUMMESSON_2003,
    },
    about: {
      en: 'Symptoms and physical function of the whole upper limb, for any upper-limb musculoskeletal problem: thirty items, each scored 1 to 5.',
      fa: 'علائم و عملکرد جسمی کل اندام فوقانی، برای هر مشکل اسکلتی‌عضلانی اندام فوقانی؛ سی پرسش، هر کدام از ۱ تا ۵.',
      tr: 'Herhangi bir üst ekstremite kas-iskelet sorununda tüm üst ekstremitenin belirtileri ve fiziksel işlevi: her biri 1–5 puanlanan otuz madde.',
    },
    source: IWH_DASH,
  },

  /*
   * QuickDASH: 11 items scored 1–5; score = ((sum / number answered) − 1) × 25, 0–100.
   * At least 10 of 11 must be answered. Optional modules as for the DASH (all 4 items needed).
   */
  {
    id: 'quickdash',
    abbr: 'QuickDASH',
    name: { en: 'QuickDASH', fa: 'QuickDASH (نسخهٔ کوتاه DASH)', tr: 'QuickDASH (kısa DASH)' },
    region: 'general',
    items: 11,
    itemMin: 1,
    itemMax: 5,
    maxMissing: 1,
    scoring: { kind: 'dash' },
    scoreMin: 0,
    scoreMax: 100,
    better: 'lower',
    mcid: {
      value: 8,
      population: {
        en: 'Patients with shoulder pain in physiotherapy (101 people)',
        fa: 'بیماران مبتلا به شانه‌درد در فیزیوتراپی (۱۰۱ نفر)',
        tr: 'Fizyoterapiye başvuran omuz ağrılı hastalar (101 kişi)',
      },
      source: MINTKEN_2009,
    },
    about: {
      en: 'The eleven-item short form of the DASH: symptoms and function of the upper limb, each item scored 1 to 5.',
      fa: 'فرم کوتاه یازده‌پرسشی DASH: علائم و عملکرد اندام فوقانی، هر پرسش از ۱ تا ۵.',
      tr: 'DASH’in on bir maddelik kısa formu: üst ekstremitenin belirtileri ve işlevi, her madde 1–5 puanlanır.',
    },
    source: IWH_QUICKDASH,
  },

  /*
   * SPADI: 13 items scored 0–10, pain subscale = items 1–5, disability subscale = items 6–13.
   * Pain % = sum / 50 × 100; disability % = sum / 80 × 100; total = sum of all / 130 × 100 (or the mean of
   * the two subscales). Missing items: subtract 10 from the denominator for each (e.g. one pain item missed
   * → divide by 40) (scoring sheet citing Roach 1991). At most one item per subscale may be marked not
   * applicable; with more than two, no score (Breckenridge 2011). `maxMissing: 2` cannot say "one per
   * subscale": the scorer must also check that.
   */
  {
    id: 'spadi',
    abbr: 'SPADI',
    name: {
      en: 'Shoulder Pain and Disability Index',
      fa: 'شاخص درد و ناتوانی شانه',
      tr: 'Omuz Ağrı ve Disabilite İndeksi',
    },
    region: 'shoulder',
    items: 13,
    itemMin: 0,
    itemMax: 10,
    maxMissing: 2,
    scoring: { kind: 'spadi', painItems: 5 },
    scoreMin: 0,
    scoreMax: 100,
    better: 'lower',
    mcid: {
      value: 8,
      population: {
        en: 'People with shoulder pain (Paul et al. 2004, primary care, as summarised by Breckenridge and McAuley)',
        fa: 'افراد مبتلا به شانه‌درد (پل و همکاران ۲۰۰۴، مراقبت‌های اولیه، به نقل از برکنریج و مک‌آولی)',
        tr: 'Omuz ağrısı olan kişiler (Paul ve ark. 2004, birinci basamak; Breckenridge ve McAuley’nin özetinden)',
      },
      source: BRECKENRIDGE_2011,
    },
    about: {
      en: 'Shoulder pain and the difficulty it causes in daily activities: five pain and eight disability items, each scored 0 to 10.',
      fa: 'درد شانه و دشواری‌ای که در کارهای روزمره ایجاد می‌کند؛ پنج پرسش درد و هشت پرسش ناتوانی، هر کدام از ۰ تا ۱۰.',
      tr: 'Omuz ağrısı ve günlük etkinliklerde yol açtığı güçlük: her biri 0–10 puanlanan beş ağrı ve sekiz disabilite maddesi.',
    },
    source: ROACH_1991,
  },

  /*
   * PSFS: the patient names the activities (the form asks for up to three and has room for five) and rates
   * each 0 (unable) to 10 (as before the problem); score = sum / number of activities. `items` is the room
   * on the form and `maxMissing: 4` means "at least one activity", not missing answers.
   * MCID: Abbott and Schmitt give 1.3 (small), 2.3 (medium) and 2.7 (large) change; the smallest is used.
   */
  {
    id: 'psfs',
    abbr: 'PSFS',
    name: {
      en: 'Patient-Specific Functional Scale',
      fa: 'مقیاس عملکردی ویژهٔ بیمار',
      tr: 'Hastaya Özgü Fonksiyonel Skala',
    },
    region: 'general',
    items: 5,
    itemMin: 0,
    itemMax: 10,
    maxMissing: 4,
    scoring: { kind: 'mean' },
    scoreMin: 0,
    scoreMax: 10,
    better: 'higher',
    mcid: {
      value: 1.3,
      population: {
        en: 'Patients with musculoskeletal problems in five physiotherapy clinics (1708 people); smallest change the patients rated as important',
        fa: 'بیماران دارای مشکلات اسکلتی‌عضلانی در پنج درمانگاه فیزیوتراپی (۱۷۰۸ نفر)؛ کوچک‌ترین تغییری که بیماران مهم دانستند',
        tr: 'Beş fizyoterapi kliniğinde kas-iskelet sorunlu hastalar (1708 kişi); hastaların önemli saydığı en küçük değişim',
      },
      source: ABBOTT_2014,
    },
    about: {
      en: 'The patient chooses the activities that matter to them and rates how well they can do each, from 0 (unable) to 10 (as before the problem); for any condition.',
      fa: 'بیمار فعالیت‌هایی را که برایش مهم است انتخاب می‌کند و توانایی‌اش در هر یک را از ۰ (ناتوان) تا ۱۰ (مثل پیش از مشکل) نمره می‌دهد؛ برای هر بیماری.',
      tr: 'Hasta kendisi için önemli etkinlikleri seçer ve her birini ne kadar yapabildiğini 0 (yapamıyor) ile 10 (sorundan önceki gibi) arasında puanlar; her durum için.',
    },
    source: STRATFORD_1995,
  },

  /* NPRS: one item, 0 (no pain) to 10; the score is the number itself. */
  {
    id: 'nprs',
    abbr: 'NPRS',
    name: { en: 'Numeric Pain Rating Scale', fa: 'مقیاس عددی شدت درد', tr: 'Sayısal Ağrı Derecelendirme Ölçeği' },
    region: 'general',
    items: 1,
    itemMin: 0,
    itemMax: 10,
    maxMissing: 0,
    scoring: { kind: 'sum' },
    scoreMin: 0,
    scoreMax: 10,
    better: 'lower',
    mcid: { value: 2, population: LOW_BACK_PAIN_CONSENSUS, source: OSTELO_2008 },
    about: {
      en: 'Pain intensity rated by the patient on a scale from 0 to 10.',
      fa: 'شدت درد که بیمار خود روی مقیاسی از ۰ تا ۱۰ نمره می‌دهد.',
      tr: 'Hastanın 0 ile 10 arasında bir ölçekte kendisinin puanladığı ağrı şiddeti.',
    },
    source: OSTELO_2008,
  },
];
