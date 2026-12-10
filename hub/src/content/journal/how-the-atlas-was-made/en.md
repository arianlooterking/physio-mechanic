---
title: How the atlas was made
summary: Where the anatomy in the atlas comes from, what this site changed on the way, what the atlas cannot show, and how to credit it.
date: 2026-12-08
author: site
draft: false
---

The atlas on this site was not drawn by hand. Every bone, muscle and nerve in it began as a three-dimensional model that other people made and shared under an open licence. This note sets out where each part comes from, what was changed on the way, where the atlas falls short, and how to credit it if you use it.

## Where the anatomy comes from

The bones and muscles come from [BodyParts3D](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html), version 4.0, made by the Database Center for Life Science (DBCLS) in Japan. It is an adult male reference anatomy, built from MRI of one volunteer and then refined against anatomical illustration. The project is described by Mitsuhashi and colleagues in *Nucleic Acids Research* in 2009, and it is shared under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The geometry was taken from the packaged files of [Human Atlas](https://github.com/ashemag/human-atlas), an open-source web atlas by Ashe Magalhaes that brought all 2,234 BodyParts3D meshes together. None of its application code is used here.

The nerves come from Z-Anatomy, "the open source atlas of anatomy", modelled by Gauthier Kervyn and contributors and distributed as FBX files by Lluís Vinent Juanico. Z-Anatomy is shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Its nerves were made for a different body, so they reach this atlas through the fork [llm-junkie/ha](https://github.com/llm-junkie/ha), which fitted them to the BodyParts3D skeleton. There are 210 nerve structures: the spinal cord and its dura, roots and ganglia, the brachial plexus, the named nerves of the arm, hand, leg and foot, the sympathetic trunk and the intercostal nerves.

## What this site changed

- Only three systems were kept: bone and cartilage, muscle and tendon, and nerve. Organs, vessels and skin were left out on purpose.
- The 856 structures that remain were sorted into three layers.
- Duplicate vertices were welded and every mesh was simplified with meshoptimizer. Positions are stored as 13- or 14-bit integers in a compact file format made for this site, and surface normals are computed in the browser.
- The colours are this site's own.
- There are two levels of detail. The figure on the home page has about 335,000 triangles and is about 1.0 MB to download; the atlas has about 761,000 triangles and is about 2.4 MB.

| Layer | Structures | Source | Licence |
| --- | --: | --- | --- |
| Bones, cartilages and teeth | 269 | BodyParts3D | CC BY 4.0 |
| Muscles and tendons | 377 | BodyParts3D | CC BY 4.0 |
| Nerve structures | 210 | Z-Anatomy | CC BY-SA 4.0 |

Because the nerve data is shared alike, the adapted nerve files and the catalogue that combines the three layers are shared under CC BY-SA 4.0 as well. The adapted bone and muscle files are shared under CC BY 4.0. The code of the site itself is a separate matter from these data licences.

## What the atlas cannot show

> The atlas is for study and teaching. It is not a clinical or diagnostic tool.

- It shows one adult male body. There is no female model, no child, and no anatomical variation.
- It is not complete. The BodyParts3D set used here, for example, has no separate <i lang="la">rectus abdominis</i>.
- The nerves come from another model fitted onto this skeleton, so in places a nerve can sit a few millimetres away from its true course.
- The Persian and Turkish names of the structures are a first draft and are being reviewed.

## How to credit it

If you use a picture of the atlas or the files behind it, name the sources and their licences. For the bones and muscles:

<p class="credit" dir="ltr" lang="en">BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.</p>

For the nerves, the two lines that Z-Anatomy's notice asks for,[^upstream] and the credit kept for the surfaces of the vagus and accessory nerves:

<p class="credit" dir="ltr" lang="en">Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0</p>
<p class="credit" dir="ltr" lang="en">BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan</p>
<p class="credit" dir="ltr" lang="en">Cranial Nerves and Foramina - by University of Dundee, CAHID - CC-BY 4.0</p>

Say that the material was adapted, and share anything you make from the nerve files under CC BY-SA 4.0.

The full notice travels with the data files as [ATTRIBUTION.md](/atlas/ATTRIBUTION.md), and every source and licence is listed on the page [Sources and licences](/en/credits/).

[^upstream]: Z-Anatomy asks for these lines on models derived from its own. The bones and muscles of the atlas come directly from BodyParts3D 4.0 and are credited under that database's CC BY 4.0 licence.
