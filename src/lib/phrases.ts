export interface LovePhrase {
  id: string;
  lang: string;
  text: string;
  short: string;
  roman?: string;
  hue: number; // 0..1 relative hue accent bias
  colorHex: string; // personalized radiant color for picked-up phrase
  rtl?: boolean;
}

export interface PaletteTheme {
  id: 'prism' | 'champagne' | 'moonrose' | 'aurora';
  name: string;
  swatch: string;
  c1: [number, number, number];
  c2: [number, number, number];
  c3: [number, number, number];
  c4: [number, number, number];
  gradientCss: string;
  glowRgba: string;
}

export const PALETTES: PaletteTheme[] = [
  {
    id: 'prism',
    name: 'Rose Prism',
    swatch: 'linear-gradient(135deg, #ff5d9e 0%, #ffd27d 50%, #c084fc 100%)',
    c1: [1.0, 0.42, 0.68],
    c2: [1.0, 0.82, 0.48],
    c3: [0.80, 0.50, 1.0],
    c4: [1.0, 0.96, 0.98],
    gradientCss: 'linear-gradient(110deg, #fff6fa 0%, #ff8fc0 28%, #ffe09a 58%, #d7a6ff 84%, #fff6fa 100%)',
    glowRgba: 'rgba(255, 118, 174, 0.58)',
  },
  {
    id: 'champagne',
    name: 'Champagne Gold',
    swatch: 'linear-gradient(135deg, #fff1d0 0%, #f5b963 55%, #e8896b 100%)',
    c1: [1.0, 0.84, 0.52],
    c2: [1.0, 0.64, 0.44],
    c3: [1.0, 0.95, 0.82],
    c4: [0.96, 0.52, 0.64],
    gradientCss: 'linear-gradient(110deg, #fffdf4 0%, #ffe39e 35%, #f8a77b 68%, #fff1d0 100%)',
    glowRgba: 'rgba(248, 192, 108, 0.56)',
  },
  {
    id: 'moonrose',
    name: 'Crimson Velvet',
    swatch: 'linear-gradient(135deg, #ff476f 0%, #ffa8c5 55%, #ffdaea 100%)',
    c1: [1.0, 0.30, 0.48],
    c2: [1.0, 0.68, 0.80],
    c3: [0.92, 0.28, 0.62],
    c4: [1.0, 0.90, 0.93],
    gradientCss: 'linear-gradient(110deg, #fff2f6 0%, #ff6b92 36%, #ffc1d6 68%, #fff2f6 100%)',
    glowRgba: 'rgba(255, 78, 118, 0.58)',
  },
  {
    id: 'aurora',
    name: 'Midnight Lavender',
    swatch: 'linear-gradient(135deg, #b89aff 0%, #f9a8d4 55%, #fde68a 100%)',
    c1: [0.76, 0.62, 1.0],
    c2: [0.98, 0.64, 0.84],
    c3: [1.0, 0.86, 0.62],
    c4: [0.94, 0.92, 1.0],
    gradientCss: 'linear-gradient(110deg, #f8f5ff 0%, #d4b8ff 32%, #f9a8d4 66%, #ffe6a8 100%)',
    glowRgba: 'rgba(184, 154, 255, 0.56)',
  },
];

