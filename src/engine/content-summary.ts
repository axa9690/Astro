/**
 * Teaser wording (website result screen; the sentences are short on purpose, the site blurs them until payment) in English, Telugu, Hindi and Tamil.
 * Sentences are built so a placeholder never needs a case ending glued to it (a sign, month or date name always stands alone),
 * which keeps te/ta grammatical whatever the name is. AI-drafted te/hi/ta: have a native reader review before launch.
 */
import { PLANET_NAMES } from '../i18n';
import type { Lang, OutlookCategory, PlanetKey } from '../types/report';

export interface SummaryWords {
  tagStrong: string; tagSteady: string; tagKey: string;
  label: Record<OutlookCategory, string>;
  range(from: string, to: string): string;
  ordinal(n: number): string;
  strongHead(label: string, when: string): string;
  strongText(label: string, when: string, rating: number): string;
  steadyHead(label: string, when: string): string;
  steadyText(label: string, when: string, rating: number): string;
  jupHead(from: string, to: string): string;
  satHead(from: string, to: string): string;
  jupText(sign: string, house: number): string;
  satText(sign: string, house: number): string;
  mahaHead(maha: string): string;
  mahaText(maha: string): string;
  insideHead: string;
  inside(remedies: number, days: number, maha: string): string[];
}

const en: SummaryWords = {
  tagStrong: 'Your strongest window', tagSteady: 'Your steadiest stretch', tagKey: 'Your key opportunity',
  label: { career: 'career and work', finances: 'money', love: 'love and marriage', health: 'health', relationships: 'family and home' },
  range: (a, b) => `${a} to ${b}`,
  ordinal: (n) => {
    const v = n % 100;
    return `${n}${v >= 11 && v <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th'}`;
  },
  strongHead: (l, w) => `Your strongest ${l} window opens in ${w}.`,
  strongText: (l, w, r) => `Rated ${r} out of 5 for ${l}. A good time to act on plans you have been holding.`,
  steadyHead: (l, w) => `Your steadiest stretch for ${l} is ${w}.`,
  steadyText: (l, w, r) => `No month tops ${r} out of 5 for ${l}, so steady effort beats big moves.`,
  jupHead: (a, b) => `Jupiter is on your side from ${a} to ${b}.`,
  satHead: (a, b) => `Saturn rewards patient work from ${a} to ${b}.`,
  jupText: (s, h) => `Jupiter moves through ${s}, the ${en.ordinal(h)} house from your Moon sign. Good for learning, saving and new starts.`,
  satText: (s, h) => `Saturn moves through ${s}, the ${en.ordinal(h)} house from your Moon sign. Steady effort pays off.`,
  mahaHead: (m) => `Your ${m} Mahadasha shapes your 2027.`,
  mahaText: (m) => `Your ${m} period runs through 2027. Your report shows how to use each month.`,
  insideHead: 'Inside your full 7-page report',
  inside: (r, d, m) => [
    'A note for each of the 12 months',
    `${r} simple remedies, lucky colours, gem and number`,
    `${d} favourable days (muhurtham)`,
    `Saturn, Jupiter, Rahu, Ketu and your ${m} dasha`,
  ],
};

