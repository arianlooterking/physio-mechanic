# Anatomy data: sources, licences and changes

This folder holds the anatomy files of the atlas on Leila Pourzebarjad's website. They are
adaptations of open anatomy data made by other people. This notice travels with the files.
If you reuse them, keep it with them.

| Files | Content | Source | Licence of the adapted files |
| --- | --- | --- | --- |
| `atlas-bone.pzb`, `figure-bone.pzb` | 269 bones, cartilages and teeth | BodyParts3D 4.0 | CC BY 4.0 |
| `atlas-muscle.pzb`, `figure-muscle.pzb` | 377 muscles and tendons | BodyParts3D 4.0 | CC BY 4.0 |
| `atlas-nerve.pzb`, `figure-nerve.pzb` | 210 nerve structures | Z-Anatomy | CC BY-SA 4.0 |
| `atlas.json`, `figure.json` | the catalogues that combine the three layers | all of the above | CC BY-SA 4.0 |

## 1. BodyParts3D (bones and muscles)

BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.

- Licence: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html
- Licence terms: https://creativecommons.org/licenses/by/4.0/
- Dataset: https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html
- Publication: Mitsuhashi N. et al. (2009), "BodyParts3D: 3D structure database for anatomical
  concepts", Nucleic Acids Research. https://doi.org/10.1093/nar/gkn613

BodyParts3D 4.0, by the Database Center for Life Science (DBCLS), Japan, is an adult male reference
anatomy built from MRI of one volunteer and refined against anatomical illustration.

## 2. Human Atlas (packaging of the BodyParts3D geometry)

Human Atlas by Ashe Magalhaes, https://github.com/ashemag/human-atlas, packaged all 2,234
BodyParts3D meshes into a web atlas. The BodyParts3D geometry in these files was taken from its
packaged files. None of its application code is used. Its licence:

```
MIT License

Copyright (c) 2026 ashemag

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## 3. Z-Anatomy (nerves)

Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0

- Licence terms: https://creativecommons.org/licenses/by-sa/4.0/
- Models by Gauthier Kervyn and contributors. FBX distribution by Lluís Vinent Juanico:
  https://github.com/LluisV/Z-Anatomy
- Registration: the nerves were fitted to the BodyParts3D skeleton by the fork
  https://github.com/llm-junkie/ha, from which they were taken.

Z-Anatomy's model notice asks that content derived from its models be attributed as follows:

- "BodyParts3D - The Database Center for Life Science - CC-BY-SA 2.1 Japan"
- "Z-Anatomy - The open source atlas of anatomy - CC-BY-SA 4.0"

For the vagus and accessory nerve surfaces, the upstream credit is kept:

- "Cranial Nerves and Foramina - by University of Dundee, CAHID - CC-BY 4.0"

The 210 nerve structures are: spinal cord and dura, roots and ganglia, brachial plexus, the named
nerves of arm, hand, leg and foot, sympathetic trunk and intercostal nerves.

## Changes made for this site

- Kept three systems only: bone and cartilage, muscle and tendon, and nerves. Organs, vessels and
  skin are left out on purpose.
- Sorted 856 structures into three layers: 269 bones, cartilages and teeth; 377 muscles and
  tendons; 210 nerve structures.
- Welded duplicate vertices and simplified every mesh with meshoptimizer.
- Stored positions as 13- or 14-bit integers in a compact file format of our own (`.pzb`);
  surface normals are computed in the browser. Colours are ours.
- Two levels of detail: `figure-*` (the figure on the home page, about 335,000 triangles, about
  1.0 MB) and `atlas-*` (the atlas, about 761,000 triangles, about 2.4 MB).

## Licence of these files

- The adapted nerve files (`*-nerve.pzb`) and the catalogues that combine the layers
  (`atlas.json`, `figure.json`) are shared under **CC BY-SA 4.0**
  (https://creativecommons.org/licenses/by-sa/4.0/). Adaptations of them must be shared under the
  same licence.
- The adapted bone and muscle files (`*-bone.pzb`, `*-muscle.pzb`) are shared under **CC BY 4.0**
  (https://creativecommons.org/licenses/by/4.0/).
- When you reuse any of them, keep the credits above and say that the data was adapted.
- The website's own code is separate from these data licences.

## Limits

One adult male body: no female model, no children, no anatomical variation. Not complete (for
example, there is no separate rectus abdominis). The nerves come from a different model fitted onto
this skeleton, so a nerve can sit a few millimetres off its true course in places. For study and
teaching; not a clinical or diagnostic tool.
