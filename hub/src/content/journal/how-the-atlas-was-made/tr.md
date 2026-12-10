---
title: Atlas nasıl yapıldı
summary: Atlastaki anatominin nereden geldiği, bu sitenin yol boyunca neleri değiştirdiği, atlasın neleri gösteremediği ve nasıl kaynak gösterileceği.
date: 2026-12-08
author: site
draft: false
---

Bu sitedeki atlas elle çizilmedi. İçindeki her kemik, kas ve sinir, başkalarının yapıp açık bir lisansla paylaştığı üç boyutlu bir model olarak başladı. Bu not, her parçanın nereden geldiğini, yolda nelerin değiştiğini, atlasın nerede yetersiz kaldığını ve kullanırsanız nasıl kaynak göstereceğinizi anlatıyor.

## Anatomi nereden geliyor

Kemikler ve kaslar, Japonya’daki Database Center for Life Science’ın (DBCLS) hazırladığı [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html) veri tabanının 4.0 sürümünden geliyor. Bu, yetişkin bir erkeğe ait bir referans anatomidir: tek bir gönüllünün MR görüntülerinden oluşturulmuş, ardından anatomik çizimlerle iyileştirilmiştir. Proje, Mitsuhashi ve arkadaşlarının 2009’da *Nucleic Acids Research* dergisinde yayımlanan makalesinde anlatılır ve [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) lisansıyla paylaşılır.

Geometri, Ashe Magalhaes’in açık kaynaklı web atlası [Human Atlas](https://github.com/ashemag/human-atlas)’ın paketlenmiş dosyalarından alındı. Bu proje, BodyParts3D’nin 2234 mesh’inin tamamını bir araya getirmişti. Uygulama kodundan burada hiçbir şey kullanılmıyor.

Sinirler, “açık kaynaklı anatomi atlası” Z-Anatomy’den geliyor. Modelleri Gauthier Kervyn ve katkıda bulunanlar yaptı; FBX dağıtımını Lluís Vinent Juanico hazırladı. Z-Anatomy, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) lisansıyla paylaşılıyor. Bu sinirler başka bir beden için yapıldığından atlasa, onları BodyParts3D iskeletine oturtan [llm-junkie/ha](https://github.com/llm-junkie/ha) çatalı üzerinden ulaştı. Toplam 210 sinir yapısı var: omurilik ve durası, kökler ve gangliyonlar, brakiyal pleksus, kol, el, bacak ve ayağın adlandırılmış sinirleri, sempatik gövde ve interkostal sinirler.

## Bu site neleri değiştirdi

- Yalnızca üç sistem tutuldu: kemik ve kıkırdak, kas ve tendon, sinir. Organlar, damarlar ve deri bilerek dışarıda bırakıldı.
- Geriye kalan 856 yapı üç katmana ayrıldı.
- Yinelenen köşe noktaları birleştirildi ve her mesh meshoptimizer ile sadeleştirildi. Konumlar, bu site için yapılmış küçük bir dosya biçiminde 13 ya da 14 bitlik tam sayılar olarak saklanıyor; yüzey normalleri tarayıcıda hesaplanıyor.
- Renkler bu siteye ait.
- İki ayrıntı düzeyi var. Ana sayfadaki figür yaklaşık 335.000 üçgenden oluşuyor ve indirmesi yaklaşık 1,0 MB tutuyor; atlas ise yaklaşık 761.000 üçgen ve yaklaşık 2,4 MB.

| Katman | Yapı sayısı | Kaynak | Lisans |
| --- | --: | --- | --- |
| Kemik, kıkırdak ve diş | 269 | BodyParts3D | CC BY 4.0 |
| Kas ve tendon | 377 | BodyParts3D | CC BY 4.0 |
| Sinir yapıları | 210 | Z-Anatomy | CC BY-SA 4.0 |

Sinir verileri “aynı lisansla paylaş” koşuluyla yayımlandığı için uyarlanmış sinir dosyaları ve üç katmanı bir araya getiren katalog da CC BY-SA 4.0 ile paylaşılıyor. Uyarlanmış kemik ve kas dosyaları CC BY 4.0 ile paylaşılıyor. Sitenin kendi kodu ise bu veri lisanslarından ayrı bir konudur.

## Atlasın gösteremedikleri

> Atlas çalışma ve öğretim içindir. Klinik ya da tanı amaçlı bir araç değildir.

- Tek bir yetişkin erkek bedenini gösteriyor. Kadın modeli, çocuk ya da anatomik varyasyon yok.
- Eksiksiz değil. Örneğin burada kullanılan BodyParts3D setinde ayrı bir <i lang="la">rectus abdominis</i> bulunmuyor.
- Sinirler bu iskelete oturtulmuş başka bir modelden geldiği için bir sinir bazı yerlerde gerçek seyrinden birkaç milimetre uzakta durabilir.
- Yapıların Farsça ve Türkçe adları ilk taslaktır ve gözden geçiriliyor.

## Nasıl kaynak gösterilir

Atlasın bir görüntüsünü ya da arkasındaki dosyaları kullanıyorsanız kaynakları ve lisanslarını belirtin. Kemikler ve kaslar için:

<p class="credit" dir="ltr" lang="en">BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.</p>

Sinirler için, Z-Anatomy bildiriminin istediği iki satır[^upstream] ve vagus ile aksesuar sinir yüzeyleri için korunan atıf:

<p class="credit" dir="ltr" lang="en">Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0</p>
<p class="credit" dir="ltr" lang="en">BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan</p>
<p class="credit" dir="ltr" lang="en">Cranial Nerves and Foramina - by University of Dundee, CAHID - CC-BY 4.0</p>

Malzemenin uyarlandığını söyleyin ve sinir dosyalarından ürettiğiniz her şeyi CC BY-SA 4.0 ile paylaşın.

Bildirimin tamamı veri dosyalarıyla birlikte [ATTRIBUTION.md](/atlas/ATTRIBUTION.md) adıyla dağıtılıyor; tüm kaynaklar ve lisanslar [Kaynaklar ve lisanslar](/tr/credits/) sayfasında listeleniyor.

[^upstream]: Z-Anatomy bu satırları kendi modellerinden türetilen modeller için istiyor. Atlastaki kemikler ve kaslar doğrudan BodyParts3D 4.0’dan geliyor ve bu veri tabanının CC BY 4.0 lisansıyla anılıyor.