const te: SummaryWords = {
  tagStrong: 'మీ అత్యంత బలమైన సమయం', tagSteady: 'మీ స్థిరమైన కాలం', tagKey: 'మీ ముఖ్య అవకాశం',
  label: { career: 'ఉద్యోగం మరియు పని', finances: 'ధనం', love: 'ప్రేమ మరియు వివాహం', health: 'ఆరోగ్యం', relationships: 'కుటుంబం మరియు ఇల్లు' },
  range: (a, b) => `${a} నుండి ${b} వరకు`,
  ordinal: (n) => `${n}వ`,
  strongHead: (l, w) => `${l} విషయంలో మీ అత్యంత బలమైన సమయం: ${w}.`,
  strongText: (l, w, r) => `${l} కోసం 5కి ${r}. ఆలస్యం చేసిన ప్రణాళికలను అమలు చేయడానికి మంచి సమయం.`,
  steadyHead: (l, w) => `${l} విషయంలో మీ స్థిరమైన కాలం: ${w}.`,
  steadyText: (l, w, r) => `${l} కోసం ఏ నెలా 5కి ${r} దాటలేదు, కాబట్టి పెద్ద నిర్ణయాల కంటే నిలకడైన కృషి మేలు.`,
  jupHead: (a, b) => `${a} నుండి ${b} వరకు గురుడు మీకు అనుకూలంగా ఉన్నాడు.`,
  satHead: (a, b) => `${a} నుండి ${b} వరకు శని ఓర్పుతో చేసిన పనికి ఫలితం ఇస్తాడు.`,
  jupText: (s, h) => `గురుడు ${s} రాశిలో, మీ చంద్ర రాశి నుండి ${te.ordinal(h)} ఇంట్లో ఉన్నాడు. నేర్చుకోవడానికి, పొదుపుకు, కొత్త ప్రారంభాలకు మంచిది.`,
  satText: (s, h) => `శని ${s} రాశిలో, మీ చంద్ర రాశి నుండి ${te.ordinal(h)} ఇంట్లో ఉన్నాడు. నిలకడైన కృషికి ఫలితం దక్కుతుంది.`,
  mahaHead: (m) => `మీ ${m} మహాదశ మీ 2027ను నడిపిస్తుంది.`,
  mahaText: (m) => `మీ ${m} దశ 2027 అంతా కొనసాగుతుంది. ప్రతి నెలను ఎలా వాడుకోవాలో మీ రిపోర్ట్ చూపిస్తుంది.`,
  insideHead: 'మీ పూర్తి 7 పేజీల రిపోర్ట్ లోపల',
  inside: (r, d, m) => [
    '12 నెలలకూ ఒక్కో నోట్',
    `${r} సులభమైన పరిహారాలు, అదృష్ట రంగులు, రత్నం, సంఖ్య`,
    `${d} శుభ తేదీలు (ముహూర్తం)`,
    `శని, గురు, రాహు, కేతు, మీ ${m} దశ`,
  ],
};

const hi: SummaryWords = {
  tagStrong: 'आपकी सबसे मज़बूत अवधि', tagSteady: 'आपकी सबसे स्थिर अवधि', tagKey: 'आपका मुख्य अवसर',
  label: { career: 'करियर और काम', finances: 'धन', love: 'प्रेम और विवाह', health: 'स्वास्थ्य', relationships: 'परिवार और घर' },
  range: (a, b) => `${a} से ${b} तक`,
  ordinal: (n) => `${n}`,
  strongHead: (l, w) => `${l} के लिए आपकी सबसे मज़बूत अवधि: ${w}।`,
  strongText: (l, w, r) => `${l} के लिए 5 में से ${r}। रोकी हुई योजनाओं पर काम करने का अच्छा समय।`,
  steadyHead: (l, w) => `${l} के लिए आपकी सबसे स्थिर अवधि: ${w}।`,
  steadyText: (l, w, r) => `${l} के लिए कोई महीना 5 में से ${r} से ऊपर नहीं, इसलिए लगातार मेहनत काम आएगी।`,
  jupHead: (a, b) => `${a} से ${b} तक गुरु आपके पक्ष में हैं।`,
  satHead: (a, b) => `${a} से ${b} तक शनि धैर्य से किए गए काम का फल देते हैं।`,
  jupText: (s, h) => `गुरु ${s} राशि में, आपकी चंद्र राशि से भाव ${hi.ordinal(h)} में हैं। सीखने, बचत और नई शुरुआत के लिए अच्छा समय।`,
  satText: (s, h) => `शनि ${s} राशि में, आपकी चंद्र राशि से भाव ${hi.ordinal(h)} में हैं। लगातार मेहनत का फल मिलेगा।`,
  mahaHead: (m) => `आपकी ${m} महादशा आपके 2027 को दिशा देती है।`,
  mahaText: (m) => `आपकी ${m} दशा पूरे 2027 में चलेगी। रिपोर्ट बताती है कि हर महीने का अच्छा उपयोग कैसे करें।`,
  insideHead: 'आपकी पूरी 7 पन्नों की रिपोर्ट में क्या है',
  inside: (r, d, m) => [
    'हर महीने के लिए एक नोट',
    `${r} सरल उपाय, शुभ रंग, रत्न और अंक`,
    `${d} शुभ तिथियाँ (मुहूर्त)`,
    `शनि, गुरु, राहु, केतु और आपकी ${m} दशा`,
  ],
};

