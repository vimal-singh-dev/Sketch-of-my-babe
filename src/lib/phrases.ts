export interface LovePhrase {
  id: string;
  lang: string;
  text: string;
  short: string;
  roman?: string;
  hue: number; // 0..1 relative hue accent bias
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
    c1: [1.0, 0.36, 0.62],
    c2: [1.0, 0.80, 0.44],
    c3: [0.80, 0.42, 1.0],
    c4: [0.46, 0.86, 0.96],
    gradientCss: 'linear-gradient(110deg, #fff5f8 0%, #ff8fc0 28%, #ffe09a 58%, #d7a6ff 84%, #fff5f8 100%)',
    glowRgba: 'rgba(255, 118, 174, 0.55)',
  },
  {
    id: 'champagne',
    name: 'Champagne',
    swatch: 'linear-gradient(135deg, #fff1d0 0%, #f5b963 55%, #e8896b 100%)',
    c1: [1.0, 0.84, 0.52],
    c2: [1.0, 0.62, 0.42],
    c3: [1.0, 0.94, 0.78],
    c4: [0.95, 0.50, 0.56],
    gradientCss: 'linear-gradient(110deg, #fffdf4 0%, #ffe39e 35%, #f8a77b 68%, #fff1d0 100%)',
    glowRgba: 'rgba(248, 192, 108, 0.52)',
  },
  {
    id: 'moonrose',
    name: 'Crimson Velvet',
    swatch: 'linear-gradient(135deg, #ff476f 0%, #ffa8c5 55%, #ffdaea 100%)',
    c1: [1.0, 0.28, 0.45],
    c2: [1.0, 0.64, 0.76],
    c3: [0.92, 0.24, 0.58],
    c4: [1.0, 0.86, 0.88],
    gradientCss: 'linear-gradient(110deg, #fff2f6 0%, #ff6b92 36%, #ffc1d6 68%, #fff2f6 100%)',
    glowRgba: 'rgba(255, 78, 118, 0.55)',
  },
  {
    id: 'aurora',
    name: 'Aurora Silk',
    swatch: 'linear-gradient(135deg, #a78bfa 0%, #67e8f9 55%, #f9a8d4 100%)',
    c1: [0.68, 0.54, 1.0],
    c2: [0.42, 0.90, 0.96],
    c3: [0.98, 0.62, 0.84],
    c4: [0.94, 0.90, 1.0],
    gradientCss: 'linear-gradient(110deg, #f6f4ff 0%, #a5f3fc 32%, #f9a8d4 66%, #c4b5fd 100%)',
    glowRgba: 'rgba(167, 139, 250, 0.52)',
  },
];

