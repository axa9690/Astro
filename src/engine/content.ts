/**
 * Text bank for the rule-based predictions. All strings are [en, te, hi, ta].
 * Drafted by AI; a native reader should review te/hi/ta before customer use.
 * Placeholders in {braces} are filled by predict.ts. Tone is tasteful and non-explicit.
 */
import type { LocalizedText, OutlookCategory } from '../types/report';

export type Row = readonly [string, string, string, string];
export const lt = ([en, te, hi, ta]: Row): LocalizedText => ({ en, te, hi, ta });

export type Tier = 'high' | 'mid' | 'low';
export const tierOf = (r: number): Tier => (r >= 4 ? 'high' : r === 3 ? 'mid' : 'low');

/** What each category is about, used inside sentences. */
export const AREA: Record<OutlookCategory, Row> = {
  career: ['career and standing', 'వృత్తి, ఉద్యోగ స్థితి', 'करियर और प्रतिष्ठा', 'தொழில் மற்றும் நிலை'],
  finances: ['income and savings', 'ఆదాయం, పొదుపు', 'आय और बचत', 'வருமானம் மற்றும் சேமிப்பு'],
  health: ['health and energy', 'ఆరోగ్యం, శక్తి', 'स्वास्थ्य और ऊर्जा', 'ஆரோக்கியம் மற்றும் ஆற்றல்'],
  relationships: ['family and relationships', 'కుటుంబం, బంధాలు', 'परिवार और रिश्ते', 'குடும்பம் மற்றும் உறவுகள்'],
  love: ['love and romance', 'ప్రేమ, దాంపత్య జీవితం', 'प्रेम और दांपत्य जीवन', 'காதல் மற்றும் இல்லற வாழ்க்கை'],
};

export const POINT_TITLES = {
  planet: ['Planetary influence', 'గ్రహ ప్రభావం', 'ग्रह प्रभाव', 'கிரக தாக்கம்'] as Row,
  timing: ['Timing', 'సమయ సూచన', 'समय संकेत', 'நேரக் குறிப்பு'] as Row,
};

export type Class3 = 'support' | 'mixed' | 'pressure';

/** One sentence per class. {planet} {sign} {house} {area}; the house is counted from the Moon sign. */
export const PLANET_SENTENCE: Record<Class3, Row> = {
  support: [
    '{planet} spends most of 2027 in {sign}, {house} from your Moon sign, a supportive placement for {area}.',
    '{planet} 2027లో ఎక్కువ కాలం {sign}లో, అంటే చంద్ర రాశి నుండి {house}లో ఉంటాడు; {area} విషయంలో ఇది అనుకూల స్థితి.',
    '{planet} 2027 में अधिकांश समय {sign} में, यानी चंद्र राशि से {house} में रहता है; {area} के लिए यह अनुकूल स्थिति है।',
    '{planet} 2027-ல் பெரும்பாலும் {sign}-இல், அதாவது சந்திர ராசியிலிருந்து {house} இருக்கிறார்; {area} விஷயத்தில் இது சாதகமான நிலை.',
  ],
  mixed: [
    '{planet} spends most of 2027 in {sign}, {house} from your Moon sign, a mixed placement for {area}: results come through steady effort.',
    '{planet} 2027లో ఎక్కువ కాలం {sign}లో, అంటే చంద్ర రాశి నుండి {house}లో ఉంటాడు; ఇది మిశ్రమ స్థితి, {area} విషయంలో స్థిరమైన కృషితోనే ఫలితం.',
    '{planet} 2027 में अधिकांश समय {sign} में, यानी चंद्र राशि से {house} में रहता है; यह मिश्रित स्थिति है, {area} में स्थिर प्रयास से ही फल मिलता है।',
    '{planet} 2027-ல் பெரும்பாலும் {sign}-இல், அதாவது சந்திர ராசியிலிருந்து {house} இருக்கிறார்; இது கலவையான நிலை, {area} விஷயத்தில் நிலையான முயற்சியால் பலன் கிடைக்கும்.',
  ],
  pressure: [
    '{planet} spends most of 2027 in {sign}, {house} from your Moon sign, a demanding placement for {area}: go slowly and avoid big risks.',
    '{planet} 2027లో ఎక్కువ కాలం {sign}లో, అంటే చంద్ర రాశి నుండి {house}లో ఉంటాడు; ఇది సవాలుగా ఉండే స్థితి, {area} విషయంలో నెమ్మదిగా, పెద్ద ప్రమాదాలు లేకుండా ముందుకు సాగండి.',
    '{planet} 2027 में अधिकांश समय {sign} में, यानी चंद्र राशि से {house} में रहता है; यह चुनौतीपूर्ण स्थिति है, {area} में धीरे चलें और बड़े जोखिम से बचें।',
    '{planet} 2027-ல் பெரும்பாலும் {sign}-இல், அதாவது சந்திர ராசியிலிருந்து {house} இருக்கிறார்; இது சவாலான நிலை, {area} விஷயத்தில் நிதானமாகச் செல்லுங்கள், பெரிய ஆபத்துகளைத் தவிர்க்குங்கள்.',
  ],
};

