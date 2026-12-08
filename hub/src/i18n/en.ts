// English is the reference dictionary: fa.ts and tr.ts must have exactly these keys.
// The type check and tests/i18n.test.ts both fail if a key is missing or empty.
export const en = {
  meta: {
    title: 'Physio Hub',
    description:
      'Tools for physiotherapists to learn, assess and treat, curated by Dr. Leila Pourzebarjad.',
  },
  brand: { name: 'Physio Hub', curator: 'Dr. Leila Pourzebarjad' },
  nav: { tools: 'Tools', language: 'Language', skip: 'Skip to content', home: 'Home' },
  hero: {
    eyebrow: 'Curated by Dr. Leila Pourzebarjad',
    title: 'A home for physiotherapists to learn, assess and treat.',
    lede: 'New tools are added as clinical work calls for them. Biomana, the biomechanics course, is the first.',
    cta: 'See the tools',
    dialLabel: 'Range of motion',
    dialValue: '{live} of {total} tools live',
  },
  tools: {
    title: 'Tools',
    intro: 'Each tool does one job well. Planned tools open as they are finished.',
    open: 'Open',
    live: 'Live',
    planned: 'Planned',
    onlyIn: 'Available in {langs}',
    external: 'opens in a new tab',
  },
  features: {
    biomana: {
      name: 'Biomana',
      summary:
        'Musculoskeletal biomechanics, lesson by lesson: bone, cartilage, tendon, nerve and muscle, explained again until it clicks.',
    },
    exercises: {
      name: 'Exercise programs',
      summary: 'Build a home exercise program and hand it to the patient in their own language.',
    },
    tests: {
      name: 'Clinical tests and measures',
      summary: 'Special tests, normal ranges of motion and outcome scales, with scoring done for you.',
    },
    cases: {
      name: 'Case studies',
      summary: 'Work through real clinical reasoning one decision at a time.',
    },
    notes: {
      name: 'Notes and articles',
      summary: 'Short clinical writing for physiotherapists, in three languages.',
    },
  },
  footer: {
    rights: '© {year} Physio Hub',
    languages: 'Available in Persian, Turkish and English.',
  },
  notFound: {
    title: 'This page does not exist',
    body: 'The address may be mistyped, or the page has moved.',
    back: 'Go to the home page',
  },
  picker: { title: 'Choose your language' },
};

type Shape<T> = { [K in keyof T]: T[K] extends string ? string : Shape<T[K]> };
export type Dict = Shape<typeof en>;
