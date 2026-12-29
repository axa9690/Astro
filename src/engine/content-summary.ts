/**
 * Teaser wording (website result screen) in English, Telugu, Hindi and Tamil.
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
  /** Shared first sentence: both signs. */
  signs(zodiac: string, moon: string): string;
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
  strongText: (l, w, r) => `Your chart rates ${w} at ${r} out of 5 for ${l}. That is a good time to act on plans you have been holding.`,
  steadyHead: (l, w) => `Your steadiest stretch for ${l} is ${w}.`,
  steadyText: (l, w, r) => `No month is rated above ${r} out of 5 for ${l} this year, so steady effort works better than big moves. ${w} is your calmest stretch.`,
  jupHead: (a, b) => `Jupiter is on your side from ${a} to ${b}.`,
  satHead: (a, b) => `Saturn rewards patient work from ${a} to ${b}.`,
  signs: (z, m) => `Your Zodiac sign is ${z} and your Moon sign is ${m}.`,
  jupText: (s, h) => `Jupiter, the planet of growth and good fortune, moves through ${s}, which is the ${en.ordinal(h)} house from your Moon sign. That is one of its helpful places for you, so use this time for learning, saving and new beginnings.`,
  satText: (s, h) => `Saturn, the planet of discipline, moves through ${s}, the ${en.ordinal(h)} house from your Moon sign. That is a helpful place for you, so steady effort in this time is likely to pay off.`,
  mahaHead: (m) => `Your ${m} Mahadasha shapes your 2027.`,
  mahaText: (m) => `The ${m} period you are in runs through 2027, and your report shows how to use each month of it well.`,
  insideHead: 'Inside your full 7-page report',
  inside: (r, d, m) => [
    'A note for each of the 12 months, with the planets behind it',
    `${r} simple remedies, and your lucky colours, gem and number`,
    `${d} favourable days (muhurtham) to plan around`,
    `A full planet breakdown: Saturn, Jupiter, Rahu and Ketu, and your ${m} dasha`,
  ],
};

const te: SummaryWords = {
  tagStrong: 'మీ అత్యంత బలమైన సమయం', tagSteady: 'మీ స్థిరమైన కాలం', tagKey: 'మీ ముఖ్య అవకాశం',
  label: { career: 'ఉద్యోగం మరియు పని', finances: 'ధనం', love: 'ప్రేమ మరియు వివాహం', health: 'ఆరోగ్యం', relationships: 'కుటుంబం మరియు ఇల్లు' },
  range: (a, b) => `${a} నుండి ${b} వరకు`,
  ordinal: (n) => `${n}వ`,
  strongHead: (l, w) => `${l} విషయంలో మీ అత్యంత బలమైన సమయం: ${w}.`,
  strongText: (l, w, r) => `${l} కోసం మీ జాతకం ఈ కాలానికి (${w}) 5కి ${r} ఇచ్చింది. ఆలస్యం చేస్తూ వచ్చిన ప్రణాళికలను అమలు చేయడానికి ఇది మంచి సమయం.`,
  steadyHead: (l, w) => `${l} విషయంలో మీ స్థిరమైన కాలం: ${w}.`,
  steadyText: (l, w, r) => `ఈ సంవత్సరం ${l} కోసం ఏ నెలకూ 5కి ${r} కంటే ఎక్కువ రాలేదు. కాబట్టి పెద్ద నిర్ణయాల కంటే నిలకడైన కృషి మేలు. ${w}: మీకు అత్యంత ప్రశాంతమైన కాలం.`,
  jupHead: (a, b) => `${a} నుండి ${b} వరకు గురుడు మీకు అనుకూలంగా ఉన్నాడు.`,
  satHead: (a, b) => `${a} నుండి ${b} వరకు శని ఓర్పుతో చేసిన పనికి ఫలితం ఇస్తాడు.`,
  signs: (z, m) => `మీ లగ్న రాశి ${z}, చంద్ర రాశి ${m}.`,
  jupText: (s, h) => `వృద్ధికి, అదృష్టానికి కారకుడైన గురుడు ${s} రాశిలో సంచరిస్తున్నాడు; అది మీ చంద్ర రాశి నుండి ${te.ordinal(h)} ఇల్లు. ఇది మీకు అనుకూలమైన స్థానం, కాబట్టి నేర్చుకోవడానికి, పొదుపుకు, కొత్త ప్రారంభాలకు ఈ సమయాన్ని వాడుకోండి.`,
  satText: (s, h) => `క్రమశిక్షణకు కారకుడైన శని ${s} రాశిలో సంచరిస్తున్నాడు; అది మీ చంద్ర రాశి నుండి ${te.ordinal(h)} ఇల్లు. ఇది మీకు అనుకూలమైన స్థానం, కాబట్టి ఈ సమయంలో నిలకడైన కృషికి ఫలితం దక్కే అవకాశం ఉంది.`,
  mahaHead: (m) => `మీ ${m} మహాదశ మీ 2027ను నడిపిస్తుంది.`,
  mahaText: (m) => `మీరు ఇప్పుడు ఉన్న ${m} దశ 2027 అంతా కొనసాగుతుంది. దాని ప్రతి నెలను ఎలా బాగా ఉపయోగించుకోవాలో మీ రిపోర్ట్ చూపిస్తుంది.`,
  insideHead: 'మీ పూర్తి 7 పేజీల రిపోర్ట్ లోపల',
  inside: (r, d, m) => [
    '12 నెలల్లో ప్రతి నెలకు ఒక నోట్, వెనుక ఉన్న గ్రహాలతో సహా',
    `${r} సులభమైన పరిహారాలు, మీ అదృష్ట రంగులు, రత్నం, సంఖ్య`,
    `ప్లాన్ చేసుకోవడానికి ${d} శుభ తేదీలు (ముహూర్తం)`,
    `పూర్తి గ్రహ విశ్లేషణ: శని, గురు, రాహు, కేతు, మరియు మీ ${m} దశ`,
  ],
};