export const TIMING = {
  best: ['Strongest months: {list}.', 'అత్యంత అనుకూల నెలలు: {list}.', 'सबसे अनुकूल महीने: {list}।', 'மிகவும் சாதகமான மாதங்கள்: {list}.'] as Row,
  slow: [' Go slower in {list}.', ' {list} నెలల్లో నెమ్మదిగా ముందుకు సాగండి.', ' {list} में धीरे चलें।', ' {list} மாதங்களில் நிதானமாகச் செல்லுங்கள்.'] as Row,
  none: [
    'No single month stands out; steady progress through the year is the pattern.',
    'ప్రత్యేకంగా ఒక నెల కనిపించదు; సంవత్సరమంతా స్థిరమైన పురోగతి ఉంటుంది.',
    'कोई एक महीना विशेष नहीं है; पूरे वर्ष स्थिर प्रगति का क्रम रहता है।',
    'தனியாக ஒரு மாதம் மட்டும் சிறப்பாகத் தெரியவில்லை; ஆண்டு முழுவதும் நிலையான முன்னேற்றம் இருக்கும்.',
  ] as Row,
  careIn: ['Take extra care in {month}.', '{month} నెలలో మరింత జాగ్రత్త అవసరం.', '{month} में विशेष सावधानी रखें।', '{month} மாதத்தில் கூடுதல் கவனம் தேவை.'] as Row,
};

/** Gochara classes by house counted from the natal Moon sign. */
export const JUPITER_CLASS: Record<number, Class3> = {
  1: 'mixed', 2: 'support', 3: 'mixed', 4: 'mixed', 5: 'support', 6: 'pressure',
  7: 'support', 8: 'pressure', 9: 'support', 10: 'mixed', 11: 'support', 12: 'pressure',
};
export const SATURN_CLASS: Record<number, Class3> = {
  1: 'pressure', 2: 'pressure', 3: 'support', 4: 'mixed', 5: 'mixed', 6: 'support',
  7: 'mixed', 8: 'pressure', 9: 'mixed', 10: 'mixed', 11: 'support', 12: 'pressure',
};