export const LOVE_PHRASES: LovePhrase[] = [
  { id: 'en', lang: 'English', text: 'I love you Palak', short: 'I love you Palak', hue: 0.08 },
  { id: 'hi', lang: 'Hindi', text: 'मैं तुमसे प्यार करता हूँ पलक', short: 'मैं तुमसे प्यार करता हूँ पलक', roman: 'Main tumse pyaar karta hoon Palak', hue: 0.16 },
  { id: 'gu', lang: 'Gujarati', text: 'હું તને પ્રેમ કરું છું પલક', short: 'હું તને પ્રેમ કરું છું પલક', roman: 'Hun tane prem karun chhun Palak', hue: 0.34 },
  { id: 'bn', lang: 'Bengali', text: 'আমি তোমায় ভালোবাসি পলক', short: 'আমি তোমায় ভালোবাসি পলক', roman: 'Ami tomay bhalobashi Palak', hue: 0.58 },
  { id: 'fr', lang: 'French', text: "Je t'aime Palak", short: "Je t'aime Palak", hue: 0.82 },
  { id: 'ta', lang: 'Tamil', text: 'நான் உன்னை காதலிக்கிறேன் பலக்', short: 'நான் உன்னை காதலிக்கிறேன்', roman: 'Naan unnai kaadhalikkiren Palak', hue: 0.44 },
  { id: 'te', lang: 'Telugu', text: 'నేను నిన్ను ప్రేమిస్తున్నాను పలక్', short: 'నేను నిన్ను ప్రేమిస్తున్నాను', roman: 'Nenu ninnu premisthunnanu Palak', hue: 0.22 },
  { id: 'ja', lang: 'Japanese', text: '愛してるよ パラク', short: '愛してるよ パラク', roman: 'Aishiteru yo Palak', hue: 0.90 },
  { id: 'ko', lang: 'Korean', text: '사랑해 팔락', short: '사랑해 팔락', roman: 'Saranghae Palak', hue: 0.72 },
  { id: 'es', lang: 'Spanish', text: 'Te amo Palak', short: 'Te amo Palak', hue: 0.04 },
  { id: 'it', lang: 'Italian', text: 'Ti amo Palak', short: 'Ti amo Palak', hue: 0.28 },
  { id: 'mr', lang: 'Marathi', text: 'मी तुझ्यावर प्रेम करतो पलक', short: 'मी तुझ्यावर प्रेम करतो पलक', roman: 'Mi tujhyavar prem karto Palak', hue: 0.64 },
  { id: 'pa', lang: 'Punjabi', text: 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ ਪਲਕ', short: 'ਮੈਂ ਤੈਨੂੰ ਪਿਆਰ ਕਰਦਾ ਹਾਂ', roman: 'Main tainu pyaar karda haan Palak', hue: 0.12 },
  { id: 'kn', lang: 'Kannada', text: 'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ ಪಲಕ್', short: 'ನಾನು ನಿನ್ನನ್ನು ಪ್ರೀತಿಸುತ್ತೇನೆ', roman: 'Naanu ninnannu preethisutthene Palak', hue: 0.48 },
  { id: 'ml', lang: 'Malayalam', text: 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു പലക്', short: 'ഞാൻ നിന്നെ സ്നേഹിക്കുന്നു', roman: 'Njan ninne snehikkunnu Palak', hue: 0.78 },
  { id: 'ur', lang: 'Urdu', text: 'مجھے تم سے پیار ہے پلک', short: 'مجھے تم سے پیار ہے پلک', roman: 'Mujhe tumse pyaar hai Palak', hue: 0.86, rtl: true },
  { id: 'ar', lang: 'Arabic', text: 'أحبك بالاك', short: 'أحبك بالاك', roman: 'Uhibbuki Palak', hue: 0.38, rtl: true },
  { id: 'zh', lang: 'Chinese', text: '我爱你 帕拉克', short: '我爱你 帕拉克', roman: 'Wǒ ài nǐ Palak', hue: 0.18 },
  { id: 'pt', lang: 'Portuguese', text: 'Eu te amo Palak', short: 'Eu te amo Palak', hue: 0.52 },
  { id: 'de', lang: 'German', text: 'Ich liebe dich Palak', short: 'Ich liebe dich Palak', hue: 0.66 },
  { id: 'ru', lang: 'Russian', text: 'Я люблю тебя, Палак', short: 'Я люблю тебя Палак', roman: 'Ya lyublyu tebya Palak', hue: 0.92 },
  { id: 'el', lang: 'Greek', text: "Σ' αγαπώ Παλάκ", short: "Σ' αγαπώ Παλάκ", roman: "S'agapo Palak", hue: 0.40 },
  { id: 'th', lang: 'Thai', text: 'ฉันรักคุณ ปาลัก', short: 'ฉันรักคุณ ปาลัก', roman: 'Chan rak khun Palak', hue: 0.74 },
  { id: 'tr', lang: 'Turkish', text: 'Seni seviyorum Palak', short: 'Seni seviyorum Palak', hue: 0.06 },
  { id: 'vi', lang: 'Vietnamese', text: 'Anh yêu em Palak', short: 'Anh yêu em Palak', hue: 0.30 },
  { id: 'sa', lang: 'Sanskrit', text: 'अहं त्वाम् स्निह्यामि पलक', short: 'अहं त्वाम् स्निह्यामि पलक', roman: 'Aham tvam snihyami Palak', hue: 0.24 },
  { id: 'ne', lang: 'Nepali', text: 'म तिमीलाई माया गर्छु पलक', short: 'म तिमीलाई माया गर्छु पलक', roman: 'Ma timilai maya garchhu Palak', hue: 0.56 },
  { id: 'or', lang: 'Odia', text: 'ମୁଁ ତୁମକୁ ଭଲ ପାଏ ପଲକ', short: 'ମୁଁ ତୁମକୁ ଭଲ ପାଏ', roman: 'Mu tumaku bhala pae Palak', hue: 0.80 },
  { id: 'he', lang: 'Hebrew', text: 'אני אוהב אותך פאלק', short: 'אני אוהב אותך פאלק', roman: 'Ani ohev otach Palak', hue: 0.46, rtl: true },
  { id: 'fa', lang: 'Persian', text: 'دوستت دارم پالاک', short: 'دوستت دارم پالاک', roman: 'Dooset daram Palak', hue: 0.62, rtl: true },
  { id: 'sv', lang: 'Swedish', text: 'Jag älskar dig Palak', short: 'Jag älskar dig Palak', hue: 0.14 },
  { id: 'nl', lang: 'Dutch', text: 'Ik hou van jou Palak', short: 'Ik hou van jou Palak', hue: 0.36 },
  { id: 'id', lang: 'Indonesian', text: 'Aku cinta kamu Palak', short: 'Aku cinta kamu Palak', hue: 0.68 },
  { id: 'ms', lang: 'Malay', text: 'Saya cinta padamu Palak', short: 'Saya cinta padamu Palak', hue: 0.88 },
  { id: 'tl', lang: 'Tagalog', text: 'Mahal kita Palak', short: 'Mahal kita Palak', hue: 0.02 },
  { id: 'sw', lang: 'Swahili', text: 'Nakupenda Palak', short: 'Nakupenda Palak', hue: 0.26 },
  { id: 'pl', lang: 'Polish', text: 'Kocham cię Palak', short: 'Kocham cię Palak', hue: 0.42 },
  { id: 'uk', lang: 'Ukrainian', text: 'Я тебе кохаю, Палак', short: 'Я тебе кохаю Палак', roman: 'Ya tebe kokhayu Palak', hue: 0.76 },
  { id: 'hu', lang: 'Hungarian', text: 'Szeretlek Palak', short: 'Szeretlek Palak', hue: 0.94 },
  { id: 'ro', lang: 'Romanian', text: 'Te iubesc Palak', short: 'Te iubesc Palak', hue: 0.10 },
  { id: 'cs', lang: 'Czech', text: 'Miluji tě Palak', short: 'Miluji tě Palak', hue: 0.32 },
  { id: 'fi', lang: 'Finnish', text: 'Rakastan sinua Palak', short: 'Rakastan sinua Palak', hue: 0.54 },
  { id: 'no', lang: 'Norwegian', text: 'Jeg elsker deg Palak', short: 'Jeg elsker deg Palak', hue: 0.60 },
  { id: 'da', lang: 'Danish', text: 'Jeg elsker dig Palak', short: 'Jeg elsker dig Palak', hue: 0.84 },
  { id: 'hr', lang: 'Croatian', text: 'Volim te Palak', short: 'Volim te Palak', hue: 0.20 },
  { id: 'ga', lang: 'Irish', text: 'Tá grá agam duit Palak', short: 'Tá grá agam duit Palak', hue: 0.48 },
  { id: 'cy', lang: 'Welsh', text: "Rwy'n dy garu di Palak", short: "Rwy'n dy garu di Palak", hue: 0.70 },
  { id: 'is', lang: 'Icelandic', text: 'Ég elska þig Palak', short: 'Ég elska þig Palak', hue: 0.96 },
  { id: 'ka', lang: 'Georgian', text: 'მიყვარხარ პალაკ', short: 'მიყვარხარ პალაკ', roman: 'Miq’varkhar Palak', hue: 0.15 },
  { id: 'hy', lang: 'Armenian', text: 'Սիրում եմ քեզ Պալակ', short: 'Սիրում եմ քեզ Պալակ', roman: 'Sirum em k’ez Palak', hue: 0.39 },
  { id: 'haw', lang: 'Hawaiian', text: 'Aloha wau iā ʻoe Palak', short: 'Aloha wau iā ʻoe Palak', hue: 0.63 },
  { id: 'mi', lang: 'Maori', text: 'Aroha ahau ki a koe Palak', short: 'Aroha ahau ki a koe', hue: 0.81 },
  { id: 'as', lang: 'Assamese', text: 'মই তোমাক ভাল পাওঁ পলক', short: 'মই তোমাক ভাল পাওঁ', roman: 'Moi tomak bhal paon Palak', hue: 0.27 },
  { id: 'la', lang: 'Latin', text: 'Te amo, Palak', short: 'Te amo Palak', hue: 0.50 },
];