// Exactly 56 genuine translations preserving Palak — packs cleanly into a 7×8 atlas grid
export const LOVE_PHRASES: LovePhrase[] = [
  { id: 'en', lang: 'English', text: 'I love you, Palak.', short: 'I love you, Palak.', hue: 0.06, colorHex: '#ff96c3' },
  { id: 'hi', lang: 'Hindi', text: 'मैं तुमसे प्यार करता हूँ, पलक।', short: 'मैं तुमसे प्यार करता हूँ, पलक।', roman: 'Main tumse pyaar karta hoon, Palak', hue: 0.14, colorHex: '#ffd185' },
  { id: 'fr', lang: 'French', text: "Je t'aime, Palak.", short: "Je t'aime, Palak.", hue: 0.78, colorHex: '#d7a8ff' },
  { id: 'es', lang: 'Spanish', text: 'Te amo, Palak.', short: 'Te amo, Palak.', hue: 0.02, colorHex: '#ff89ab' },
  { id: 'it', lang: 'Italian', text: 'Ti amo, Palak.', short: 'Ti amo, Palak.', hue: 0.24, colorHex: '#ffbd88' },
  { id: 'de', lang: 'German', text: 'Ich liebe dich, Palak.', short: 'Ich liebe dich, Palak.', hue: 0.66, colorHex: '#cbb0ff' },
  { id: 'ko', lang: 'Korean', text: '사랑해, Palak.', short: '사랑해, Palak.', roman: 'Saranghae, Palak', hue: 0.86, colorHex: '#ffa8d8' },
  { id: 'ja', lang: 'Japanese', text: '愛してる、Palak。', short: '愛してる、Palak。', roman: 'Aishiteru, Palak', hue: 0.92, colorHex: '#ff9cc4' },
  { id: 'zh', lang: 'Chinese', text: '我爱你，Palak。', short: '我爱你，Palak。', roman: 'Wǒ ài nǐ, Palak', hue: 0.18, colorHex: '#ffe099' },
  { id: 'ru', lang: 'Russian', text: 'Я люблю тебя, Palak.', short: 'Я люблю тебя, Palak.', roman: 'Ya lyublyu tebya, Palak', hue: 0.72, colorHex: '#d0a8ff' },
  { id: 'pt', lang: 'Portuguese', text: 'Eu te amo, Palak.', short: 'Eu te amo, Palak.', hue: 0.34, colorHex: '#ffc5a1' },
  { id: 'ar', lang: 'Arabic', text: 'أحبك يا Palak.', short: 'أحبك يا Palak.', roman: 'Uhibbuki ya Palak', hue: 0.42, colorHex: '#ffd89e', rtl: true },
  { id: 'sa', lang: 'Sanskrit', text: 'त्वां प्रेमामि, पलक।', short: 'त्वां प्रेमामि, पलक।', roman: 'Tvām premāmi, Palak', hue: 0.12, colorHex: '#ffdf8c' },
  { id: 'gu', lang: 'Gujarati', text: 'હું તને પ્રેમ કરું છું, પલક.', short: 'હું તને પ્રેમ કરું છું, પલક.', roman: 'Hun tane prem karun chhun, Palak', hue: 0.30, colorHex: '#ffbe98' },
  { id: 'bn', lang: 'Bengali', text: 'আমি তোমায় ভালোবাসি, পলক।', short: 'আমি তোমায় ভালোবাসি, পলক।', roman: 'Ami tomay bhalobashi, Palak', hue: 0.58, colorHex: '#e2a8ff' },
  { id: 'ta', lang: 'Tamil', text: 'நான் உன்னை காதலிக்கிறேன், Palak.', short: 'நான் உன்னை காதலிக்கிறேன், Palak', roman: 'Naan unnai kaadhalikkiren, Palak', hue: 0.46, colorHex: '#ffb0cb' },
  { id: 'te', lang: 'Telugu', text: 'నేను నిన్ను ప్రేమిస్తున్నాను, Palak.', short: 'నేను నిన్ను ప్రేమిస్తున్నాను, Palak', roman: 'Nenu ninnu premisthunnanu, Palak', hue: 0.20, colorHex: '#ffd28e' },
  { id: 'mr', lang: 'Marathi', text: 'मी तुझ्यावर प्रेम करतो, पलक.', short: 'मी तुझ्यावर प्रेम करतो, पलक.', roman: 'Mi tujhyavar prem karto, Palak', hue: 0.62, colorHex: '#cfa8ff' },
  { id: 'pa', lang: 'Punjabi', text: 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ, ਪਲਕ।', short: 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ, ਪਲਕ', roman: 'Main tainu pyaar karda haan, Palak', hue: 0.10, colorHex: '#ffd98a' },
  { id: 'kn', lang: 'Kannada', text: 'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ, Palak.', short: 'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ, Palak', roman: 'Naanu ninnannu preethisutthene, Palak', hue: 0.52, colorHex: '#f5a8dd' },
  { id: 'ml', lang: 'Malayalam', text: 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു, Palak.', short: 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു, Palak', roman: 'Njan ninne snehikkunnu, Palak', hue: 0.76, colorHex: '#d9b3ff' },
  { id: 'ur', lang: 'Urdu', text: 'مجھے تم سے پیار ہے، پلک۔', short: 'مجھے تم سے پیار ہے، پلک۔', roman: 'Mujhe tumse pyaar hai, Palak', hue: 0.84, colorHex: '#ffadd2', rtl: true },
  { id: 'ne', lang: 'Nepali', text: 'म तिमीलाई माया गर्छु, पलक।', short: 'म तिमीलाई माया गर्छु, पलक।', roman: 'Ma timilai maya garchhu, Palak', hue: 0.54, colorHex: '#f6a8d0' },
  { id: 'or', lang: 'Odia', text: 'ମୁଁ ତୁମକୁ ଭଲ ପାଏ, Palak.', short: 'ମୁଁ ତୁମକୁ ଭଲ ପାଏ, Palak.', roman: 'Mu tumaku bhala pae, Palak', hue: 0.80, colorHex: '#e3b8ff' },
  { id: 'as', lang: 'Assamese', text: 'মই তোমাক ভাল পাওঁ, Palak.', short: 'মই তোমাক ভাল পাওঁ, Palak.', roman: 'Moi tomak bhal paon, Palak', hue: 0.28, colorHex: '#ffd0a6' },
  { id: 'el', lang: 'Greek', text: "Σ' αγαπώ, Palak.", short: "Σ' αγαπώ, Palak.", roman: "S'agapo, Palak", hue: 0.40, colorHex: '#ffb5d1' },
  { id: 'th', lang: 'Thai', text: 'ฉันรักคุณ, Palak.', short: 'ฉันรักคุณ, Palak.', roman: 'Chan rak khun, Palak', hue: 0.74, colorHex: '#d8b0ff' },
  { id: 'tr', lang: 'Turkish', text: 'Seni seviyorum, Palak.', short: 'Seni seviyorum, Palak.', hue: 0.04, colorHex: '#ff96b8' },
  { id: 'vi', lang: 'Vietnamese', text: 'Anh yêu em, Palak.', short: 'Anh yêu em, Palak.', hue: 0.32, colorHex: '#ffd59a' },
  { id: 'he', lang: 'Hebrew', text: 'אני אוהב אותך, Palak.', short: 'אני אוהב אותך, Palak.', roman: 'Ani ohev otach, Palak', hue: 0.48, colorHex: '#f0b8ff', rtl: true },
  { id: 'fa', lang: 'Persian', text: 'دوستت دارم، Palak.', short: 'دوستت دارم، Palak.', roman: 'Dooset daram, Palak', hue: 0.64, colorHex: '#ffbad6', rtl: true },
  { id: 'sv', lang: 'Swedish', text: 'Jag älskar dig, Palak.', short: 'Jag älskar dig, Palak.', hue: 0.16, colorHex: '#ffe3a3' },
  { id: 'nl', lang: 'Dutch', text: 'Ik hou van jou, Palak.', short: 'Ik hou van jou, Palak.', hue: 0.36, colorHex: '#ffc3aa' },
  { id: 'id', lang: 'Indonesian', text: 'Aku cinta kamu, Palak.', short: 'Aku cinta kamu, Palak.', hue: 0.68, colorHex: '#d6b4ff' },
  { id: 'ms', lang: 'Malay', text: 'Saya cinta padamu, Palak.', short: 'Saya cinta padamu, Palak.', hue: 0.88, colorHex: '#ffa8cf' },
  { id: 'tl', lang: 'Tagalog', text: 'Mahal kita, Palak.', short: 'Mahal kita, Palak.', hue: 0.08, colorHex: '#ffa1c0' },
  { id: 'sw', lang: 'Swahili', text: 'Nakupenda, Palak.', short: 'Nakupenda, Palak.', hue: 0.26, colorHex: '#ffce99' },
  { id: 'pl', lang: 'Polish', text: 'Kocham cię, Palak.', short: 'Kocham cię, Palak.', hue: 0.44, colorHex: '#ffb3d4' },
  { id: 'uk', lang: 'Ukrainian', text: 'Я тебе кохаю, Palak.', short: 'Я тебе кохаю, Palak.', roman: 'Ya tebe kokhayu, Palak', hue: 0.70, colorHex: '#d2adff' },
  { id: 'hu', lang: 'Hungarian', text: 'Szeretlek, Palak.', short: 'Szeretlek, Palak.', hue: 0.94, colorHex: '#ff9ec8' },
  { id: 'ro', lang: 'Romanian', text: 'Te iubesc, Palak.', short: 'Te iubesc, Palak.', hue: 0.11, colorHex: '#ffdc9c' },
  { id: 'cs', lang: 'Czech', text: 'Miluji tě, Palak.', short: 'Miluji tě, Palak.', hue: 0.33, colorHex: '#ffc8aa' },
  { id: 'fi', lang: 'Finnish', text: 'Rakastan sinua, Palak.', short: 'Rakastan sinua, Palak.', hue: 0.56, colorHex: '#e6b2ff' },
  { id: 'no', lang: 'Norwegian', text: 'Jeg elsker deg, Palak.', short: 'Jeg elsker deg, Palak.', hue: 0.60, colorHex: '#d9b8ff' },
  { id: 'da', lang: 'Danish', text: 'Jeg elsker dig, Palak.', short: 'Jeg elsker dig, Palak.', hue: 0.82, colorHex: '#ffb3dc' },
  { id: 'hr', lang: 'Croatian', text: 'Volim te, Palak.', short: 'Volim te, Palak.', hue: 0.22, colorHex: '#ffd796' },
  { id: 'ga', lang: 'Irish', text: 'Tá grá agam duit, Palak.', short: 'Tá grá agam duit, Palak.', hue: 0.50, colorHex: '#f5b0da' },
  { id: 'cy', lang: 'Welsh', text: "Rwy'n dy garu di, Palak.", short: "Rwy'n dy garu di, Palak.", hue: 0.71, colorHex: '#cdb0ff' },
  { id: 'is', lang: 'Icelandic', text: 'Ég elska þig, Palak.', short: 'Ég elska þig, Palak.', hue: 0.96, colorHex: '#ffa0c6' },
  { id: 'ka', lang: 'Georgian', text: 'მიყვარხარ, Palak.', short: 'მიყვარხარ, Palak.', roman: 'Miq’varkhar, Palak', hue: 0.15, colorHex: '#ffdca1' },
  { id: 'hy', lang: 'Armenian', text: 'Սիրում եմ քեզ, Palak.', short: 'Սիրում եմ քեզ, Palak.', roman: 'Sirum em k’ez, Palak', hue: 0.39, colorHex: '#ffc0b8' },
  { id: 'haw', lang: 'Hawaiian', text: 'Aloha wau iā ʻoe, Palak.', short: 'Aloha wau iā ʻoe, Palak.', hue: 0.63, colorHex: '#d8b4ff' },
  { id: 'mi', lang: 'Maori', text: 'Aroha ahau ki a koe, Palak.', short: 'Aroha ahau ki a koe, Palak.', hue: 0.81, colorHex: '#ffb0d6' },
  { id: 'la', lang: 'Latin', text: 'Te amo, Palak.', short: 'Te amo, Palak.', hue: 0.50, colorHex: '#ffe1a8' },
  { id: 'sk', lang: 'Slovak', text: 'Ľúbim ťa, Palak.', short: 'Ľúbim ťa, Palak.', hue: 0.29, colorHex: '#ffd09f' },
  { id: 'sl', lang: 'Slovenian', text: 'Ljubim te, Palak.', short: 'Ljubim te, Palak.', hue: 0.43, colorHex: '#ffb6d2' },
];
