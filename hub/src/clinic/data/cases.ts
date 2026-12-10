/**
 * Clinical-reasoning case studies. Each case follows one invented patient through history, examination
 * and decisions; every option carries feedback that explains the reasoning.
 *
 * Every clinical statement and number below was checked against the sources cited with the case
 * (read in December 2026). Grades in the feedback (A, B, C, F) are the guideline's own recommendation
 * grades. Root levels of reflexes, myotomes and dermatomes are standard textbook anatomy.
 * Patients, their numbers and their stories are invented.
 */
import type { CaseStudy, Source, T3 } from '../types';

const t = (en: string, fa: string, tr: string): T3 => ({ en, fa, tr });

/* ------------------------------------------------------------------ sources */

const MARTIN_2021: Source = {
  cite: 'Martin RL, Davenport TE, Fraser JJ, et al. Ankle stability and movement coordination impairments: lateral ankle ligament sprains revision 2021. J Orthop Sports Phys Ther. 2021;51(4):CPG1–CPG80',
  doi: '10.2519/jospt.2021.0302',
  pmid: '33789434',
};
const BACHMANN_2003: Source = {
  cite: 'Bachmann LM, Kolb E, Koller MT, Steurer J, ter Riet G. Accuracy of Ottawa ankle rules to exclude fractures of the ankle and mid-foot: systematic review. BMJ. 2003;326(7386):417',
  doi: '10.1136/bmj.326.7386.417',
  pmid: '12595378',
};
const VUURBERG_2018: Source = {
  cite: 'Vuurberg G, Hoorntje A, Wink LM, et al. Diagnosis, treatment and prevention of ankle sprains: update of an evidence-based clinical guideline. Br J Sports Med. 2018;52(15):956',
  doi: '10.1136/bjsports-2017-098106',
  pmid: '29514819',
};
const GEORGE_2021: Source = {
  cite: 'George SZ, Fritz JM, Silfies SP, et al. Interventions for the management of acute and chronic low back pain: revision 2021. J Orthop Sports Phys Ther. 2021;51(11):CPG1–CPG60',
  doi: '10.2519/jospt.2021.0304',
  pmid: '34719942',
};
const FINUCANE_2020: Source = {
  cite: 'Finucane LM, Downie A, Mercer C, et al. International framework for red flags for potential serious spinal pathologies. J Orthop Sports Phys Ther. 2020;50(7):350–372',
  doi: '10.2519/jospt.2020.9971',
};
const VANDERWINDT_2010: Source = {
  cite: 'van der Windt DAWM, Simons E, Riphagen II, et al. Physical examination for lumbar radiculopathy due to disc herniation in patients with low-back pain. Cochrane Database Syst Rev. 2010;(2):CD007431',
  doi: '10.1002/14651858.CD007431.pub2',
  pmid: '20166095',
};
const HILL_2011: Source = {
  cite: 'Hill JC, Whitehurst DGT, Lewis M, et al. Comparison of stratified primary care management for low back pain with current best practice (STarT Back): a randomised controlled trial. Lancet. 2011;378(9802):1560–1571',
  doi: '10.1016/S0140-6736(11)60937-9',
  pmid: '21963002',
};
const WILLY_2019: Source = {
  cite: 'Willy RW, Hoglund LT, Barton CJ, et al. Patellofemoral pain: clinical practice guidelines linked to the International Classification of Functioning, Disability and Health. J Orthop Sports Phys Ther. 2019;49(9):CPG1–CPG95',
  doi: '10.2519/jospt.2019.0302',
  pmid: '31475628',
};

/* ------------------------------------------------------------------ A. lateral ankle sprain */

