/**
 * Simple editable configuration for A Thousand Ways to Love You — For Palak.
 * Customize the recipient name, opening line, personal love letter, or portrait photo here.
 */
export const LOVE_CONFIG = {
  recipientName: 'Palak',
  appTitle: 'A Thousand Ways to Love You — For Palak',
  shortTitle: 'For Palak',
  photoUrl: '/assets/aistudio/IMG_20261107_174249_225_e58bbc43.jpg',
  openingQuote:
    'I could say it in a thousand different ways, but every language would still lead me to you.',
  loveLetterTitle: 'For Palak',
  loveLetterParagraphs: [
    'Palak,',
    'If every language in this world had a different way to say I love you, I would learn them all. Even then, no combination of words could truly explain how special you are to me.',
    'So I made something where every little word, every sparkle, and every piece of this portrait carries the same meaning.',
    'I love you.',
  ],
  hotspots: [
    {
      id: 'eyes' as const,
      label: 'Eyes',
      u: 0.43,
      v: 0.66,
      radius: 0.115,
      message: 'Every glance feels like home, Palak.',
      accent: 'lavender' as const,
    },
    {
      id: 'eyes-r' as const,
      label: 'Eyes',
      u: 0.68,
      v: 0.72,
      radius: 0.105,
      message: 'The brightest constellations live in your eyes.',
      accent: 'lavender' as const,
    },
    {
      id: 'smile' as const,
      label: 'Smile',
      u: 0.63,
      v: 0.52,
      radius: 0.125,
      message: 'Your smile is my favorite language.',
      accent: 'rose' as const,
    },
    {
      id: 'nosering' as const,
      label: 'Nose Pin',
      u: 0.55,
      v: 0.57,
      radius: 0.085,
      message: 'A tiny golden spark that outshines the stars.',
      accent: 'gold' as const,
    },
  ],
};
