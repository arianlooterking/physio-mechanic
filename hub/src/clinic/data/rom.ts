/**
 * Normal active range of motion of the limbs in healthy adults, for comparison with a goniometer reading.
 *
 * Every value was read in the source cited with it (December 2026). One study per joint, so that a joint's
 * motions are comparable with each other; men and women are separate entries because none of these studies
 * pools them. All values are ACTIVE range measured with a universal goniometer, except the wrist study,
 * which does not say whether the motion was active or passive (stated in its `population`).
 *
 * Conventions:
 * - `sd` is the standard deviation printed by the source. The elbow study gives only 95% confidence
 *   intervals of the mean, which are not a spread of normal values, so its entries carry no spread.
 * - "Extension past straight" (elbow, knee) is hyperextension in degrees beyond 0°. The elbow study prints
 *   hyperextension as a negative extension value (women −5°; passive values are "more negative", so the
 *   minus sign marks motion beyond straight); here it is written as a positive number.
 *
 * Not included, because no open goniometric source with these motions could be read: shoulder extension and
 * abduction, cervical and lumbar spine.
 */
import type { RomNorm, Source, T3 } from '../types';

/* ------------------------------------------------------------------ sources */

/** Shoulder: first-year military academy cadets, supine, dominant arm, active then passive (Table 3). */
const VAIRO_2012: Source = {
  cite: 'Vairo GL, Duffey ML, Owens BD, Cameron KL. Sports Med Arthrosc Rehabil Ther Technol. 2012;4:33',
  doi: '10.1186/1758-2555-4-33',
  pmid: '22964130',
};

/** Elbow and forearm: 352 healthy adults 18–79, dominant side, active range, mean (95% CI) (Table 2). */
const ZWERUS_2017: Source = {
  cite: 'Zwerus EL, Willigenburg NW, Scholtes VA, Somford MP, Eygendaal D, van den Bekerom MPJ. Shoulder Elbow. 2017;11(3):215–224',
  doi: '10.1177/1758573217728711',
  pmid: '31210794',
};

/** Wrist: 306 wrists of 171 adults 18–80, goniometer column of Table 2 (model-adjusted means). */
const LENDNER_2017: Source = {
  cite: 'Lendner N, Wells E, Lavi I, Kwok YY, Ho PC, Wollstein R. Hand (N Y). 2019;14(3):352–356',
  doi: '10.1177/1558944717730604',
  pmid: '28918662',
};

/** Hip, knee, ankle: 987 healthy Turkish adults 19–32, active range by sex (Table 4). */
const HALLACELI_2014: Source = {
  cite: 'Hallaçeli H, Uruç V, Uysal HH, et al. Acta Orthop Traumatol Turc. 2014;48(1):37–42',
  doi: '10.3944/AOTT.2014.3113',
};

/* ------------------------------------------------------------------ populations */

