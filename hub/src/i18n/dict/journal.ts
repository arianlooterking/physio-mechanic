import { defineDict } from '../index';

/** The journal: its front page, the article page and the feed. */
export const journal = defineDict({
  en: {
    index: {
      title: 'Journal',
      lede: 'Notes and articles on human movement, assessment and treatment. The newest is at the top.',
      feed: 'Follow with a feed reader',
      feedTitle: 'Journal feed in English',
    },
    empty: {
      title: 'Nothing has been written in English yet.',
      body: 'Notes appear here as they are written.',
      elsewhere: 'Some notes can already be read in another language:',
      none: 'The first notes are being written.',
    },
    kind: { site: 'Site notes' },
    article: {
      back: 'All notes',
      by: 'Written by',
      published: 'Published',
      reading: 'Reading time',
      minutes: '{n} min',
      alsoIn: 'Also in',
      earlier: 'Earlier note',
      later: 'Later note',
      footnotes: 'Notes',
      backref: 'Back to reference {n}',
    },
    feed: {
      description: 'Notes and articles on human movement from the working desk of Dr. Leila Pourzebarjad, in English.',
    },
  },
  fa: {
    index: {
      title: 'ژورنال',
      lede: 'یادداشت‌ها و مقاله‌هایی دربارهٔ حرکت انسان، ارزیابی و درمان. تازه‌ترین نوشته در بالاست.',
      feed: 'دنبال کردن با خبرخوان',
      feedTitle: 'خوراک ژورنال به فارسی',
    },
    empty: {
      title: 'هنوز چیزی به فارسی نوشته نشده است.',
      body: 'یادداشت‌ها همین‌جا، هم‌زمان با نوشته شدن، می‌آیند.',
      elsewhere: 'برخی یادداشت‌ها را می‌توان به زبان دیگری خواند:',
      none: 'نخستین یادداشت‌ها در دست نوشتن است.',
    },
    kind: { site: 'یادداشت‌های سایت' },
    article: {
      back: 'همهٔ یادداشت‌ها',
      by: 'نویسنده',
      published: 'تاریخ انتشار',
      reading: 'زمان خواندن',
      minutes: '{n} دقیقه',
      alsoIn: 'به زبان‌های دیگر',
      earlier: 'یادداشت پیشین',
      later: 'یادداشت پسین',
      footnotes: 'پانوشت‌ها',
      backref: 'بازگشت به ارجاع {n}',
    },
    feed: {
      description: 'یادداشت‌ها و مقاله‌هایی دربارهٔ حرکت انسان از میز کار دکتر لیلا پورزبرجد، به فارسی.',
    },
  },
  tr: {
    index: {
      title: 'Günlük',
      lede: 'İnsan hareketi, değerlendirme ve tedavi üzerine notlar ve yazılar. En yenisi en üstte.',
      feed: 'Bir akış okuyucuyla takip edin',
      feedTitle: 'Türkçe günlük akışı',
    },
    empty: {
      title: 'Henüz Türkçe bir şey yazılmadı.',
      body: 'Notlar yazıldıkça burada görünür.',
      elsewhere: 'Bazı notlar şimdiden başka bir dilde okunabilir:',
      none: 'İlk notlar yazılıyor.',
    },
    kind: { site: 'Site notları' },
    article: {
      back: 'Tüm notlar',
      by: 'Yazan',
      published: 'Yayın tarihi',
      reading: 'Okuma süresi',
      minutes: '{n} dk',
      alsoIn: 'Diğer dillerde',
      earlier: 'Önceki not',
      later: 'Sonraki not',
      footnotes: 'Dipnotlar',
      backref: '{n} numaralı göndermeye dön',
    },
    feed: {
      description: 'Dr. Leila Pourzebarjad’ın çalışma masasından insan hareketi üzerine notlar ve yazılar, Türkçe.',
    },
  },
});
