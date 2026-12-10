import { defineDict } from '../index';

/** The home page. */
export const home = defineDict({
  en: {
    hero: {
      lede: 'An anatomy atlas you can turn in your hands, clinical tests with their evidence, exercise programs for patients, cases to reason through, and simulations you can move. In Persian, Turkish and English.',
      scroll: 'Scroll to look closer',
      figure: 'A three-dimensional anatomical figure: muscles over nerves over bone.',
      loading: 'Loading the figure',
    },
    layers: {
      count: 'Layer {n} of {total}',
      muscle: {
        name: 'Muscle', line: 'What moves.',
        body: '{count} muscles and tendons, each with its own name. Turn them over in the atlas, or go to the lab and feel the force one muscle has to produce to hold a weight in the hand.',
        cta: 'Open the atlas',
      },
      nerve: {
        name: 'Nerve', line: 'What signals.',
        body: 'From the roots of the brachial plexus to the digital branches in the fingertips: {count} nerve structures, traced along their course through the limbs.',
        cta: 'See the nerves',
      },
      bone: {
        name: 'Bone', line: 'What bears load.',
        body: '{count} bones, cartilages and discs. Biomana teaches how these tissues behave under load, one lesson at a time.',
        cta: 'Open Biomana',
      },
    },
    labels: {
      deltoid: 'Deltoid', pectoralis: 'Pectoralis major', biceps: 'Biceps brachii', oblique: 'External oblique',
      plexus: 'Brachial plexus', median: 'Median nerve', ulnar: 'Ulnar nerve', femoralNerve: 'Femoral nerve',
      hip: 'Hip bone', femur: 'Femur', patella: 'Patella', tibia: 'Tibia',
    },
    desk: {
      title: 'On the desk',
      intro: 'Everything here is made to be used: opened, turned, moved and read.',
      live: 'Open', planned: 'In preparation', onlyIn: 'In {langs}',
      items: {
        atlas: { name: 'Atlas', line: 'The whole body in three layers. Pick any structure and read its name.' },
        lab: { name: 'Lab', line: 'Simulations that answer in numbers: change the angle or the load and watch the forces follow.' },
        journal: { name: 'Journal', line: 'Notes and articles on movement, assessment and treatment.' },
        biomana: { name: 'Biomana', line: 'A course in musculoskeletal biomechanics, from bone to muscle.' },
        tests: { name: 'Clinical tests', line: 'Special tests with their accuracy and a live nomogram, decision rules to walk through, outcome scales that score themselves, normal range of motion.' },
        exercises: { name: 'Exercise programs', line: 'An illustrated library of home exercises: set the dose, then print the program or send it as a link in the patient’s language.' },
        cases: { name: 'Case studies', line: 'Invented patients: decide step by step and read why each choice is better or worse.' },
        desk: { name: 'The private desk', line: 'Dr. Pourzebarjad’s own workspace: drafts, notes and the day’s requests.' },
      },
    },
    lab: {
      eyebrow: 'From the lab',
      title: 'Hold a weight. Watch the biceps pay for it.',
      body: 'The muscle pulls close to the joint and the weight hangs far from it, so a small load in the hand asks for a large force at the elbow. Move the slider and see.',
      cta: 'Open the full simulation',
      load: 'Weight in the hand', angle: 'Elbow angle', muscle: 'Force in the elbow flexors', joint: 'Force on the joint',
      ratio: '{n} times the weight in the hand', kg: 'kg', newton: 'N', degree: '°',
      note: 'A single-muscle static model with average adult proportions. Real elbows share the load between several muscles.',
    },
    journal: {
      title: 'From the journal', all: 'All notes', empty: 'The first notes are being written.', read: 'Read',
    },
    about: {
      title: 'A desk, not a brochure',
      body: 'This site grows a little every day: one more structure named, one more simulation, one more note. It is kept by Dr. Leila Pourzebarjad.',
    },
  },
  fa: {
    hero: {
      lede: 'اطلسی از بدن که می‌شود در دست چرخاند، تست‌های بالینی با شواهدشان، برنامهٔ تمرینی برای بیمار، موردهایی برای استدلال بالینی و شبیه‌سازی‌هایی که می‌شود تکانشان داد. به فارسی، ترکی و انگلیسی.',
      scroll: 'پایین بیایید و نزدیک‌تر نگاه کنید',
      figure: 'پیکرهٔ سه‌بعدی آناتومی: عضله روی عصب، عصب روی استخوان.',
      loading: 'پیکره در حال بار شدن است',
    },
    layers: {
      count: 'لایهٔ {n} از {total}',
      muscle: {
        name: 'عضله', line: 'آنچه حرکت می‌دهد.',
        body: '{count} عضله و تاندون، هر کدام با نام خودش. در اطلس آن‌ها را بچرخانید، یا در آزمایشگاه ببینید یک عضله برای نگه داشتن وزنه‌ای در دست چه نیرویی باید بسازد.',
        cta: 'باز کردن اطلس',
      },
      nerve: {
        name: 'عصب', line: 'آنچه پیام می‌برد.',
        body: 'از ریشه‌های شبکهٔ بازویی تا شاخه‌های انگشتی در نوک انگشتان: {count} ساختار عصبی، در مسیرشان در اندام‌ها.',
        cta: 'دیدن عصب‌ها',
      },
      bone: {
        name: 'استخوان', line: 'آنچه بار می‌کشد.',
        body: '{count} استخوان، غضروف و دیسک. بیومانا درس به درس نشان می‌دهد این بافت‌ها زیر بار چه رفتاری دارند.',
        cta: 'باز کردن بیومانا',
      },
    },
    labels: {
      deltoid: 'دلتوئید', pectoralis: 'سینه‌ای بزرگ', biceps: 'دوسر بازویی', oblique: 'مایل خارجی',
      plexus: 'شبکهٔ بازویی', median: 'عصب مدیان', ulnar: 'عصب اولنار', femoralNerve: 'عصب رانی',
      hip: 'استخوان لگن', femur: 'استخوان ران', patella: 'کشکک', tibia: 'درشت‌نی',
    },
    desk: {
      title: 'روی میز',
      intro: 'هر چه اینجاست برای استفاده است: باز کردن، چرخاندن، تکان دادن و خواندن.',
      live: 'باز کردن', planned: 'در دست آماده‌سازی', onlyIn: 'فعلاً به {langs}',
      items: {
        atlas: { name: 'اطلس', line: 'همهٔ بدن در سه لایه. هر ساختار را انتخاب کنید و نامش را بخوانید.' },
        lab: { name: 'آزمایشگاه', line: 'شبیه‌سازی‌هایی که با عدد جواب می‌دهند: زاویه یا بار را عوض کنید و ببینید نیروها چه می‌شوند.' },
        journal: { name: 'ژورنال', line: 'یادداشت‌ها و مقاله‌هایی دربارهٔ حرکت، ارزیابی و درمان.' },
        biomana: { name: 'بیومانا', line: 'درس بیومکانیک دستگاه اسکلتی‌عضلانی، از استخوان تا عضله.' },
        tests: { name: 'تست‌های بالینی', line: 'تست‌های اختصاصی با دقت تشخیصی و نوموگرام زنده، قانون‌های تصمیم‌گیری گام‌به‌گام، مقیاس‌های پیامد با امتیاز خودکار، دامنهٔ حرکتی طبیعی.' },
        exercises: { name: 'برنامهٔ تمرینی', line: 'کتابخانهٔ مصور تمرین در خانه: مقدار را تنظیم کنید و برنامه را چاپی یا با لینک، به زبان خود بیمار بدهید.' },
        cases: { name: 'مطالعهٔ موردی', line: 'بیمارانی ساختگی: قدم‌به‌قدم تصمیم بگیرید و بخوانید چرا هر انتخاب بهتر یا بدتر است.' },
        desk: { name: 'میز خصوصی', line: 'فضای کار خودِ دکتر پورزبرجد: پیش‌نویس‌ها، یادداشت‌ها و درخواست‌های هر روز.' },
      },
    },
    lab: {
      eyebrow: 'از آزمایشگاه',
      title: 'وزنه‌ای در دست بگیرید. ببینید دوسر چه بهایی می‌دهد.',
      body: 'عضله نزدیک مفصل می‌کشد و وزنه دور از آن آویزان است؛ برای همین بار کوچکی در دست، نیروی بزرگی از آرنج می‌خواهد. لغزنده را تکان دهید و ببینید.',
      cta: 'باز کردن شبیه‌سازی کامل',
      load: 'وزنهٔ در دست', angle: 'زاویهٔ آرنج', muscle: 'نیروی خم‌کننده‌های آرنج', joint: 'نیروی روی مفصل',
      ratio: '{n} برابرِ وزنهٔ در دست', kg: 'کیلوگرم', newton: 'نیوتن', degree: '°',
      note: 'مدل ایستای تک‌عضله‌ای با نسبت‌های میانگین بزرگسال. در آرنج واقعی چند عضله بار را با هم می‌کشند.',
    },
    journal: {
      title: 'از ژورنال', all: 'همهٔ یادداشت‌ها', empty: 'نخستین یادداشت‌ها در حال نوشته شدن است.', read: 'خواندن',
    },
    about: {
      title: 'میز کار است، نه بروشور',
      body: 'این سایت هر روز کمی بزرگ‌تر می‌شود: یک ساختار دیگر نام می‌گیرد، یک شبیه‌سازی دیگر، یک یادداشت دیگر. دکتر لیلا پورزبرجد آن را نگه می‌دارد.',
    },
  },
  tr: {
    hero: {
      lede: 'Elinizde çevirebileceğiniz bir anatomi atlası, kanıtlarıyla klinik testler, hastalar için egzersiz programları, üzerine düşünülecek vakalar ve oynatabileceğiniz simülasyonlar. Farsça, Türkçe ve İngilizce.',
      scroll: 'Yakından bakmak için kaydırın',
      figure: 'Üç boyutlu anatomik figür: kemiğin üstünde sinir, sinirin üstünde kas.',
      loading: 'Figür yükleniyor',
    },
    layers: {
      count: 'Katman {n} / {total}',
      muscle: {
        name: 'Kas', line: 'Hareket ettiren.',
        body: 'Her biri kendi adıyla {count} kas ve tendon. Atlasta çevirip inceleyin ya da laboratuvarda tek bir kasın eldeki ağırlığı tutmak için ne kadar kuvvet üretmesi gerektiğini görün.',
        cta: 'Atlası aç',
      },
      nerve: {
        name: 'Sinir', line: 'İleten.',
        body: 'Brakiyal pleksusun köklerinden parmak uçlarındaki dijital dallara: uzuvlar boyunca izlenen {count} sinir yapısı.',
        cta: 'Sinirleri gör',
      },
      bone: {
        name: 'Kemik', line: 'Yük taşıyan.',
        body: '{count} kemik, kıkırdak ve disk. Biomana bu dokuların yük altında nasıl davrandığını ders ders anlatır.',
        cta: 'Biomana’yı aç',
      },
    },
    labels: {
      deltoid: 'Deltoid kası', pectoralis: 'Büyük göğüs kası', biceps: 'Pazı kası', oblique: 'Dış eğik karın kası',
      plexus: 'Brakiyal pleksus', median: 'Median sinir', ulnar: 'Ulnar sinir', femoralNerve: 'Femoral sinir',
      hip: 'Kalça kemiği', femur: 'Uyluk kemiği', patella: 'Diz kapağı', tibia: 'Kaval kemiği',
    },
    desk: {
      title: 'Masanın üstünde',
      intro: 'Buradaki her şey kullanılmak için: açmak, çevirmek, oynatmak ve okumak.',
      live: 'Aç', planned: 'Hazırlanıyor', onlyIn: 'Şimdilik {langs}',
      items: {
        atlas: { name: 'Atlas', line: 'Üç katmanda bütün vücut. Bir yapı seçin, adını okuyun.' },
        lab: { name: 'Laboratuvar', line: 'Sayılarla yanıt veren simülasyonlar: açıyı ya da yükü değiştirin, kuvvetlerin nasıl değiştiğini izleyin.' },
        journal: { name: 'Günlük', line: 'Hareket, değerlendirme ve tedavi üzerine notlar ve yazılar.' },
        biomana: { name: 'Biomana', line: 'Kemikten kasa, kas-iskelet biyomekaniği dersi.' },
        tests: { name: 'Klinik testler', line: 'Tanısal doğruluğuyla özel testler ve canlı nomogram, adım adım karar kuralları, kendini puanlayan sonuç ölçekleri, normal eklem hareket açıklığı.' },
        exercises: { name: 'Egzersiz programları', line: 'Resimli ev egzersizi kütüphanesi: dozu ayarlayın, programı hastanın dilinde yazdırın ya da bağlantı olarak gönderin.' },
        cases: { name: 'Vaka çalışmaları', line: 'Kurgusal hastalar: adım adım karar verin ve her seçimin neden daha iyi ya da kötü olduğunu okuyun.' },
        desk: { name: 'Özel masa', line: 'Dr. Pourzebarjad’ın kendi çalışma alanı: taslaklar, notlar ve günün istekleri.' },
      },
    },
    lab: {
      eyebrow: 'Laboratuvardan',
      title: 'Elinize bir ağırlık alın. Bedelini pazı kası öder.',
      body: 'Kas ekleme yakın bir yerden çeker, ağırlık ise eklemden uzakta asılıdır; bu yüzden eldeki küçük bir yük dirsekte büyük bir kuvvet ister. Sürgüyü oynatın ve görün.',
      cta: 'Tam simülasyonu aç',
      load: 'Eldeki ağırlık', angle: 'Dirsek açısı', muscle: 'Dirsek fleksörlerindeki kuvvet', joint: 'Ekleme binen kuvvet',
      ratio: 'eldeki ağırlığın {n} katı', kg: 'kg', newton: 'N', degree: '°',
      note: 'Ortalama yetişkin oranlarıyla tek kaslı statik bir model. Gerçek dirsekte yükü birkaç kas paylaşır.',
    },
    journal: {
      title: 'Günlükten', all: 'Bütün notlar', empty: 'İlk notlar yazılıyor.', read: 'Oku',
    },
    about: {
      title: 'Broşür değil, çalışma masası',
      body: 'Bu site her gün biraz büyür: adı konan bir yapı daha, bir simülasyon daha, bir not daha. Sitenin sahibi Dr. Leila Pourzebarjad.',
    },
  },
});