export const YEAR_THEME: Record<Tier, Row> = {
  high: [
    'A promising year of progress and recognition.',
    'పురోగతి, గుర్తింపు లభించే ఆశాజనక సంవత్సరం.',
    'प्रगति और पहचान देने वाला आशाजनक वर्ष।',
    'முன்னேற்றமும் அங்கீகாரமும் தரும் நம்பிக்கையான ஆண்டு.',
  ],
  mid: [
    'A balanced year: steady effort brings steady results.',
    'సమతుల్య సంవత్సరం: స్థిరమైన కృషికి స్థిరమైన ఫలితం.',
    'संतुलित वर्ष: स्थिर प्रयास से स्थिर परिणाम।',
    'சமநிலையான ஆண்டு: நிலையான முயற்சிக்கு நிலையான பலன்.',
  ],
  low: [
    'A year that asks for patience and care; protect your gains and build slowly.',
    'ఓర్పు, జాగ్రత్త అవసరమైన సంవత్సరం; సాధించినదాన్ని కాపాడుకుంటూ నెమ్మదిగా ముందుకు సాగండి.',
    'धैर्य और सावधानी माँगने वाला वर्ष; उपलब्धियाँ सुरक्षित रखें और धीरे-धीरे आगे बढ़ें।',
    'பொறுமையும் கவனமும் தேவைப்படும் ஆண்டு; சேர்த்ததைக் காத்து மெதுவாக முன்னேறுங்கள்.',
  ],
};
/** Slow-planet effect line: {planet} {segments}. Segment: "{sign} ({from}–{to})". */
export const EFFECT: Record<'jupiter' | 'saturn', Record<Class3, Row>> = {
  jupiter: {
    support: ['Jupiter\'s path this year is generally supportive: {segments}.', 'ఈ సంవత్సరం గురుడి సంచారం సాధారణంగా అనుకూలం: {segments}.', 'इस वर्ष गुरु का गोचर सामान्यतः अनुकूल है: {segments}।', 'இந்த ஆண்டு குருவின் சஞ்சாரம் பொதுவாகச் சாதகம்: {segments}.'],
    mixed: ['Jupiter\'s path this year gives mixed results: {segments}.', 'ఈ సంవత్సరం గురుడి సంచారం మిశ్రమ ఫలితాలు ఇస్తుంది: {segments}.', 'इस वर्ष गुरु का गोचर मिश्रित फल देता है: {segments}।', 'இந்த ஆண்டு குருவின் சஞ்சாரம் கலவையான பலன்களைத் தரும்: {segments}.'],
    pressure: ['Jupiter\'s path this year asks for caution with big commitments: {segments}.', 'ఈ సంవత్సరం గురుడి సంచారంలో పెద్ద నిబద్ధతల విషయంలో జాగ్రత్త అవసరం: {segments}.', 'इस वर्ष गुरु के गोचर में बड़े वादों के प्रति सावधानी ज़रूरी है: {segments}।', 'இந்த ஆண்டு குருவின் சஞ்சாரத்தில் பெரிய கடமைகளில் எச்சரிக்கை தேவை: {segments}.'],
  },
  saturn: {
    support: ['Saturn\'s path this year rewards discipline: {segments}.', 'ఈ సంవత్సరం శని సంచారం క్రమశిక్షణకు ఫలితమిస్తుంది: {segments}.', 'इस वर्ष शनि का गोचर अनुशासन का फल देता है: {segments}।', 'இந்த ஆண்டு சனியின் சஞ்சாரம் ஒழுக்கத்திற்குப் பலன் தரும்: {segments}.'],
    mixed: ['Saturn\'s path this year brings steady workload and slow, lasting gains: {segments}.', 'ఈ సంవత్సరం శని సంచారంలో పని భారం, నెమ్మదిగా స్థిరమైన లాభాలు ఉంటాయి: {segments}.', 'इस वर्ष शनि के गोचर में काम का बोझ और धीमे, टिकाऊ लाभ हैं: {segments}।', 'இந்த ஆண்டு சனியின் சஞ்சாரத்தில் வேலைப்பளுவும் மெதுவான நிலையான லாபமும் இருக்கும்: {segments}.'],
    pressure: ['Saturn\'s path this year is testing; patience, routine and health care help: {segments}.', 'ఈ సంవత్సరం శని సంచారం పరీక్షాత్మకం; ఓర్పు, క్రమశిక్షణ, ఆరోగ్య జాగ్రత్త సహాయపడతాయి: {segments}.', 'इस वर्ष शनि का गोचर परीक्षा लेने वाला है; धैर्य, दिनचर्या और स्वास्थ्य-देखभाल सहायक होंगी: {segments}।', 'இந்த ஆண்டு சனியின் சஞ்சாரம் சோதனையானது; பொறுமை, ஒழுங்கு, ஆரோக்கியக் கவனம் உதவும்: {segments}.'],
  },
};
