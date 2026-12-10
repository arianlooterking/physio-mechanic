import { defineDict } from '../index';

/** Words every page shares: navigation, footer, the 404 page. */
export const common = defineDict({
  en: {
    site: {
      title: 'Leila Pourzebarjad',
      tagline: 'Anatomy, clinical tools and notes on human movement',
      description:
        'The working desk of Dr. Leila Pourzebarjad: a 3D anatomy atlas, clinical tests with their evidence, home exercise programs, case studies, simulations of the forces in the body and notes on human movement, in Persian, Turkish and English.',
    },
    nav: {
      home: 'Home', atlas: 'Atlas', lab: 'Lab', journal: 'Journal', biomana: 'Biomana',
      tests: 'Tests', exercises: 'Exercises', cases: 'Cases', desk: 'Desk',
      menu: 'Menu', close: 'Close', language: 'Language', skip: 'Skip to content', main: 'Main',
      external: 'opens in a new tab',
    },
    footer: {
      line: 'A working desk for the study of human movement.',
      sources: 'Anatomy from BodyParts3D (CC BY 4.0) and Z-Anatomy (CC BY-SA 4.0).',
      credits: 'Sources and licences',
      note: 'For study and teaching. It does not replace an examination.',
      rights: '© {year} Leila Pourzebarjad',
    },
    notFound: {
      title: 'This page does not exist',
      body: 'The address may be mistyped, or the page has moved.',
      back: 'Go to the home page',
    },
    picker: { title: 'Choose your language' },
  },
  fa: {
    site: {
      title: 'لیلا پورزبرجد',
      tagline: 'آناتومی، ابزارهای بالینی و یادداشت‌هایی دربارهٔ حرکت انسان',
      description:
        'میز کار دکتر لیلا پورزبرجد: اطلس سه‌بعدی آناتومی، تست‌های بالینی با شواهدشان، برنامهٔ تمرین در خانه، مطالعهٔ موردی، شبیه‌سازی نیروهای بدن و یادداشت‌هایی دربارهٔ حرکت انسان، به فارسی، ترکی و انگلیسی.',
    },
    nav: {
      home: 'خانه', atlas: 'اطلس', lab: 'آزمایشگاه', journal: 'ژورنال', biomana: 'بیومانا',
      tests: 'تست‌ها', exercises: 'تمرین‌ها', cases: 'مطالعهٔ موردی', desk: 'میز خصوصی',
      menu: 'فهرست', close: 'بستن', language: 'زبان', skip: 'رفتن به محتوا', main: 'اصلی',
      external: 'در زبانهٔ تازه باز می‌شود',
    },
    footer: {
      line: 'میز کاری برای مطالعهٔ حرکت انسان.',
      sources: 'آناتومی از BodyParts3D (مجوز CC BY 4.0) و Z-Anatomy (مجوز CC BY-SA 4.0).',
      credits: 'منابع و مجوزها',
      note: 'برای مطالعه و آموزش. جای معاینه را نمی‌گیرد.',
      rights: '© {year} لیلا پورزبرجد',
    },
    notFound: {
      title: 'این صفحه وجود ندارد',
      body: 'شاید نشانی اشتباه نوشته شده یا صفحه جابه‌جا شده است.',
      back: 'رفتن به صفحهٔ اصلی',
    },
    picker: { title: 'زبان خود را انتخاب کنید' },
  },
  tr: {
    site: {
      title: 'Leila Pourzebarjad',
      tagline: 'Anatomi, klinik araçlar ve insan hareketi üzerine notlar',
      description:
        'Dr. Leila Pourzebarjad’ın çalışma masası: üç boyutlu anatomi atlası, kanıtlarıyla klinik testler, ev egzersiz programları, vaka çalışmaları, vücuttaki kuvvetlerin simülasyonları ve insan hareketi üzerine notlar. Farsça, Türkçe ve İngilizce.',
    },
    nav: {
      home: 'Ana sayfa', atlas: 'Atlas', lab: 'Laboratuvar', journal: 'Günlük', biomana: 'Biomana',
      tests: 'Testler', exercises: 'Egzersizler', cases: 'Vakalar', desk: 'Özel masa',
      menu: 'Menü', close: 'Kapat', language: 'Dil', skip: 'İçeriğe geç', main: 'Ana',
      external: 'yeni sekmede açılır',
    },
    footer: {
      line: 'İnsan hareketini incelemek için bir çalışma masası.',
      sources: 'Anatomi: BodyParts3D (CC BY 4.0) ve Z-Anatomy (CC BY-SA 4.0).',
      credits: 'Kaynaklar ve lisanslar',
      note: 'Çalışma ve öğretim içindir. Muayenenin yerini tutmaz.',
      rights: '© {year} Leila Pourzebarjad',
    },
    notFound: {
      title: 'Bu sayfa yok',
      body: 'Adres yanlış yazılmış ya da sayfa taşınmış olabilir.',
      back: 'Ana sayfaya git',
    },
    picker: { title: 'Dilinizi seçin' },
  },
});
