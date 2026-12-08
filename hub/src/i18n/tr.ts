import type { Dict } from './en';

// Turkish copy: needs review by a native speaker before launch.
export const tr = {
  meta: {
    title: 'Fizyo Hub',
    description:
      'Fizyoterapistler için öğrenme, değerlendirme ve tedavi araçları; Dr. Leila Pourzebarjad’ın seçkisi.',
  },
  brand: { name: 'Fizyo Hub', curator: 'Dr. Leila Pourzebarjad' },
  nav: { tools: 'Araçlar', language: 'Dil', skip: 'İçeriğe geç', home: 'Ana sayfa' },
  hero: {
    eyebrow: 'Dr. Leila Pourzebarjad’ın seçkisi',
    title: 'Fizyoterapistlerin öğrendiği, değerlendirdiği ve tedavi ettiği yer.',
    lede: 'Araçlar klinik ihtiyaca göre birer birer ekleniyor. İlki, biyomekanik dersi Biomana.',
    cta: 'Araçları gör',
    dialLabel: 'Hareket açıklığı',
    dialValue: '{total} araçtan {live} tanesi yayında',
  },
  tools: {
    title: 'Araçlar',
    intro: 'Her araç tek bir işi iyi yapar. Planlanan araçlar hazır oldukça açılır.',
    open: 'Aç',
    live: 'Yayında',
    planned: 'Planlandı',
    onlyIn: 'Şimdilik yalnızca {langs}',
    external: 'yeni sekmede açılır',
  },
  features: {
    biomana: {
      name: 'Biomana',
      summary:
        'Kas-iskelet biyomekaniği, ders ders: kemik, kıkırdak, tendon, sinir ve kas; oturana kadar yeniden anlatılır.',
    },
    exercises: {
      name: 'Egzersiz programları',
      summary: 'Ev egzersiz programı hazırlayın ve hastaya kendi dilinde verin.',
    },
    tests: {
      name: 'Klinik testler ve ölçümler',
      summary: 'Özel testler, normal eklem hareket açıklıkları ve sonuç ölçekleri; puanlama otomatik.',
    },
    cases: {
      name: 'Vaka çalışmaları',
      summary: 'Gerçek klinik akıl yürütmeyi karar karar takip edin.',
    },
    notes: {
      name: 'Notlar ve makaleler',
      summary: 'Fizyoterapistler için kısa klinik yazılar, üç dilde.',
    },
  },
  footer: {
    rights: '© {year} Fizyo Hub',
    languages: 'Farsça, Türkçe ve İngilizce.',
  },
  notFound: {
    title: 'Bu sayfa yok',
    body: 'Adres yanlış yazılmış ya da sayfa taşınmış olabilir.',
    back: 'Ana sayfaya git',
  },
  picker: { title: 'Dilinizi seçin' },
} satisfies Dict;