const hi: SummaryWords = {
  tagStrong: 'आपकी सबसे मज़बूत अवधि', tagSteady: 'आपकी सबसे स्थिर अवधि', tagKey: 'आपका मुख्य अवसर',
  label: { career: 'करियर और काम', finances: 'धन', love: 'प्रेम और विवाह', health: 'स्वास्थ्य', relationships: 'परिवार और घर' },
  range: (a, b) => `${a} से ${b} तक`,
  ordinal: (n) => `${n}`,
  strongHead: (l, w) => `${l} के लिए आपकी सबसे मज़बूत अवधि: ${w}।`,
  strongText: (l, w, r) => `आपकी कुंडली ${w} की अवधि को ${l} के लिए 5 में से ${r} देती है। यह उन योजनाओं पर काम करने का अच्छा समय है जिन्हें आप रोके हुए थे।`,
  steadyHead: (l, w) => `${l} के लिए आपकी सबसे स्थिर अवधि: ${w}।`,
  steadyText: (l, w, r) => `इस साल ${l} के लिए कोई भी महीना 5 में से ${r} से ऊपर नहीं है, इसलिए बड़े कदमों से ज़्यादा लगातार मेहनत काम आएगी। ${w}: आपकी सबसे शांत अवधि।`,
  jupHead: (a, b) => `${a} से ${b} तक गुरु आपके पक्ष में हैं।`,
  satHead: (a, b) => `${a} से ${b} तक शनि धैर्य से किए गए काम का फल देते हैं।`,
  signs: (z, m) => `आपकी लग्न राशि ${z} और चंद्र राशि ${m} है।`,
  jupText: (s, h) => `विकास और सौभाग्य के ग्रह गुरु ${s} राशि में गोचर कर रहे हैं, जो आपकी चंद्र राशि से भाव ${hi.ordinal(h)} है। यह आपके लिए अनुकूल स्थानों में से एक है, इसलिए इस समय को सीखने, बचत और नई शुरुआत के लिए इस्तेमाल करें।`,
  satText: (s, h) => `अनुशासन के ग्रह शनि ${s} राशि में गोचर कर रहे हैं, जो आपकी चंद्र राशि से भाव ${hi.ordinal(h)} है। यह आपके लिए अनुकूल स्थान है, इसलिए इस समय लगातार मेहनत का फल मिलने की संभावना है।`,
  mahaHead: (m) => `आपकी ${m} महादशा आपके 2027 को दिशा देती है।`,
  mahaText: (m) => `आप जिस ${m} दशा में हैं, वह पूरे 2027 में चलेगी, और आपकी रिपोर्ट दिखाती है कि इसके हर महीने का अच्छा उपयोग कैसे करें।`,
  insideHead: 'आपकी पूरी 7 पन्नों की रिपोर्ट में क्या है',
  inside: (r, d, m) => [
    '12 महीनों में से हर महीने का नोट, उसके पीछे के ग्रहों के साथ',
    `${r} सरल उपाय, और आपके शुभ रंग, रत्न और अंक`,
    `योजना बनाने के लिए ${d} शुभ तिथियाँ (मुहूर्त)`,
    `ग्रहों का पूरा विश्लेषण: शनि, गुरु, राहु और केतु, और आपकी ${m} दशा`,
  ],
};