const ANKLE: CaseStudy = {
  id: 'lateral-ankle-sprain',
  title: t(
    'A rolled ankle on the basketball court',
    'مچ پایی که در زمین بسکتبال پیچ خورد',
    'Basketbol sahasında burkulan ayak bileği',
  ),
  summary: t(
    'Acute lateral ankle sprain: the Ottawa ankle rules, when to judge severity, early loading and a return to sport based on criteria.',
    'پیچ‌خوردگی حاد خارجی مچ پا: قوانین مچ پای اتاوا، زمان درست برای قضاوت دربارهٔ شدت آسیب، بارگذاری زودهنگام و بازگشت به ورزش بر پایهٔ معیار.',
    'Akut lateral ayak bileği burkulması: Ottawa ayak bileği kuralları, hasarın ciddiyetini değerlendirmenin doğru zamanı, erken yüklenme ve ölçütlere dayalı spora dönüş.',
  ),
  region: 'ankle-foot',
  minutes: 15,
  presentation: t(
    'A 24-year-old woman, a graphic designer who plays recreational basketball twice a week, comes in the morning after rolling her right ankle in a game. She limps in; the outside of the ankle is swollen and bruised. Her team has a league game in three weeks.',
    'زنی ۲۴ ساله، طراح گرافیک، که هفته‌ای دو بار بسکتبال تفریحی بازی می‌کند، صبحِ روز بعد از پیچ خوردن مچ پای راستش در یک مسابقه به درمانگاه می‌آید. لنگان وارد می‌شود؛ سمت خارجی مچ متورم و کبود است. تیمش سه هفتهٔ دیگر یک بازی لیگ دارد.',
    'Haftada iki kez amatör basketbol oynayan 24 yaşında bir grafik tasarımcı kadın, maçta sağ ayak bileğini burkmasının ertesi sabahı kliniğe geliyor. Topallayarak giriyor; ayak bileğinin dış yüzü şiş ve morarmış. Takımının üç hafta sonra bir lig maçı var.',
  ),
  steps: [
    {
      kind: 'read',
      id: 'history',
      title: t('The story', 'شرح حال', 'Öykü'),
      body: t(
        'Jumping for a rebound, she came down on an opponent’s foot. Her foot turned inwards and pointed down, and she felt a sharp pain on the outside of the ankle. She could not play on and hobbled to the bench on a teammate’s arm. By the time she got home the ankle had swollen; she iced it and kept it raised overnight. A friend drove her in this morning. She sprained the same ankle two years ago (“nothing serious”) and did no rehabilitation. She is otherwise well and takes no regular medicines. She wants to know whether anything is broken and whether she can play in three weeks.',
        'هنگام پریدن برای ریباند، روی پای یکی از حریفان فرود آمد. پایش به داخل چرخید و رو به پایین رفت و درد تیزی در سمت خارجی مچ حس کرد. نتوانست بازی را ادامه دهد و با کمک یکی از هم‌تیمی‌ها لنگ‌لنگان تا نیمکت رفت. تا به خانه برسد مچ ورم کرده بود؛ شب یخ گذاشت و پا را بالا نگه داشت. امروز صبح دوستش او را رسانده است. دو سال پیش همین مچ پیچ خورده بود («چیز مهمی نبود») و هیچ توان‌بخشی انجام نداد. جز این سالم است و داروی منظمی مصرف نمی‌کند. می‌خواهد بداند چیزی شکسته است یا نه و آیا سه هفتهٔ دیگر می‌تواند بازی کند.',
        'Ribaunt için sıçradığında rakibinin ayağının üzerine düştü. Ayağı içe döndü ve aşağı doğru büküldü; ayak bileğinin dış yanında keskin bir ağrı hissetti. Oyuna devam edemedi, bir takım arkadaşının koluna dayanarak topallaya topallaya kulübeye gitti. Eve vardığında ayak bileği şişmişti; gece buz uyguladı ve ayağını yüksekte tuttu. Bu sabah onu bir arkadaşı getirdi. İki yıl önce aynı ayak bileğini burkmuş (“önemli bir şey değildi”) ve hiç rehabilitasyon yapmamış. Bunun dışında sağlıklı, düzenli ilaç kullanmıyor. Bir şeyin kırılıp kırılmadığını ve üç hafta sonra oynayıp oynayamayacağını öğrenmek istiyor.',
      ),
    },
    {
      kind: 'multi',
      id: 'ask-first',
      prompt: t(
        'Before you examine the ankle, which of these questions are worth asking?',
        'پیش از معاینهٔ مچ، پرسیدن کدام‌یک از این سؤال‌ها ارزش دارد؟',
        'Ayak bileğini muayene etmeden önce bu sorulardan hangilerini sormaya değer?',
      ),
      options: [
        {
          id: 'weight-bearing',
          grade: 'best',
          text: t(
            'Could she take weight and walk a few steps right after the injury, and can she now?',
            'آیا بلافاصله پس از آسیب می‌توانست وزنش را روی پا بیندازد و چند قدم راه برود، و آیا الان می‌تواند؟',
            'Yaralanmadan hemen sonra ayağına basıp birkaç adım atabildi mi, şimdi atabiliyor mu?',
          ),
          feedback: t(
            'Yes. Being unable to take four steps both straight after the injury and at the assessment is one of the Ottawa criteria for an X-ray, so you need both moments. The guideline also lists the ability to bear weight, and pain on weight bearing, among the findings that shape the expected course.',
            'بله. ناتوانی در برداشتن چهار قدم، هم بلافاصله پس از آسیب و هم هنگام ارزیابی، یکی از معیارهای اتاوا برای درخواست رادیوگرافی است؛ پس هر دو زمان را باید بدانید. راهنما توانایی تحمل وزن و درد هنگام تحمل وزن را هم جزو یافته‌هایی می‌شمارد که سیر بهبود را شکل می‌دهند.',
            'Evet. Hem yaralanmadan hemen sonra hem de değerlendirme sırasında dört adım atamamak, Ottawa kurallarında röntgen ölçütlerinden biridir; bu yüzden iki anı da bilmeniz gerekir. Kılavuz, yük verebilmeyi ve yük verirken ağrıyı da beklenen seyri belirleyen bulgular arasında sayar.',
          ),
        },
        {
          id: 'previous-sprain',
          grade: 'best',
          text: t(
            'Has she sprained this ankle before, and did she do any rehabilitation?',
            'آیا قبلاً همین مچ پیچ خورده است و آیا توان‌بخشی انجام داده؟',
            'Bu ayak bileğini daha önce burktu mu, rehabilitasyon yaptı mı?',
          ),
          feedback: t(
            'Yes. A previous sprain is one of the factors the guideline asks you to record at the first visit to estimate the course. After a sprain the guideline recommends bracing and balance training to prevent the next one, and she had neither.',
            'بله. سابقهٔ پیچ‌خوردگی قبلی یکی از عواملی است که راهنما می‌خواهد در جلسهٔ اول برای برآورد سیر بهبود ثبت شود. راهنما پس از هر پیچ‌خوردگی بریس و تمرین تعادلی را برای پیشگیری از پیچ‌خوردگی بعدی توصیه می‌کند و او هیچ‌کدام را نداشته است.',
            'Evet. Önceki burkulma, kılavuzun seyri tahmin etmek için ilk görüşmede kaydetmenizi istediği etkenlerden biridir. Kılavuz bir burkulmadan sonra bir sonrakini önlemek için breys ve denge eğitimi önerir; hastada ikisi de olmamış.',
          ),
        },
        {
          id: 'pop',
          grade: 'ok',
          text: t(
            'Did she hear or feel a “pop”?',
            'آیا صدای «تق» شنید یا حسش کرد؟',
            'Bir “çıt” sesi duydu ya da hissetti mi?',
          ),
          feedback: t(
            'Part of a complete story, but it does not decide imaging, and the guideline does not list it among the findings that predict her course. Do not let a dramatic description alone push you towards an X-ray or a gloomy prognosis.',
            'بخشی از یک شرح حال کامل است، اما تصمیم دربارهٔ تصویربرداری را تعیین نمی‌کند و راهنما آن را جزو یافته‌های پیش‌بینی‌کنندهٔ سیر بهبود نیاورده است. نگذارید یک توصیف پرهیجان به‌تنهایی شما را به سمت رادیوگرافی یا پیش‌آگهی بدبینانه ببرد.',
            'Eksiksiz bir öykünün parçasıdır, ama görüntüleme kararını belirlemez ve kılavuz bunu seyri öngören bulgular arasında saymaz. Çarpıcı bir anlatımın tek başına sizi röntgene ya da karamsar bir prognoza itmesine izin vermeyin.',
          ),
        },
        {
          id: 'coping',
          grade: 'best',
          text: t(
            'How is she coping with the pain, and how confident does she feel about using the ankle?',
            'با درد چطور کنار می‌آید و چقدر به استفاده از مچ پایش اطمینان دارد؟',
            'Ağrıyla nasıl baş ediyor ve ayak bileğini kullanma konusunda kendine ne kadar güveniyor?',
          ),
          feedback: t(
            'Yes. Pain-coping strategies are on the guideline’s list of factors to record for the clinical course, and it suggests the Pain Self-Efficacy Questionnaire may be used after an acute sprain. Low confidence is something you can work on from the first day.',
            'بله. راهبردهای کنار آمدن با درد در فهرست عواملی است که راهنما ثبتشان را برای پیش‌بینی سیر بالینی می‌خواهد، و استفاده از پرسشنامهٔ خودکارآمدی درد (PSEQ) را پس از پیچ‌خوردگی حاد مجاز می‌داند. اعتمادبه‌نفس پایین چیزی است که از روز اول می‌شود رویش کار کرد.',
            'Evet. Ağrıyla baş etme stratejileri, kılavuzun klinik seyir için kaydedilmesini istediği etkenler arasındadır; kılavuz akut burkulmadan sonra Ağrı Öz-Yeterlik Ölçeği’nin (PSEQ) kullanılabileceğini belirtir. Düşük özgüven, ilk günden üzerinde çalışılabilecek bir konudur.',
          ),
        },
      ],
      then: t(
        'Right after the injury she managed a few limping steps to the bench, leaning on a teammate. Today she walks unaided, with a limp. She does not remember a pop. She is coping well but is afraid of “making it worse” by walking on it.',
        'بلافاصله پس از آسیب، با تکیه بر هم‌تیمی‌اش، چند قدم لنگان تا نیمکت رفت. امروز بدون کمک ولی لنگان راه می‌رود. صدای تقی به یاد ندارد. با درد خوب کنار می‌آید، اما می‌ترسد با راه رفتن «بدترش کند».',
        'Yaralanmadan hemen sonra bir takım arkadaşına dayanarak topallaya topallaya birkaç adımla kulübeye ulaşmıştı. Bugün yardımsız ama topallayarak yürüyor. Çıt sesi hatırlamıyor. Ağrıyla iyi baş ediyor, ama üzerine basarak “daha kötü yapmaktan” korkuyor.',
      ),
    },
    {
      kind: 'read',
      id: 'exam-day-1',
      title: t('Day 1: what you find', 'روز اول: یافته‌های معاینه', '1. gün: muayene bulguları'),
      body: t(
        'Swelling and bruising over the outside of the ankle, spreading towards the heel. Tenderness is greatest just in front of and below the lateral malleolus, over the anterior talofibular ligament. You press along the posterior edge and the tip of both malleoli, over the navicular and over the base of the fifth metatarsal: none of these points is tender. The front of the distal tibiofibular joint, the Achilles tendon and the fibular tendons are not tender. In the clinic she takes four steps unaided, limping. Active ankle movement is limited by pain, most of all plantar flexion with inversion.',
        'ورم و کبودی در سمت خارجی مچ که به سمت پاشنه کشیده شده است. بیشترین حساسیت به لمس درست جلو و پایین قوزک خارجی، روی لیگامان تالوفیبولار قدامی (ATFL) است. لبهٔ خلفی و نوک هر دو قوزک، استخوان ناویکولار و قاعدهٔ متاتارس پنجم را لمس می‌کنید: هیچ‌کدام از این نقاط دردناک نیست. جلوی مفصل تیبیوفیبولار تحتانی، تاندون آشیل و تاندون‌های فیبولار هم به لمس حساس نیستند. در درمانگاه بدون کمک و لنگان چهار قدم برمی‌دارد. حرکت فعال مچ به‌خاطر درد محدود است، بیش از همه پلانتارفلکشن همراه با اینورژن.',
        'Ayak bileğinin dış yüzünde topuğa doğru yayılan şişlik ve morluk var. Hassasiyet en çok lateral malleolün hemen önünde ve altında, anterior talofibular bağ (ATFL) üzerinde. Her iki malleolün arka kenarını ve ucunu, naviküler kemiği ve beşinci metatars tabanını palpe ediyorsunuz: bu noktaların hiçbiri hassas değil. Distal tibiofibular eklemin önü, Aşil tendonu ve fibular tendonlar da hassas değil. Klinikte yardımsız, topallayarak dört adım atıyor. Aktif ayak bileği hareketi ağrı nedeniyle kısıtlı; en çok da inversiyonla birlikte plantar fleksiyon.',
      ),
    },
    {
      kind: 'choose',
      id: 'x-ray',
      prompt: t('Does she need an X-ray?', 'آیا رادیوگرافی لازم دارد؟', 'Röntgen gerekli mi?'),
      options: [
        {
          id: 'no-ottawa',
          grade: 'best',
          text: t(
            'No. Applied in full, the Ottawa ankle rules are negative: she can take four steps and none of the bony points is tender. Explain this to her and tell her what would change your mind.',
            'نه. وقتی قوانین مچ پای اتاوا کامل اجرا شود، نتیجه منفی است: می‌تواند چهار قدم بردارد و هیچ‌کدام از نقاط استخوانی دردناک نیست. این را برایش توضیح دهید و بگویید چه چیزی نظرتان را تغییر می‌دهد.',
            'Hayır. Ottawa ayak bileği kuralları eksiksiz uygulandığında negatif: dört adım atabiliyor ve kemik noktaların hiçbiri hassas değil. Bunu ona açıklayın ve fikrinizi neyin değiştireceğini söyleyin.',
          ),
          feedback: t(
            'Right. The rules were built to rule fractures out. Across studies their sensitivity is 92–100% (the guideline’s summary), and a systematic review pooled it at 97.6%, so a negative result makes a fracture very unlikely. The same review expected the rules to cut unnecessary radiographs by 30–40%. Tell her when to come back: new bony tenderness, or being unable to bear weight, means a fresh assessment.',
            'درست است. این قوانین برای کنار گذاشتن شکستگی ساخته شده‌اند. حساسیتشان در مطالعات مختلف ۹۲ تا ۱۰۰ درصد است (به گزارش راهنما) و یک مرور نظام‌مند حساسیت تجمیعی را ۹۷٫۶ درصد به دست آورده است؛ پس نتیجهٔ منفی شکستگی را بسیار بعید می‌کند. همان مرور انتظار دارد این قوانین ۳۰ تا ۴۰ درصد از رادیوگرافی‌های غیرضروری را کم کنند. به او بگویید کی برگردد: اگر نقطهٔ استخوانی تازه‌ای دردناک شد یا نتوانست وزن تحمل کند، باید دوباره ارزیابی شود.',
            'Doğru. Bu kurallar kırığı dışlamak için geliştirildi. Çalışmalar arasında duyarlılıkları %92–100’dür (kılavuzun özeti) ve bir sistematik derleme birleştirilmiş duyarlılığı %97,6 olarak bulmuştur; bu yüzden negatif sonuç kırığı çok olası dışı kılar. Aynı derleme kuralların gereksiz röntgenleri %30–40 azaltmasını bekler. Ona ne zaman geri gelmesi gerektiğini söyleyin: yeni bir kemik hassasiyeti ya da yük verememe yeniden değerlendirme gerektirir.',
          ),
        },
        {
          id: 'yes-swelling',
          grade: 'poor',
          text: t(
            'Yes. The swelling and bruising are large, so a fracture has to be ruled out.',
            'بله. ورم و کبودی زیاد است، پس باید شکستگی رد شود.',
            'Evet. Şişlik ve morluk büyük, bu yüzden kırık dışlanmalı.',
          ),
          feedback: t(
            'Swelling and bruising are not Ottawa criteria; the rules rest on bony tenderness at specific points and on weight bearing. Large swelling and bruising are common after ligament sprains too, and an X-ray ordered on that basis adds cost and radiation without changing her care.',
            'ورم و کبودی جزو معیارهای اتاوا نیستند؛ این قوانین بر حساسیت استخوانی در نقاط مشخص و بر تحمل وزن تکیه دارند. ورم و کبودی زیاد پس از پیچ‌خوردگی لیگامانی هم شایع است و رادیوگرافی‌ای که بر این پایه درخواست شود، بی‌آنکه درمان را تغییر دهد، فقط هزینه و پرتو اضافه می‌کند.',
            'Şişlik ve morluk Ottawa ölçütleri değildir; kurallar belirli noktalardaki kemik hassasiyetine ve yük verebilmeye dayanır. Bağ burkulmalarından sonra da büyük şişlik ve morluk sık görülür; buna dayanarak istenen röntgen bakımı değiştirmeden yalnızca maliyet ve radyasyon ekler.',
          ),
        },
        {
          id: 'yes-malleolus',
          grade: 'poor',
          text: t(
            'Yes, because the area around the lateral malleolus is tender.',
            'بله، چون اطراف قوزک خارجی به لمس دردناک است.',
            'Evet, çünkü lateral malleol çevresi hassas.',
          ),
          feedback: t(
            'Look at exactly where it hurts. The rules count tenderness at the posterior edge or the tip of a malleolus, not over the ligament in front of it. Her tenderness is over the anterior talofibular ligament, which fits a sprain, not a fracture.',
            'دقیقاً ببینید کجا درد دارد. قوانین اتاوا حساسیت در لبهٔ خلفی یا نوک قوزک را حساب می‌کنند، نه روی لیگامانِ جلوی آن. حساسیت او روی لیگامان تالوفیبولار قدامی است که با پیچ‌خوردگی جور است، نه با شکستگی.',
            'Tam olarak nerenin ağrıdığına bakın. Kurallar malleolün arka kenarındaki ya da ucundaki hassasiyeti sayar, önündeki bağın üzerindekini değil. Hastanın hassasiyeti anterior talofibular bağ üzerinde; bu kırığa değil burkulmaya uyar.',
          ),
        },
        {
          id: 'no-walked-in',
          grade: 'ok',
          text: t(
            'No: she walked in, and weight bearing alone settles it.',
            'نه؛ خودش راه رفته و آمده و همین تحمل وزن کافی است.',
            'Hayır; yürüyerek geldi, yük verebilmesi tek başına yeterli.',
          ),
          feedback: t(
            'Right answer, wrong route. The rules keep their sensitivity only when applied in full: in one study cited by the guideline, using weight bearing alone, without palpating the malleoli, lowered sensitivity to 88%. Always palpate the bony points as well.',
            'جواب درست، راه نادرست. این قوانین فقط وقتی کامل اجرا شوند حساسیتشان حفظ می‌شود: در مطالعه‌ای که راهنما به آن استناد می‌کند، تکیه بر تحمل وزن به‌تنهایی، بدون لمس قوزک‌ها، حساسیت را به ۸۸ درصد پایین آورد. همیشه نقاط استخوانی را هم لمس کنید.',
            'Doğru cevap, yanlış yol. Kurallar duyarlılıklarını ancak eksiksiz uygulandıklarında korur: kılavuzun aktardığı bir çalışmada malleoller palpe edilmeden yalnızca yük verme kullanıldığında duyarlılık %88’e düştü. Kemik noktalarını da mutlaka palpe edin.',
          ),
        },
      ],
      then: t(
        'You explain the rules to her. She is relieved, and asks the obvious next question: “So how bad is it? Is the ligament torn?”',
        'قوانین را برایش توضیح می‌دهید. خیالش راحت می‌شود و سؤال بعدی را می‌پرسد: «پس چقدر بد است؟ لیگامان پاره شده؟»',
        'Kuralları ona açıklıyorsunuz. Rahatlıyor ve beklenen soruyu soruyor: “Peki ne kadar kötü? Bağ yırtıldı mı?”',
      ),
    },
    {
      kind: 'choose',
      id: 'severity',
      prompt: t(
        'How do you answer her question about severity?',
        'به سؤالش دربارهٔ شدت آسیب چطور جواب می‌دهید؟',
        'Hasarın ciddiyetiyle ilgili sorusuna nasıl yanıt verirsiniz?',
      ),
      options: [
        {
          id: 'delayed-exam',
          grade: 'best',
          text: t(
            'Examine gently today, give her a provisional picture and a plan, and re-examine the ligaments 4–5 days after the injury, when the examination is more accurate.',
            'امروز با ملایمت معاینه کنید، تصویری موقت و یک برنامه به او بدهید و ۴ تا ۵ روز پس از آسیب، که معاینه دقیق‌تر است، لیگامان‌ها را دوباره معاینه کنید.',
            'Bugün nazikçe muayene edin, ona geçici bir tablo ve bir plan verin; bağları muayenenin daha doğru olduğu zamanda, yaralanmadan 4–5 gün sonra yeniden muayene edin.',
          ),
          feedback: t(
            'Yes. The guideline notes that the physical examination is most accurate 4–5 days after the injury, once pain and swelling have eased. Today’s gentle examination is enough to guide protection; the delayed one firms up the diagnosis. For that examination the guideline recommends adding the reverse anterolateral drawer test and anterolateral talar palpation to the anterior drawer test, within a full history and examination (grade B).',
            'بله. راهنما یادآوری می‌کند که معاینهٔ فیزیکی ۴ تا ۵ روز پس از آسیب، وقتی درد و ورم کمتر شده، دقیق‌ترین نتیجه را می‌دهد. معاینهٔ ملایم امروز برای تصمیم دربارهٔ محافظت کافی است و معاینهٔ تأخیری تشخیص را محکم می‌کند. راهنما برای این معاینه توصیه می‌کند تست کشوی قدامی‌خارجی معکوس (RALDT) و لمس قدامی‌خارجی تالوس به تست کشوی قدامی اضافه شود، در کنار شرح حال و معاینهٔ کامل (درجهٔ B).',
            'Evet. Kılavuz, fizik muayenenin ağrı ve şişlik azaldıktan sonra, yaralanmanın 4–5. gününde en doğru sonucu verdiğini belirtir. Bugünkü nazik muayene korumayı yönlendirmeye yeter; geciktirilmiş muayene tanıyı netleştirir. Kılavuz bu muayenede ön çekmece testine ters anterolateral çekmece testinin (RALDT) ve anterolateral talus palpasyonunun eklenmesini, eksiksiz bir öykü ve muayeneyle birlikte önerir (B düzeyi).',
          ),
        },
        {
          id: 'force-today',
          grade: 'poor',
          text: t(
            'Do a firm anterior drawer and talar tilt today, through the pain, to settle the grade now.',
            'همین امروز، با وجود درد، تست کشوی قدامی و تیلت تالار را محکم انجام دهید تا گرید آسیب همین حالا مشخص شود.',
            'Derecelendirmeyi hemen netleştirmek için bugün, ağrıya rağmen, güçlü bir ön çekmece ve talar tilt testi yapın.',
          ),
          feedback: t(
            'In the first days, pain, swelling and guarding make stress tests harder to read, which is why the delayed examination is more accurate. Forcing the tests now hurts her and gives a less trustworthy answer.',
            'در روزهای اول، درد و ورم و انقباض محافظتی عضلات تفسیر تست‌های استرس را سخت می‌کند؛ به همین دلیل معاینهٔ تأخیری دقیق‌تر است. اجرای زورکی تست‌ها در این زمان هم دردناک است و هم جوابی کم‌اعتمادتر می‌دهد.',
            'İlk günlerde ağrı, şişlik ve koruyucu kas kasılması stres testlerinin yorumunu zorlaştırır; geciktirilmiş muayenenin daha doğru olmasının nedeni budur. Testleri şimdi zorlamak hastanın canını yakar ve daha az güvenilir bir sonuç verir.',
          ),
        },
        {
          id: 'mri',
          grade: 'poor',
          text: t(
            'Refer her for an MRI to see the ligament.',
            'برای دیدن لیگامان، او را برای ام‌آرآی ارجاع دهید.',
            'Bağı görmek için MR’a yönlendirin.',
          ),
          feedback: t(
            'The guideline builds the diagnosis on the history and clinical tests, not on imaging; the imaging criteria it summarises keep MRI for suspected osteochondral injury or symptoms that persist. An MRI now would add cost and delay and would not change what she should do this week: protect the ankle, load it progressively and exercise.',
            'راهنما تشخیص را بر شرح حال و تست‌های بالینی بنا می‌کند، نه بر تصویربرداری؛ معیارهای تصویربرداری‌ای که خلاصه می‌کند، ام‌آرآی را برای شک به آسیب استئوکندرال یا علائم ماندگار نگه می‌دارند. ام‌آرآی در این مرحله هزینه و تأخیر اضافه می‌کند و کاری را که او باید این هفته انجام دهد تغییر نمی‌دهد: محافظت از مچ، بارگذاری تدریجی و تمرین.',
            'Kılavuz tanıyı görüntülemeye değil, öykü ve klinik testlere dayandırır; özetlediği görüntüleme ölçütleri MR’ı osteokondral yaralanma şüphesine ya da geçmeyen semptomlara ayırır. Şimdi çekilecek bir MR maliyet ve gecikme ekler ve hastanın bu hafta yapması gerekeni değiştirmez: ayak bileğini korumak, kademeli olarak yüklemek ve egzersiz yapmak.',
          ),
        },
        {
          id: 'does-not-matter',
          grade: 'poor',
          text: t(
            'Tell her the severity cannot be known and does not matter.',
            'به او بگویید شدت آسیب را نمی‌شود دانست و اهمیتی هم ندارد.',
            'Ona hasarın ciddiyetinin bilinemeyeceğini ve önemli olmadığını söyleyin.',
          ),
          feedback: t(
            'Severity does matter for the plan: more severe injuries may need firmer immobilization, from a semi-rigid brace to a below-knee cast, for up to 10 days. Whether you call it “grade II” or “moderate”, what guides you are the findings behind the label: function, laxity, bleeding, point tenderness, total ankle motion, swelling and pain.',
            'شدت آسیب در برنامهٔ درمان اهمیت دارد: آسیب‌های شدیدتر ممکن است تا ۱۰ روز به بی‌حرکتی محکم‌تری نیاز داشته باشند، از بریس نیمه‌سخت تا گچ زیر زانو. چه اسمش را «گرید ۲» بگذارید چه «متوسط»، آنچه شما را راهنمایی می‌کند یافته‌های پشت این برچسب است: عملکرد، شلی لیگامان، خونریزی، حساسیت نقطه‌ای، دامنهٔ کلی حرکت مچ، ورم و درد.',
            'Ciddiyet plan için önemlidir: daha ağır yaralanmalarda yarı sert bir breysten diz altı alçıya kadar uzanan daha sıkı bir immobilizasyon 10 güne kadar gerekebilir. Buna “2. derece” de deseniz “orta” da, sizi yönlendiren etiketin arkasındaki bulgulardır: işlev, bağ laksitesi, kanama, noktasal hassasiyet, toplam ayak bileği hareketi, şişlik ve ağrı.',
          ),
        },
      ],
      then: t(
        'Today the anterior drawer is painful and she guards, so you record it as uncertain. You give her a provisional diagnosis of a lateral ligament sprain involving the anterior talofibular ligament and book her in for day 5.',
        'امروز تست کشوی قدامی دردناک است و او عضلاتش را سفت می‌کند، پس نتیجه را نامطمئن ثبت می‌کنید. تشخیص موقت شما پیچ‌خوردگی لیگامان‌های خارجی با درگیری لیگامان تالوفیبولار قدامی است و برایش نوبت روز پنجم را می‌گذارید.',
        'Bugün ön çekmece testi ağrılı ve hasta kaslarını kasıyor; sonucu belirsiz olarak kaydediyorsunuz. Anterior talofibular bağın tutulduğu bir lateral bağ burkulması geçici tanısını koyuyor ve 5. gün için randevu veriyorsunuz.',
      ),
    },
    {
      kind: 'choose',
      id: 'first-days',
      prompt: t(
        'What is your plan for the first days?',
        'برنامه‌تان برای روزهای اول چیست؟',
        'İlk günler için planınız nedir?',
      ),
      options: [
        {
          id: 'support-load-exercise',
          grade: 'best',
          text: t(
            'A brace or tape for support; walking, with weight bearing progressed as pain allows; a home program of pain-free ankle movement and early balance work, started in the clinic; ice alongside the exercise if she finds it helps.',
            'بریس یا تیپ برای حمایت؛ راه رفتن با افزایش تدریجی تحمل وزن به اندازه‌ای که درد اجازه می‌دهد؛ برنامهٔ خانگی حرکت‌های بدون درد مچ و تمرین تعادلی زودهنگام که در درمانگاه شروع می‌شود؛ و اگر به نظرش کمک می‌کند، یخ در کنار تمرین.',
            'Destek için breys ya da bant; ağrının izin verdiği ölçüde yük vermenin kademeli artırıldığı yürüyüş; klinikte başlanan ağrısız ayak bileği hareketleri ve erken denge çalışmalarından oluşan bir ev programı; işe yaradığını düşünürse egzersizle birlikte buz.',
          ),
          feedback: t(
            'This is what the guideline recommends: external support with progressive weight bearing, and a structured exercise program in the clinic and at home, both grade A; repeated ice with exercise is an option (grade C). Starting early also answers her fear of “making it worse”.',
            'این همان توصیهٔ راهنماست: حمایت خارجی همراه با افزایش تدریجی تحمل وزن، و برنامهٔ تمرینی ساختارمند در درمانگاه و خانه، هر دو با درجهٔ A؛ یخ مکرر همراه با تمرین هم یک گزینه است (درجهٔ C). شروع زودهنگام جواب ترس او از «بدتر کردن» آسیب هم هست.',
            'Kılavuzun önerdiği budur: kademeli yük verme ile birlikte dış destek ve klinikte ve evde yapılandırılmış bir egzersiz programı, ikisi de A düzeyi; egzersizle birlikte tekrarlanan buz uygulaması bir seçenektir (C düzeyi). Erken başlamak, hastanın “daha kötü yapma” korkusuna da yanıt verir.',
          ),
        },
        {
          id: 'cast',
          grade: 'poor',
          text: t(
            'A below-knee cast and crutches, with no weight on the foot for three weeks.',
            'گچ زیر زانو و عصا، بدون تحمل وزن به مدت سه هفته.',
            'Diz altı alçı ve koltuk değnekleri; üç hafta boyunca ayağa hiç yük verilmeyecek.',
          ),
          feedback: t(
            'Rigid immobilization is kept for more severe injuries, and even then the guideline speaks of up to 10 days, alongside progressive weight bearing. Three weeks without weight bearing for a sprain like hers goes against the guideline’s advice to load progressively.',
            'بی‌حرکتی سخت برای آسیب‌های شدیدتر است و حتی در آن صورت هم راهنما از حداکثر ۱۰ روز، همراه با تحمل وزن تدریجی، صحبت می‌کند. سه هفته بدون تحمل وزن برای آسیبی مثل آسیب او خلاف توصیهٔ راهنما به بارگذاری تدریجی است.',
            'Sert immobilizasyon daha ağır yaralanmalar için ayrılmıştır; o durumda bile kılavuz kademeli yük vermeyle birlikte en fazla 10 günden söz eder. Onunki gibi bir burkulmada üç hafta hiç yük vermemek, kılavuzun kademeli yükleme önerisine aykırıdır.',
          ),
        },
        {
          id: 'ultrasound',
          grade: 'poor',
          text: t(
            'Rest, ice and daily therapeutic ultrasound; start exercise once the pain has gone.',
            'استراحت، یخ و اولتراسوند درمانی روزانه؛ تمرین بعد از رفتن درد شروع شود.',
            'Dinlenme, buz ve her gün terapötik ultrason; egzersize ağrı geçince başlanır.',
          ),
          feedback: t(
            'The guideline advises against ultrasound for acute ankle sprains (grade A). Waiting for the pain to vanish also delays the structured exercise it recommends for acute as well as postacute sprains.',
            'راهنما توصیه می‌کند در پیچ‌خوردگی حاد مچ از اولتراسوند استفاده نشود (درجهٔ A). صبر کردن تا رفتن کامل درد هم تمرین ساختارمندی را که راهنما هم برای مرحلهٔ حاد و هم برای پس از آن توصیه می‌کند به تأخیر می‌اندازد.',
            'Kılavuz akut ayak bileği burkulmalarında ultrason kullanılmamasını önerir (A düzeyi). Ağrının tamamen geçmesini beklemek, kılavuzun akut ve akut sonrası burkulmalar için önerdiği yapılandırılmış egzersizi de geciktirir.',
          ),
        },
        {
          id: 'no-plan',
          grade: 'poor',
          text: t(
            'No formal plan: most sprains settle on their own, so ask her to come back if it is not better in a month.',
            'برنامهٔ مشخصی لازم نیست: بیشتر پیچ‌خوردگی‌ها خودشان خوب می‌شوند؛ اگر تا یک ماه بهتر نشد برگردد.',
            'Resmi bir plana gerek yok: burkulmaların çoğu kendiliğinden geçer; bir ayda düzelmezse geri gelsin.',
          ),
          feedback: t(
            'Many people do recover, but in one cohort cited by the guideline, 40% of people seen for a first-time sprain went on to chronic ankle instability, and she has sprained this ankle before. Exercise now, and bracing with balance training later, are how you lower that risk.',
            'بسیاری خوب می‌شوند، اما در یک مطالعهٔ کوهورت که راهنما به آن استناد می‌کند، ۴۰ درصد کسانی که برای نخستین پیچ‌خوردگی مراجعه کرده بودند دچار بی‌ثباتی مزمن مچ پا شدند؛ و او قبلاً هم همین مچ را پیچانده است. تمرین از همین حالا، و بعداً بریس همراه با تمرین تعادلی، راه کم کردن این خطر است.',
            'Birçok kişi iyileşir, ama kılavuzun aktardığı bir kohortta ilk kez burkulma nedeniyle başvuranların %40’ında kronik ayak bileği instabilitesi gelişti; üstelik bu hasta aynı bileği daha önce de burkmuş. Riski azaltmanın yolu şimdi egzersiz, sonra da denge eğitimiyle birlikte breystir.',
          ),
        },
      ],
      then: t(
        'She leaves with a lace-up brace, a written home program and an appointment for day 5.',
        'با یک بریس بندی، برنامهٔ تمرین خانگی نوشته‌شده و نوبت روز پنجم درمانگاه را ترک می‌کند.',
        'Bağcıklı bir breys, yazılı bir ev programı ve 5. gün randevusuyla klinikten ayrılıyor.',
      ),
    },
    {
      kind: 'read',
      id: 'day-5',
      title: t('Day 5: the re-examination', 'روز پنجم: معاینهٔ دوباره', '5. gün: yeniden muayene'),
      body: t(
        'The swelling has gone down and she walks slowly without a limp. Pain on walking is 3/10. The anterior drawer shows more forward glide than on the left, and the reverse anterolateral drawer test and anterolateral talar palpation are both positive. On the weight-bearing lunge, the farthest her toes can be from the wall with the knee still touching it is 6 cm on the right and 11 cm on the left. She cannot stand on the right leg with her eyes closed for more than a few seconds. Your conclusion: a lateral ligament sprain with laxity of the anterior talofibular ligament, moderate in severity, with nothing to suggest a fracture or a syndesmosis injury.',
        'ورم کم شده و آهسته و بدون لنگیدن راه می‌رود. درد هنگام راه رفتن ۳ از ۱۰ است. در تست کشوی قدامی، لغزش رو به جلو بیشتر از سمت چپ است و تست کشوی قدامی‌خارجی معکوس و لمس قدامی‌خارجی تالوس هر دو مثبت‌اند. در تست لانج با تحمل وزن، بیشترین فاصلهٔ انگشتان از دیوار، در حالی که زانو هنوز به دیوار می‌رسد، در سمت راست ۶ سانتی‌متر و در سمت چپ ۱۱ سانتی‌متر است. نمی‌تواند با چشم بسته بیش از چند ثانیه روی پای راست بایستد. نتیجه‌گیری شما: پیچ‌خوردگی لیگامان‌های خارجی با شلی لیگامان تالوفیبولار قدامی، با شدت متوسط، بدون نشانه‌ای از شکستگی یا آسیب سیندسموز.',
        'Şişlik azalmış; yavaş yürürken topallamıyor. Yürürken ağrısı 3/10. Ön çekmece testinde öne kayma sol taraftakinden fazla; ters anterolateral çekmece testi ve anterolateral talus palpasyonu ikisi de pozitif. Yük vererek yapılan lunge testinde, dizi duvara değmeye devam ederken parmaklarının duvardan en fazla uzaklığı sağda 6 cm, solda 11 cm. Sağ bacak üzerinde gözler kapalı birkaç saniyeden fazla duramıyor. Sonucunuz: anterior talofibular bağda laksitenin eşlik ettiği orta şiddette bir lateral bağ burkulması; kırık ya da sindesmoz yaralanmasını düşündüren bir bulgu yok.',
      ),
    },
    {
      kind: 'multi',
      id: 'measures',
      prompt: t(
        'Which measures do you record now and repeat during her rehabilitation?',
        'کدام سنجه‌ها را حالا ثبت می‌کنید و در طول توان‌بخشی تکرار می‌کنید؟',
        'Hangi ölçümleri şimdi kaydedip rehabilitasyon boyunca tekrarlarsınız?',
      ),
      options: [
        {
          id: 'lunge',
          grade: 'best',
          text: t(
            'The weight-bearing lunge, for dorsiflexion range.',
            'تست لانج با تحمل وزن برای دامنهٔ دورسی‌فلکشن.',
            'Dorsifleksiyon açıklığı için yük vererek lunge testi.',
          ),
          feedback: t(
            'Yes. The guideline asks for ankle range of motion, including the weight-bearing lunge, at baseline and at least twice more during the episode of care (grade A). Her 5 cm deficit is a clear target.',
            'بله. راهنما می‌خواهد دامنهٔ حرکتی مچ، از جمله با تست لانج تحمل وزن، در شروع و دست‌کم دو بار دیگر در طول دورهٔ درمان سنجیده شود (درجهٔ A). کمبود ۵ سانتی‌متری او هدف روشنی است.',
            'Evet. Kılavuz, yük vererek lunge testi dahil ayak bileği hareket açıklığının başlangıçta ve bakım süresince en az iki kez daha ölçülmesini ister (A düzeyi). 5 cm’lik açığı net bir hedeftir.',
          ),
        },
        {
          id: 'balance',
          grade: 'best',
          text: t(
            'Single-leg balance and the Star Excursion Balance Test.',
            'تعادل روی یک پا و تست تعادلی ستاره (SEBT).',
            'Tek ayak üzerinde denge ve Yıldız Denge Testi (SEBT).',
          ),
          feedback: t(
            'Yes. Single-leg balance and the anterior, anteromedial, posteromedial and posterolateral reaches of the SEBT are recommended (grade A). In a cohort cited by the guideline, poorer dynamic balance six months after a first sprain went with chronic instability.',
            'بله. تعادل روی یک پا و دسترسی‌های قدامی، قدامی‌داخلی، خلفی‌داخلی و خلفی‌خارجی در SEBT توصیه شده‌اند (درجهٔ A). در کوهورتی که راهنما به آن استناد می‌کند، تعادل پویای ضعیف‌تر شش ماه پس از نخستین پیچ‌خوردگی با بی‌ثباتی مزمن همراه بود.',
            'Evet. Tek ayak dengesi ve SEBT’nin anterior, anteromedial, posteromedial ve posterolateral uzanma yönleri önerilir (A düzeyi). Kılavuzun aktardığı bir kohortta ilk burkulmadan altı ay sonra daha zayıf dinamik denge kronik instabiliteyle birlikteydi.',
          ),
        },
        {
          id: 'questionnaire',
          grade: 'best',
          text: t(
            'A patient-reported measure such as the FAAM or the LEFS.',
            'یک پرسشنامهٔ گزارش بیمار مثل FAAM یا LEFS.',
            'FAAM ya da LEFS gibi hasta tarafından bildirilen bir ölçek.',
          ),
          feedback: t(
            'Yes. Validated questionnaires such as the FAAM, the LEFS or PROMIS physical function, before and after treatment, are a grade A recommendation. In the same cohort, lower self-reported function also went with chronic instability.',
            'بله. پرسشنامه‌های معتبر مثل FAAM، LEFS یا PROMIS عملکرد جسمی، پیش و پس از درمان، توصیهٔ درجهٔ A هستند. در همان کوهورت، عملکرد پایین‌ترِ گزارش‌شده توسط خود بیمار هم با بی‌ثباتی مزمن همراه بود.',
            'Evet. FAAM, LEFS ya da PROMIS fiziksel işlev gibi geçerli anketlerin tedaviden önce ve sonra kullanılması A düzeyinde bir öneridir. Aynı kohortta hastanın bildirdiği daha düşük işlev de kronik instabiliteyle birlikteydi.',
          ),
        },
        {
          id: 'hop',
          grade: 'best',
          text: t(
            'Timed single-leg hop tests, once she can hop without pain.',
            'تست‌های پرش تک‌پا با زمان‌سنجی، وقتی بتواند بدون درد بپرد.',
            'Ağrısız sıçrayabildiğinde, süre tutularak yapılan tek ayak sıçrama testleri.',
          ),
          feedback: t(
            'Yes, later. Timed single-limb hopping is recommended when appropriate (grade B). Not today, but it will be part of her return-to-sport decision.',
            'بله، ولی بعداً. پرش تک‌پا با زمان‌سنجی، هر وقت مناسب باشد، توصیه شده است (درجهٔ B). امروز نه، اما بخشی از تصمیم بازگشت به ورزش خواهد بود.',
            'Evet, ama daha sonra. Uygun olduğunda süreli tek ayak sıçrama önerilir (B düzeyi). Bugün değil, ama spora dönüş kararının bir parçası olacak.',
          ),
        },
        {
          id: 'repeat-x-ray',
          grade: 'poor',
          text: t(
            'A repeat X-ray at six weeks to check healing.',
            'رادیوگرافی دوباره در هفتهٔ ششم برای بررسی ترمیم.',
            'İyileşmeyi kontrol etmek için altıncı haftada tekrar röntgen.',
          ),
          feedback: t(
            'No fracture was suspected, and a plain X-ray does not show how a ligament is healing. It adds nothing to her care.',
            'به شکستگی مشکوک نبودید و رادیوگرافی ساده ترمیم لیگامان را نشان نمی‌دهد. چیزی به درمان او اضافه نمی‌کند.',
            'Kırıktan şüphelenilmedi ve düz röntgen bir bağın nasıl iyileştiğini göstermez. Bakımına hiçbir şey katmaz.',
          ),
        },
      ],
      then: t(
        'You record swelling, the lunge, single-leg balance, the SEBT and the FAAM as her baseline.',
        'ورم، لانج، تعادل تک‌پا، SEBT و FAAM را به‌عنوان خط پایه ثبت می‌کنید.',
        'Şişlik, lunge, tek ayak dengesi, SEBT ve FAAM’ı başlangıç değerleri olarak kaydediyorsunuz.',
      ),
    },
    {
      kind: 'choose',
      id: 'stiff-ankle',
      prompt: t(
        'On day 10 her pain is low, but dorsiflexion is still clearly limited (lunge 8 cm against 11 cm). What do you add?',
        'در روز دهم دردش کم است، ولی دورسی‌فلکشن هنوز آشکارا محدود است (لانج ۸ سانتی‌متر در برابر ۱۱). چه چیزی اضافه می‌کنید؟',
        '10. günde ağrısı az, ama dorsifleksiyon hâlâ belirgin biçimde kısıtlı (lunge 11 cm’ye karşı 8 cm). Neyi eklersiniz?',
      ),
      options: [
        {
          id: 'mobilization',
          grade: 'best',
          text: t(
            'Joint mobilization, including anterior-to-posterior glides of the talus within a pain-free range, alongside her exercise program.',
            'موبیلیزاسیون مفصلی، از جمله گلاید قدامی به خلفی تالوس در دامنهٔ بدون درد، در کنار برنامهٔ تمرینی‌اش.',
            'Egzersiz programının yanında, ağrısız açıklıkta talusun önden arkaya kaydırılması dahil eklem mobilizasyonu.',
          ),
          feedback: t(
            'Yes. The guideline recommends manual therapy (lymphatic drainage, soft tissue and joint mobilization, anterior-to-posterior talar glides within pain-free movement) together with exercise for acute and postacute sprains (grade A).',
            'بله. راهنما درمان دستی (درناژ لنفاوی، موبیلیزاسیون بافت نرم و مفصل، گلاید قدامی به خلفی تالوس در حرکت بدون درد) را همراه با تمرین برای پیچ‌خوردگی حاد و پس از مرحلهٔ حاد توصیه می‌کند (درجهٔ A).',
            'Evet. Kılavuz akut ve akut sonrası burkulmalarda egzersizle birlikte manuel terapiyi (lenf drenajı, yumuşak doku ve eklem mobilizasyonu, ağrısız hareket içinde talusun önden arkaya kaydırılması) önerir (A düzeyi).',
          ),
        },
        {
          id: 'stretch-wait',
          grade: 'ok',
          text: t(
            'Calf stretching at home, and wait.',
            'کشش عضلات ساق در خانه و صبر.',
            'Evde baldır germe ve beklemek.',
          ),
          feedback: t(
            'Stretching belongs in the program, but on its own it leaves out a strongly supported option. Dorsiflexion is worth restoring: the guideline lists it among the findings that shape the course.',
            'کشش جای خودش را در برنامه دارد، اما به‌تنهایی یک گزینهٔ با پشتوانهٔ قوی را کنار می‌گذارد. بازگرداندن دورسی‌فلکشن ارزش دارد: راهنما آن را جزو یافته‌هایی آورده که سیر بهبود را شکل می‌دهند.',
            'Germe programda yer alır, ama tek başına güçlü kanıtla desteklenen bir seçeneği dışarıda bırakır. Dorsifleksiyonu geri kazanmak önemlidir: kılavuz onu seyri belirleyen bulgular arasında sayar.',
          ),
        },
        {
          id: 'ultrasound-again',
          grade: 'poor',
          text: t(
            'Therapeutic ultrasound over the ligament to speed healing.',
            'اولتراسوند درمانی روی لیگامان برای سرعت دادن به ترمیم.',
            'İyileşmeyi hızlandırmak için bağın üzerine terapötik ultrason.',
          ),
          feedback: t(
            'The guideline advises against ultrasound for acute ankle sprains (grade A).',
            'راهنما توصیه می‌کند در پیچ‌خوردگی حاد مچ از اولتراسوند استفاده نشود (درجهٔ A).',
            'Kılavuz akut ayak bileği burkulmalarında ultrason kullanılmamasını önerir (A düzeyi).',
          ),
        },
        {
          id: 'leave-it',
          grade: 'poor',
          text: t(
            'Nothing: the range will come back once she plays again.',
            'هیچ؛ وقتی دوباره بازی کند دامنه برمی‌گردد.',
            'Hiçbir şey; yeniden oynamaya başlayınca açıklık geri gelir.',
          ),
          feedback: t(
            'Leaving a dorsiflexion deficit to chance is a gamble: in a study cited by the guideline, less dorsiflexion went with higher odds of ankle instability. Treat it, and measure it again.',
            'رها کردن کمبود دورسی‌فلکشن به امید خوب شدن خودبه‌خود یک قمار است: در مطالعه‌ای که راهنما به آن استناد می‌کند، دورسی‌فلکشن کمتر با احتمال بیشتر بی‌ثباتی مچ همراه بود. درمانش کنید و دوباره اندازه بگیرید.',
            'Dorsifleksiyon açığını şansa bırakmak bir kumardır: kılavuzun aktardığı bir çalışmada daha az dorsifleksiyon, daha yüksek ayak bileği instabilitesi olasılığıyla birlikteydi. Tedavi edin ve yeniden ölçün.',
          ),
        },
      ],
      then: t(
        'After two sessions of mobilization with her home exercises, her lunge reaches 10 cm.',
        'پس از دو جلسه موبیلیزاسیون همراه با تمرین‌های خانگی، لانج او به ۱۰ سانتی‌متر می‌رسد.',
        'Ev egzersizleriyle birlikte iki seans mobilizasyondan sonra lunge mesafesi 10 cm’ye çıkıyor.',
      ),
    },
    {
      kind: 'read',
      id: 'week-3',
      title: t('Week 3', 'هفتهٔ سوم', '3. hafta'),
      body: t(
        'She walks and climbs stairs without pain and has started jogging. The lunge is 10 cm against 11 cm; she balances on the right leg with her eyes closed as long as on the left, and her SEBT reaches are within a few centimetres of the other side. She could already do jumping and landing tasks by the end of week 2; now she lands on the right leg alone with control, and her timed hop is close to the left. Cutting at full speed still makes her hesitate, and her FAAM sport score has risen but is not back to her normal. The league game is on Saturday.',
        'بدون درد راه می‌رود و از پله بالا می‌رود و دویدن آرام را شروع کرده است. لانج ۱۰ سانتی‌متر در برابر ۱۱ است؛ با چشم بسته به همان اندازهٔ پای چپ روی پای راست تعادل دارد و دسترسی‌هایش در SEBT فقط چند سانتی‌متر با سمت دیگر فاصله دارد. تا پایان هفتهٔ دوم توانسته بود تکالیف پرش و فرود را انجام دهد؛ حالا با کنترل روی پای راست به‌تنهایی فرود می‌آید و زمان پرش تک‌پایش به پای چپ نزدیک است. تغییر مسیر ناگهانی با سرعت کامل هنوز او را مردد می‌کند و نمرهٔ بخش ورزشی FAAM بالا رفته اما هنوز به حالت عادی‌اش نرسیده است. بازی لیگ شنبه است.',
        'Ağrısız yürüyor, merdiven çıkıyor ve hafif koşuya başlamış. Lunge 11 cm’ye karşı 10 cm; sağ bacak üzerinde gözler kapalı sol taraftaki kadar dengede durabiliyor, SEBT uzanmaları diğer taraftan yalnızca birkaç santimetre geride. Sıçrama ve konma görevlerini 2. haftanın sonunda zaten yapabiliyordu; şimdi yalnızca sağ ayağının üzerine kontrollü konabiliyor ve süreli sıçrama testi sol tarafa yakın. Tam hızda ani yön değiştirmede hâlâ tereddüt ediyor; FAAM spor puanı yükselmiş ama henüz normaline dönmemiş. Lig maçı cumartesi.',
      ),
    },
    {
      kind: 'choose',
      id: 'return',
      prompt: t(
        'She wants to play on Saturday. What do you advise?',
        'می‌خواهد شنبه بازی کند. چه توصیه‌ای می‌کنید؟',
        'Cumartesi oynamak istiyor. Ne önerirsiniz?',
      ),
      options: [
        {
          id: 'criteria',
          grade: 'best',
          text: t(
            'Decide on criteria, not the date. She is close: finish sport-specific work (cutting, landing, change of direction) this week, recheck her hops and her confidence, and if she passes, she plays in a brace and keeps up her balance training.',
            'بر اساس معیار تصمیم بگیرید، نه تاریخ. به هدف نزدیک است: این هفته تمرین‌های ویژهٔ ورزش (تغییر مسیر، فرود، چرخش) را کامل کند، پرش‌ها و اعتمادبه‌نفسش را دوباره بسنجید و اگر قبول شد، با بریس بازی کند و تمرین تعادلی را ادامه دهد.',
            'Tarihe göre değil, ölçütlere göre karar verin. Hedefe yakın: bu hafta spora özgü çalışmaları (kesme hareketi, konma, yön değiştirme) tamamlasın; sıçramalarını ve özgüvenini yeniden değerlendirin; geçerse breysle oynasın ve denge eğitimine devam etsin.',
          ),
          feedback: t(
            'The guideline offers no single return-to-sport test battery, but it asks you to measure range, balance, hop performance and self-reported function repeatedly, and those are your criteria. For sport-related training after a sprain it also recommends using a brace early on (grade B). A full return usually comes between one day and a little over three weeks after a sprain, depending on the demands of the sport, so Saturday is realistic if she passes.',
            'راهنما مجموعهٔ ثابتی از تست‌ها برای بازگشت به ورزش ارائه نمی‌کند، اما می‌خواهد دامنهٔ حرکت، تعادل، عملکرد پرش و عملکرد گزارش‌شده توسط بیمار بارها سنجیده شوند؛ معیارهای شما همین‌ها هستند. راهنما برای تمرین‌های ورزشی پس از پیچ‌خوردگی، استفادهٔ زودهنگام از بریس را هم توصیه می‌کند (درجهٔ B). بازگشت کامل، بسته به نیازهای هر ورزش، معمولاً بین یک روز تا کمی بیش از سه هفته پس از پیچ‌خوردگی است؛ پس اگر قبول شود، شنبه واقع‌بینانه است.',
            'Kılavuz tek bir spora dönüş test bataryası sunmaz, ama hareket açıklığını, dengeyi, sıçrama performansını ve hastanın bildirdiği işlevi tekrar tekrar ölçmenizi ister; ölçütleriniz bunlardır. Burkulma sonrası sporla ilgili antrenmanda erken dönemde breys kullanılmasını da önerir (B düzeyi). Tam katılım, sporun gereklerine göre genellikle burkulmadan bir gün ile üç haftayı biraz aşan bir süre arasında gerçekleşir; testleri geçerse cumartesi gerçekçidir.',
          ),
        },
        {
          id: 'time-based',
          grade: 'poor',
          text: t(
            'Three weeks is enough for a ligament to heal; she can play without restrictions.',
            'سه هفته برای ترمیم لیگامان کافی است؛ می‌تواند بدون محدودیت بازی کند.',
            'Üç hafta bir bağın iyileşmesi için yeterli; kısıtlamasız oynayabilir.',
          ),
          feedback: t(
            'Time alone is not a criterion. She still hesitates on cutting and her sport function is not back to normal. Going back without checks or support ignores her raised risk: a previous sprain, and sport itself, are both linked to another sprain.',
            'زمان به‌تنهایی معیار نیست. هنوز در تغییر مسیر مردد است و عملکرد ورزشی‌اش به حالت عادی برنگشته است. برگشتن بدون سنجش و بدون حمایت، خطر بالاتر او را نادیده می‌گیرد: هم سابقهٔ پیچ‌خوردگی و هم خودِ ورزش با پیچ‌خوردگی دوباره ارتباط دارند.',
            'Zaman tek başına bir ölçüt değildir. Kesme hareketlerinde hâlâ tereddüt ediyor ve spor işlevi normale dönmemiş. Kontrol ve destek olmadan dönmek artmış riskini yok saymaktır: hem önceki burkulma hem de sporun kendisi yeni bir burkulmayla ilişkilidir.',
          ),
        },
        {
          id: 'three-months',
          grade: 'poor',
          text: t(
            'No basketball for three months, until the ligament has fully healed.',
            'سه ماه بسکتبال ممنوع، تا لیگامان کاملاً ترمیم شود.',
            'Bağ tamamen iyileşene kadar üç ay basketbol yok.',
          ),
          feedback: t(
            'Nothing in the guideline supports a fixed three-month ban. It would cost her fitness and confidence, and staying away from sport is not what protects her from the next sprain; bracing and balance training are.',
            'هیچ‌چیز در راهنما از یک ممنوعیت ثابت سه‌ماهه پشتیبانی نمی‌کند. این کار آمادگی جسمانی و اعتمادبه‌نفسش را می‌گیرد، و آنچه از پیچ‌خوردگی بعدی محافظتش می‌کند دوری از ورزش نیست، بلکه بریس و تمرین تعادلی است.',
            'Kılavuzda sabit üç aylık bir yasağı destekleyen hiçbir şey yoktur. Bu, kondisyonuna ve özgüvenine mal olur; onu bir sonraki burkulmadan koruyan spordan uzak durmak değil, breys ve denge eğitimidir.',
          ),
        },
        {
          id: 'brace-only',
          grade: 'ok',
          text: t(
            'She can play as long as she wears a brace; no more testing needed.',
            'به شرط بستن بریس می‌تواند بازی کند؛ تست بیشتری لازم نیست.',
            'Breys taktığı sürece oynayabilir; başka teste gerek yok.',
          ),
          feedback: t(
            'The brace is a good call, since the guideline recommends bracing after a sprain. But skipping the final checks means you do not know whether she is ready for cutting and landing at game speed.',
            'بریس انتخاب خوبی است، چون راهنما پس از پیچ‌خوردگی بریس را توصیه می‌کند. اما حذف سنجش‌های پایانی یعنی نمی‌دانید آیا برای تغییر مسیر و فرود با سرعت بازی آماده است یا نه.',
            'Breys iyi bir karar, çünkü kılavuz burkulmadan sonra breys önerir. Ama son kontrolleri atlamak, maç hızında kesme hareketine ve konmaya hazır olup olmadığını bilmemeniz demektir.',
          ),
        },
      ],
      then: t(
        'By Thursday she cuts and lands without hesitation and her hop test matches the left side. She plays the second half on Saturday in her brace.',
        'تا پنجشنبه بدون تردید تغییر مسیر می‌دهد و فرود می‌آید و نتیجهٔ تست پرشش با سمت چپ برابر است. شنبه نیمهٔ دوم را با بریس بازی می‌کند.',
        'Perşembeye kadar tereddüt etmeden yön değiştirip konabiliyor ve sıçrama testi sol tarafla eşit. Cumartesi ikinci yarıda breysiyle oynuyor.',
      ),
    },
    {
      kind: 'multi',
      id: 'prevention',
      prompt: t(
        'What do you put in place to protect her from the next sprain?',
        'برای محافظت از او در برابر پیچ‌خوردگی بعدی چه می‌کنید؟',
        'Onu bir sonraki burkulmadan korumak için neler yaparsınız?',
      ),
      options: [
        {
          id: 'brace',
          grade: 'best',
          text: t(
            'A brace (or tape) for basketball, at least for this season.',
            'بریس (یا تیپ) برای بسکتبال، دست‌کم در این فصل.',
            'Basketbol için, en azından bu sezon, breys (ya da bant).',
          ),
          feedback: t(
            'Yes. After a sprain, the guideline recommends prophylactic bracing (grade A), and with two sprains of the same ankle the case is stronger still.',
            'بله. راهنما پس از پیچ‌خوردگی بریس پیشگیرانه را توصیه می‌کند (درجهٔ A)، و با دو پیچ‌خوردگی در یک مچ این توصیه برای او محکم‌تر هم هست.',
            'Evet. Kılavuz burkulmadan sonra koruyucu breys önerir (A düzeyi); aynı bilekte iki burkulma olunca gerekçe daha da güçlüdür.',
          ),
        },
        {
          id: 'balance-training',
          grade: 'best',
          text: t(
            'Balance and proprioceptive training kept in her weekly routine.',
            'تمرین تعادلی و حس عمقی به‌عنوان بخش ثابت برنامهٔ هفتگی‌اش.',
            'Haftalık programında kalıcı olarak denge ve propriosepsiyon eğitimi.',
          ),
          feedback: t(
            'Yes. Balance-focused exercise is the other half of the guideline’s recommendation for preventing a second sprain (grade A).',
            'بله. تمرین با تمرکز بر تعادل نیمهٔ دیگر توصیهٔ راهنما برای پیشگیری از پیچ‌خوردگی دوباره است (درجهٔ A).',
            'Evet. Dengeye odaklanan egzersiz, kılavuzun ikinci bir burkulmayı önleme önerisinin diğer yarısıdır (A düzeyi).',
          ),
        },
        {
          id: 'brace-alone',
          grade: 'poor',
          text: t(
            'The brace alone; balance work can stop now that she is pain-free.',
            'فقط بریس؛ حالا که درد ندارد، تمرین تعادلی را می‌شود کنار گذاشت.',
            'Yalnızca breys; artık ağrısı olmadığına göre denge çalışması bırakılabilir.',
          ),
          feedback: t(
            'The guideline pairs bracing with balance training. In people with chronic instability it also advises against external support as the only intervention for balance.',
            'راهنما بریس را همراه با تمرین تعادلی توصیه می‌کند. در افراد دچار بی‌ثباتی مزمن هم توصیه می‌کند حمایت خارجی تنها مداخله برای بهبود تعادل نباشد.',
            'Kılavuz breysi denge eğitimiyle birlikte önerir. Kronik instabilitesi olanlarda da dış desteğin denge için tek müdahale olarak kullanılmamasını önerir.',
          ),
        },
        {
          id: 'give-up',
          grade: 'poor',
          text: t(
            'Advise her to give up basketball.',
            'توصیه کنید بسکتبال را کنار بگذارد.',
            'Basketbolu bırakmasını önerin.',
          ),
          feedback: t(
            'Sport does carry a higher risk of another sprain, but giving it up is not the answer: bracing and balance training lower the risk while she keeps doing what she enjoys.',
            'ورزش واقعاً خطر پیچ‌خوردگی دوباره را بیشتر می‌کند، اما کنار گذاشتنش راه‌حل نیست: بریس و تمرین تعادلی خطر را کم می‌کنند و او می‌تواند به کاری که دوست دارد ادامه دهد.',
            'Spor gerçekten yeni bir burkulma riskini artırır, ama bırakmak çözüm değildir: breys ve denge eğitimi riski azaltırken o sevdiği şeyi yapmaya devam eder.',
          ),
        },
        {
          id: 'instability-signs',
          grade: 'best',
          text: t(
            'Explain the signs of chronic ankle instability (repeated giving way, a feeling that the ankle is unstable) and ask her to come back if they appear.',
            'نشانه‌های بی‌ثباتی مزمن مچ پا (خالی کردن‌های مکرر مچ، احساس ناپایداری) را توضیح دهید و بخواهید اگر پیدا شدند برگردد.',
            'Kronik ayak bileği instabilitesinin belirtilerini (tekrarlayan boşalmalar, bileğin güvensiz olduğu hissi) anlatın ve ortaya çıkarlarsa geri gelmesini isteyin.',
          ),
          feedback: t(
            'Yes. In one cohort, 40% of people developed chronic ankle instability after a first sprain. She should know what it feels like, and that it responds to targeted exercise.',
            'بله. در یک کوهورت، ۴۰ درصد افراد پس از نخستین پیچ‌خوردگی دچار بی‌ثباتی مزمن مچ شدند. او باید بداند این حالت چه حسی دارد و اینکه با تمرین هدفمند بهتر می‌شود.',
            'Evet. Bir kohortta ilk burkulmadan sonra kişilerin %40’ında kronik ayak bileği instabilitesi gelişti. Bunun nasıl hissettirdiğini ve hedefe yönelik egzersize yanıt verdiğini bilmeli.',
          ),
        },
      ],
    },
    {
      kind: 'read',
      id: 'outcome',
      title: t('Three months later', 'سه ماه بعد', 'Üç ay sonra'),
      body: t(
        'She has played every week in her brace, does a ten-minute balance routine before training, and has had no episodes of giving way. Her FAAM scores are back to normal. She asks whether she will have to wear the brace forever; you agree to talk about it at the end of the season.',
        'هر هفته با بریس بازی کرده، پیش از تمرین یک برنامهٔ تعادلی ده‌دقیقه‌ای انجام می‌دهد و مچش یک بار هم خالی نکرده است. نمره‌های FAAM به حالت عادی برگشته‌اند. می‌پرسد آیا باید همیشه بریس ببندد؛ قرار می‌گذارید پایان فصل دربارهٔ آن صحبت کنید.',
        'Her hafta breysiyle oynamış, antrenmandan önce on dakikalık bir denge rutini yapıyor ve hiç boşalma yaşamamış. FAAM puanları normale dönmüş. Breysi hep takması gerekip gerekmediğini soruyor; bunu sezon sonunda konuşmak üzere anlaşıyorsunuz.',
      ),
    },
  ],
  takeaways: {
    en: [
      'Apply the Ottawa ankle rules in full: bony tenderness at the posterior edge or tip of either malleolus, the navicular or the base of the fifth metatarsal, and the ability to take four steps. Negative rules make a fracture very unlikely.',
      'Re-examine the ligaments 4–5 days after the injury, when the examination is most accurate, and add the reverse anterolateral drawer and anterolateral talar palpation to the anterior drawer.',
      'Early care is active: external support, progressive weight bearing, structured exercise and manual therapy; not ultrasound, and not prolonged immobilization.',
      'Return to sport on measured criteria (range, balance, hops, self-reported function, confidence), not on a date.',
      'After a sprain, prevent the next one with a brace and balance training, and teach the signs of chronic instability.',
    ],
    fa: [
      'قوانین مچ پای اتاوا را کامل اجرا کنید: حساسیت استخوانی در لبهٔ خلفی یا نوک هر قوزک، ناویکولار یا قاعدهٔ متاتارس پنجم، و توانایی برداشتن چهار قدم. منفی بودن قوانین شکستگی را بسیار بعید می‌کند.',
      'لیگامان‌ها را ۴ تا ۵ روز پس از آسیب، که معاینه دقیق‌تر است، دوباره معاینه کنید و کشوی قدامی‌خارجی معکوس و لمس قدامی‌خارجی تالوس را به تست کشوی قدامی اضافه کنید.',
      'درمان اولیه فعال است: حمایت خارجی، تحمل وزن تدریجی، تمرین ساختارمند و درمان دستی؛ نه اولتراسوند و نه بی‌حرکتی طولانی.',
      'دربارهٔ بازگشت به ورزش بر پایهٔ معیارهای سنجیده (دامنهٔ حرکت، تعادل، پرش‌ها، عملکرد گزارش‌شده، اعتمادبه‌نفس) تصمیم بگیرید، نه بر پایهٔ تاریخ.',
      'پس از هر پیچ‌خوردگی، با بریس و تمرین تعادلی از پیچ‌خوردگی بعدی پیشگیری کنید و نشانه‌های بی‌ثباتی مزمن را آموزش دهید.',
    ],
    tr: [
      'Ottawa ayak bileği kurallarını eksiksiz uygulayın: malleollerden birinin arka kenarında ya da ucunda, naviküler kemikte ya da beşinci metatars tabanında kemik hassasiyeti ve dört adım atabilme. Kurallar negatifse kırık çok olası değildir.',
      'Bağları muayenenin en doğru olduğu zamanda, yaralanmadan 4–5 gün sonra yeniden muayene edin; ön çekmece testine ters anterolateral çekmece testini ve anterolateral talus palpasyonunu ekleyin.',
      'Erken bakım aktiftir: dış destek, kademeli yük verme, yapılandırılmış egzersiz ve manuel terapi; ultrason ve uzun süreli immobilizasyon değil.',
      'Spora dönüşe tarihe göre değil, ölçülmüş ölçütlere (hareket açıklığı, denge, sıçramalar, hastanın bildirdiği işlev, özgüven) göre karar verin.',
      'Bir burkulmadan sonra bir sonrakini breys ve denge eğitimiyle önleyin; kronik instabilitenin belirtilerini öğretin.',
    ],
  },
  sources: [MARTIN_2021, BACHMANN_2003, VUURBERG_2018],
};