const ta: SummaryWords = {
  tagStrong: 'உங்கள் மிக வலுவான காலம்', tagSteady: 'உங்கள் நிலையான காலம்', tagKey: 'உங்கள் முக்கிய வாய்ப்பு',
  label: { career: 'தொழில் மற்றும் வேலை', finances: 'பணம்', love: 'காதல் மற்றும் திருமணம்', health: 'ஆரோக்கியம்', relationships: 'குடும்பம் மற்றும் வீடு' },
  range: (a, b) => `${a} முதல் ${b} வரை`,
  ordinal: (n) => `${n}-ஆம்`,
  strongHead: (l, w) => `${l} விஷயத்தில் உங்கள் மிக வலுவான காலம்: ${w}.`,
  strongText: (l, w, r) => `${l} விஷயத்தில் 5-இல் ${r}. தள்ளிப்போட்ட திட்டங்களைச் செயல்படுத்த நல்ல நேரம்.`,
  steadyHead: (l, w) => `${l} விஷயத்தில் உங்கள் நிலையான காலம்: ${w}.`,
  steadyText: (l, w, r) => `${l} விஷயத்தில் எந்த மாதமும் 5-இல் ${r}-க்கு மேல் இல்லை, எனவே நிலையான முயற்சியே நல்லது.`,
  jupHead: (a, b) => `${a} முதல் ${b} வரை குரு உங்களுக்குச் சாதகமாக இருக்கிறார்.`,
  satHead: (a, b) => `${a} முதல் ${b} வரை சனி பொறுமையான உழைப்புக்குப் பலன் தருகிறார்.`,
  jupText: (s, h) => `குரு ${s} ராசியில், உங்கள் சந்திர ராசியிலிருந்து ${ta.ordinal(h)} வீட்டில் உள்ளார். கற்றல், சேமிப்பு, புதிய தொடக்கங்களுக்கு நல்லது.`,
  satText: (s, h) => `சனி ${s} ராசியில், உங்கள் சந்திர ராசியிலிருந்து ${ta.ordinal(h)} வீட்டில் உள்ளார். நிலையான முயற்சிக்குப் பலன் கிடைக்கும்.`,
  mahaHead: (m) => `உங்கள் ${m} மகா தசை உங்கள் 2027-ஐ வழிநடத்துகிறது.`,
  mahaText: (m) => `உங்கள் ${m} தசை 2027 முழுவதும் தொடரும். ஒவ்வொரு மாதத்தையும் எப்படிப் பயன்படுத்துவது என்பதை அறிக்கை காட்டும்.`,
  insideHead: 'உங்கள் முழு 7 பக்க அறிக்கையில் என்ன இருக்கிறது',
  inside: (r, d, m) => [
    'ஒவ்வொரு மாதத்துக்கும் ஒரு குறிப்பு',
    `${r} எளிய பரிகாரங்கள், அதிர்ஷ்ட நிறங்கள், ரத்தினம், எண்`,
    `${d} நல்ல நாட்கள் (முகூர்த்தம்)`,
    `சனி, குரு, ராகு, கேது, உங்கள் ${m} தசை`,
  ],
};

export const SUMMARY_WORDS: Record<Lang, SummaryWords> = { en, te, hi, ta };

// "Sun period" needs the planet's stem in Telugu and Tamil ("సూర్య దశ", "சூரிய தசை"), not the name of the god; en and hi use the usual names.
const LORD_STEM: Record<'te' | 'ta', Record<PlanetKey, string>> = {
  te: { sun: 'సూర్య', moon: 'చంద్ర', mars: 'కుజ', mercury: 'బుధ', jupiter: 'గురు', venus: 'శుక్ర', saturn: 'శని', rahu: 'రాహు', ketu: 'కేతు' },
  ta: { sun: 'சூரிய', moon: 'சந்திர', mars: 'செவ்வாய்', mercury: 'புதன்', jupiter: 'குரு', venus: 'சுக்கிர', saturn: 'சனி', rahu: 'ராகு', ketu: 'கேது' },
};
export const dashaLord = (planet: PlanetKey, lang: Lang): string => (lang === 'te' || lang === 'ta' ? LORD_STEM[lang][planet] : PLANET_NAMES[planet][lang]);