const CADETS_MEN: T3 = {
  en: 'Young men (mean age 18.8), first-year military academy cadets with no shoulder injury; dominant arm, active range, lying on the back',
  fa: 'مردان جوان (میانگین سن ۱۸٫۸ سال)، دانشجویان سال اول دانشکدهٔ نظامی بدون سابقهٔ آسیب شانه؛ دست غالب، دامنهٔ فعال، در حالت طاق‌باز',
  tr: 'Genç erkekler (ortalama yaş 18,8), omuz yaralanması olmayan birinci sınıf askerî akademi öğrencileri; dominant kol, aktif hareket açıklığı, sırtüstü',
};
const CADETS_WOMEN: T3 = {
  en: 'Young women (mean age 18.7), first-year military academy cadets with no shoulder injury; dominant arm, active range, lying on the back',
  fa: 'زنان جوان (میانگین سن ۱۸٫۷ سال)، دانشجویان سال اول دانشکدهٔ نظامی بدون سابقهٔ آسیب شانه؛ دست غالب، دامنهٔ فعال، در حالت طاق‌باز',
  tr: 'Genç kadınlar (ortalama yaş 18,7), omuz yaralanması olmayan birinci sınıf askerî akademi öğrencileri; dominant kol, aktif hareket açıklığı, sırtüstü',
};
const ELBOW_MEN: T3 = {
  en: 'Healthy men aged 18–79 (166 people); dominant arm, active range',
  fa: 'مردان سالم ۱۸ تا ۷۹ ساله (۱۶۶ نفر)؛ دست غالب، دامنهٔ فعال',
  tr: '18–79 yaş arası sağlıklı erkekler (166 kişi); dominant kol, aktif hareket açıklığı',
};
const ELBOW_WOMEN: T3 = {
  en: 'Healthy women aged 18–79 (186 people); dominant arm, active range',
  fa: 'زنان سالم ۱۸ تا ۷۹ ساله (۱۸۶ نفر)؛ دست غالب، دامنهٔ فعال',
  tr: '18–79 yaş arası sağlıklı kadınlar (186 kişi); dominant kol, aktif hareket açıklığı',
};
const WRIST_ADULTS: T3 = {
  en: 'Adults aged 18–80 without wrist problems (171 people, half of them men), men and women together; means adjusted for age, sex, job, side and BMI; the study does not say whether the motion was active or passive',
  fa: 'بزرگسالان ۱۸ تا ۸۰ ساله بدون مشکل مچ دست (۱۷۱ نفر، نیمی مرد)، زن و مرد با هم؛ میانگین‌ها برای سن، جنس، شغل، سمت بدن و نمایهٔ تودهٔ بدنی تعدیل شده‌اند؛ مطالعه نگفته است که حرکت فعال بوده یا غیرفعال',
  tr: 'El bileği sorunu olmayan 18–80 yaş arası yetişkinler (171 kişi, yarısı erkek), kadın ve erkek birlikte; ortalamalar yaş, cinsiyet, meslek, taraf ve BKİ için düzeltilmiş; çalışma hareketin aktif mi pasif mi olduğunu belirtmiyor',
};
const TURKISH_MEN: T3 = {
  en: 'Healthy Turkish men aged 19–30 (513 people); active range',
  fa: 'مردان سالم ترک ۱۹ تا ۳۰ ساله (۵۱۳ نفر)؛ دامنهٔ فعال',
  tr: '19–30 yaş arası sağlıklı Türk erkekler (513 kişi); aktif hareket açıklığı',
};
const TURKISH_WOMEN: T3 = {
  en: 'Healthy Turkish women aged 19–32 (474 people); active range',
  fa: 'زنان سالم ترک ۱۹ تا ۳۲ ساله (۴۷۴ نفر)؛ دامنهٔ فعال',
  tr: '19–32 yaş arası sağlıklı Türk kadınlar (474 kişi); aktif hareket açıklığı',
};

/* ------------------------------------------------------------------ motions */

const M = {
  flexion: { en: 'Flexion', fa: 'فلکشن', tr: 'Fleksiyon' },
  extension: { en: 'Extension', fa: 'اکستنشن', tr: 'Ekstansiyon' },
  pastStraight: {
    en: 'Extension past straight (hyperextension)',
    fa: 'اکستنشن فراتر از حالت صاف (هایپراکستنشن)',
    tr: 'Düz konumun ötesinde ekstansiyon (hiperekstansiyon)',
  },
  abduction: { en: 'Abduction', fa: 'ابداکشن', tr: 'Abdüksiyon' },
  adduction: { en: 'Adduction', fa: 'اداکشن', tr: 'Addüksiyon' },
  internalRotation: { en: 'Internal rotation', fa: 'چرخش داخلی', tr: 'İç rotasyon' },
  externalRotation: { en: 'External rotation', fa: 'چرخش خارجی', tr: 'Dış rotasyon' },
  erAtSide: {
    en: 'External rotation, arm at the side, elbow bent to 90°',
    fa: 'چرخش خارجی، بازو کنار تنه و آرنج ۹۰ درجه خم',
    tr: 'Dış rotasyon, kol gövde yanında, dirsek 90° bükülü',
  },
  irAt90: {
    en: 'Internal rotation, arm abducted to 90°, elbow bent to 90°',
    fa: 'چرخش داخلی، بازو در ۹۰ درجه ابداکشن و آرنج ۹۰ درجه خم',
    tr: 'İç rotasyon, kol 90° abdüksiyonda, dirsek 90° bükülü',
  },
  erAt90: {
    en: 'External rotation, arm abducted to 90°, elbow bent to 90°',
    fa: 'چرخش خارجی، بازو در ۹۰ درجه ابداکشن و آرنج ۹۰ درجه خم',
    tr: 'Dış rotasyon, kol 90° abdüksiyonda, dirsek 90° bükülü',
  },
  pronation: { en: 'Pronation', fa: 'پرونیشن', tr: 'Pronasyon' },
  supination: { en: 'Supination', fa: 'سوپینیشن', tr: 'Supinasyon' },
  radialDeviation: { en: 'Radial deviation', fa: 'انحراف رادیال', tr: 'Radyal deviasyon' },
  ulnarDeviation: { en: 'Ulnar deviation', fa: 'انحراف اولنار', tr: 'Ulnar deviasyon' },
  dorsiflexion: { en: 'Dorsiflexion', fa: 'دورسی‌فلکشن', tr: 'Dorsifleksiyon' },
  plantarflexion: { en: 'Plantarflexion', fa: 'پلانتارفلکشن', tr: 'Plantar fleksiyon' },
} satisfies Record<string, T3>;