const ta: SummaryWords = {
  tagStrong: 'உங்கள் மிக வலுவான காலம்', tagSteady: 'உங்கள் நிலையான காலம்', tagKey: 'உங்கள் முக்கிய வாய்ப்பு',
  label: { career: 'தொழில் மற்றும் வேலை', finances: 'பணம்', love: 'காதல் மற்றும் திருமணம்', health: 'ஆரோக்கியம்', relationships: 'குடும்பம் மற்றும் வீடு' },
  range: (a, b) => `${a} முதல் ${b} வரை`,
  ordinal: (n) => `${n}-ஆம்`,
  strongHead: (l, w) => `${l} விஷயத்தில் உங்கள் மிக வலுவான காலம்: ${w}.`,
  strongText: (l, w, r) => `${l} விஷயத்தில், இந்தக் காலத்தை (${w}) உங்கள் ஜாதகம் 5-இல் ${r} என மதிப்பிடுகிறது. நீங்கள் தள்ளிப்போட்டு வந்த திட்டங்களைச் செயல்படுத்த இது நல்ல நேரம்.`,
  steadyHead: (l, w) => `${l} விஷயத்தில் உங்கள் நிலையான காலம்: ${w}.`,
  steadyText: (l, w, r) => `இந்த ஆண்டு ${l} விஷயத்தில் எந்த மாதமும் 5-இல் ${r}-க்கு மேல் இல்லை. எனவே பெரிய முடிவுகளை விட நிலையான முயற்சியே நல்லது. ${w}: உங்களுக்கு மிக அமைதியான காலம்.`,
  jupHead: (a, b) => `${a} முதல் ${b} வரை குரு உங்களுக்குச் சாதகமாக இருக்கிறார்.`,
  satHead: (a, b) => `${a} முதல் ${b} வரை சனி பொறுமையான உழைப்புக்குப் பலன் தருகிறார்.`,
  signs: (z, m) => `உங்கள் லக்ன ராசி ${z}, சந்திர ராசி ${m}.`,
  jupText: (s, h) => `வளர்ச்சிக்கும் அதிர்ஷ்டத்துக்கும் உரிய கிரகமான குரு ${s} ராசியில் சஞ்சரிக்கிறார்; அது உங்கள் சந்திர ராசியிலிருந்து ${ta.ordinal(h)} வீடு. இது உங்களுக்குச் சாதகமான இடங்களில் ஒன்று, எனவே கற்றல், சேமிப்பு, புதிய தொடக்கங்களுக்கு இந்த நேரத்தைப் பயன்படுத்துங்கள்.`,
  satText: (s, h) => `ஒழுக்கத்துக்கு உரிய கிரகமான சனி ${s} ராசியில் சஞ்சரிக்கிறார்; அது உங்கள் சந்திர ராசியிலிருந்து ${ta.ordinal(h)} வீடு. இது உங்களுக்குச் சாதகமான இடம், எனவே இந்த நேரத்தில் நிலையான முயற்சி பலன் தர வாய்ப்புள்ளது.`,
  mahaHead: (m) => `உங்கள் ${m} மகா தசை உங்கள் 2027-ஐ வழிநடத்துகிறது.`,
  mahaText: (m) => `நீங்கள் இப்போது இருக்கும் ${m} தசை 2027 முழுவதும் தொடரும். இதன் ஒவ்வொரு மாதத்தையும் எப்படி நன்றாகப் பயன்படுத்துவது என்பதை உங்கள் அறிக்கை காட்டும்.`,
  insideHead: 'உங்கள் முழு 7 பக்க அறிக்கையில் என்ன இருக்கிறது',
  inside: (r, d, m) => [
    '12 மாதங்களில் ஒவ்வொன்றுக்கும் ஒரு குறிப்பு, பின்னணியில் உள்ள கிரகங்களுடன்',
    `${r} எளிய பரிகாரங்கள், மேலும் உங்கள் அதிர்ஷ்ட நிறங்கள், ரத்தினம், எண்`,
    `திட்டமிட ${d} நல்ல நாட்கள் (முகூர்த்தம்)`,
    `முழுமையான கிரகப் பகுப்பாய்வு: சனி, குரு, ராகு, கேது, மற்றும் உங்கள் ${m} தசை`,
  ],
};

export const SUMMARY_WORDS: Record<Lang, SummaryWords> = { en, te, hi, ta };

// "Sun period" needs the planet's stem in Telugu and Tamil ("సూర్య దశ", "சூரிய தசை"), not the name of the god; en and hi use the usual names.
const LORD_STEM: Record<'te' | 'ta', Record<PlanetKey, string>> = {
  te: { sun: 'సూర్య', moon: 'చంద్ర', mars: 'కుజ', mercury: 'బుధ', jupiter: 'గురు', venus: 'శుక్ర', saturn: 'శని', rahu: 'రాహు', ketu: 'కేతు' },
  ta: { sun: 'சூரிய', moon: 'சந்திர', mars: 'செவ்வாய்', mercury: 'புதன்', jupiter: 'குரு', venus: 'சுக்கிர', saturn: 'சனி', rahu: 'ராகு', ketu: 'கேது' },
};
export const dashaLord = (planet: PlanetKey, lang: Lang): string => (lang === 'te' || lang === 'ta' ? LORD_STEM[lang][planet] : PLANET_NAMES[planet][lang]);