/* ------------------------------------------------------------------ B. low back pain with leg pain */

const LUMBAR: CaseStudy = {
  id: 'lumbar-radiculopathy',
  title: t('Back pain running down the leg', 'کمردردی که به پا می‌زند', 'Bacağa vuran bel ağrısı'),
  summary: t(
    'Low back pain with leg pain: screening for cauda equina syndrome, a focused neurological examination, reading neural tension tests, risk stratification and active management.',
    'کمردرد همراه با درد پا: غربالگری سندرم دم اسب، معاینهٔ عصبی هدفمند، تفسیر تست‌های تنش عصبی، طبقه‌بندی خطر و درمان فعال.',
    'Bacak ağrısıyla birlikte bel ağrısı: kauda ekuina sendromu taraması, hedefe yönelik nörolojik muayene, nöral gerilim testlerini yorumlama, risk sınıflaması ve aktif tedavi.',
  ),
  region: 'lumbar',
  minutes: 18,
  presentation: t(
    'A 46-year-old man, an accountant who sits at a desk most of the day, has had low back pain for three weeks. For the past two weeks the pain has run down the back of his left leg to the outer edge of the foot, and the leg now hurts more than the back. He is worried that “a disc has slipped” and asks for a scan.',
    'مردی ۴۶ ساله، حسابدار، که بیشتر روز پشت میز می‌نشیند، سه هفته است کمردرد دارد. از دو هفته پیش درد از پشت پای چپ تا لبهٔ خارجی پا تیر می‌کشد و حالا درد پا از درد کمر بیشتر است. نگران است که «دیسکش بیرون زده باشد» و ام‌آرآی می‌خواهد.',
    'Günün çoğunu masa başında geçiren 46 yaşında bir muhasebeci erkek üç haftadır bel ağrısı çekiyor. Son iki haftadır ağrı sol bacağının arkasından ayağın dış kenarına kadar iniyor ve artık bacak ağrısı bel ağrısından fazla. “Diskinin kaydığından” endişe ediyor ve görüntüleme istiyor.',
  ),
  steps: [
    {
      kind: 'read',
      id: 'story',
      title: t('The story', 'شرح حال', 'Öykü'),
      body: t(
        'The back pain began the day after a weekend of moving heavy bags of soil in the garden. It eased a little; then, a week later, pain spread into the left buttock, the back of the thigh and calf, and the outer edge of the foot, with pins and needles along the little-toe side. Sitting for more than 20 minutes, bending to put on socks, coughing and sneezing all sharpen the leg pain; walking about and lying on his side ease it. He rates the leg pain 7/10 and the back pain 4/10. He has been working from home and avoids bending because he “doesn’t want to make the disc worse”. He has had short spells of back stiffness before, never leg pain. He takes over-the-counter painkillers.',
        'کمردرد از فردای آخر هفته‌ای شروع شد که در باغچه کیسه‌های سنگین خاک جابه‌جا کرده بود. کمی بهتر شد؛ سپس یک هفته بعد درد به باسن چپ، پشت ران و ساق و لبهٔ خارجی پا کشیده شد، همراه با گزگز در سمت انگشت کوچک. نشستن بیش از ۲۰ دقیقه، خم شدن برای پوشیدن جوراب، سرفه و عطسه همه درد پا را تیزتر می‌کنند؛ قدم زدن و به پهلو خوابیدن آن را آرام می‌کنند. شدت درد پا را ۷ از ۱۰ و درد کمر را ۴ از ۱۰ می‌داند. از خانه کار می‌کند و از خم شدن پرهیز می‌کند، چون «نمی‌خواهد دیسک بدتر شود». پیش‌تر دوره‌های کوتاه خشکی کمر داشته، اما هیچ‌وقت درد پا نداشته است. مسکن‌های بدون نسخه مصرف می‌کند.',
        'Bel ağrısı, bahçede ağır toprak torbaları taşıdığı bir hafta sonunun ertesi günü başladı. Biraz hafifledi; bir hafta sonra ağrı sol kalçaya, uyluk ve baldırın arkasına ve ayağın dış kenarına yayıldı, serçe parmak tarafında karıncalanmayla birlikte. 20 dakikadan uzun oturmak, çorap giymek için eğilmek, öksürmek ve hapşırmak bacak ağrısını keskinleştiriyor; dolaşmak ve yan yatmak rahatlatıyor. Bacak ağrısını 10 üzerinden 7, bel ağrısını 10 üzerinden 4 olarak puanlıyor. Evden çalışıyor ve “diski daha kötü yapmak istemediği” için eğilmekten kaçınıyor. Daha önce kısa süreli bel tutulmaları olmuş, bacak ağrısı hiç olmamış. Reçetesiz ağrı kesiciler alıyor.',
      ),
    },
    {
      kind: 'multi',
      id: 'red-flags',
      prompt: t(
        'Before going further, which questions do you ask today?',
        'پیش از ادامه، امروز کدام سؤال‌ها را می‌پرسید؟',
        'Devam etmeden önce bugün hangi soruları sorarsınız?',
      ),
      options: [
        {
          id: 'bladder',
          grade: 'best',
          text: t(
            'Any change in passing urine: trouble starting, a weak stream, not feeling when the bladder is full, or leaking?',
            'آیا در ادرار کردن تغییری پیدا شده است: سختی در شروع ادرار، جریان ضعیف، حس نکردن پر شدن مثانه یا نشت ادرار؟',
            'İdrar yapmada bir değişiklik var mı: başlatmakta güçlük, zayıf akım, mesanenin dolduğunu hissetmeme ya da kaçırma?',
          ),
          feedback: t(
            'Yes. Bladder disturbance is one of the key features of cauda equina syndrome, so ask about it in concrete terms. The red flags framework adds that with urinary retention the threshold for an emergency MRI should be low.',
            'بله. اختلال مثانه یکی از ویژگی‌های اصلی سندرم دم اسب است؛ پس با پرسش‌های مشخص و ملموس درباره‌اش بپرسید. چارچوب پرچم‌های قرمز اضافه می‌کند که در صورت احتباس ادرار، آستانهٔ ام‌آرآی اورژانسی باید پایین باشد.',
            'Evet. Mesane bozukluğu kauda ekuina sendromunun temel özelliklerinden biridir; bu yüzden somut sorularla sorun. Kırmızı bayraklar çerçevesi, idrar retansiyonunda acil MR eşiğinin düşük tutulması gerektiğini de ekler.',
          ),
        },
        {
          id: 'saddle',
          grade: 'best',
          text: t(
            'Any numbness or altered feeling between the legs, around the back passage or the genitals, for example when wiping?',
            'آیا بی‌حسی یا تغییر حس در ناحیهٔ بین دو پا، اطراف مقعد یا اندام تناسلی دارد، مثلاً هنگام تمیز کردن خود پس از توالت؟',
            'Bacak arası, makat çevresi ya da genital bölgede, örneğin tuvaletten sonra temizlenirken, uyuşma ya da his değişikliği var mı?',
          ),
          feedback: t(
            'Yes. New saddle numbness is a key sign of threatened cauda equina syndrome. Ask in plain words he will understand.',
            'بله. بی‌حسی زینی تازه نشانهٔ کلیدی سندرم دم اسبِ در حال شکل‌گیری است. با کلمات ساده‌ای بپرسید که بیمار بفهمد.',
            'Evet. Yeni başlayan eyer anestezisi, tehdit altındaki kauda ekuina sendromunun temel işaretidir. Hastanın anlayacağı sade sözcüklerle sorun.',
          ),
        },
        {
          id: 'bowel-sexual',
          grade: 'best',
          text: t(
            'Any change in bowel control, or in sexual function such as erection, ejaculation or genital sensation?',
            'آیا در کنترل روده یا در عملکرد جنسی، مثل نعوظ، انزال یا حس اندام تناسلی، تغییری پیدا شده است؟',
            'Bağırsak kontrolünde ya da ereksiyon, ejakülasyon veya genital his gibi cinsel işlevde bir değişiklik var mı?',
          ),
          feedback: t(
            'Yes. Bowel disturbance and recent changes in sexual function are on the framework’s list. Ask privately and in a matter-of-fact way.',
            'بله. اختلال روده و تغییرات اخیر در عملکرد جنسی در فهرست این چارچوب هستند. در خلوت و با لحنی عادی و حرفه‌ای بپرسید.',
            'Evet. Bağırsak bozukluğu ve cinsel işlevdeki yeni değişiklikler çerçevenin listesindedir. Mahremiyet içinde ve olağan, profesyonel bir tonla sorun.',
          ),
        },
        {
          id: 'other-leg',
          grade: 'best',
          text: t(
            'Any pain or numbness in the other leg as well, or any new weakness?',
            'آیا در پای دیگر هم درد یا بی‌حسی دارد، یا ضعف تازه‌ای پیدا کرده است؟',
            'Diğer bacakta da ağrı ya da uyuşma var mı, yeni bir güçsüzlük var mı?',
          ),
          feedback: t(
            'Yes. Leg pain that starts on one side and becomes bilateral, leg pain that alternates sides, and new motor weakness are features that raise the level of concern.',
            'بله. درد پایی که از یک طرف شروع شود و دوطرفه شود، درد پایی که بین دو طرف جابه‌جا شود و ضعف حرکتی تازه، ویژگی‌هایی هستند که سطح نگرانی را بالا می‌برند.',
            'Evet. Tek tarafta başlayıp iki taraflı hâle gelen bacak ağrısı, taraf değiştiren bacak ağrısı ve yeni motor güçsüzlük endişe düzeyini artıran özelliklerdir.',
          ),
        },
        {
          id: 'other-serious',
          grade: 'best',
          text: t(
            'Any history of cancer, unexplained weight loss, fever or recent infection, or steroid use?',
            'سابقهٔ سرطان، کاهش وزن بی‌دلیل، تب یا عفونت اخیر، یا مصرف کورتون دارد؟',
            'Kanser öyküsü, açıklanamayan kilo kaybı, ateş, yakın zamanda geçirilmiş enfeksiyon ya da steroid kullanımı var mı?',
          ),
          feedback: t(
            'Yes. These screen for other serious causes: malignancy, infection, fracture. Few red flags mean much on their own, but together with his age and story they set your level of suspicion.',
            'بله. این‌ها علت‌های جدی دیگر را غربال می‌کنند: بدخیمی، عفونت، شکستگی. کمتر پرچم قرمزی به‌تنهایی معنای زیادی دارد، اما همراه با سن و شرح حال بیمار، سطح شک شما را تعیین می‌کنند.',
            'Evet. Bunlar diğer ciddi nedenleri tarar: malignite, enfeksiyon, kırık. Kırmızı bayrakların çok azı tek başına anlamlıdır, ama hastanın yaşı ve öyküsüyle birlikte şüphe düzeyinizi belirler.',
          ),
        },
        {
          id: 'sitting-hours',
          grade: 'ok',
          text: t(
            'How many hours a day he sits at work.',
            'روزی چند ساعت سر کار می‌نشیند.',
            'İşte günde kaç saat oturduğu.',
          ),
          feedback: t(
            'Useful later for his management, but it is not part of the safety screen, which comes first in someone with radicular pain.',
            'بعداً برای برنامهٔ درمان مفید است، اما جزو غربالگری ایمنی نیست؛ و در بیمار دچار درد رادیکولار، غربالگری ایمنی مقدم است.',
            'Tedavisini planlarken işe yarar, ama radiküler ağrısı olan birinde önce gelen güvenlik taramasının bir parçası değildir.',
          ),
        },
      ],
      then: t(
        'He answers no to all of them: bladder, bowel and sexual function are normal, the saddle area feels normal, the right leg is fine, no history of cancer, his weight is stable, no fever, no steroids. He does say the left foot feels “a bit lazy” when he goes up on tiptoe.',
        'به همه پاسخ منفی می‌دهد: عملکرد مثانه، روده و جنسی طبیعی است، حس ناحیهٔ زینی طبیعی است، پای راست مشکلی ندارد، سابقهٔ سرطان ندارد، وزنش ثابت است، تب ندارد و کورتون مصرف نمی‌کند. فقط می‌گوید پای چپ وقتی روی پنجه بلند می‌شود «کمی تنبل» است.',
        'Hepsine hayır diyor: mesane, bağırsak ve cinsel işlev normal, eyer bölgesindeki his normal, sağ bacakta sorun yok, kanser öyküsü yok, kilosu sabit, ateşi yok, steroid kullanmıyor. Yalnızca parmak ucuna kalktığında sol ayağının “biraz tembel” olduğunu söylüyor.',
      ),
    },
    {
      kind: 'choose',
      id: 'after-screen',
      prompt: t(
        'The screen is negative, apart from his remark about the foot. What now?',
        'غربالگری منفی است، جز اشاره‌اش به پا. حالا چه می‌کنید؟',
        'Tarama, ayağıyla ilgili sözü dışında negatif. Şimdi ne yaparsınız?',
      ),
      options: [
        {
          id: 'examine-safety-net',
          grade: 'best',
          text: t(
            'No features of cauda equina syndrome. Go on to a full neurological examination, and safety-net him: explain in plain words which symptoms mean going to an emergency department straight away, and give it to him in writing.',
            'هیچ ویژگی‌ای از سندرم دم اسب ندارد. معاینهٔ عصبی کامل را انجام دهید و به او هشدارهای ایمنی بدهید: با زبان ساده توضیح دهید کدام علائم یعنی باید فوراً به اورژانس برود، و آن را مکتوب هم به او بدهید.',
            'Kauda ekuina sendromunu düşündüren bir özellik yok. Eksiksiz bir nörolojik muayeneye geçin ve güvenlik ağını kurun: hangi belirtilerin hemen acil servise gitmek anlamına geldiğini sade bir dille anlatın ve yazılı olarak da verin.',
          ),
          feedback: t(
            'Yes. The framework stresses that people with radicular pain must be safety-netted: told what to look out for and what to do if it happens. Radicular pain on one side, with a dermatomal sensory change or myotomal weakness, can come before cauda equina syndrome, so you repeat the screen at every visit.',
            'بله. این چارچوب تأکید می‌کند که به بیمار دچار درد رادیکولار باید هشدارهای ایمنی داده شود: اینکه مراقب چه باشد و اگر پیش آمد چه کند. درد رادیکولار یک‌طرفه همراه با تغییر حس درماتومی یا ضعف میوتومی می‌تواند پیش‌درآمد سندرم دم اسب باشد؛ پس غربالگری را در هر جلسه تکرار می‌کنید.',
            'Evet. Çerçeve, radiküler ağrısı olan herkese güvenlik ağı kurulması gerektiğini vurgular: neye dikkat edeceği ve olursa ne yapacağı anlatılmalıdır. Dermatomal his değişikliği ya da miyotomal güçsüzlükle birlikte tek taraflı radiküler ağrı kauda ekuina sendromundan önce gelebilir; bu yüzden taramayı her seansta tekrarlarsınız.',
          ),
        },
        {
          id: 'emergency-now',
          grade: 'poor',
          text: t(
            'Send him to the emergency department today for an MRI, because he has sciatica.',
            'امروز او را برای ام‌آرآی به اورژانس بفرستید، چون سیاتیک دارد.',
            'Siyatiği olduğu için onu bugün MR için acil servise gönderin.',
          ),
          feedback: t(
            'Emergency MRI is for suspected cauda equina syndrome: new saddle numbness, bladder or bowel disturbance and similar features. Sciatica on one side without them calls for examination and a safety-net, not an emergency visit.',
            'ام‌آرآی اورژانسی برای شک به سندرم دم اسب است: بی‌حسی زینی تازه، اختلال مثانه یا روده و ویژگی‌های مشابه. سیاتیک یک‌طرفه بدون این‌ها به معاینه و هشدارهای ایمنی نیاز دارد، نه به مراجعهٔ اورژانسی.',
            'Acil MR, kauda ekuina sendromundan şüphelenildiğinde yapılır: yeni eyer anestezisi, mesane ya da bağırsak bozukluğu ve benzeri özellikler. Bunlar olmadan tek taraflı siyatik, acil başvuru değil muayene ve güvenlik ağı gerektirir.',
          ),
        },
        {
          id: 'skip-talk',
          grade: 'poor',
          text: t(
            'Cauda equina syndrome is very rare, so the warning-sign talk can be skipped.',
            'سندرم دم اسب بسیار نادر است، پس می‌شود از توضیح علائم هشدار گذشت.',
            'Kauda ekuina sendromu çok nadirdir, uyarı belirtilerini anlatmaya gerek yok.',
          ),
          feedback: t(
            'It is rare, but a late diagnosis can mean lasting bladder, bowel and sexual dysfunction, and normal examination findings do not exclude it. That is exactly why everyone with radicular pain gets the safety-net.',
            'نادر است، اما تشخیص دیرهنگام می‌تواند به اختلال ماندگار مثانه، روده و عملکرد جنسی بینجامد، و یافته‌های طبیعی معاینه آن را رد نمی‌کنند. دقیقاً به همین دلیل هر بیمار دچار درد رادیکولار باید هشدارهای ایمنی را بگیرد.',
            'Nadirdir, ama geç konan tanı kalıcı mesane, bağırsak ve cinsel işlev bozukluğu anlamına gelebilir ve normal muayene bulguları onu dışlamaz. Radiküler ağrısı olan herkese güvenlik ağı kurulmasının nedeni tam olarak budur.',
          ),
        },
        {
          id: 'routine-mri',
          grade: 'poor',
          text: t(
            'Ask his GP for a routine MRI to rule cauda equina syndrome out over the next few weeks.',
            'از پزشک عمومی‌اش بخواهید برای رد سندرم دم اسب، طی چند هفتهٔ آینده ام‌آرآی غیرفوری درخواست کند.',
            'Kauda ekuina sendromunu dışlamak için aile hekiminden önümüzdeki haftalarda rutin bir MR istemesini isteyin.',
          ),
          feedback: t(
            'If cauda equina syndrome is suspected, it needs emergency imaging, not a routine scan; if it is not suspected, a routine scan does not replace the safety-net. This option fails either way.',
            'اگر به سندرم دم اسب شک دارید، تصویربرداری اورژانسی لازم است، نه ام‌آرآی غیرفوری؛ و اگر شک ندارید، ام‌آرآی غیرفوری جای هشدارهای ایمنی را نمی‌گیرد. این گزینه در هر دو حالت نادرست است.',
            'Kauda ekuina sendromundan şüpheleniyorsanız rutin değil acil görüntüleme gerekir; şüphelenmiyorsanız rutin bir MR güvenlik ağının yerini tutmaz. Bu seçenek iki durumda da yanlıştır.',
          ),
        },
      ],
      then: t(
        'He takes the written safety-net a little anxiously; you explain that everyone with leg pain like his gets it.',
        'برگهٔ هشدارهای ایمنی را کمی نگران می‌گیرد؛ توضیح می‌دهید که این برگه را به همهٔ کسانی که درد پایی مثل او دارند می‌دهید.',
        'Yazılı güvenlik ağını biraz endişeyle alıyor; onunki gibi bacak ağrısı olan herkese bunu verdiğinizi açıklıyorsunuz.',
      ),
    },
    {
      kind: 'multi',
      id: 'exam-plan',
      prompt: t(
        'Which examinations belong in today’s assessment?',
        'کدام معاینه‌ها باید در ارزیابی امروز باشند؟',
        'Bugünkü değerlendirmede hangi muayeneler yer almalı?',
      ),
      options: [
        {
          id: 'myotomes',
          grade: 'best',
          text: t(
            'Strength of key muscle groups on both sides, including repeated single-leg heel raises.',
            'قدرت گروه‌های عضلانی کلیدی در دو طرف، از جمله بلند شدن مکرر روی پنجهٔ یک پا.',
            'Her iki tarafta anahtar kas gruplarının gücü; tek ayak üzerinde tekrarlı parmak ucuna kalkma dahil.',
          ),
          feedback: t(
            'Yes. Compare the sides muscle by muscle (hip flexion, knee extension, ankle dorsiflexion, big-toe extension, and plantar flexion with repeated single-leg heel raises) and look for a myotomal pattern.',
            'بله. دو طرف را عضله به عضله مقایسه کنید (فلکشن هیپ، اکستنشن زانو، دورسی‌فلکشن مچ، اکستنشن شست پا، و پلانتارفلکشن با بلند شدن مکرر روی پنجهٔ یک پا) و دنبال الگوی میوتومی بگردید.',
            'Evet. İki tarafı kas kas karşılaştırın (kalça fleksiyonu, diz ekstansiyonu, ayak bileği dorsifleksiyonu, başparmak ekstansiyonu ve tek ayak üzerinde tekrarlı parmak ucuna kalkmayla plantar fleksiyon) ve miyotomal bir örüntü arayın.',
          ),
        },
        {
          id: 'reflexes',
          grade: 'best',
          text: t('Knee and ankle reflexes.', 'رفلکس‌های زانو و مچ پا.', 'Diz ve ayak bileği refleksleri.'),
          feedback: t(
            'Yes. A reduced reflex is objective evidence, and the reflex involved points to the root: the knee reflex mainly L4, the ankle reflex mainly S1.',
            'بله. کاهش رفلکس شاهدی عینی است و رفلکسِ درگیر ریشه را نشان می‌دهد: رفلکس زانو عمدتاً L4 و رفلکس مچ (آشیل) عمدتاً S1.',
            'Evet. Azalmış refleks nesnel bir kanıttır ve etkilenen refleks kökü gösterir: diz refleksi esas olarak L4, ayak bileği (Aşil) refleksi esas olarak S1.',
          ),
        },
        {
          id: 'dermatomes',
          grade: 'best',
          text: t(
            'Light-touch sensation over the dermatomes of both legs.',
            'حس لمس سبک در درماتوم‌های هر دو پا.',
            'Her iki bacağın dermatomlarında hafif dokunma duyusu.',
          ),
          feedback: t(
            'Yes. Map any change and compare it with the dermatomes; pins and needles on the little-toe side suggest S1. Ask about saddle sensation again, too: normal findings elsewhere do not exclude cauda equina syndrome.',
            'بله. هر تغییری را نقشه‌برداری کنید و با درماتوم‌ها مقایسه کنید؛ گزگز در سمت انگشت کوچک به S1 اشاره دارد. دربارهٔ حس ناحیهٔ زینی هم دوباره بپرسید: یافته‌های طبیعی در جاهای دیگر سندرم دم اسب را رد نمی‌کنند.',
            'Evet. Her değişikliği haritalayın ve dermatomlarla karşılaştırın; serçe parmak tarafındaki karıncalanma S1’i düşündürür. Eyer bölgesindeki hissi de yeniden sorun: başka yerlerdeki normal bulgular kauda ekuina sendromunu dışlamaz.',
          ),
        },
        {
          id: 'neural-tests',
          grade: 'best',
          text: t(
            'The straight leg raise and the slump test on both sides.',
            'تست بالا بردن مستقیم پا (SLR) و تست اسلامپ در هر دو طرف.',
            'Her iki tarafta düz bacak kaldırma testi (SLR) ve slump testi.',
          ),
          feedback: t(
            'Yes. Neural tension tests show whether the nerve root has become mechanosensitive; you will read them together with the neurological findings.',
            'بله. تست‌های تنش عصبی نشان می‌دهند ریشهٔ عصبی به تحریک مکانیکی حساس شده است یا نه؛ آن‌ها را همراه با یافته‌های عصبی تفسیر می‌کنید.',
            'Evet. Nöral gerilim testleri sinir kökünün mekanik uyarana duyarlı hâle gelip gelmediğini gösterir; bunları nörolojik bulgularla birlikte yorumlayacaksınız.',
          ),
        },
        {
          id: 'skip-neuro',
          grade: 'poor',
          text: t(
            'Skip the neurological examination; it does not change physiotherapy.',
            'معاینهٔ عصبی را کنار بگذارید؛ در فیزیوتراپی تغییری ایجاد نمی‌کند.',
            'Nörolojik muayeneyi atlayın; fizyoterapiyi değiştirmez.',
          ),
          feedback: t(
            'It does. It sets his baseline, localises the level, and lets you see if things get worse, which changes urgency: gross weakness or deteriorating neurology needs urgent medical review.',
            'تغییر ایجاد می‌کند. خط پایهٔ او را مشخص می‌کند، سطح درگیری را نشان می‌دهد و به شما امکان می‌دهد بدتر شدن را ببینید، که فوریت را تغییر می‌دهد: ضعف شدید یا بدتر شدن یافته‌های عصبی نیاز به ارزیابی پزشکی فوری دارد.',
            'Değiştirir. Başlangıç durumunu belirler, seviyeyi gösterir ve kötüleşmeyi görmenizi sağlar; bu da aciliyeti değiştirir: belirgin güçsüzlük ya da kötüleşen nörolojik tablo acil tıbbi değerlendirme gerektirir.',
          ),
        },
      ],
    },
    {
      kind: 'read',
      id: 'findings',
      title: t('What you find', 'یافته‌های معاینه', 'Muayene bulguları'),
      body: t(
        'He stands with his trunk shifted slightly to the right. Bending forward stops at mid-shin and sends pain into the left calf; bending back is stiff and hurts only in the back. He manages 12 single-leg heel raises on the right and 5 on the left before fatigue and pain stop him; dorsiflexion, big-toe extension, knee extension and hip flexion are equal on both sides. The left ankle reflex is reduced compared with the right; the knee reflexes are equal. Light touch is reduced along the outer border and sole of the left foot. The left straight leg raise reproduces his calf and foot pain at about 40°, and adding ankle dorsiflexion makes it worse; raising the right leg (the crossed straight leg raise) produces nothing. The slump test reproduces the left leg pain, which eases when he lifts his head. There are no upper motor neuron signs.',
        'با تنه‌ای که کمی به راست جابه‌جا شده می‌ایستد. خم شدن به جلو تا وسط ساق پیش می‌رود و درد را به ساق چپ می‌فرستد؛ خم شدن به عقب خشک است و فقط در کمر درد دارد. روی پای راست ۱۲ بار و روی پای چپ ۵ بار روی پنجه بلند می‌شود تا خستگی و درد متوقفش کند؛ دورسی‌فلکشن، اکستنشن شست، اکستنشن زانو و فلکشن هیپ در دو طرف برابرند. رفلکس آشیل چپ نسبت به راست کاهش یافته است؛ رفلکس‌های زانو برابرند. حس لمس سبک در لبهٔ خارجی و کف پای چپ کم شده است. SLR چپ در حدود ۴۰ درجه درد ساق و پای او را بازتولید می‌کند و اضافه کردن دورسی‌فلکشن مچ آن را بدتر می‌کند؛ بالا بردن پای راست (SLR متقاطع) دردی ایجاد نمی‌کند. تست اسلامپ درد پای چپ را بازتولید می‌کند و وقتی سرش را بالا می‌آورد درد کم می‌شود. نشانه‌ای از درگیری نورون حرکتی فوقانی وجود ندارد.',
        'Gövdesi hafifçe sağa kaymış olarak duruyor. Öne eğilme baldır ortasında duruyor ve ağrıyı sol baldıra gönderiyor; geriye eğilme kısıtlı ve yalnızca belde ağrı yapıyor. Yorgunluk ve ağrı durdurana kadar sağda 12, solda 5 kez tek ayak üzerinde parmak ucuna kalkabiliyor; dorsifleksiyon, başparmak ekstansiyonu, diz ekstansiyonu ve kalça fleksiyonu iki tarafta eşit. Sol Aşil refleksi sağa göre azalmış; diz refleksleri eşit. Sol ayağın dış kenarında ve tabanında hafif dokunma duyusu azalmış. Sol düz bacak kaldırma testi yaklaşık 40°’de baldır ve ayak ağrısını ortaya çıkarıyor, ayak bileğine dorsifleksiyon eklemek ağrıyı artırıyor; sağ bacağı kaldırmak (çapraz düz bacak kaldırma) bir şey ortaya çıkarmıyor. Slump testi sol bacak ağrısını ortaya çıkarıyor ve başını kaldırdığında ağrı azalıyor. Üst motor nöron bulgusu yok.',
      ),
    },
    {
      kind: 'choose',
      id: 'interpret',
      prompt: t(
        'How do you put these findings together?',
        'این یافته‌ها را چطور کنار هم می‌گذارید؟',
        'Bu bulguları nasıl bir araya getirirsiniz?',
      ),
      options: [
        {
          id: 's1',
          grade: 'best',
          text: t(
            'A left S1 radiculopathy is likely: weaker plantar flexion, a reduced ankle reflex and sensory change on the outer foot all point to S1, and the positive straight leg raise and slump support nerve root involvement, though neither test means much on its own.',
            'رادیکولوپاتی S1 چپ محتمل است: ضعف پلانتارفلکشن، کاهش رفلکس آشیل و تغییر حس در لبهٔ خارجی پا همه به S1 اشاره دارند، و SLR و اسلامپ مثبت درگیری ریشهٔ عصبی را تأیید می‌کنند، هرچند هیچ‌کدام از این دو تست به‌تنهایی معنای زیادی ندارد.',
            'Sol S1 radikülopatisi olası: zayıf plantar fleksiyon, azalmış Aşil refleksi ve ayağın dış kenarındaki his değişikliği S1’i gösteriyor; pozitif düz bacak kaldırma ve slump testleri sinir kökü tutulumunu destekliyor, ama ikisi de tek başına pek bir şey ifade etmez.',
          ),
          feedback: t(
            'Yes. In a Cochrane review, mostly of surgical patients, the straight leg raise was sensitive (pooled 0.92) but not specific (pooled 0.28), and most physical tests performed poorly in isolation; combining findings works better. Here several independent findings agree on one level.',
            'بله. در یک مرور کاکرین، که بیشتر بیمارانش جراحی شده بودند، SLR حساس (حساسیت تجمیعی ۰٫۹۲) اما غیراختصاصی (ویژگی تجمیعی ۰٫۲۸) بود و بیشتر تست‌های فیزیکی به‌تنهایی عملکرد ضعیفی داشتند؛ ترکیب یافته‌ها نتیجهٔ بهتری می‌دهد. اینجا چند یافتهٔ مستقل روی یک سطح توافق دارند.',
            'Evet. Çoğunluğu cerrahi hastalardan oluşan bir Cochrane derlemesinde düz bacak kaldırma testi duyarlı (birleştirilmiş 0,92) ama özgül değildi (birleştirilmiş 0,28) ve fizik muayene testlerinin çoğu tek başına zayıf performans gösterdi; bulguları birleştirmek daha iyi sonuç verir. Burada birbirinden bağımsız birkaç bulgu tek bir seviyede buluşuyor.',
          ),
        },
        {
          id: 'proves-disc',
          grade: 'poor',
          text: t(
            'The positive straight leg raise proves an L5–S1 disc herniation; that is the diagnosis.',
            'SLR مثبت فتق دیسک L5–S1 را ثابت می‌کند؛ تشخیص همین است.',
            'Pozitif düz bacak kaldırma testi L5–S1 disk hernisini kanıtlar; tanı budur.',
          ),
          feedback: t(
            'Its specificity is low (pooled 0.28 in the Cochrane review): many people without a herniation also test positive, so a positive test cannot prove one. The clinical picture, an S1 radiculopathy, is what guides your care; the structural cause remains a hypothesis.',
            'ویژگی این تست پایین است (۰٫۲۸ در مرور کاکرین): بسیاری از کسانی که فتق دیسک ندارند هم تست مثبت دارند، پس تست مثبت نمی‌تواند فتق را ثابت کند. آنچه درمان شما را هدایت می‌کند تصویر بالینی، یعنی رادیکولوپاتی S1، است؛ علت ساختاری یک فرضیه باقی می‌ماند.',
            'Özgüllüğü düşüktür (Cochrane derlemesinde birleştirilmiş 0,28): hernisi olmayan birçok kişide de test pozitif çıkar, bu yüzden pozitif test herniyi kanıtlayamaz. Bakımınızı yönlendiren klinik tablodur, yani S1 radikülopatisi; yapısal neden bir hipotez olarak kalır.',
          ),
        },
        {
          id: 'crossed-negative',
          grade: 'poor',
          text: t(
            'The crossed straight leg raise is negative, so a nerve root problem is ruled out.',
            'SLR متقاطع منفی است، پس مشکل ریشهٔ عصبی رد می‌شود.',
            'Çapraz düz bacak kaldırma testi negatif, yani sinir kökü sorunu dışlanmıştır.',
          ),
          feedback: t(
            'The crossed test is specific (pooled 0.90) but insensitive (pooled 0.28): when positive it is telling, when negative it rules out very little.',
            'تست متقاطع اختصاصی است (ویژگی تجمیعی ۰٫۹۰) اما حساس نیست (حساسیت تجمیعی ۰٫۲۸): مثبت بودنش معنادار است، اما منفی بودنش تقریباً چیزی را رد نمی‌کند.',
            'Çapraz test özgüldür (birleştirilmiş 0,90) ama duyarlı değildir (birleştirilmiş 0,28): pozitifse anlamlıdır, negatifse çok az şeyi dışlar.',
          ),
        },
        {
          id: 'l4',
          grade: 'poor',
          text: t(
            'An L4 root problem: the pain runs down the back of the leg.',
            'مشکل ریشهٔ L4: درد از پشت پا پایین می‌رود.',
            'L4 kökü sorunu: ağrı bacağın arkasından aşağı iniyor.',
          ),
          feedback: t(
            'L4 would show as weak knee extension or ankle dorsiflexion, a reduced knee reflex and sensory change over the inner shin. His pattern (calf strength, ankle reflex, outer foot) is S1.',
            'درگیری L4 خود را با ضعف اکستنشن زانو یا دورسی‌فلکشن مچ، کاهش رفلکس زانو و تغییر حس در سمت داخلی ساق نشان می‌دهد. الگوی او (قدرت عضلات ساق، رفلکس آشیل، لبهٔ خارجی پا) الگوی S1 است.',
            'L4 tutulumu zayıf diz ekstansiyonu ya da ayak bileği dorsifleksiyonu, azalmış diz refleksi ve bacağın iç yüzünde his değişikliğiyle kendini gösterir. Onun örüntüsü (baldır gücü, Aşil refleksi, ayağın dış kenarı) S1’dir.',
          ),
        },
      ],
      then: t(
        'You explain the findings in plain terms: an irritated nerve root in the low back, with a mild loss of calf strength and of one reflex, which you will follow closely.',
        'یافته‌ها را با زبان ساده توضیح می‌دهید: یک ریشهٔ عصبی تحریک‌شده در پایین کمر، با کاهش خفیف قدرت عضلات ساق و یک رفلکس، که از نزدیک پیگیری خواهید کرد.',
        'Bulguları sade bir dille açıklıyorsunuz: belin alt kısmında tahriş olmuş bir sinir kökü; baldır gücünde ve bir reflekste hafif bir kayıp var ve bunları yakından izleyeceksiniz.',
      ),
    },
    {
      kind: 'choose',
      id: 'stratify',
      prompt: t(
        'He is clearly worried. Which tool helps you match the type and amount of care to him?',
        'آشکارا نگران است. کدام ابزار کمک می‌کند نوع و میزان درمان را با وضعیت او هماهنگ کنید؟',
        'Belli ki endişeli. Hangi araç bakımın türünü ve miktarını ona göre ayarlamanıza yardım eder?',
      ),
      options: [
        {
          id: 'start-back',
          grade: 'best',
          text: t(
            'The STarT Back screening tool, to stratify his risk of persistent disabling pain.',
            'ابزار غربالگری STarT Back، برای طبقه‌بندی خطر دردِ پایدار و ناتوان‌کننده.',
            'Kalıcı ve işlevi kısıtlayan ağrı riskini sınıflamak için STarT Back tarama aracı.',
          ),
          feedback: t(
            'Yes. Prognostic risk stratification sorts people into low, medium and high risk of persistent pain. In the STarT Back trial in primary care, which included people with and without radiculopathy, care matched to the risk group improved disability at 4 and 12 months compared with current best practice. The low back pain guideline lists risk stratification as an option (grade B, for chronic low back pain).',
            'بله. طبقه‌بندی خطر پیش‌آگهی، افراد را در سه گروه خطر کم، متوسط و زیاد برای درد پایدار قرار می‌دهد. در کارآزمایی STarT Back در مراقبت‌های اولیه، که افراد با و بدون رادیکولوپاتی را در بر می‌گرفت، درمانِ متناسب با گروه خطر ناتوانی را در ماه‌های ۴ و ۱۲ بیش از بهترین روال رایج بهبود داد. راهنمای کمردرد طبقه‌بندی خطر را گزینه‌ای قابل استفاده می‌داند (درجهٔ B، برای کمردرد مزمن).',
            'Evet. Prognostik risk sınıflaması kişileri kalıcı ağrı açısından düşük, orta ve yüksek risk gruplarına ayırır. Birinci basamakta yapılan ve radikülopatisi olan ve olmayan kişileri kapsayan STarT Back çalışmasında risk grubuna göre ayarlanan bakım, 4. ve 12. aylarda işlev kısıtlılığını mevcut en iyi uygulamadan daha fazla iyileştirdi. Bel ağrısı kılavuzu risk sınıflamasını bir seçenek olarak sayar (B düzeyi, kronik bel ağrısı için).',
          ),
        },
        {
          id: 'mri-prognosis',
          grade: 'poor',
          text: t(
            'An MRI: the size of the herniation will tell you how he will do.',
            'ام‌آرآی: اندازهٔ فتق دیسک نشان می‌دهد وضعیتش چطور پیش می‌رود.',
            'MR: herninin büyüklüğü nasıl seyredeceğini söyler.',
          ),
          feedback: t(
            'Nothing in his assessment calls for imaging now, and imaging is not a risk-stratification tool. STarT Back screens the physical and psychosocial factors that the trial used to match care.',
            'در ارزیابی او چیزی تصویربرداری را در این مرحله لازم نمی‌کند و تصویربرداری ابزار طبقه‌بندی خطر نیست. STarT Back همان عوامل جسمی و روانی‌اجتماعی‌ای را غربال می‌کند که کارآزمایی برای تطبیق درمان به کار برد.',
            'Değerlendirmesinde şu anda görüntüleme gerektiren bir şey yok ve görüntüleme bir risk sınıflama aracı değildir. STarT Back, çalışmada bakımı ayarlamak için kullanılan fiziksel ve psikososyal etkenleri tarar.',
          ),
        },
        {
          id: 'odi',
          grade: 'ok',
          text: t('The Oswestry Disability Index.', 'شاخص ناتوانی اوسوستری (ODI).', 'Oswestry Disabilite İndeksi.'),
          feedback: t(
            'A useful outcome measure of disability to repeat over time, but it describes where he is now rather than sorting him into a risk group that points to a pathway of care.',
            'سنجهٔ پیامد مفیدی برای ناتوانی است که می‌شود در طول زمان تکرارش کرد، اما وضعیت فعلی او را توصیف می‌کند و او را در گروه خطری که مسیر درمان را نشان دهد قرار نمی‌دهد.',
            'Zaman içinde tekrarlanabilecek yararlı bir işlev kısıtlılığı ölçüsüdür, ama onu bir bakım yolunu gösteren bir risk grubuna yerleştirmek yerine şu anki durumunu tanımlar.',
          ),
        },
        {
          id: 'gut-feeling',
          grade: 'poor',
          text: t(
            'No tool: experience is enough to judge who will do badly.',
            'هیچ ابزاری؛ تجربه برای تشخیص اینکه چه کسی بد پیش می‌رود کافی است.',
            'Araç gerekmez; kimin kötü seyredeceğini anlamak için deneyim yeterlidir.',
          ),
          feedback: t(
            'In the STarT Back trial, care matched by the tool did better than care allocated by physiotherapists’ clinical judgement alone. A short validated tool also makes your judgement explicit and repeatable.',
            'در کارآزمایی STarT Back، درمانی که با این ابزار تطبیق داده شد از درمانی که فقط بر پایهٔ قضاوت بالینی فیزیوتراپیست‌ها تعیین شده بود نتیجهٔ بهتری داشت. یک ابزار کوتاه و معتبر قضاوت شما را صریح و تکرارپذیر هم می‌کند.',
            'STarT Back çalışmasında araçla ayarlanan bakım, yalnızca fizyoterapistlerin klinik yargısına göre belirlenen bakımdan daha iyi sonuç verdi. Kısa ve geçerli bir araç ayrıca yargınızı açık ve tekrarlanabilir kılar.',
          ),
        },
      ],
      then: t(
        'His STarT Back result is medium risk: the pain has a big physical impact on him and he has some fear about activity, but few other psychosocial warning signs.',
        'نتیجهٔ STarT Back او خطر متوسط است: درد اثر جسمی زیادی بر او دارد و کمی از فعالیت می‌ترسد، اما نشانه‌های هشدار روانی‌اجتماعی دیگر در او کم است.',
        'STarT Back sonucu orta risk: ağrının üzerinde büyük bir fiziksel etkisi var ve aktiviteden biraz korkuyor, ama başka psikososyal uyarı işareti az.',
      ),
    },
    {
      kind: 'choose',
      id: 'mri-request',
      prompt: t(
        'He asks again for an MRI “to see what’s going on”. What do you say?',
        'دوباره ام‌آرآی می‌خواهد «تا ببیند چه خبر است». چه می‌گویید؟',
        'Yine “neler olup bittiğini görmek için” MR istiyor. Ne dersiniz?',
      ),
      options: [
        {
          id: 'explain',
          grade: 'best',
          text: t(
            'Explain that a scan would not change today’s plan, and that it becomes necessary if warning signs of cauda equina syndrome appear or if his strength or reflexes get worse. Tell him exactly what you will recheck at each visit.',
            'توضیح دهید که ام‌آرآی برنامهٔ امروز را تغییر نمی‌دهد و اگر علائم هشدار سندرم دم اسب پیدا شود یا قدرت یا رفلکس‌هایش بدتر شوند، لازم می‌شود. دقیقاً بگویید در هر جلسه چه چیزهایی را دوباره بررسی می‌کنید.',
            'Görüntülemenin bugünkü planı değiştirmeyeceğini; kauda ekuina sendromunun uyarı belirtileri ortaya çıkarsa ya da gücü veya refleksleri kötüleşirse gerekli hâle geleceğini açıklayın. Her seansta neyi yeniden kontrol edeceğinizi tam olarak söyleyin.',
          ),
          feedback: t(
            'Yes. With no features of serious pathology and a mild, stable deficit, the framework’s approach is to start treatment and safety-net; emergency MRI is for suspected cauda equina syndrome, and gross weakness or deteriorating neurology changes the management. Explaining this, rather than simply saying no, also meets his worry.',
            'بله. وقتی نشانه‌ای از آسیب‌شناسی جدی نیست و نقص عصبی خفیف و پایدار است، رویکرد چارچوب پرچم‌های قرمز شروع درمان همراه با هشدارهای ایمنی است؛ ام‌آرآی اورژانسی برای شک به سندرم دم اسب است و ضعف شدید یا بدتر شدن یافته‌های عصبی مدیریت را تغییر می‌دهد. توضیح دادن این‌ها، به‌جای یک «نه» ساده، به نگرانی او هم پاسخ می‌دهد.',
            'Evet. Ciddi bir patolojiyi düşündüren özellik yoksa ve nörolojik kayıp hafif ve sabitse, çerçevenin yaklaşımı tedaviye başlamak ve güvenlik ağı kurmaktır; acil MR kauda ekuina sendromu şüphesi içindir, belirgin güçsüzlük ya da kötüleşen nörolojik tablo ise yönetimi değiştirir. Bunu yalnızca “hayır” demek yerine açıklamak endişesine de yanıt verir.',
          ),
        },
        {
          id: 'scan-to-reassure',
          grade: 'ok',
          text: t(
            'Agree to write to his GP for a scan, so that he can be reassured.',
            'قبول کنید که برای ام‌آرآی به پزشک عمومی‌اش نامه بنویسید تا خیالش راحت شود.',
            'İçi rahatlasın diye aile hekimine görüntüleme için yazmayı kabul edin.',
          ),
          feedback: t(
            'Understandable, but the scan would not change what you do now, and waiting for it can put active treatment on hold. His worry is better met with an explanation, a clear plan and the safety-net.',
            'قابل درک است، اما ام‌آرآی کاری را که اکنون انجام می‌دهید تغییر نمی‌دهد و انتظار برای آن ممکن است درمان فعال را متوقف کند. بهتر است با توضیح، یک برنامهٔ روشن و هشدارهای ایمنی به نگرانی او پاسخ دهید.',
            'Anlaşılır, ama görüntüleme şimdi yaptığınız şeyi değiştirmez ve onu beklemek aktif tedaviyi askıya alabilir. Endişesine açıklama, net bir plan ve güvenlik ağıyla yanıt vermek daha iyidir.',
          ),
        },
        {
          id: 'scans-useless',
          grade: 'poor',
          text: t(
            'Tell him scans are useless for back pain.',
            'به او بگویید ام‌آرآی برای کمردرد بی‌فایده است.',
            'Ona görüntülemenin bel ağrısında işe yaramadığını söyleyin.',
          ),
          feedback: t(
            'Untrue, and dismissive. MRI is the gold standard for confirming cauda equina syndrome and has a place when findings change. The point is when it would change his care.',
            'نادرست و تحقیرآمیز است. ام‌آرآی استاندارد طلایی برای تأیید سندرم دم اسب است و وقتی یافته‌ها تغییر کنند جایگاه خودش را دارد. نکته این است که چه زمانی درمان او را تغییر می‌دهد.',
            'Doğru değil ve küçümseyici. MR kauda ekuina sendromunu doğrulamada altın standarttır ve bulgular değiştiğinde yeri vardır. Önemli olan, bakımını ne zaman değiştireceğidir.',
          ),
        },
        {
          id: 'surgeon',
          grade: 'poor',
          text: t(
            'Refer him to a spinal surgeon now, because he has a neurological deficit.',
            'او را همین حالا به جراح ستون فقرات ارجاع دهید، چون نقص عصبی دارد.',
            'Nörolojik kaybı olduğu için onu hemen bir omurga cerrahına yönlendirin.',
          ),
          feedback: t(
            'His deficit is mild and, so far, stable. The framework ties onward urgency to gross motor weakness (below grade 3/5) or deteriorating neurology, which you will check for at every visit.',
            'نقص عصبی او خفیف و تا اینجا پایدار است. چارچوب پرچم‌های قرمز فوریتِ ارجاع را به ضعف حرکتی شدید (کمتر از ۳ از ۵) یا بدتر شدن یافته‌های عصبی گره می‌زند که در هر جلسه بررسی‌شان می‌کنید.',
            'Nörolojik kaybı hafif ve şimdilik sabit. Çerçeve sevkin aciliyetini belirgin motor güçsüzlüğe (5 üzerinden 3’ün altı) ya da kötüleşen nörolojik tabloya bağlar; bunları her seansta kontrol edeceksiniz.',
          ),
        },
      ],
      then: t(
        'He accepts this, partly because you tell him exactly what you will recheck each time.',
        'می‌پذیرد، تا حدی به این دلیل که دقیقاً به او می‌گویید هر بار چه چیزهایی را دوباره بررسی می‌کنید.',
        'Bunu kabul ediyor; kısmen de her seferinde neyi yeniden kontrol edeceğinizi ona tam olarak söylediğiniz için.',
      ),
    },
    {
      kind: 'multi',
      id: 'plan',
      prompt: t(
        'What goes into his first-phase plan?',
        'چه چیزهایی در برنامهٔ مرحلهٔ اول درمانش قرار می‌گیرد؟',
        'İlk evre planında neler yer alır?',
      ),
      options: [
        {
          id: 'education',
          grade: 'best',
          text: t(
            'Active education: what is going on, the generally favourable course of acute back pain, why moving is safe, and how to keep working with regular breaks from sitting.',
            'آموزش فعال: اینکه چه اتفاقی افتاده، سیر معمولاً مطلوب کمردرد حاد، چرا حرکت کردن بی‌خطر است و چطور با وقفه‌های منظم از نشستن به کار ادامه دهد.',
            'Aktif eğitim: neler olduğu, akut bel ağrısının genellikle olumlu seyri, hareket etmenin neden güvenli olduğu ve oturmaya düzenli aralar vererek nasıl çalışmaya devam edeceği.',
          ),
          feedback: t(
            'Yes. For acute low back pain the guideline favours active, one-to-one education on biopsychosocial factors and self-management over passive materials, and includes counselling on the favourable natural history (grade B). It is also the answer to his fear of bending.',
            'بله. راهنما برای کمردرد حاد، آموزش فعال و چهره‌به‌چهره دربارهٔ عوامل زیستی‌روانی‌اجتماعی و خودمدیریتی را بر مطالب آموزشی منفعل ترجیح می‌دهد و مشاوره دربارهٔ سیر طبیعی مطلوب آن را هم در بر می‌گیرد (درجهٔ B). این جواب ترس او از خم شدن هم هست.',
            'Evet. Kılavuz akut bel ağrısında biyopsikososyal etkenler ve öz yönetim üzerine birebir aktif eğitimi pasif materyallere tercih eder ve olumlu doğal seyir hakkında danışmanlığı da içerir (B düzeyi). Eğilme korkusunun yanıtı da budur.',
          ),
        },
        {
          id: 'trunk-exercise',
          grade: 'best',
          text: t(
            'Exercise: specific trunk muscle activation and trunk strengthening and endurance, dosed to his symptoms.',
            'تمرین: فعال‌سازی اختصاصی عضلات تنه و تمرین قدرتی و استقامتی تنه، با دوزی متناسب با علائمش.',
            'Egzersiz: semptomlarına göre dozlanmış özgül gövde kası aktivasyonu ve gövde kuvvet ve dayanıklılık çalışması.',
          ),
          feedback: t(
            'Yes. For acute low back pain with leg pain, the guideline says these may be used (grade B). Start where his leg symptoms allow and progress.',
            'بله. راهنما برای کمردرد حاد همراه با درد پا می‌گوید از این تمرین‌ها می‌توان استفاده کرد (درجهٔ B). از جایی شروع کنید که علائم پا اجازه می‌دهد و پیش بروید.',
            'Evet. Kılavuz bacak ağrısıyla birlikte akut bel ağrısında bunların kullanılabileceğini belirtir (B düzeyi). Bacak semptomlarının izin verdiği yerden başlayın ve ilerletin.',
          ),
        },
        {
          id: 'joint-mob',
          grade: 'ok',
          text: t(
            'Lumbar joint mobilization as an add-on for pain.',
            'موبیلیزاسیون مفاصل کمری به‌عنوان مکمل برای کاهش درد.',
            'Ağrı için ek olarak lomber eklem mobilizasyonu.',
          ),
          feedback: t(
            'Reasonable as an adjunct: the guideline supports joint mobilization for acute low back pain, and as an option for chronic low back pain with leg pain. It should sit alongside education and exercise, not replace them.',
            'به‌عنوان مکمل منطقی است: راهنما موبیلیزاسیون مفصلی را برای کمردرد حاد توصیه می‌کند و برای کمردرد مزمن همراه با درد پا هم آن را گزینه‌ای قابل استفاده می‌داند. باید در کنار آموزش و تمرین باشد، نه جای آن‌ها.',
            'Ek tedavi olarak makuldür: kılavuz akut bel ağrısında eklem mobilizasyonunu destekler, bacak ağrısıyla birlikte kronik bel ağrısında da bir seçenek olarak sayar. Eğitim ve egzersizin yerine değil, yanında yer almalıdır.',
          ),
        },
        {
          id: 'traction',
          grade: 'poor',
          text: t(
            'Mechanical traction sessions to “open up” the disc space.',
            'جلسه‌های کشش مکانیکی (تراکشن) برای «باز کردن» فضای دیسک.',
            'Disk aralığını “açmak” için mekanik traksiyon seansları.',
          ),
          feedback: t(
            'The guideline advises against mechanical traction for people with back and leg pain: added to other treatments it brought no extra benefit (studied in chronic low back pain with leg pain).',
            'راهنما توصیه می‌کند در افراد دچار کمردرد همراه با درد پا از کشش مکانیکی استفاده نشود: افزودن آن به درمان‌های دیگر سود اضافه‌ای نداشت (در کمردرد مزمن همراه با درد پا بررسی شده است).',
            'Kılavuz bel ve bacak ağrısı olanlarda mekanik traksiyon kullanılmamasını önerir: diğer tedavilere eklendiğinde ek yarar sağlamadı (bacak ağrısıyla birlikte kronik bel ağrısında incelenmiştir).',
          ),
        },
        {
          id: 'bed-rest',
          grade: 'poor',
          text: t('Bed rest until the leg pain settles.', 'استراحت در بستر تا آرام شدن درد پا.', 'Bacak ağrısı geçene kadar yatak istirahati.'),
          feedback: t(
            'This runs against the guideline’s preference for active over passive approaches, and against the message he needs: that moving is safe. It would also feed his belief that activity is dangerous.',
            'این با ترجیح راهنما برای رویکردهای فعال به‌جای منفعل و با پیامی که او لازم دارد، یعنی بی‌خطر بودن حرکت، در تضاد است. باور او را به خطرناک بودن فعالیت هم تقویت می‌کند.',
            'Bu, kılavuzun aktif yaklaşımları pasif olanlara tercih etmesine ve hastanın duyması gereken mesaja, yani hareketin güvenli olduğuna, ters düşer. Aktivitenin tehlikeli olduğu inancını da besler.',
          ),
        },
      ],
      then: t(
        'He leaves with three exercises, a plan for breaking up his sitting at work, and the safety-net on his phone.',
        'با سه تمرین، برنامه‌ای برای شکستن زمان‌های طولانی نشستن سر کار و هشدارهای ایمنی در گوشی‌اش درمانگاه را ترک می‌کند.',
        'Üç egzersiz, işte oturmayı bölmek için bir plan ve telefonunda güvenlik ağı bilgisiyle klinikten ayrılıyor.',
      ),
    },
    {
      kind: 'read',
      id: 'week-3',
      title: t('Three weeks later', 'سه هفته بعد', 'Üç hafta sonra'),
      body: t(
        'He is back at the office, standing up every half hour. Leg pain has dropped to 3/10 and the pins and needles come and go. He now manages 9 heel raises on the left against 12 on the right; the ankle reflex is still reduced. The straight leg raise reaches 60° before calf pain, and the slump still brings on a mild calf ache. Bladder, bowel, saddle and sexual function remain normal. His symptoms have now lasted six weeks.',
        'به دفتر کار برگشته و هر نیم ساعت یک بار بلند می‌شود. درد پا به ۳ از ۱۰ رسیده و گزگز گاه‌به‌گاه می‌آید و می‌رود. حالا روی پای چپ ۹ بار در برابر ۱۲ بار روی پای راست روی پنجه بلند می‌شود؛ رفلکس آشیل هنوز کاهش‌یافته است. SLR تا ۶۰ درجه پیش می‌رود تا درد ساق شروع شود و اسلامپ هنوز درد خفیفی در ساق ایجاد می‌کند. عملکرد مثانه، روده، حس زینی و عملکرد جنسی همچنان طبیعی است. حالا شش هفته از شروع علائمش گذشته است.',
        'Ofise dönmüş, yarım saatte bir ayağa kalkıyor. Bacak ağrısı 10 üzerinden 3’e inmiş, karıncalanma gelip gidiyor. Artık solda 9, sağda 12 kez parmak ucuna kalkabiliyor; Aşil refleksi hâlâ azalmış. Düz bacak kaldırmada baldır ağrısı 60°’de başlıyor, slump testi hâlâ baldırda hafif bir sızı oluşturuyor. Mesane, bağırsak, eyer bölgesi ve cinsel işlev normal kalmaya devam ediyor. Semptomları artık altı haftadır sürüyor.',
      ),
    },
    {
      kind: 'choose',
      id: 'neural',
      prompt: t(
        'His leg pain is easing, but the straight leg raise and slump still provoke calf symptoms. Do you add neural mobilization?',
        'درد پایش کمتر شده، اما SLR و اسلامپ هنوز علائم ساق را تحریک می‌کنند. موبیلیزاسیون عصبی اضافه می‌کنید؟',
        'Bacak ağrısı azalıyor, ama düz bacak kaldırma ve slump hâlâ baldır semptomlarını tetikliyor. Nöral mobilizasyon ekler misiniz?',
      ),
      options: [
        {
          id: 'sliders',
          grade: 'best',
          text: t(
            'Yes: gentle neural mobilization (sliders, which move the nerve without loading it hard) added to his exercise program, watching how the leg responds over the next 24 hours.',
            'بله: موبیلیزاسیون عصبی ملایم (اسلایدرها، که عصب را بدون کشش زیاد حرکت می‌دهند) در کنار برنامهٔ تمرینی‌اش، با زیر نظر گرفتن واکنش پا در ۲۴ ساعت بعد.',
            'Evet: egzersiz programına eklenen nazik nöral mobilizasyon (siniri fazla germeden hareket ettiren kaydırma teknikleri) ve bacağın sonraki 24 saatteki yanıtının izlenmesi.',
          ),
          feedback: t(
            'Reasonable. The guideline says neural mobilization may be used together with other treatments for chronic low back pain with leg pain (grade B); his symptoms have now passed six weeks, the cut-off the guideline uses to separate acute from chronic studies. The evidence is for neural mobilization as an add-on, which is how you are using it.',
            'منطقی است. راهنما می‌گوید در کمردرد مزمن همراه با درد پا می‌توان موبیلیزاسیون عصبی را همراه با درمان‌های دیگر به کار برد (درجهٔ B)؛ علائم او حالا از شش هفته گذشته، یعنی همان مرزی که راهنما برای جدا کردن مطالعات حاد از مزمن به کار برده است. شواهد مربوط به موبیلیزاسیون عصبی به‌عنوان درمان مکمل است و شما هم همین‌طور از آن استفاده می‌کنید.',
            'Makul. Kılavuz, bacak ağrısıyla birlikte kronik bel ağrısında nöral mobilizasyonun diğer tedavilerle birlikte kullanılabileceğini belirtir (B düzeyi); semptomları artık kılavuzun akut çalışmaları kronik olanlardan ayırmak için kullandığı sınır olan altı haftayı geçti. Kanıt nöral mobilizasyonun ek tedavi olarak kullanımına ilişkindir; siz de onu böyle kullanıyorsunuz.',
          ),
        },
        {
          id: 'instead',
          grade: 'poor',
          text: t(
            'Yes, and stop his other exercises so that the nerve work can be the focus.',
            'بله، و تمرین‌های دیگرش را قطع کنید تا تمرکز روی کار با عصب باشد.',
            'Evet, ve sinir çalışmasına odaklanmak için diğer egzersizlerini bıraksın.',
          ),
          feedback: t(
            'The support is for neural mobilization in combination with other treatment, not instead of it. His trunk exercise and activity plan stay.',
            'پشتوانهٔ موبیلیزاسیون عصبی برای استفادهٔ آن همراه با درمان‌های دیگر است، نه به‌جای آن‌ها. تمرین‌های تنه و برنامهٔ فعالیتش باقی می‌مانند.',
            'Destek, nöral mobilizasyonun diğer tedavilerin yerine değil, onlarla birlikte kullanılmasına yöneliktir. Gövde egzersizleri ve aktivite planı devam eder.',
          ),
        },
        {
          id: 'tensioners',
          grade: 'poor',
          text: t(
            'Yes: firm nerve “stretches” held into strong leg pain, to lengthen the nerve.',
            'بله: «کشش‌های» محکم عصب که تا درد شدید پا نگه داشته شوند، برای بلند کردن عصب.',
            'Evet: siniri uzatmak için güçlü bacak ağrısına kadar tutulan sert sinir “germeleri”.',
          ),
          feedback: t(
            'The aim is pain-free movement of an irritable nerve, not stretching it into strong symptoms. Provoking his leg pain hard risks a flare and undermines the confidence you are building.',
            'هدف، حرکت بدون درد یک عصب تحریک‌پذیر است، نه کشیدن آن تا علائم شدید. تحریک شدید درد پا خطر شعله‌ور شدن علائم را دارد و اعتمادی را که می‌سازید سست می‌کند.',
            'Amaç, tahriş olmuş bir sinirin ağrısız hareketidir; onu güçlü semptomlara kadar germek değil. Bacak ağrısını güçlü biçimde tetiklemek alevlenme riski taşır ve inşa ettiğiniz güveni zayıflatır.',
          ),
        },
        {
          id: 'wait',
          grade: 'ok',
          text: t(
            'Not yet: wait until the tension tests are negative.',
            'هنوز نه: صبر کنید تا تست‌های تنش عصبی منفی شوند.',
            'Henüz değil: gerilim testleri negatif olana kadar bekleyin.',
          ),
          feedback: t(
            'Cautious and defensible, but there is no need to wait for negative tests: the guideline supports neural mobilization as an add-on in people with ongoing leg pain like his.',
            'محتاطانه و قابل دفاع است، اما لازم نیست منتظر منفی شدن تست‌ها بمانید: راهنما موبیلیزاسیون عصبی را به‌عنوان درمان مکمل در افرادی مثل او که درد پایشان ادامه دارد مجاز می‌داند.',
            'Temkinli ve savunulabilir, ama testlerin negatifleşmesini beklemeye gerek yok: kılavuz, onunki gibi süren bacak ağrısı olanlarda nöral mobilizasyonu ek tedavi olarak destekler.',
          ),
        },
      ],
      then: t(
        'He adds a seated slider to his routine; over the next fortnight the calf symptoms on slump fade.',
        'یک اسلایدر نشسته به برنامه‌اش اضافه می‌کند؛ طی دو هفتهٔ بعد علائم ساق در تست اسلامپ کم‌رنگ می‌شود.',
        'Rutinine oturarak yapılan bir kaydırma egzersizi ekliyor; sonraki iki haftada slump testindeki baldır semptomları azalıyor.',
      ),
    },
    {
      kind: 'choose',
      id: 'phone-call',
      prompt: t(
        'A week later he phones: after a long drive his back is worse, and now he also feels an ache in the right buttock. What do you do?',
        'یک هفته بعد تلفن می‌زند: بعد از یک رانندگی طولانی کمرش بدتر شده و حالا در باسن راست هم دردی مبهم حس می‌کند. چه می‌کنید؟',
        'Bir hafta sonra telefon ediyor: uzun bir araba yolculuğundan sonra beli kötüleşmiş ve şimdi sağ gluteal bölgede de bir sızı hissediyor. Ne yaparsınız?',
      ),
      options: [
        {
          id: 'same-day',
          grade: 'best',
          text: t(
            'See him the same day: ask again about bladder, bowel, saddle and sexual function, recheck strength, reflexes and sensation in both legs, and decide from what you find.',
            'همان روز او را ببینید: دوباره دربارهٔ مثانه، روده، حس زینی و عملکرد جنسی بپرسید، قدرت، رفلکس‌ها و حس هر دو پا را دوباره بسنجید و بر اساس یافته‌ها تصمیم بگیرید.',
            'Onu aynı gün görün: mesane, bağırsak, eyer bölgesi ve cinsel işlevi yeniden sorun, iki bacakta güç, refleks ve duyuyu yeniden değerlendirin ve bulduklarınıza göre karar verin.',
          ),
          feedback: t(
            'Yes. Symptoms spreading to the other side are one of the features that raise concern, so this calls for prompt reassessment, not reassurance by phone. If any feature of cauda equina syndrome or worsening neurology appears, he goes to the emergency department; if not, you carry on with a refreshed safety-net.',
            'بله. گسترش علائم به سمت دیگر یکی از ویژگی‌هایی است که نگرانی را بالا می‌برد؛ پس ارزیابی دوبارهٔ فوری لازم است، نه دلگرمی تلفنی. اگر هر ویژگی‌ای از سندرم دم اسب یا بدتر شدن یافته‌های عصبی دیده شد، باید به اورژانس برود؛ اگر نه، با هشدارهای ایمنیِ تازه‌شده ادامه می‌دهید.',
            'Evet. Semptomların diğer tarafa yayılması endişeyi artıran özelliklerden biridir; bu, telefonda güvence vermeyi değil, hızlı bir yeniden değerlendirmeyi gerektirir. Kauda ekuina sendromunun herhangi bir özelliği ya da kötüleşen nörolojik tablo varsa acil servise gider; yoksa güvenlik ağını tazeleyerek devam edersiniz.',
          ),
        },
        {
          id: 'phone-reassure',
          grade: 'poor',
          text: t(
            'Reassure him on the phone that flare-ups happen, and keep next week’s appointment.',
            'تلفنی به او اطمینان دهید که شعله‌ور شدن علائم پیش می‌آید و نوبت هفتهٔ بعد را نگه دارید.',
            'Telefonda alevlenmelerin olabileceğini söyleyerek güvence verin ve gelecek haftaki randevuyu koruyun.',
          ),
          feedback: t(
            'A new symptom on the other side is exactly what the safety-net is for. It needs checking, not just reassurance.',
            'علامت تازه در سمت دیگر دقیقاً همان چیزی است که هشدارهای ایمنی برایش داده شده‌اند. باید بررسی شود، نه اینکه فقط به بیمار دلگرمی داده شود.',
            'Diğer taraftaki yeni bir belirti, güvenlik ağının tam da var olma nedenidir. Yalnızca güvence değil, kontrol gerektirir.',
          ),
        },
        {
          id: 'emergency',
          grade: 'ok',
          text: t(
            'Tell him to go straight to the emergency department for an MRI.',
            'بگویید مستقیم برای ام‌آرآی به اورژانس برود.',
            'MR için doğrudan acil servise gitmesini söyleyin.',
          ),
          feedback: t(
            'Safe, but probably more than he needs. Without bladder, bowel, saddle or sexual changes and with no new deficit, the framework’s worked examples handle bilateral pain with reassessment and a safety-net. If he reported any of those changes, this would be the right answer.',
            'ایمن است، اما احتمالاً بیش از نیاز او. بدون تغییر در مثانه، روده، حس زینی یا عملکرد جنسی و بدون نقص عصبی تازه، مثال‌های چارچوب پرچم‌های قرمز درد دوطرفه را با ارزیابی دوباره و هشدارهای ایمنی مدیریت می‌کنند. اگر هر یک از آن تغییرات را گزارش می‌کرد، این جواب درست بود.',
            'Güvenli, ama muhtemelen gerekenden fazla. Mesane, bağırsak, eyer bölgesi ya da cinsel işlevde değişiklik ve yeni bir nörolojik kayıp yoksa, çerçevedeki örnek olgular iki taraflı ağrıyı yeniden değerlendirme ve güvenlik ağıyla yönetir. Bu değişikliklerden birini bildirseydi, doğru cevap bu olurdu.',
          ),
        },
        {
          id: 'push-through',
          grade: 'poor',
          text: t(
            'Advise him to push through with extra exercise to desensitise the back.',
            'توصیه کنید با تمرین بیشتر ادامه دهد تا کمرش حساسیت‌زدایی شود.',
            'Beli duyarsızlaştırmak için ek egzersizle zorlamaya devam etmesini önerin.',
          ),
          feedback: t(
            'Not before you know what has changed. Reassess first.',
            'نه پیش از آنکه بدانید چه چیزی تغییر کرده است. اول ارزیابی دوباره.',
            'Neyin değiştiğini bilmeden olmaz. Önce yeniden değerlendirin.',
          ),
        },
      ],
      then: t(
        'You see him that afternoon. The right-sided ache stays in the buttock, the screen is negative again and the neurological examination is unchanged. You go over the safety-net with him again and adjust his plan for long drives; the flare settles within a few days.',
        'همان بعدازظهر او را می‌بینید. درد سمت راست در باسن می‌ماند و پایین‌تر نمی‌رود، غربالگری دوباره منفی است و معاینهٔ عصبی تغییری نکرده است. هشدارهای ایمنی را دوباره با او مرور می‌کنید و برنامه‌اش را برای رانندگی‌های طولانی تنظیم می‌کنید؛ شعله‌وری علائم ظرف چند روز آرام می‌شود.',
        'Onu o öğleden sonra görüyorsunuz. Sağ taraftaki sızı gluteal bölgede kalıyor, tarama yine negatif ve nörolojik muayene değişmemiş. Güvenlik ağını onunla yeniden gözden geçiriyor ve uzun yolculuklar için planını düzenliyorsunuz; alevlenme birkaç günde yatışıyor.',
      ),
    },
    {
      kind: 'read',
      id: 'outcome',
      title: t('Ten weeks from the start', 'ده هفته پس از شروع', 'Başlangıçtan on hafta sonra'),
      body: t(
        'Leg pain is occasional and mild; he does 11 heel raises on the left and 12 on the right. The ankle reflex is still slightly reduced; you note it as his new baseline. He works full days, walks most evenings and keeps two of his exercises as a routine. You discharge him with a written plan for flare-ups and the safety-net he now knows by heart.',
        'درد پا گاه‌به‌گاه و خفیف است؛ روی پای چپ ۱۱ بار و روی پای راست ۱۲ بار روی پنجه بلند می‌شود. رفلکس آشیل هنوز کمی کاهش‌یافته است و آن را خط پایهٔ تازهٔ او ثبت می‌کنید. تمام‌وقت کار می‌کند، بیشتر عصرها پیاده‌روی می‌کند و دو تا از تمرین‌هایش را به‌صورت روتین ادامه می‌دهد. او را با یک برنامهٔ مکتوب برای شعله‌ور شدن علائم و هشدارهای ایمنی‌ای که حالا از بر است ترخیص می‌کنید.',
        'Bacak ağrısı ara sıra ve hafif; solda 11, sağda 12 kez parmak ucuna kalkabiliyor. Aşil refleksi hâlâ hafifçe azalmış; bunu yeni başlangıç değeri olarak kaydediyorsunuz. Tam gün çalışıyor, çoğu akşam yürüyor ve egzersizlerinden ikisini rutin olarak sürdürüyor. Alevlenmeler için yazılı bir plan ve artık ezbere bildiği güvenlik ağıyla onu taburcu ediyorsunuz.',
      ),
    },
  ],
  takeaways: {
    en: [
      'Ask everyone with back and leg pain about bladder, bowel, saddle sensation and sexual function, and safety-net them in plain words and in writing; repeat the screen when symptoms change.',
      'Read neural tension tests together with the neurological examination: the straight leg raise is sensitive but not specific, the crossed test the reverse, and no single test means much alone.',
      'A matching pattern of strength, reflex and sensory findings localises the root; gross weakness or worsening neurology changes the urgency.',
      'Stratify risk (for example with STarT Back) and match the type and amount of care to it.',
      'Lead with active education and exercise; add joint or neural mobilization as adjuncts; leave out traction and bed rest.',
    ],
    fa: [
      'از هر بیمار دچار کمردرد و درد پا دربارهٔ مثانه، روده، حس زینی و عملکرد جنسی بپرسید و هشدارهای ایمنی را با زبان ساده و مکتوب به او بدهید؛ هر وقت علائم تغییر کرد، غربالگری را تکرار کنید.',
      'تست‌های تنش عصبی را همراه با معاینهٔ عصبی تفسیر کنید: SLR حساس است اما اختصاصی نیست، SLR متقاطع برعکس، و هیچ تستی به‌تنهایی معنای زیادی ندارد.',
      'الگوی همخوان قدرت، رفلکس و حس، ریشهٔ درگیر را مشخص می‌کند؛ ضعف شدید یا بدتر شدن یافته‌های عصبی فوریت را تغییر می‌دهد.',
      'خطر را طبقه‌بندی کنید (مثلاً با STarT Back) و نوع و میزان درمان را با آن هماهنگ کنید.',
      'آموزش فعال و تمرین را در صدر قرار دهید؛ موبیلیزاسیون مفصلی یا عصبی را به‌عنوان مکمل اضافه کنید؛ تراکشن و استراحت در بستر را کنار بگذارید.',
    ],
    tr: [
      'Bel ve bacak ağrısı olan herkese mesane, bağırsak, eyer bölgesi duyusu ve cinsel işlevi sorun; güvenlik ağını sade bir dille ve yazılı olarak kurun; semptomlar değişince taramayı tekrarlayın.',
      'Nöral gerilim testlerini nörolojik muayeneyle birlikte yorumlayın: düz bacak kaldırma duyarlıdır ama özgül değildir, çapraz test bunun tersidir; tek bir test tek başına pek bir şey söylemez.',
      'Güç, refleks ve duyu bulgularının uyumlu örüntüsü kökü gösterir; belirgin güçsüzlük ya da kötüleşen nörolojik tablo aciliyeti değiştirir.',
      'Riski sınıflayın (örneğin STarT Back ile) ve bakımın türünü ve miktarını buna göre ayarlayın.',
      'Önce aktif eğitim ve egzersiz; eklem ya da nöral mobilizasyonu ek olarak kullanın; traksiyonu ve yatak istirahatini dışarıda bırakın.',
    ],
  },
  sources: [GEORGE_2021, FINUCANE_2020, VANDERWINDT_2010, HILL_2011],
};