/* ------------------------------------------------------------------ values */

export const ROM_NORMS: readonly RomNorm[] = [
  /* Shoulder — Vairo 2012, Table 3, dominant arm, active (men n = 548, women n = 74). */
  { id: 'shoulder-flexion-men', joint: 'shoulder', motion: M.flexion, degrees: 165.21, sd: 7.57, population: CADETS_MEN, source: VAIRO_2012 },
  { id: 'shoulder-flexion-women', joint: 'shoulder', motion: M.flexion, degrees: 168.12, sd: 8.61, population: CADETS_WOMEN, source: VAIRO_2012 },
  { id: 'shoulder-er-side-men', joint: 'shoulder', motion: M.erAtSide, degrees: 76.03, sd: 11.98, population: CADETS_MEN, source: VAIRO_2012 },
  { id: 'shoulder-er-side-women', joint: 'shoulder', motion: M.erAtSide, degrees: 79.22, sd: 12.13, population: CADETS_WOMEN, source: VAIRO_2012 },
  { id: 'shoulder-ir-90-men', joint: 'shoulder', motion: M.irAt90, degrees: 54.52, sd: 13.72, population: CADETS_MEN, source: VAIRO_2012 },
  { id: 'shoulder-ir-90-women', joint: 'shoulder', motion: M.irAt90, degrees: 56.03, sd: 10.09, population: CADETS_WOMEN, source: VAIRO_2012 },
  { id: 'shoulder-er-90-men', joint: 'shoulder', motion: M.erAt90, degrees: 98.61, sd: 10.66, population: CADETS_MEN, source: VAIRO_2012 },
  { id: 'shoulder-er-90-women', joint: 'shoulder', motion: M.erAt90, degrees: 100.14, sd: 12.41, population: CADETS_WOMEN, source: VAIRO_2012 },

  /* Elbow and forearm — Zwerus 2017, Table 2, dominant side, active; mean only (the source gives 95% CI). */
  { id: 'elbow-flexion-men', joint: 'elbow', motion: M.flexion, degrees: 143, population: ELBOW_MEN, source: ZWERUS_2017 },
  { id: 'elbow-flexion-women', joint: 'elbow', motion: M.flexion, degrees: 148, population: ELBOW_WOMEN, source: ZWERUS_2017 },
  // Printed as extension 0 (men) and −5 (women); see the note at the top of the file.
  { id: 'elbow-hyperextension-men', joint: 'elbow', motion: M.pastStraight, degrees: 0, population: ELBOW_MEN, source: ZWERUS_2017 },
  { id: 'elbow-hyperextension-women', joint: 'elbow', motion: M.pastStraight, degrees: 5, population: ELBOW_WOMEN, source: ZWERUS_2017 },
  { id: 'forearm-pronation-men', joint: 'forearm', motion: M.pronation, degrees: 78, population: ELBOW_MEN, source: ZWERUS_2017 },
  { id: 'forearm-pronation-women', joint: 'forearm', motion: M.pronation, degrees: 82, population: ELBOW_WOMEN, source: ZWERUS_2017 },
  { id: 'forearm-supination-men', joint: 'forearm', motion: M.supination, degrees: 85, population: ELBOW_MEN, source: ZWERUS_2017 },
  { id: 'forearm-supination-women', joint: 'forearm', motion: M.supination, degrees: 88, population: ELBOW_WOMEN, source: ZWERUS_2017 },

  /* Wrist — Lendner 2017, Table 2, goniometer column. */
  { id: 'wrist-flexion', joint: 'wrist', motion: M.flexion, degrees: 74.03, sd: 13.0, population: WRIST_ADULTS, source: LENDNER_2017 },
  { id: 'wrist-extension', joint: 'wrist', motion: M.extension, degrees: 66.71, sd: 14.1, population: WRIST_ADULTS, source: LENDNER_2017 },
  { id: 'wrist-radial-deviation', joint: 'wrist', motion: M.radialDeviation, degrees: 28.84, sd: 10.8, population: WRIST_ADULTS, source: LENDNER_2017 },
  { id: 'wrist-ulnar-deviation', joint: 'wrist', motion: M.ulnarDeviation, degrees: 39.4, sd: 11.8, population: WRIST_ADULTS, source: LENDNER_2017 },

  /* Hip — Hallaçeli 2014, Table 4, active. */
  { id: 'hip-flexion-men', joint: 'hip', motion: M.flexion, degrees: 118.41, sd: 8.54, population: TURKISH_MEN, source: HALLACELI_2014 },
  { id: 'hip-flexion-women', joint: 'hip', motion: M.flexion, degrees: 119.03, sd: 8.32, population: TURKISH_WOMEN, source: HALLACELI_2014 },
  { id: 'hip-extension-men', joint: 'hip', motion: M.extension, degrees: 15.56, sd: 10.32, population: TURKISH_MEN, source: HALLACELI_2014 },
  { id: 'hip-extension-women', joint: 'hip', motion: M.extension, degrees: 14.94, sd: 9.98, population: TURKISH_WOMEN, source: HALLACELI_2014 },
  { id: 'hip-abduction-men', joint: 'hip', motion: M.abduction, degrees: 40.88, sd: 8.27, population: TURKISH_MEN, source: HALLACELI_2014 },
  { id: 'hip-abduction-women', joint: 'hip', motion: M.abduction, degrees: 40.09, sd: 7.39, population: TURKISH_WOMEN, source: HALLACELI_2014 },
  { id: 'hip-adduction-men', joint: 'hip', motion: M.adduction, degrees: 19.91, sd: 10.9, population: TURKISH_MEN, source: HALLACELI_2014 },
  { id: 'hip-adduction-women', joint: 'hip', motion: M.adduction, degrees: 19.51, sd: 12.73, population: TURKISH_WOMEN, source: HALLACELI_2014 },
  { id: 'hip-internal-rotation-men', joint: 'hip', motion: M.internalRotation, degrees: 36.88, sd: 6.43, population: TURKISH_MEN, source: HALLACELI_2014 },
  { id: 'hip-internal-rotation-women', joint: 'hip', motion: M.internalRotation, degrees: 38.25, sd: 6.47, population: TURKISH_WOMEN, source: HALLACELI_2014 },
  { id: 'hip-external-rotation-men', joint: 'hip', motion: M.externalRotation, degrees: 35.5, sd: 6.6, population: TURKISH_MEN, source: HALLACELI_2014 },
  { id: 'hip-external-rotation-women', joint: 'hip', motion: M.externalRotation, degrees: 36.86, sd: 6.59, population: TURKISH_WOMEN, source: HALLACELI_2014 },

  /* Knee — Hallaçeli 2014, Table 4, active. */
  { id: 'knee-flexion-men', joint: 'knee', motion: M.flexion, degrees: 132.41, sd: 7.04, population: TURKISH_MEN, source: HALLACELI_2014 },
  { id: 'knee-flexion-women', joint: 'knee', motion: M.flexion, degrees: 133.0, sd: 11.91, population: TURKISH_WOMEN, source: HALLACELI_2014 },
  { id: 'knee-hyperextension-men', joint: 'knee', motion: M.pastStraight, degrees: 5.78, sd: 3.67, population: TURKISH_MEN, source: HALLACELI_2014 },
  { id: 'knee-hyperextension-women', joint: 'knee', motion: M.pastStraight, degrees: 4.86, sd: 3.38, population: TURKISH_WOMEN, source: HALLACELI_2014 },

  /* Ankle — Hallaçeli 2014, Table 4, active. */
  { id: 'ankle-dorsiflexion-men', joint: 'ankle', motion: M.dorsiflexion, degrees: 18.66, sd: 7.18, population: TURKISH_MEN, source: HALLACELI_2014 },
  { id: 'ankle-dorsiflexion-women', joint: 'ankle', motion: M.dorsiflexion, degrees: 19.48, sd: 6.55, population: TURKISH_WOMEN, source: HALLACELI_2014 },
  { id: 'ankle-plantarflexion-men', joint: 'ankle', motion: M.plantarflexion, degrees: 45.6, sd: 9.43, population: TURKISH_MEN, source: HALLACELI_2014 },
  { id: 'ankle-plantarflexion-women', joint: 'ankle', motion: M.plantarflexion, degrees: 44.43, sd: 8.12, population: TURKISH_WOMEN, source: HALLACELI_2014 },
];
