/**
 * The structures labelled on the home page's figure, by stop (1 muscle, 2 nerve, 3 bone).
 * `part` is the structure's name in public/atlas/figure.json; SIDE becomes "left" or "right",
 * whichever side of the body faces the reader. `latin` is the Terminologia Anatomica name.
 * The everyday name in each language is in src/i18n/dict/home.ts under labels.<key>.
 */
export const PLATE = [
  { stop: 1, key: 'deltoid', latin: 'M. deltoideus', part: 'Acromial part of SIDE deltoid' },
  { stop: 1, key: 'pectoralis', latin: 'M. pectoralis major', part: 'Sternocostal part of SIDE pectoralis major' },
  { stop: 1, key: 'biceps', latin: 'M. biceps brachii', part: 'Long head of SIDE biceps brachii' },
  { stop: 1, key: 'oblique', latin: 'M. obliquus externus abdominis', part: 'SIDE external oblique' },
  { stop: 2, key: 'plexus', latin: 'Plexus brachialis', part: 'SIDE superior trunk of brachial plexus' },
  { stop: 2, key: 'median', latin: 'N. medianus', part: 'SIDE median nerve' },
  { stop: 2, key: 'ulnar', latin: 'N. ulnaris', part: 'SIDE ulnar nerve' },
  { stop: 2, key: 'femoralNerve', latin: 'N. femoralis', part: 'SIDE femoral nerve' },
  { stop: 3, key: 'hip', latin: 'Os coxae', part: 'SIDE hip bone' },
  { stop: 3, key: 'femur', latin: 'Femur', part: 'SIDE femur' },
  { stop: 3, key: 'patella', latin: 'Patella', part: 'SIDE patella' },
  { stop: 3, key: 'tibia', latin: 'Tibia', part: 'SIDE tibia' },
] as const;
