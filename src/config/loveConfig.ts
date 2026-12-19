/**
 * Simple editable configuration for A Thousand Ways to Love You — For Palak.
 * Customize the recipient name, opening line, personal love letter, or portrait photo here.
 */
export const LOVE_CONFIG = {
  recipientName: 'Palak',
  appTitle: 'A Thousand Ways to Love You — For Palak',
  shortTitle: 'For Palak',
  photoUrl: '/assets/aistudio/1791718730869_02a76471.jpg',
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
      u: 0.45,
      v: 0.65,
      radius: 0.125,
      message: 'Every glance feels like home, Palak.',
      accent: 'lavender' as const,
    },
    {
      id: 'eyes-r' as const,
      label: 'Eyes',
      u: 0.65,
      v: 0.68,
      radius: 0.105,
      message: 'The brightest constellations live in your eyes.',
      accent: 'lavender' as const,
    },
    {
      id: 'smile' as const,
      label: 'Smile',
      u: 0.58,
      v: 0.51,
      radius: 0.135,
      message: 'Your smile is my favorite language.',
      accent: 'rose' as const,
    },
    {
      id: 'necklace' as const,
      label: 'Necklace',
      u: 0.55,
      v: 0.17,
      radius: 0.105,
      message: 'Golden light for the one who holds my heart.',
      accent: 'gold' as const,
    },
  ],
};