/* ------------------------------------------------------------------ C. patellofemoral pain */

const PATELLOFEMORAL: CaseStudy = {
  id: 'patellofemoral-pain-runner',
  title: t('Knee pain on the way to a half-marathon', 'زانودرد در مسیر نیمه‌ماراتن', 'Yarı maraton yolunda diz ağrısı'),
  summary: t(
    'Patellofemoral pain: a diagnosis made once other causes are excluded, the two tests that help, hip and knee exercise, load management, and what to tell a runner about the future.',
    'درد پاتلوفمورال: تشخیصی که پس از کنار گذاشتن علت‌های دیگر گذاشته می‌شود، دو تستی که کمک می‌کنند، تمرین هیپ و زانو، مدیریت بار و آنچه باید دربارهٔ آینده به یک دونده گفت.',
    'Patellofemoral ağrı: diğer nedenler dışlandıktan sonra konan tanı, işe yarayan iki test, kalça ve diz egzersizi, yük yönetimi ve bir koşucuya gelecek hakkında söylenecekler.',
  ),
  region: 'knee',
  minutes: 15,
  presentation: t(
    'A 21-year-old woman, a university student, started running a year ago and has signed up for her first half-marathon. Over the past two months she has developed an ache at the front of her right knee that now cuts her runs short. She has had no injury.',
    'زنی ۲۱ ساله، دانشجو، که یک سال پیش دویدن را شروع کرده و برای نخستین نیمه‌ماراتنش ثبت‌نام کرده است. در دو ماه گذشته دردی مبهم در جلوی زانوی راستش پیدا شده که حالا دویدن‌هایش را نیمه‌کاره می‌گذارد. آسیب مشخصی نداشته است.',
    'Bir yıl önce koşmaya başlayan ve ilk yarı maratonuna kaydolan 21 yaşında bir üniversite öğrencisi kadın. Son iki ayda sağ dizinin önünde, artık koşularını yarıda kesmesine yol açan bir sızı gelişmiş. Herhangi bir yaralanma geçirmemiş.',
  ),
  steps: [
    {
      kind: 'read',
      id: 'story',
      title: t('The story', 'شرح حال', 'Öykü'),
      body: t(
        'Ten weeks ago she started an online plan that took her from about 15 km a week to 35 km within a month, with hill repeats twice a week. The pain came on gradually: first after long runs, now from about the fifth kilometre. Asked where it hurts, she circles the front of the knee, around and behind the kneecap, with her whole hand rather than pointing with one finger. Going down stairs, squatting to reach low shelves and sitting through long lectures with her knees bent all bring it on. She has had no swelling, locking or giving way, no pain at night, and no hip, groin or back pain. She is otherwise healthy.',
        'ده هفته پیش برنامه‌ای اینترنتی را شروع کرد که در عرض یک ماه دویدنش را از حدود ۱۵ کیلومتر در هفته به ۳۵ کیلومتر رساند، با دو جلسه دویدن تکراری در سربالایی در هفته. درد کم‌کم شروع شد: اول بعد از دویدن‌های طولانی، حالا از حدود کیلومتر پنجم. وقتی می‌پرسید کجا درد می‌کند، به‌جای اشاره با یک انگشت، با تمام کف دست جلوی زانو، اطراف و پشت کشکک، را نشان می‌دهد. پایین آمدن از پله، چمباتمه زدن برای برداشتن چیزی از قفسهٔ پایین و نشستن طولانی سر کلاس با زانوی خم همه دردش را می‌آورند. هیچ تورم، قفل شدن یا خالی کردن زانو، درد شبانه، یا درد هیپ، کشاله یا کمر نداشته است. جز این سالم است.',
        'On hafta önce, bir ay içinde haftalık koşusunu yaklaşık 15 km’den 35 km’ye çıkaran ve haftada iki kez yokuş tekrarları içeren internetteki bir programa başladı. Ağrı yavaş yavaş başladı: önce uzun koşulardan sonra, şimdi yaklaşık beşinci kilometreden itibaren. Nereyi ağrıdığı sorulduğunda tek parmakla göstermek yerine bütün eliyle dizin önünü, diz kapağının çevresini ve arkasını gösteriyor. Merdiven inmek, alt raflara uzanmak için çömelmek ve uzun derslerde dizleri bükülü oturmak ağrıyı başlatıyor. Şişlik, kilitlenme ya da boşalma, gece ağrısı, kalça, kasık ya da bel ağrısı olmamış. Bunun dışında sağlıklı.',
      ),
    },
    {
      kind: 'multi',
      id: 'exclude',
      prompt: t(
        'Patellofemoral pain is diagnosed once other causes are excluded. Which questions or checks help you do that?',
        'درد پاتلوفمورال پس از کنار گذاشتن علت‌های دیگر تشخیص داده می‌شود. کدام سؤال‌ها یا بررسی‌ها به این کار کمک می‌کنند؟',
        'Patellofemoral ağrı tanısı diğer nedenler dışlandıktan sonra konur. Hangi sorular ya da kontroller bunu yapmanıza yardım eder?',
      ),
      options: [
        {
          id: 'tibiofemoral',
          grade: 'best',
          text: t(
            'Ask about swelling, locking, catching and giving way, and examine the tibiofemoral joint.',
            'دربارهٔ تورم، قفل شدن، گیر کردن و خالی کردن زانو بپرسید و مفصل تیبیوفمورال را معاینه کنید.',
            'Şişlik, kilitlenme, takılma ve boşalmayı sorun ve tibiofemoral eklemi muayene edin.',
          ),
          feedback: t(
            'Yes. The guideline’s criteria require excluding other causes of anterior knee pain, tibiofemoral problems included. Her history has none of these features, but examine the joint anyway.',
            'بله. معیارهای راهنما کنار گذاشتن علت‌های دیگر درد قدامی زانو، از جمله مشکلات تیبیوفمورال، را لازم می‌دانند. شرح حال او هیچ‌یک از این ویژگی‌ها را ندارد، اما مفصل را به هر حال معاینه کنید.',
            'Evet. Kılavuzun ölçütleri tibiofemoral sorunlar dahil ön diz ağrısının diğer nedenlerinin dışlanmasını gerektirir. Öyküsünde bu özelliklerin hiçbiri yok, ama eklemi yine de muayene edin.',
          ),
        },
        {
          id: 'location',
          grade: 'best',
          text: t(
            'Pin down where it hurts: the patellar tendon below the kneecap, the tibial tubercle, the outside of the knee, or around and behind the kneecap.',
            'محل درد را دقیق مشخص کنید: تاندون پاتلار زیر کشکک، برجستگی تیبیا، سمت خارجی زانو، یا اطراف و پشت کشکک.',
            'Ağrının yerini netleştirin: diz kapağının altındaki patellar tendon, tibial tüberkül, dizin dış yanı ya da diz kapağının çevresi ve arkası.',
          ),
          feedback: t(
            'Yes. Patellar tendinopathy, apophysitis (Osgood–Schlatter or Sinding-Larsen–Johansson in younger patients) and iliotibial band syndrome, which typically affects runners and hurts on the outside of the knee, are among the conditions to separate from PFP.',
            'بله. تاندینوپاتی پاتلار، آپوفیزیت (اسگود شلاتر یا سیندینگ لارسن یوهانسون در افراد کم‌سن‌تر) و سندرم نوار ایلیوتیبیال، که معمولاً دونده‌ها را درگیر می‌کند و در سمت خارجی زانو درد می‌دهد، از جمله شرایطی هستند که باید از درد پاتلوفمورال جدا شوند.',
            'Evet. Patellar tendinopati, apofizit (daha gençlerde Osgood–Schlatter ya da Sinding-Larsen–Johansson) ve genellikle koşucuları etkileyen ve dizin dış yanında ağrı yapan iliotibial bant sendromu, patellofemoral ağrıdan ayrılması gereken durumlar arasındadır.',
          ),
        },
        {
          id: 'hip-spine',
          grade: 'best',
          text: t(
            'Check the hip and lumbar spine, and ask about pain at rest or at night and about her general health.',
            'هیپ و ستون فقرات کمری را بررسی کنید و دربارهٔ درد در حال استراحت یا شب و سلامت عمومی‌اش بپرسید.',
            'Kalçayı ve lomber omurgayı kontrol edin; istirahatte ya da gece ağrıyı ve genel sağlık durumunu sorun.',
          ),
          feedback: t(
            'Yes. Hip and lumbar spine problems can refer pain to the knee, and conditions such as tumours or joint infection belong to the medical screen. Pain unrelated to load, or general symptoms, would change your path.',
            'بله. مشکلات هیپ و ستون فقرات کمری می‌توانند درد را به زانو ارجاع دهند و شرایطی مثل تومور یا عفونت مفصل جزو غربالگری پزشکی‌اند. دردی که به بار ربطی ندارد، یا علائم عمومی، مسیر شما را تغییر می‌دهد.',
            'Evet. Kalça ve lomber omurga sorunları ağrıyı dize yansıtabilir; tümör ya da eklem enfeksiyonu gibi durumlar tıbbi taramanın konusudur. Yükle ilişkisi olmayan ağrı ya da genel belirtiler yolunuzu değiştirir.',
          ),
        },
        {
          id: 'q-angle',
          grade: 'poor',
          text: t(
            'Measure her Q angle: a large one would explain the pain.',
            'زاویهٔ Q را اندازه بگیرید: اگر بزرگ باشد درد را توضیح می‌دهد.',
            'Q açısını ölçün: büyükse ağrıyı açıklar.',
          ),
          feedback: t(
            'No. In the guideline’s review of risk factors, the Q angle and static and dynamic knee valgus did not predict who develops PFP. It does not help exclude other causes either.',
            'نه. در مرور عوامل خطر در راهنما، زاویهٔ Q و والگوس ایستا و پویای زانو پیش‌بینی نکردند چه کسی دچار درد پاتلوفمورال می‌شود. به کنار گذاشتن علت‌های دیگر هم کمکی نمی‌کند.',
            'Hayır. Kılavuzun risk etkenleri incelemesinde Q açısı ile statik ve dinamik diz valgusu kimde patellofemoral ağrı gelişeceğini öngörmedi. Diğer nedenleri dışlamaya da yardım etmez.',
          ),
        },
      ],
      then: t(
        'Her answers keep pointing the same way: diffuse pain around and behind the kneecap, brought on by loading the bent knee, with nothing to suggest another source.',
        'پاسخ‌هایش همه در یک جهت‌اند: درد منتشر اطراف و پشت کشکک که با بارگذاری زانوی خم ایجاد می‌شود، بی‌آنکه چیزی منشأ دیگری را مطرح کند.',
        'Yanıtları hep aynı yönü gösteriyor: bükülü dize yük binince ortaya çıkan, diz kapağının çevresinde ve arkasında yaygın ağrı; başka bir kaynağı düşündüren bir şey yok.',
      ),
    },
    {
      kind: 'multi',
      id: 'tests',
      prompt: t(
        'Which examination findings are worth your time for the diagnosis itself?',
        'برای خودِ تشخیص، کدام یافته‌های معاینه ارزش وقت گذاشتن دارند؟',
        'Tanının kendisi için hangi muayene bulguları zamanınıza değer?',
      ),
      options: [
        {
          id: 'squat',
          grade: 'best',
          text: t(
            'Whether squatting (and stairs or a step-down) reproduces her pain around or behind the kneecap.',
            'اینکه آیا اسکات (و پله یا پایین آمدن از پله) درد اطراف یا پشت کشکک را بازتولید می‌کند.',
            'Çömelmenin (ve merdivenin ya da basamaktan inmenin) diz kapağı çevresindeki ya da arkasındaki ağrısını ortaya çıkarıp çıkarmadığı.',
          ),
          feedback: t(
            'Yes. This is the guideline’s strongest diagnostic recommendation (grade A). Pain on squatting has the best sensitivity of the clinical tests (positive likelihood ratio 1.8, negative 0.2), so a pain-free squat makes PFP unlikely.',
            'بله. این قوی‌ترین توصیهٔ تشخیصی راهنماست (درجهٔ A). درد هنگام اسکات بهترین حساسیت را در میان تست‌های بالینی دارد (نسبت درست‌نمایی مثبت ۱٫۸ و منفی ۰٫۲)؛ پس اسکات بدون درد، درد پاتلوفمورال را بعید می‌کند.',
            'Evet. Bu, kılavuzun en güçlü tanısal önerisidir (A düzeyi). Çömelmede ağrı klinik testler arasında en iyi duyarlılığa sahiptir (pozitif olabilirlik oranı 1,8, negatif 0,2); bu yüzden ağrısız bir çömelme patellofemoral ağrıyı olası dışı kılar.',
          ),
        },
        {
          id: 'tilt',
          grade: 'best',
          text: t(
            'The patellar tilt test, looking for hypomobility.',
            'تست تیلت کشکک، برای یافتن کاهش تحرک.',
            'Hipomobilite açısından patellar tilt testi.',
          ),
          feedback: t(
            'Yes, as support. A stiff, hypomobile tilt is fairly specific (positive likelihood ratio 5.4) and can support the diagnosis (grade C), but a normal tilt does little to rule PFP out (negative likelihood ratio 0.6).',
            'بله، به‌عنوان یافتهٔ حمایتی. کاهش تحرک در تست تیلت نسبتاً اختصاصی است (نسبت درست‌نمایی مثبت ۵٫۴) و می‌تواند تشخیص را تقویت کند (درجهٔ C)، اما تیلت طبیعی درد پاتلوفمورال را چندان رد نمی‌کند (نسبت درست‌نمایی منفی ۰٫۶).',
            'Evet, destekleyici olarak. Hipomobil bir tilt oldukça özgüldür (pozitif olabilirlik oranı 5,4) ve tanıyı destekleyebilir (C düzeyi), ama normal bir tilt patellofemoral ağrıyı dışlamaya pek yaramaz (negatif olabilirlik oranı 0,6).',
          ),
        },
        {
          id: 'clarke',
          grade: 'poor',
          text: t(
            'Clarke’s sign (patellar grind under a quadriceps contraction).',
            'علامت کلارک (فشار بر کشکک همزمان با انقباض چهارسر).',
            'Clarke işareti (kuadriseps kasılırken patellanın sıkıştırılması).',
          ),
          feedback: t(
            'The guideline does not recommend it. The review it relies on found that most clinical tests for PFP have poor diagnostic accuracy; only pain on squatting and patellar tilt hypomobility earn a place.',
            'راهنما آن را توصیه نمی‌کند. مروری که راهنما بر آن تکیه دارد نشان داد بیشتر تست‌های بالینی درد پاتلوفمورال دقت تشخیصی ضعیفی دارند؛ فقط درد هنگام اسکات و کاهش تحرک در تست تیلت جایگاهی دارند.',
            'Kılavuz bunu önermez. Dayandığı derleme, patellofemoral ağrı için klinik testlerin çoğunun tanısal doğruluğunun zayıf olduğunu gösterdi; yalnızca çömelmede ağrı ve patellar tilt hipomobilitesi yer bulur.',
          ),
        },
        {
          id: 'cluster',
          grade: 'poor',
          text: t(
            'A cluster of five special tests, to be more certain.',
            'مجموعه‌ای از پنج تست ویژه، برای اطمینان بیشتر.',
            'Daha emin olmak için beş özel testten oluşan bir küme.',
          ),
          feedback: t(
            'In the evidence the guideline reviewed, clusters of tests were no more accurate than single tests. More tests do not mean more certainty.',
            'در شواهدی که راهنما مرور کرده، مجموعه‌ای از تست‌ها دقیق‌تر از تست‌های تکی نبودند. تست بیشتر به معنای اطمینان بیشتر نیست.',
            'Kılavuzun incelediği kanıtlarda test kümeleri tek testlerden daha doğru değildi. Daha çok test daha çok kesinlik demek değildir.',
          ),
        },
        {
          id: 'mri',
          grade: 'poor',
          text: t(
            'An MRI of the knee to look at the cartilage.',
            'ام‌آرآی زانو برای دیدن غضروف.',
            'Kıkırdağa bakmak için diz MR’ı.',
          ),
          feedback: t(
            'The diagnosis rests on signs and symptoms once other conditions are excluded. Structural findings such as cartilage softening are poorly related to symptoms in PFP, so imaging adds little here.',
            'تشخیص پس از کنار گذاشتن شرایط دیگر بر علائم و نشانه‌ها استوار است. یافته‌های ساختاری مثل نرم شدن غضروف ارتباط ضعیفی با علائم درد پاتلوفمورال دارند؛ پس تصویربرداری اینجا چیز زیادی اضافه نمی‌کند.',
            'Tanı, diğer durumlar dışlandıktan sonra belirti ve bulgulara dayanır. Kıkırdak yumuşaması gibi yapısal bulgular patellofemoral ağrıda semptomlarla zayıf ilişkilidir; bu yüzden görüntüleme burada pek bir şey katmaz.',
          ),
        },
      ],
    },
    {
      kind: 'read',
      id: 'findings',
      title: t('What you find', 'یافته‌های معاینه', 'Muayene bulguları'),
      body: t(
        'No effusion; full, pain-free knee range; tibiofemoral, meniscal and ligament tests are unremarkable. The patellar tendon, tibial tubercle and iliotibial band are not tender. Hip range is full and pain-free, and the lumbar screen is clear. A double-leg squat reproduces her pain around the kneecap from about halfway down, and so does a step-down from a 20 cm step. On a single-leg squat the right knee drifts inwards and the left side of the pelvis drops. The patellar tilt test is normal. Measured with a handheld dynamometer, hip abduction and extension are clearly weaker on the right, and so is knee extension. Standing, both feet look more pronated than usual, with a marked navicular drop. Her Anterior Knee Pain Scale (AKPS) score is 64/100.',
        'افیوژن ندارد؛ دامنهٔ حرکتی زانو کامل و بدون درد است؛ تست‌های تیبیوفمورال، منیسک و لیگامان‌ها نکتهٔ خاصی ندارند. تاندون پاتلار، برجستگی تیبیا و نوار ایلیوتیبیال به لمس حساس نیستند. دامنهٔ حرکتی هیپ کامل و بدون درد است و غربالگری کمر طبیعی است. اسکات دوپا از حدود نیمهٔ راه درد اطراف کشکک را بازتولید می‌کند و پایین آمدن از یک پلهٔ ۲۰ سانتی‌متری هم همین‌طور. در اسکات تک‌پا زانوی راست به داخل می‌رود و سمت چپ لگن پایین می‌افتد. تست تیلت کشکک طبیعی است. با دینامومتر دستی، ابداکشن و اکستنشن هیپ در سمت راست آشکارا ضعیف‌ترند و اکستنشن زانو هم همین‌طور. در حالت ایستاده هر دو پا بیش از معمول در پرونیشن به نظر می‌رسند و افت ناویکولار چشمگیر است. نمرهٔ مقیاس درد قدامی زانو (AKPS) او ۶۴ از ۱۰۰ است.',
        'Efüzyon yok; diz hareket açıklığı tam ve ağrısız; tibiofemoral, menisküs ve bağ testleri olağan. Patellar tendon, tibial tüberkül ve iliotibial bant hassas değil. Kalça hareket açıklığı tam ve ağrısız, lomber tarama temiz. Çift ayak çömelme yaklaşık yarı yoldan itibaren diz kapağı çevresindeki ağrısını ortaya çıkarıyor; 20 cm’lik bir basamaktan inmek de öyle. Tek ayak çömelmede sağ diz içe kayıyor ve pelvisin sol tarafı düşüyor. Patellar tilt testi normal. El dinamometresiyle ölçüldüğünde sağda kalça abdüksiyonu ve ekstansiyonu belirgin biçimde daha zayıf; diz ekstansiyonu da öyle. Ayakta her iki ayak olağandan daha fazla pronasyonda görünüyor, naviküler düşme belirgin. Anterior Diz Ağrısı Ölçeği (AKPS) puanı 100 üzerinden 64.',
      ),
    },
    {
      kind: 'choose',
      id: 'diagnosis',
      prompt: t('What is your working diagnosis?', 'تشخیص کاری شما چیست؟', 'Çalışma tanınız nedir?'),
      options: [
        {
          id: 'pfp',
          grade: 'best',
          text: t(
            'Patellofemoral pain: pain around and behind the kneecap, reproduced by squatting and stairs, with other causes excluded; a clinical diagnosis that needs no imaging.',
            'درد پاتلوفمورال: درد اطراف و پشت کشکک که با اسکات و پله بازتولید می‌شود و علت‌های دیگر کنار گذاشته شده‌اند؛ تشخیصی بالینی که به تصویربرداری نیاز ندارد.',
            'Patellofemoral ağrı: çömelme ve merdivenle ortaya çıkan, diz kapağı çevresinde ve arkasında ağrı; diğer nedenler dışlanmış; görüntüleme gerektirmeyen klinik bir tanı.',
          ),
          feedback: t(
            'Yes. These are the guideline’s three criteria: retropatellar or peripatellar pain, its reproduction with activities that load the bent knee, and exclusion of other causes (grade B). The normal tilt test does not count against it; a negative tilt rules out little.',
            'بله. این‌ها همان سه معیار راهنما هستند: درد پشت یا اطراف کشکک، بازتولید آن با فعالیت‌هایی که زانوی خم را بارگذاری می‌کنند، و کنار گذاشتن علت‌های دیگر (درجهٔ B). طبیعی بودن تست تیلت دلیلی علیه این تشخیص نیست؛ تیلت منفی چیز زیادی را رد نمی‌کند.',
            'Evet. Bunlar kılavuzun üç ölçütüdür: retropatellar ya da peripatellar ağrı, bükülü dize yük bindiren aktivitelerle ağrının ortaya çıkması ve diğer nedenlerin dışlanması (B düzeyi). Normal tilt testi tanıya karşı bir kanıt değildir; negatif tilt pek az şeyi dışlar.',
          ),
        },
        {
          id: 'chondromalacia',
          grade: 'poor',
          text: t(
            'Chondromalacia patellae; refer her for an MRI to confirm cartilage damage.',
            'کندرومالاسی کشکک؛ برای تأیید آسیب غضروف او را برای ام‌آرآی ارجاع دهید.',
            'Kondromalazi patella; kıkırdak hasarını doğrulamak için MR’a yönlendirin.',
          ),
          feedback: t(
            'Cartilage changes are poorly related to symptoms in PFP, and the guideline makes the diagnosis clinically. The label also suggests damage that her findings do not show.',
            'تغییرات غضروف ارتباط ضعیفی با علائم درد پاتلوفمورال دارند و راهنما تشخیص را بالینی می‌گذارد. این برچسب همچنین آسیبی را القا می‌کند که یافته‌های او نشان نمی‌دهند.',
            'Kıkırdak değişiklikleri patellofemoral ağrıda semptomlarla zayıf ilişkilidir ve kılavuz tanıyı klinik olarak koyar. Bu etiket ayrıca bulgularının göstermediği bir hasarı ima eder.',
          ),
        },
        {
          id: 'tendinopathy',
          grade: 'poor',
          text: t('Patellar tendinopathy.', 'تاندینوپاتی پاتلار.', 'Patellar tendinopati.'),
          feedback: t(
            'Her pain is around and behind the kneecap, not at the tendon, and the tendon is not tender.',
            'درد او اطراف و پشت کشکک است، نه روی تاندون، و تاندون به لمس حساس نیست.',
            'Ağrısı tendonda değil, diz kapağının çevresinde ve arkasında; tendon da hassas değil.',
          ),
        },
        {
          id: 'itbs',
          grade: 'poor',
          text: t('Iliotibial band syndrome.', 'سندرم نوار ایلیوتیبیال.', 'İliotibial bant sendromu.'),
          feedback: t(
            'That typically gives pain on the outside of the knee in runners; her pain is around the kneecap and the band is not tender.',
            'این سندرم معمولاً در دونده‌ها درد سمت خارجی زانو می‌دهد؛ درد او اطراف کشکک است و نوار ایلیوتیبیال به لمس حساس نیست.',
            'Bu genellikle koşucularda dizin dış yanında ağrı yapar; onun ağrısı diz kapağı çevresinde ve bant hassas değil.',
          ),
        },
      ],
      then: t(
        'You tell her it is patellofemoral pain: a common, load-related pain at the front of the knee that responds to exercise.',
        'به او می‌گویید درد پاتلوفمورال است: دردی شایع و وابسته به بار در جلوی زانو که به تمرین پاسخ می‌دهد.',
        'Ona bunun patellofemoral ağrı olduğunu söylüyorsunuz: dizin önünde sık görülen, yükle ilişkili ve egzersize yanıt veren bir ağrı.',
      ),
    },
    {
      kind: 'multi',
      id: 'targets',
      prompt: t(
        'Which of her findings are worth targeting in treatment?',
        'کدام یافته‌های او ارزش هدف قرار گرفتن در درمان را دارند؟',
        'Bulgularından hangileri tedavide hedeflenmeye değer?',
      ),
      options: [
        {
          id: 'load',
          grade: 'best',
          text: t(
            'The sudden jump in running load (volume more than doubled in a month, plus hills).',
            'جهش ناگهانی در بار دویدن (حجم در یک ماه بیش از دو برابر شده، به‌علاوهٔ سربالایی).',
            'Koşu yükündeki ani artış (bir ayda iki katından fazla artan hacim ve yokuşlar).',
          ),
          feedback: t(
            'Yes. Loading the patellofemoral joint faster than it can recover is the basis of the guideline’s “overuse/overload” subcategory, and load management is part of the education it recommends.',
            'بله. بارگذاری مفصل پاتلوفمورال با سرعتی بیش از توان بازیابی آن، پایهٔ زیرگروه «استفادهٔ بیش از حد/اضافه‌بار» در راهنماست و مدیریت بار بخشی از آموزشی است که راهنما توصیه می‌کند.',
            'Evet. Patellofemoral ekleme toparlanabileceğinden daha hızlı yük bindirmek, kılavuzun “aşırı kullanım/aşırı yüklenme” alt grubunun temelidir; yük yönetimi de önerdiği eğitimin bir parçasıdır.',
          ),
        },
        {
          id: 'weakness',
          grade: 'best',
          text: t(
            'Weakness of the posterolateral hip muscles and of the quadriceps.',
            'ضعف عضلات خلفی‌خارجی هیپ و عضلهٔ چهارسر.',
            'Posterolateral kalça kaslarında ve kuadrisepste güçsüzlük.',
          ),
          feedback: t(
            'Yes. This fits the “muscle performance deficits” subcategory, which may respond to hip and knee resistance exercise. Low knee extension strength was also among the risk factors for developing PFP.',
            'بله. این با زیرگروه «نقص عملکرد عضلانی» جور است که ممکن است به تمرین مقاومتی هیپ و زانو پاسخ دهد. قدرت کم اکستنشن زانو هم از عوامل خطر ابتلا به درد پاتلوفمورال بود.',
            'Evet. Bu, kalça ve diz direnç egzersizine yanıt verebilen “kas performansı eksikliği” alt grubuna uyar. Düşük diz ekstansiyon gücü de patellofemoral ağrı gelişimi için risk etkenleri arasındaydı.',
          ),
        },
        {
          id: 'valgus',
          grade: 'ok',
          text: t(
            'The knee drifting inwards on the single-leg squat.',
            'به داخل رفتن زانو در اسکات تک‌پا.',
            'Tek ayak çömelmede dizin içe kayması.',
          ),
          feedback: t(
            'Worth noting: it fits the “movement coordination deficits” subcategory, which may respond to movement re-education and gait retraining. But dynamic valgus did not predict who develops PFP, so treat it as one clue, not the cause.',
            'ارزش توجه دارد: با زیرگروه «نقص هماهنگی حرکتی» جور است که ممکن است به بازآموزی حرکت و بازآموزی الگوی دویدن پاسخ دهد. اما والگوس پویا پیش‌بینی نکرد چه کسی دچار درد پاتلوفمورال می‌شود؛ پس آن را یک سرنخ بدانید، نه علت.',
            'Not etmeye değer: hareket yeniden eğitimine ve koşu tekniği eğitimine yanıt verebilen “hareket koordinasyonu eksikliği” alt grubuna uyar. Ama dinamik valgus kimde patellofemoral ağrı gelişeceğini öngörmedi; onu neden değil, bir ipucu olarak görün.',
          ),
        },
        {
          id: 'q-angle-target',
          grade: 'poor',
          text: t('Her Q angle.', 'زاویهٔ Q او.', 'Q açısı.'),
          feedback: t(
            'The Q angle did not predict PFP in the guideline’s review, and it is not a treatment target.',
            'زاویهٔ Q در مرور راهنما درد پاتلوفمورال را پیش‌بینی نکرد و هدف درمان نیست.',
            'Q açısı kılavuzun incelemesinde patellofemoral ağrıyı öngörmedi ve bir tedavi hedefi değildir.',
          ),
        },
        {
          id: 'pronation',
          grade: 'best',
          text: t('Her more pronated feet.', 'پرونیشن بیشتر از معمول پاهایش.', 'Olağandan fazla pronasyondaki ayakları.'),
          feedback: t(
            'Yes, for short-term relief: prefabricated foot orthoses, combined with exercise, are recommended for people with greater-than-normal pronation (grade A).',
            'بله، برای تسکین کوتاه‌مدت: کفی طبی پیش‌ساخته همراه با تمرین برای افرادی که پرونیشن بیش از حد طبیعی دارند توصیه شده است (درجهٔ A).',
            'Evet, kısa vadeli rahatlama için: olağandan fazla pronasyonu olanlarda egzersizle birlikte hazır ayak ortezleri önerilir (A düzeyi).',
          ),
        },
      ],
      then: t(
        'You place her in the overload and muscle performance subcategories, with an element of movement coordination. The guideline’s subcategories rest on expert opinion (grade F), but they help you organise treatment.',
        'او را در زیرگروه‌های اضافه‌بار و نقص عملکرد عضلانی قرار می‌دهید، با بخشی از نقص هماهنگی حرکتی. زیرگروه‌های راهنما بر نظر متخصصان استوارند (درجهٔ F)، اما به سازمان دادن درمان کمک می‌کنند.',
        'Onu aşırı yüklenme ve kas performansı alt gruplarına, biraz da hareket koordinasyonu eksikliğine yerleştiriyorsunuz. Kılavuzun alt grupları uzman görüşüne dayanır (F düzeyi), ama tedaviyi düzenlemenize yardım eder.',
      ),
    },
    {
      kind: 'choose',
      id: 'exercise',
      prompt: t(
        'Which exercise program has the strongest support?',
        'کدام برنامهٔ تمرینی قوی‌ترین پشتوانه را دارد؟',
        'Hangi egzersiz programı en güçlü desteğe sahip?',
      ),
      options: [
        {
          id: 'hip-knee',
          grade: 'best',
          text: t(
            'Combined hip- and knee-targeted exercise: posterolateral hip strengthening plus quadriceps strengthening (weight-bearing, such as squats to a comfortable depth, or non-weight-bearing, such as knee extensions), progressed over the weeks; lean on the hip work early if loading the knee is too painful.',
            'تمرین ترکیبی هیپ و زانو: تقویت عضلات خلفی‌خارجی هیپ به‌علاوهٔ تقویت چهارسر (با تحمل وزن، مثل اسکات تا عمق راحت، یا بدون تحمل وزن، مثل اکستنشن زانو)، با پیشرفت تدریجی در طول هفته‌ها؛ اگر بارگذاری زانو در ابتدا خیلی دردناک است، بیشتر بر تمرین هیپ تکیه کنید.',
            'Kalça ve dize yönelik birleşik egzersiz: posterolateral kalça güçlendirmesiyle birlikte kuadriseps güçlendirmesi (rahat bir derinliğe kadar çömelme gibi yük vererek ya da diz ekstansiyonu gibi yük vermeden), haftalar içinde ilerletilerek; dize yük bindirmek başta çok ağrılıysa kalça çalışmasına ağırlık verin.',
          ),
          feedback: t(
            'Yes. This is a grade A recommendation: combined hip and knee exercise reduces pain and improves function in the short, medium and long term; the hip work should target the posterolateral muscles; and hip-focused work may be preferred in the early stages.',
            'بله. این یک توصیهٔ درجهٔ A است: تمرین ترکیبی هیپ و زانو در کوتاه‌مدت، میان‌مدت و بلندمدت درد را کم و عملکرد را بهتر می‌کند؛ تمرین هیپ باید عضلات خلفی‌خارجی را هدف بگیرد؛ و در مراحل اولیه می‌توان تمرین هیپ را ترجیح داد.',
            'Evet. Bu A düzeyinde bir öneridir: birleşik kalça ve diz egzersizi kısa, orta ve uzun vadede ağrıyı azaltır ve işlevi iyileştirir; kalça çalışması posterolateral kasları hedeflemelidir; erken evrelerde kalçaya odaklanan çalışma tercih edilebilir.',
          ),
        },
        {
          id: 'emg-vmo',
          grade: 'poor',
          text: t(
            'Quadriceps exercises with EMG biofeedback to train the vastus medialis selectively.',
            'تمرین‌های چهارسر همراه با بیوفیدبک EMG برای تمرین انتخابی واستوس مدیالیس.',
            'Vastus medialisi seçici olarak çalıştırmak için EMG biyogeri bildirimiyle kuadriseps egzersizleri.',
          ),
          feedback: t(
            'The guideline advises against EMG biofeedback on vastus medialis activity (grade B), and knee-only programs come second to combined hip and knee exercise.',
            'راهنما توصیه می‌کند از بیوفیدبک EMG بر فعالیت واستوس مدیالیس استفاده نشود (درجهٔ B) و برنامه‌هایی که فقط زانو را هدف می‌گیرند در رتبهٔ بعد از تمرین ترکیبی هیپ و زانو قرار دارند.',
            'Kılavuz vastus medialis aktivitesine yönelik EMG biyogeri bildiriminin kullanılmamasını önerir (B düzeyi); yalnızca dize yönelik programlar birleşik kalça ve diz egzersizinin gerisinde kalır.',
          ),
        },
        {
          id: 'knee-only',
          grade: 'ok',
          text: t(
            'Knee-targeted quadriceps strengthening only.',
            'فقط تقویت چهارسر با تمرین‌های زانو.',
            'Yalnızca dize yönelik kuadriseps güçlendirmesi.',
          ),
          feedback: t(
            'It helps, but the guideline prefers the combination of hip and knee exercise over knee-targeted exercise alone.',
            'کمک می‌کند، اما راهنما ترکیب تمرین هیپ و زانو را بر تمرین زانو به‌تنهایی ترجیح می‌دهد.',
            'Yardımcı olur, ama kılavuz kalça ve diz egzersizinin birleşimini yalnızca dize yönelik egzersize tercih eder.',
          ),
        },
        {
          id: 'stretch-only',
          grade: 'poor',
          text: t('Stretching and foam rolling only.', 'فقط کشش و فوم‌رولر.', 'Yalnızca germe ve köpük rulo.'),
          feedback: t(
            'Stretching can be added to exercise therapy, but on its own it leaves out the strengthening that the evidence rests on.',
            'کشش را می‌توان به تمرین‌درمانی اضافه کرد، اما به‌تنهایی تمرین قدرتی را که شواهد بر آن استوارند کنار می‌گذارد.',
            'Germe egzersiz tedavisine eklenebilir, ama tek başına kanıtların dayandığı güçlendirmeyi dışarıda bırakır.',
          ),
        },
      ],
      then: t(
        'You build a program of side-lying hip abduction, bridging progressions, wall squats to a comfortable depth and seated knee extensions.',
        'برنامه‌ای شامل ابداکشن هیپ در حالت خوابیده به پهلو، پیشرفت‌های تمرین پل (بریج)، اسکات کنار دیوار تا عمق راحت و اکستنشن زانو در حالت نشسته طراحی می‌کنید.',
        'Yan yatışta kalça abdüksiyonu, köprü ilerlemeleri, rahat bir derinliğe kadar duvarda çömelme ve oturarak diz ekstansiyonundan oluşan bir program kuruyorsunuz.',
      ),
    },
    {
      kind: 'multi',
      id: 'adjuncts',
      prompt: t(
        'Which additions to the exercise program are reasonable for her?',
        'کدام افزودنی‌ها به برنامهٔ تمرینی برای او منطقی‌اند؟',
        'Egzersiz programına hangi eklemeler onun için makul?',
      ),
      options: [
        {
          id: 'taping',
          grade: 'best',
          text: t(
            'Tailored patellar taping to ease pain while she exercises.',
            'تیپینگ کشکک متناسب با بیمار برای کاهش درد هنگام تمرین.',
            'Egzersiz sırasında ağrıyı hafifletmek için kişiye uyarlanmış patellar bantlama.',
          ),
          feedback: t(
            'Yes. Taping combined with exercise may give immediate pain relief (grade B); its added benefit seems limited to about the first four weeks.',
            'بله. تیپینگ همراه با تمرین ممکن است درد را فوراً کم کند (درجهٔ B)؛ سود اضافهٔ آن ظاهراً به حدود چهار هفتهٔ اول محدود است.',
            'Evet. Egzersizle birlikte bantlama hemen ağrı azalması sağlayabilir (B düzeyi); ek yararı yaklaşık ilk dört haftayla sınırlı görünür.',
          ),
        },
        {
          id: 'orthoses',
          grade: 'best',
          text: t(
            'Prefabricated foot orthoses, given her pronated feet.',
            'کفی طبی پیش‌ساخته، با توجه به پرونیشن پاهایش.',
            'Pronasyondaki ayakları nedeniyle hazır ayak ortezleri.',
          ),
          feedback: t(
            'Yes. For people with greater-than-normal pronation, the guideline recommends prefabricated orthoses with exercise for short-term pain relief, up to about six weeks (grade A).',
            'بله. راهنما برای افرادی که پرونیشن بیش از حد طبیعی دارند، کفی پیش‌ساخته همراه با تمرین را برای کاهش کوتاه‌مدت درد، تا حدود شش هفته، توصیه می‌کند (درجهٔ A).',
            'Evet. Kılavuz olağandan fazla pronasyonu olanlarda kısa vadeli ağrı azalması için, yaklaşık altı haftaya kadar, egzersizle birlikte hazır ortez önerir (A düzeyi).',
          ),
        },
        {
          id: 'custom',
          grade: 'ok',
          text: t('Custom-made foot orthoses.', 'کفی طبی سفارشی (قالب‌گیری‌شده).', 'Kişiye özel üretilmiş ayak ortezleri.'),
          feedback: t(
            'They may help, but the evidence is insufficient to favour custom over prefabricated orthoses, which are cheaper.',
            'ممکن است کمک کنند، اما شواهد برای ترجیح کفی سفارشی بر کفی پیش‌ساخته، که ارزان‌تر است، کافی نیست.',
            'Yardımcı olabilirler, ama kanıtlar kişiye özel ortezleri daha ucuz olan hazır ortezlere tercih etmek için yetersizdir.',
          ),
        },
        {
          id: 'brace',
          grade: 'poor',
          text: t('A patellar brace or knee sleeve.', 'بریس کشکک یا زانوبند.', 'Patellar breys ya da diz kılıfı.'),
          feedback: t(
            'The guideline advises against patellofemoral braces, sleeves and straps (grade B).',
            'راهنما توصیه می‌کند از بریس، زانوبند و استرپ پاتلوفمورال استفاده نشود (درجهٔ B).',
            'Kılavuz patellofemoral breys, kılıf ve bantların kullanılmamasını önerir (B düzeyi).',
          ),
        },
        {
          id: 'dry-needling',
          grade: 'poor',
          text: t('Dry needling of the quadriceps.', 'درای نیدلینگ عضلهٔ چهارسر.', 'Kuadrisepse kuru iğneleme.'),
          feedback: t(
            'The guideline advises against dry needling for PFP (grade A).',
            'راهنما توصیه می‌کند برای درد پاتلوفمورال از درای نیدلینگ استفاده نشود (درجهٔ A).',
            'Kılavuz patellofemoral ağrıda kuru iğneleme kullanılmamasını önerir (A düzeyi).',
          ),
        },
        {
          id: 'electro',
          grade: 'poor',
          text: t(
            'Therapeutic ultrasound, electrical stimulation or laser.',
            'اولتراسوند درمانی، تحریک الکتریکی یا لیزر.',
            'Terapötik ultrason, elektrik stimülasyonu ya da lazer.',
          ),
          feedback: t(
            'The guideline advises against these biophysical agents for PFP (grade B).',
            'راهنما توصیه می‌کند برای درد پاتلوفمورال از این عوامل بیوفیزیکی استفاده نشود (درجهٔ B).',
            'Kılavuz patellofemoral ağrıda bu biyofiziksel ajanların kullanılmamasını önerir (B düzeyi).',
          ),
        },
      ],
      then: t(
        'You tape her knee for the first sessions and fit simple prefabricated insoles.',
        'در جلسه‌های اول زانویش را تیپ می‌کنید و کفی‌های ساده و پیش‌ساخته برایش تنظیم می‌کنید.',
        'İlk seanslarda dizini bantlıyor ve basit hazır tabanlıklar uyguluyorsunuz.',
      ),
    },
    {
      kind: 'choose',
      id: 'running',
      prompt: t(
        'She asks: “Should I stop running until the pain has gone completely?”',
        'می‌پرسد: «باید تا وقتی درد کاملاً برود دویدن را کنار بگذارم؟»',
        'Soruyor: “Ağrı tamamen geçene kadar koşmayı bırakmalı mıyım?”',
      ),
      options: [
        {
          id: 'modify',
          grade: 'best',
          text: t(
            'No. Cut the load to what her knee tolerates (shorter, flat runs, no hills for now), keep strengthening, and build the running back up gradually as symptoms allow; explain why load matters.',
            'نه. بار را به اندازه‌ای که زانویش تحمل می‌کند کم کنید (دویدن‌های کوتاه‌تر روی زمین صاف، فعلاً بدون سربالایی)، تمرین‌های قدرتی را ادامه دهید و دویدن را به اندازه‌ای که علائم اجازه می‌دهد کم‌کم بیشتر کنید؛ توضیح دهید چرا بار اهمیت دارد.',
            'Hayır. Yükü dizinin tolere ettiği düzeye indirin (daha kısa, düz koşular, şimdilik yokuş yok), güçlendirmeye devam edin ve koşuyu semptomların izin verdiği ölçüde kademeli olarak yeniden artırın; yükün neden önemli olduğunu açıklayın.',
          ),
          feedback: t(
            'Yes. Education on load management is part of the guideline’s recommendations (grade F, expert opinion), and the guideline notes that “educate and wait”, simply avoiding painful activity, does not help most patients. Modified running plus exercise keeps her moving towards her goal.',
            'بله. آموزش مدیریت بار بخشی از توصیه‌های راهنماست (درجهٔ F، نظر متخصصان) و راهنما یادآوری می‌کند که رویکرد «آموزش بده و صبر کن»، یعنی صرفاً پرهیز از فعالیت دردناک، به بیشتر بیماران کمکی نمی‌کند. دویدنِ تعدیل‌شده همراه با تمرین، او را به سمت هدفش پیش می‌برد.',
            'Evet. Yük yönetimi eğitimi kılavuzun önerilerinin bir parçasıdır (F düzeyi, uzman görüşü) ve kılavuz, yalnızca ağrılı aktiviteden kaçınmaktan ibaret “eğit ve bekle” yaklaşımının çoğu hastaya yardımcı olmadığını belirtir. Düzenlenmiş koşu ve egzersiz onu hedefine doğru ilerletir.',
          ),
        },
        {
          id: 'stop',
          grade: 'poor',
          text: t(
            'Yes: stop running and avoid stairs for six weeks, and wait for the pain to settle.',
            'بله: شش هفته دویدن را کنار بگذارد، از پله پرهیز کند و صبر کند تا درد آرام شود.',
            'Evet: altı hafta koşmayı bıraksın, merdivenden kaçınsın ve ağrının geçmesini beklesin.',
          ),
          feedback: t(
            'Rest alone is the “educate and wait” approach, which the guideline says does not work for most patients. PFP is not a self-limiting condition.',
            'استراحت به‌تنهایی همان رویکرد «آموزش بده و صبر کن» است که به گفتهٔ راهنما برای بیشتر بیماران مؤثر نیست. درد پاتلوفمورال بیماری خودمحدودشونده‌ای نیست.',
            'Yalnızca dinlenme, kılavuzun çoğu hastada işe yaramadığını söylediği “eğit ve bekle” yaklaşımıdır. Patellofemoral ağrı kendi kendini sınırlayan bir durum değildir.',
          ),
        },
        {
          id: 'carry-on',
          grade: 'poor',
          text: t(
            'Keep to her plan: pain around the kneecap is harmless.',
            'به برنامه‌اش ادامه دهد: درد اطراف کشکک بی‌خطر است.',
            'Planına devam etsin: diz kapağı çevresindeki ağrı zararsızdır.',
          ),
          feedback: t(
            'Her pain came with a sharp rise in load; keeping that load ignores the most likely driver.',
            'درد او همراه با افزایش تند بار شروع شد؛ ادامهٔ همان بار، محتمل‌ترین عامل را نادیده می‌گیرد.',
            'Ağrısı yükteki keskin bir artışla başladı; o yükü sürdürmek en olası nedeni görmezden gelmektir.',
          ),
        },
        {
          id: 'cycle-only',
          grade: 'ok',
          text: t(
            'Swap all running for cycling until she is pain-free, then restart.',
            'تا بی‌درد شدن، به‌جای دویدن فقط دوچرخه‌سواری کند و بعد دوباره شروع کند.',
            'Ağrısı geçene kadar koşunun tamamını bisikletle değiştirsin, sonra yeniden başlasın.',
          ),
          feedback: t(
            'It keeps her fit, but if her knee tolerates short, flat runs there is no need to stop entirely, and she needs graded running for a half-marathon.',
            'آمادگی‌اش را حفظ می‌کند، اما اگر زانویش دویدن‌های کوتاه روی زمین صاف را تحمل می‌کند، نیازی به قطع کامل نیست؛ و او برای نیمه‌ماراتن به دویدنِ تدریجی نیاز دارد.',
            'Kondisyonunu korur, ama dizi kısa ve düz koşuları tolere ediyorsa tamamen bırakmasına gerek yoktur; yarı maraton için de kademeli koşuya ihtiyacı var.',
          ),
        },
      ],
      then: t(
        'She cuts back to three flat 5 km runs a week and moves her race to the autumn.',
        'دویدنش را به سه بار ۵ کیلومتر روی زمین صاف در هفته کم می‌کند و مسابقه‌اش را به پاییز منتقل می‌کند.',
        'Haftada üç kez düz zeminde 5 km’ye iniyor ve yarışını sonbahara erteliyor.',
      ),
    },
    {
      kind: 'read',
      id: 'six-weeks',
      title: t('Six weeks later', 'شش هفته بعد', 'Altı hafta sonra'),
      body: t(
        'Her AKPS has risen to 82/100. She squats to full depth with only mild discomfort and the step-down is pain-free. Hip abduction strength has improved but is still below the left. Flat 5 km runs are pain-free, but when she tries 8 km the ache returns over the last kilometres. Filmed on the treadmill, she lands heel first with her foot well ahead of her body, at a low step rate, and her right hip drops into adduction.',
        'نمرهٔ AKPS او به ۸۲ از ۱۰۰ رسیده است. تا عمق کامل اسکات می‌رود و فقط ناراحتی خفیفی دارد و پایین آمدن از پله بدون درد است. قدرت ابداکشن هیپ بهتر شده اما هنوز از سمت چپ کمتر است. دویدن ۵ کیلومتری روی زمین صاف بدون درد است، اما وقتی ۸ کیلومتر را امتحان می‌کند، درد در کیلومترهای آخر برمی‌گردد. در فیلمی که روی تردمیل از او گرفته می‌شود، با پاشنه و با پایی که خیلی جلوتر از بدن است فرود می‌آید، آهنگ گامش پایین است و هیپ راستش به سمت اداکشن می‌افتد.',
        'AKPS puanı 100 üzerinden 82’ye yükselmiş. Yalnızca hafif bir rahatsızlıkla tam derinliğe çömelebiliyor, basamaktan inmek ağrısız. Kalça abdüksiyon gücü artmış ama hâlâ solun gerisinde. Düz zeminde 5 km’lik koşular ağrısız, ama 8 km denediğinde son kilometrelerde sızı geri geliyor. Koşu bandında çekilen videoda topukla ve ayağı gövdesinin epey önünde yere basıyor, adım sıklığı düşük ve sağ kalçası addüksiyona düşüyor.',
      ),
    },
    {
      kind: 'choose',
      id: 'gait',
      prompt: t(
        'What could help her get past 8 km?',
        'چه چیزی می‌تواند به او کمک کند از ۸ کیلومتر بگذرد؟',
        '8 km’yi aşmasına ne yardımcı olabilir?',
      ),
      options: [
        {
          id: 'retrain',
          grade: 'best',
          text: t(
            'Running gait retraining over several sessions: cue a higher step rate or less hip adduction (a forefoot-strike cue is another option for a heel striker), and build distance gradually alongside her exercise program.',
            'بازآموزی الگوی دویدن در چند جلسه: با نشانه‌دهی، آهنگ گام را بالا ببرید یا اداکشن هیپ را کم کنید (برای کسی که با پاشنه فرود می‌آید، فرود با جلوی پا گزینهٔ دیگری است) و مسافت را در کنار برنامهٔ تمرینی‌اش کم‌کم بیشتر کنید.',
            'Birkaç seanslık koşu tekniği yeniden eğitimi: daha yüksek adım sıklığı ya da daha az kalça addüksiyonu için ipuçları verin (topukla basan biri için ön ayakla basma ipucu başka bir seçenektir) ve mesafeyi egzersiz programıyla birlikte kademeli olarak artırın.',
          ),
          feedback: t(
            'Reasonable. The guideline says gait retraining with several sessions of cueing (forefoot strike for heel strikers, a higher cadence, or less hip adduction) may be used (grade C, weak evidence). Her video gives you a reason to try it, and her exercise program stays.',
            'منطقی است. راهنما می‌گوید بازآموزی دویدن با چند جلسه نشانه‌دهی (فرود با جلوی پا برای کسانی که با پاشنه فرود می‌آیند، آهنگ گام بالاتر یا اداکشن کمتر هیپ) را می‌توان به کار برد (درجهٔ C، شواهد ضعیف). فیلم دویدن او دلیلی برای امتحان کردنش است و برنامهٔ تمرینی‌اش هم سر جایش می‌ماند.',
            'Makul. Kılavuz, birkaç seans ipucu vermeye dayanan koşu tekniği eğitiminin (topukla basanlarda ön ayakla basma, daha yüksek kadans ya da daha az kalça addüksiyonu) kullanılabileceğini belirtir (C düzeyi, zayıf kanıt). Videosu bunu denemek için bir gerekçe; egzersiz programı da sürüyor.',
          ),
        },
        {
          id: 'mirror',
          grade: 'poor',
          text: t(
            'A mirror during her exercises, so that she can watch and correct her knee alignment.',
            'آینه هنگام تمرین تا راستای زانویش را ببیند و اصلاح کند.',
            'Diz dizilimini izleyip düzeltebilmesi için egzersiz sırasında ayna.',
          ),
          feedback: t(
            'The guideline advises against visual biofeedback on lower-limb alignment during hip and knee exercise (grade B).',
            'راهنما توصیه می‌کند هنگام تمرین‌های هیپ و زانو از بیوفیدبک بینایی برای راستای اندام تحتانی استفاده نشود (درجهٔ B).',
            'Kılavuz kalça ve diz egzersizleri sırasında alt ekstremite dizilimine yönelik görsel biyogeri bildirimin kullanılmamasını önerir (B düzeyi).',
          ),
        },
        {
          id: 'stop-till-strong',
          grade: 'poor',
          text: t(
            'Stop running until her hip strength is fully symmetrical.',
            'تا وقتی قدرت هیپ کاملاً قرینه شود دویدن را کنار بگذارد.',
            'Kalça gücü tamamen simetrik olana kadar koşmayı bıraksın.',
          ),
          feedback: t(
            'Strength is still a target, but stopping running now throws away the tolerance to load she has built; she can keep strengthening while she runs.',
            'قدرت همچنان هدف است، اما قطع دویدن در این مرحله تحمل باری را که به دست آورده از بین می‌برد؛ می‌تواند همزمان با دویدن به تمرین قدرتی ادامه دهد.',
            'Güç hâlâ bir hedef, ama koşuyu şimdi bırakmak kazandığı yük toleransını boşa harcar; koşarken güçlendirmeye devam edebilir.',
          ),
        },
        {
          id: 'manual',
          grade: 'ok',
          text: t(
            'Manual therapy to the patellofemoral joint.',
            'درمان دستی مفصل پاتلوفمورال.',
            'Patellofemoral ekleme manuel terapi.',
          ),
          feedback: t(
            'Patellar mobilization can be added to exercise, but manual therapy on its own is not recommended (grade A), and it does nothing about what you saw on the treadmill.',
            'موبیلیزاسیون کشکک را می‌توان به تمرین اضافه کرد، اما درمان دستی به‌تنهایی توصیه نمی‌شود (درجهٔ A) و برای آنچه روی تردمیل دیدید کاری نمی‌کند.',
            'Patellar mobilizasyon egzersize eklenebilir, ama tek başına manuel terapi önerilmez (A düzeyi) ve koşu bandında gördükleriniz için bir şey yapmaz.',
          ),
        },
      ],
      then: t(
        'Over four sessions she learns to run with a slightly quicker, shorter step. Within three weeks she runs 12 km without pain.',
        'در چهار جلسه یاد می‌گیرد با گام‌هایی کمی تندتر و کوتاه‌تر بدود. ظرف سه هفته ۱۲ کیلومتر را بدون درد می‌دود.',
        'Dört seansta biraz daha sık ve kısa adımlarla koşmayı öğreniyor. Üç hafta içinde 12 km’yi ağrısız koşuyor.',
      ),
    },
    {
      kind: 'choose',
      id: 'future',
      prompt: t(
        'At discharge, what do you tell her about the future?',
        'هنگام ترخیص دربارهٔ آینده چه به او می‌گویید؟',
        'Taburcu ederken ona gelecekle ilgili ne söylersiniz?',
      ),
      options: [
        {
          id: 'recurrence',
          grade: 'best',
          text: t(
            'PFP often comes back or lingers, so she should keep a short version of the exercise program, raise her running load gradually, and come back early if symptoms return.',
            'درد پاتلوفمورال اغلب برمی‌گردد یا ماندگار می‌شود؛ پس بهتر است نسخهٔ کوتاهی از برنامهٔ تمرینی را ادامه دهد، بار دویدن را تدریجی بالا ببرد و اگر علائم برگشت، زود مراجعه کند.',
            'Patellofemoral ağrı sıklıkla geri gelir ya da uzar; bu yüzden egzersiz programının kısa bir sürümünü sürdürmeli, koşu yükünü kademeli artırmalı ve belirtiler dönerse erken başvurmalıdır.',
          ),
          feedback: t(
            'Yes. The guideline describes PFP as not self-limiting: recurrence is reported in 70–90%, and more than half report unfavourable outcomes 5–8 years after entering a trial. A longer duration of symptoms before treatment predicts a worse outcome, which is one more reason to come back early.',
            'بله. راهنما درد پاتلوفمورال را خودمحدودشونده نمی‌داند: عود در ۷۰ تا ۹۰ درصد گزارش شده و بیش از نیمی از افراد ۵ تا ۸ سال پس از ورود به کارآزمایی پیامد نامطلوب گزارش می‌کنند. طولانی‌تر بودن علائم پیش از درمان پیش‌آگهی بدتری را پیش‌بینی می‌کند؛ این هم دلیل دیگری برای مراجعهٔ زودهنگام است.',
            'Evet. Kılavuz patellofemoral ağrıyı kendi kendini sınırlayan bir durum olarak görmez: tekrarlama %70–90 oranında bildirilmiştir ve yarıdan fazlası bir çalışmaya katıldıktan 5–8 yıl sonra olumsuz sonuç bildirir. Tedaviden önce semptomların daha uzun sürmesi daha kötü sonucu öngörür; erken başvurmak için bir neden daha.',
          ),
        },
        {
          id: 'cured',
          grade: 'poor',
          text: t(
            'She is cured and can drop the exercises now.',
            'درمان شده و حالا می‌تواند تمرین‌ها را کنار بگذارد.',
            'İyileşti, artık egzersizleri bırakabilir.',
          ),
          feedback: t(
            'Recurrence is common in PFP; keeping part of the program that got her better is the sensible course.',
            'عود در درد پاتلوفمورال شایع است؛ ادامه دادن بخشی از برنامه‌ای که او را بهتر کرد، کار معقول است.',
            'Patellofemoral ağrıda tekrarlama sıktır; onu iyileştiren programın bir bölümünü sürdürmek akıllıca olandır.',
          ),
        },
        {
          id: 'give-up-running',
          grade: 'poor',
          text: t(
            'She should give up distance running to protect her cartilage.',
            'برای محافظت از غضروف باید دویدن استقامتی را کنار بگذارد.',
            'Kıkırdağını korumak için uzun mesafe koşusunu bırakmalı.',
          ),
          feedback: t(
            'Nothing in her course calls for that. PFP is managed through load and exercise, and she is now running pain-free.',
            'هیچ‌چیز در سیر درمان او چنین چیزی را لازم نمی‌کند. درد پاتلوفمورال با مدیریت بار و تمرین کنترل می‌شود و او حالا بدون درد می‌دود.',
            'Seyrinde bunu gerektiren hiçbir şey yok. Patellofemoral ağrı yük ve egzersizle yönetilir ve o şimdi ağrısız koşuyor.',
          ),
        },
        {
          id: 'mri-before-race',
          grade: 'poor',
          text: t(
            'She should have an MRI before the race to check her cartilage.',
            'پیش از مسابقه برای بررسی غضروف ام‌آرآی بگیرد.',
            'Yarıştan önce kıkırdağını kontrol ettirmek için MR çektirmeli.',
          ),
          feedback: t(
            'Imaging findings relate poorly to PFP symptoms, and she has no symptoms now; a scan would not guide anything.',
            'یافته‌های تصویربرداری ارتباط ضعیفی با علائم درد پاتلوفمورال دارند و او اکنون علامتی ندارد؛ ام‌آرآی هیچ تصمیمی را هدایت نمی‌کند.',
            'Görüntüleme bulguları patellofemoral ağrı semptomlarıyla zayıf ilişkilidir ve şu anda semptomu yok; bir MR hiçbir kararı yönlendirmez.',
          ),
        },
      ],
    },
    {
      kind: 'read',
      id: 'race-day',
      title: t('Race day', 'روز مسابقه', 'Yarış günü'),
      body: t(
        'Four months after her first visit she finishes the half-marathon. The knee aches a little the next day and settles within 48 hours. She still does her hip and squat exercises twice a week.',
        'چهار ماه پس از نخستین مراجعه، نیمه‌ماراتن را تمام می‌کند. فردای مسابقه زانویش کمی درد می‌کند و ظرف ۴۸ ساعت آرام می‌شود. هنوز هفته‌ای دو بار تمرین‌های هیپ و اسکاتش را انجام می‌دهد.',
        'İlk başvurusundan dört ay sonra yarı maratonu bitiriyor. Ertesi gün dizi biraz sızlıyor ve 48 saat içinde geçiyor. Kalça ve çömelme egzersizlerini hâlâ haftada iki kez yapıyor.',
      ),
    },
  ],
  takeaways: {
    en: [
      'PFP is a clinical diagnosis: pain around or behind the kneecap, reproduced by loading the bent knee (squatting, stairs, sitting), once other causes have been excluded.',
      'Pain on squatting is the most useful test, and a pain-free squat makes PFP unlikely; patellar tilt hypomobility supports the diagnosis; most other tests, clusters of tests and imaging add little.',
      'Combined hip- and knee-targeted exercise is the core of treatment; taping and, for pronated feet, prefabricated orthoses can help in the short term.',
      'Leave out braces and sleeves, dry needling, biophysical agents, and manual therapy on its own.',
      'Manage load rather than prescribing rest, and tell the patient that PFP tends to recur.',
    ],
    fa: [
      'درد پاتلوفمورال تشخیصی بالینی است: درد اطراف یا پشت کشکک که با بارگذاری زانوی خم (اسکات، پله، نشستن) بازتولید می‌شود، پس از کنار گذاشتن علت‌های دیگر.',
      'درد هنگام اسکات مفیدترین تست است و اسکات بدون درد، درد پاتلوفمورال را بعید می‌کند؛ کاهش تحرک در تست تیلت تشخیص را تقویت می‌کند؛ بیشتر تست‌های دیگر، مجموعهٔ تست‌ها و تصویربرداری چیز زیادی اضافه نمی‌کنند.',
      'تمرین ترکیبی هیپ و زانو هستهٔ درمان است؛ تیپینگ و، برای پاهای دچار پرونیشن، کفی پیش‌ساخته می‌توانند در کوتاه‌مدت کمک کنند.',
      'بریس و زانوبند، درای نیدلینگ، عوامل بیوفیزیکی و درمان دستی به‌تنهایی را کنار بگذارید.',
      'به‌جای تجویز استراحت، بار را مدیریت کنید و به بیمار بگویید درد پاتلوفمورال تمایل به عود دارد.',
    ],
    tr: [
      'Patellofemoral ağrı klinik bir tanıdır: diğer nedenler dışlandıktan sonra, bükülü dize yük bindirmekle (çömelme, merdiven, oturma) ortaya çıkan, diz kapağı çevresinde ya da arkasında ağrı.',
      'Çömelmede ağrı en yararlı testtir ve ağrısız bir çömelme patellofemoral ağrıyı olası dışı kılar; patellar tilt hipomobilitesi tanıyı destekler; diğer testlerin çoğu, test kümeleri ve görüntüleme pek bir şey katmaz.',
      'Kalça ve dize yönelik birleşik egzersiz tedavinin özüdür; bantlama ve pronasyondaki ayaklar için hazır ortezler kısa vadede yardımcı olabilir.',
      'Breys ve kılıfları, kuru iğnelemeyi, biyofiziksel ajanları ve tek başına manuel terapiyi dışarıda bırakın.',
      'Dinlenme reçete etmek yerine yükü yönetin ve hastaya patellofemoral ağrının tekrarlama eğiliminde olduğunu söyleyin.',
    ],
  },
  sources: [WILLY_2019],
};

/* ------------------------------------------------------------------ export */

export const CASE_STUDIES: readonly CaseStudy[] = [ANKLE, LUMBAR, PATELLOFEMORAL];
