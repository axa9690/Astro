/**
 * Text bank for the planetary-fact lines (cause, effect, timing), the month-by-month notes and the deep dive.
 * All rows are [en, te, hi, ta]. Drafted by AI; a native reader should review te/hi/ta before customer use.
 * Placeholders in {braces} are filled by facts.ts. Digits stay Latin. Tone: clear, truthful, hopeful.
 */
import type { OutlookCategory } from '../types/report';
import type { Row } from './content';
import type { Class3 } from './content';

export type { Row };

// ── building blocks ────────────────────────────────────────────────

/** "house 6 from Moon" */
export const MOON_HOUSE: Row = [
  'house {n}',
  '{n}వ భావం',
  'भाव {n}',
  '{n}-ஆம் பாவம்',
];
/** "house 10" (counted from your Zodiac sign, the lagna), plain and with "in" */
export const LAGNA_HOUSE: Row = ['house {n}', '{n}వ భావం', 'भाव {n}', '{n}-ஆம் பாவம்'];
export const LAGNA_HOUSE_LOC: Row = ['house {n}', '{n}వ భావంలో', 'भाव {n} में', '{n}-ஆம் பாவத்தில்'];

/** "Saturn in Meena" */
export const PLANET_IN_SIGN: Row = ['{planet} in {sign}', '{planet} {sign}లో', '{planet} {sign} में', '{planet} {sign}-இல்'];

export const HEAD = {
  why: ['Why: the planets and their timing', 'ఎందుకు: గ్రహాలు, వాటి సమయం', 'क्यों: ग्रह और उनका समय', 'ஏன்: கிரகங்களும் அவற்றின் நேரமும்'] as Row,
  control: ['Within your control', 'మీ చేతుల్లో ఉన్నది', 'आपके हाथ में', 'உங்கள் கையில் உள்ளது'] as Row,
  relief: ['When it eases', 'ఉపశమనం ఎప్పుడు', 'राहत कब', 'நிவாரணம் எப்போது'] as Row,
  timing: ['Timing', 'సమయ సూచన', 'समय संकेत', 'நேரக் குறிப்பு'] as Row,
  timeline: ['The planets at work in 2027: cause, effect, timing', '2027లో గ్రహాల పని: కారణం, ఫలితం, సమయం', '2027 में ग्रहों का कार्य: कारण, प्रभाव, समय', '2027-இல் கிரகங்கள்: காரணம், விளைவு, நேரம்'] as Row,
  colPeriod: ['Period', 'కాలం', 'अवधि', 'காலம்'] as Row,
  colSaturn: ['Saturn', 'శని', 'शनि', 'சனி'] as Row,
  colJupiter: ['Jupiter', 'గురుడు', 'गुरु', 'குரு'] as Row,
  colEffect: ['Combined effect', 'కలిపి ఫలితం', 'संयुक्त प्रभाव', 'இணைந்த விளைவு'] as Row,
  nodesDasha: ['Rahu, Ketu and your dasha', 'రాహు, కేతు, మీ దశ', 'राहु, केतु और आपकी दशा', 'ராகு, கேது, உங்கள் தசை'] as Row,
  deep: ['Your Primary Question: Deep Dive', 'మీ ప్రధాన ప్రశ్న: లోతైన విశ్లేషణ', 'आपका मुख्य प्रश्न: विस्तृत विश्लेषण', 'உங்கள் முதன்மைக் கேள்வி: ஆழ்ந்த பார்வை'] as Row,
  deepAnswer: ['The short answer', 'సూటి సమాధానం', 'सीधा उत्तर', 'நேரடியான பதில்'] as Row,
  deepSteps: ['Three steps you can take', 'మీరు తీసుకోగల మూడు చర్యలు', 'आप ये तीन कदम उठा सकते हैं', 'நீங்கள் எடுக்கக்கூடிய மூன்று படிகள்'] as Row,
};

// ── the two slow planets together ───────────────────────────────────

export type Combo = 'both' | 'jupiterEases' | 'saturnHelps' | 'bothPress' | 'leanSupport' | 'leanPress' | 'neutral';

export function comboOf(sat: Class3, jup: Class3): Combo {
  if (sat === 'support' && jup === 'support') return 'both';
  if (sat === 'pressure' && jup === 'support') return 'jupiterEases';
  if (sat === 'support' && jup === 'pressure') return 'saturnHelps';
  if (sat === 'pressure' && jup === 'pressure') return 'bothPress';
  if (sat === 'support' || jup === 'support') return 'leanSupport';
  if (sat === 'pressure' || jup === 'pressure') return 'leanPress';
  return 'neutral';
}

/** The effect of the two slow planets together on one area. {area} */
export const COMBO: Record<Combo, Row> = {
  both: [
    'Saturn and Jupiter both support {area}: the strongest backing of the year.',
    'శని, గురుడు ఇద్దరూ {area} విషయంలో అనుకూలం: సంవత్సరంలో అత్యంత బలమైన తోడ్పాటు.',
    'शनि और गुरु दोनों {area} के अनुकूल हैं: वर्ष का सबसे मजबूत सहारा।',
    'சனி, குரு இருவரும் {area} விஷயத்தில் சாதகம்: ஆண்டின் மிக வலுவான துணை.',
  ],
  jupiterEases: [
    "Jupiter's support softens Saturn's pressure on {area}: effort is still rewarded, only more slowly.",
    '{area} విషయంలో శని ఒత్తిడిని గురుడి అనుకూలత తగ్గిస్తుంది: కృషికి ఫలితం ఉంటుంది, కొంచెం నెమ్మదిగా.',
    '{area} पर शनि के दबाव को गुरु का सहारा हल्का करता है: मेहनत का फल मिलता है, बस थोड़ा धीरे।',
    '{area} மீது சனியின் அழுத்தத்தை குருவின் ஆதரவு குறைக்கிறது: முயற்சிக்குப் பலன் உண்டு, சற்று மெதுவாக.',
  ],
  saturnHelps: [
    "Saturn's discipline helps {area} while Jupiter asks for care with big commitments.",
    '{area} విషయంలో శని క్రమశిక్షణ సహాయపడుతుంది; పెద్ద నిబద్ధతల్లో గురుడు జాగ్రత్త కోరుతాడు.',
    '{area} में शनि का अनुशासन मदद करता है, जबकि गुरु बड़े वादों में सावधानी माँगता है।',
    '{area} விஷயத்தில் சனியின் ஒழுக்கம் உதவும்; பெரிய கடமைகளில் குரு கவனம் கேட்கிறார்.',
  ],
  bothPress: [
    'Saturn and Jupiter both press on {area}: protect what you have and avoid big risks.',
    '{area} విషయంలో శని, గురుడు ఇద్దరూ ఒత్తిడి చేస్తారు: ఉన్నదాన్ని కాపాడుకోండి, పెద్ద ప్రమాదాలు వద్దు.',
    '{area} पर शनि और गुरु दोनों दबाव डालते हैं: जो है उसे सँभालें और बड़े जोखिम से बचें।',
    '{area} மீது சனி, குரு இருவரும் அழுத்தம் தருகிறார்கள்: உள்ளதைக் காத்து, பெரிய ஆபத்தைத் தவிர்க்கவும்.',
  ],
  leanSupport: [
    'One slow planet supports {area} and the other is neutral: a mildly favourable stretch.',
    'ఒక నెమ్మది గ్రహం {area} విషయంలో అనుకూలం, మరొకటి తటస్థం: కొంత అనుకూల కాలం.',
    'एक धीमा ग्रह {area} के अनुकूल है और दूसरा तटस्थ: हल्का अनुकूल दौर।',
    'ஒரு மெதுவான கிரகம் {area} விஷயத்தில் சாதகம், மற்றது நடுநிலை: சற்று சாதகமான காலம்.',
  ],
  leanPress: [
    'One slow planet presses on {area} and the other is neutral: go steadily and avoid big risks.',
    'ఒక నెమ్మది గ్రహం {area} విషయంలో ఒత్తిడి చేస్తుంది, మరొకటి తటస్థం: నిలకడగా సాగండి, పెద్ద ప్రమాదాలు వద్దు.',
    'एक धीमा ग्रह {area} पर दबाव डालता है और दूसरा तटस्थ: स्थिर चलें और बड़े जोखिम से बचें।',
    'ஒரு மெதுவான கிரகம் {area} மீது அழுத்தம் தருகிறது, மற்றது நடுநிலை: நிதானமாகச் செல்லுங்கள், பெரிய ஆபத்து வேண்டாம்.',
  ],
  neutral: [
    'Neither slow planet strongly helps or hinders {area}: steady effort decides the result.',
    '{area} విషయంలో ఏ నెమ్మది గ్రహమూ గట్టిగా సహాయం చేయదు, అడ్డుపడదు: స్థిరమైన కృషే ఫలితాన్ని నిర్ణయిస్తుంది.',
    'कोई भी धीमा ग्रह {area} को न तेज़ी से बढ़ाता है न रोकता है: स्थिर प्रयास ही परिणाम तय करता है।',
    'எந்த மெதுவான கிரகமும் {area} விஷயத்தில் வலுவாக உதவவோ தடுக்கவோ இல்லை: நிலையான முயற்சியே முடிவைத் தீர்மானிக்கும்.',
  ],
};

// ── Rahu, Ketu and the dasha (page 3) ───────────────────────────────

/** {rahu} {ketu} {until} */
export const NODES_FACT: Row = [
  'Rahu is in {rahu} and Ketu in {ketu} for the whole of 2027 (until {until}). This axis works on your {rh} and {kh}: expect restlessness and a pull towards the unfamiliar around these areas, and use routine to stay steady.',
  '2027 అంతా రాహువు {rahu}లో, కేతువు {ketu}లో ఉంటారు ({until} వరకు). ఈ అక్షం మీ {rh}, {kh}పై పని చేస్తుంది: ఆ రంగాల్లో అస్థిరత, కొత్తదాని వైపు ఆకర్షణ ఉండవచ్చు; క్రమశిక్షణతో స్థిరంగా ఉండండి.',
  '2027 में पूरे वर्ष राहु {rahu} में और केतु {ketu} में रहते हैं ({until} तक)। यह धुरी आपके {rh} और {kh} पर काम करती है: इन क्षेत्रों में बेचैनी और अनजाने की ओर खिंचाव हो सकता है; दिनचर्या से स्थिर रहें।',
  '2027 முழுவதும் ராகு {rahu}-இலும் கேது {ketu}-இலும் இருக்கிறார்கள் ({until} வரை). இந்த அச்சு உங்கள் {rh}, {kh} மீது செயல்படுகிறது: அந்தத் துறைகளில் அமைதியின்மையும் புதியதை நோக்கிய ஈர்ப்பும் இருக்கலாம்; ஒழுங்கால் நிலையாக இருங்கள்.',
];
/** "house 10 (career)": {house} */
export const NODE_HOUSE_TAIL: Row = ['house {n}', '{n}వ భావం', 'भाव {n}', '{n}-ஆம் பாவம்'];

/** {maha} {antar} {antarEnds} {next} {nextFrom} (next may be empty) */
export const DASHA_FACT: Row = [
  'You are running the {maha} Mahadasha. {antars} {tone}',
  'మీరు {maha} మహాదశలో ఉన్నారు. {antars} {tone}',
  'आप {maha} महादशा में हैं। {antars} {tone}',
  'நீங்கள் {maha} மகாதசையில் இருக்கிறீர்கள். {antars} {tone}',
];
/** "Antardasha in 2027: Venus (1 Jan–8 Mar), Sun (9 Mar–31 Dec)." {list} */
export const ANTARS_LIST: Row = [
  'Antardasha periods in 2027: {list}.',
  '2027లో అంతర్దశలు: {list}.',
  '2027 में अंतर्दशाएँ: {list}।',
  '2027-இல் அந்தர தசைகள்: {list}.',
];
export const DASHA_TONE: Record<'benefic' | 'malefic', Row> = {
  benefic: [
    'Benefic dasha periods help results arrive more smoothly; use them for important steps.',
    'శుభ దశా కాలాలు ఫలితాలు సాఫీగా రావడానికి తోడ్పడతాయి; ముఖ్యమైన చర్యలకు వాటిని ఉపయోగించండి.',
    'शुभ दशा काल परिणामों को सहज बनाते हैं; महत्वपूर्ण कदमों के लिए इनका उपयोग करें।',
    'சுப தசா காலங்கள் பலன்கள் சீராக வர உதவும்; முக்கிய முடிவுகளுக்கு அவற்றைப் பயன்படுத்துங்கள்.',
  ],
  malefic: [
    'Demanding dasha periods ask for patience; steady routine and honest effort carry you through.',
    'సవాలుగా ఉండే దశా కాలాలు ఓర్పు కోరతాయి; క్రమబద్ధత, నిజాయితీ కృషి మిమ్మల్ని గట్టెక్కిస్తాయి.',
    'कठिन दशा काल धैर्य माँगते हैं; स्थिर दिनचर्या और ईमानदार प्रयास आपको पार लगाते हैं।',
    'சவாலான தசா காலங்கள் பொறுமையைக் கேட்கும்; நிலையான ஒழுங்கும் நேர்மையான முயற்சியும் உங்களைக் கரை சேர்க்கும்.',
  ],
};

// ── planetary causes behind a rating ────────────────────────────────

import type { ReasonKey } from './predict';

/** Placeholders: {planet} {sign} {mh} (house from Moon, short) {h} / {hl} (house from lagna, plain / with "in") {area} */
export const REASON_UP: Partial<Record<ReasonKey, Row>> = {
  jupMoon: [
    'Jupiter in {sign} ({mh}) supports {area}',
    'గురుడు {sign}లో ({mh}) {area} విషయంలో అనుకూలం',
    'गुरु {sign} में ({mh}) {area} के अनुकूल है',
    'குரு {sign}-இல் ({mh}) {area} விஷயத்தில் சாதகம்',
  ],
  satMoon: [
    'Saturn in {sign} ({mh}) rewards discipline in {area}',
    'శని {sign}లో ({mh}) {area} విషయంలో క్రమశిక్షణకు ఫలితమిస్తాడు',
    'शनि {sign} में ({mh}) {area} में अनुशासन का फल देता है',
    'சனி {sign}-இல் ({mh}) {area} விஷயத்தில் ஒழுக்கத்துக்குப் பலன் தருகிறார்',
  ],
  jupHouse: [
    "Jupiter's aspect on your {h} lifts {area}",
    'మీ {h}పై గురు దృష్టి {area} విషయాలను పైకి లేపుతుంది',
    'आपके {h} पर गुरु की दृष्टि {area} को ऊपर उठाती है',
    'உங்கள் {h} மீது குருவின் பார்வை {area} தொடர்பான விஷயங்களை உயர்த்துகிறது',
  ],
  antar: [
    '{planet} Antardasha is supportive',
    '{planet} అంతర్దశ అనుకూలం',
    '{planet} अंतर्दशा अनुकूल है',
    '{planet} அந்தர தசை சாதகமாக உள்ளது',
  ],
  antarRules: [
    '{planet} Antardasha activates the houses of {area}',
    '{planet} అంతర్దశ {area} భావాలను చైతన్యపరుస్తుంది',
    '{planet} अंतर्दशा {area} के भावों को सक्रिय करती है',
    '{planet} அந்தர தசை {area} பாவங்களைத் தூண்டுகிறது',
  ],
  mahaRules: [
    '{planet} Mahadasha backs the houses of {area}',
    '{planet} మహాదశ {area} భావాలకు తోడ్పడుతుంది',
    '{planet} महादशा {area} के भावों को सहारा देती है',
    '{planet} மகாதசை {area} பாவங்களுக்குத் துணை நிற்கிறது',
  ],
};
export const REASON_DOWN: Partial<Record<ReasonKey, Row>> = {
  jupMoon: [
    'Jupiter in {sign} ({mh}) asks for caution in {area}',
    'గురుడు {sign}లో ({mh}) {area} విషయంలో జాగ్రత్త కోరుతున్నాడు',
    'गुरु {sign} में ({mh}) {area} में सावधानी माँगता है',
    'குரு {sign}-இல் ({mh}) {area} விஷயத்தில் கவனம் கேட்கிறார்',
  ],
  satMoon: [
    'Saturn in {sign} ({mh}) puts pressure on {area}',
    'శని {sign}లో ({mh}) {area} విషయంలో ఒత్తిడి పెడుతున్నాడు',
    'शनि {sign} में ({mh}) {area} पर दबाव डालता है',
    'சனி {sign}-இல் ({mh}) {area} மீது அழுத்தம் தருகிறார்',
  ],
  satHouse: [
    "Saturn's aspect on your {h} slows {area}",
    'మీ {h}పై శని దృష్టి {area} విషయాలను నెమ్మదింపజేస్తుంది',
    'आपके {h} पर शनि की दृष्टि {area} को धीमा करती है',
    'உங்கள் {h} மீது சனியின் பார்வை {area} தொடர்பான விஷயங்களை மெதுவாக்குகிறது',
  ],
  rahu: [
    'Rahu in your {hl} unsettles {area}',
    'మీ {hl} రాహువు {area} విషయాలను అస్థిరం చేస్తాడు',
    'आपके {hl} राहु {area} को अस्थिर करता है',
    'உங்கள் {hl} ராகு {area} தொடர்பான விஷயங்களை நிலையற்றதாக்குகிறார்',
  ],
  ketu: [
    'Ketu in your {hl} brings detachment around {area}',
    'మీ {hl} కేతువు {area} పట్ల వైరాగ్యం తెస్తాడు',
    'आपके {hl} केतु {area} के प्रति वैराग्य लाता है',
    'உங்கள் {hl} கேது {area} மீது பற்றின்மையைத் தருகிறார்',
  ],
  mars: [
    "Mars's aspect on your {h} raises tension around {area}",
    'మీ {h}పై కుజ దృష్టి {area} విషయంలో ఉద్రిక్తత పెంచుతుంది',
    'आपके {h} पर मंगल की दृष्टि {area} में तनाव बढ़ाती है',
    'உங்கள் {h} மீது செவ்வாயின் பார்வை {area} விஷயத்தில் பதற்றத்தை அதிகரிக்கிறது',
  ],
  antar: [
    '{planet} Antardasha is demanding',
    '{planet} అంతర్దశ సవాలుగా ఉంది',
    '{planet} अंतर्दशा कठिन है',
    '{planet} அந்தர தசை சவாலாக உள்ளது',
  ],
};

// ── relief ─────────────────────────────────────────────────────────

/** {when} {cause} */
export const RELIEF: Row = [
  'It eases from {when}: {cause}.',
  '{when} నుండి ఉపశమనం: {cause}.',
  '{when} से राहत मिलती है: {cause}।',
  '{when} முதல் நிவாரணம்: {cause}.',
];
/** {when} */
export const RELIEF_NO_CAUSE: Row = [
  'It eases from {when}.',
  '{when} నుండి ఉపశమనం ఉంటుంది.',
  '{when} से राहत मिलती है।',
  '{when} முதல் நிவாரணம் கிடைக்கும்.',
];
export const RELIEF_LATER: Row = [
  'The pressure lasts to the end of 2027, so patient routines protect your progress; the planets keep moving, and a 2028 chart will show when it lightens.',
  'ఒత్తిడి 2027 చివరి వరకు ఉంటుంది; ఓర్పుతో కూడిన అలవాట్లు మీ పురోగతిని కాపాడతాయి. గ్రహాలు కదులుతూనే ఉంటాయి, ఇది ఎప్పుడు తగ్గుతుందో 2028 జాతకం చెబుతుంది.',
  'दबाव 2027 के अंत तक रहता है, इसलिए धैर्य भरी दिनचर्या आपकी प्रगति को सुरक्षित रखती है; ग्रह चलते रहते हैं, और 2028 की कुंडली बताएगी कि यह कब हल्का होगा।',
  'அழுத்தம் 2027 இறுதி வரை இருக்கும்; பொறுமையான பழக்கங்கள் உங்கள் முன்னேற்றத்தைக் காக்கும். கிரகங்கள் நகர்ந்துகொண்டே இருக்கும், எப்போது குறையும் என்பதை 2028 ஜாதகம் காட்டும்.',
];
/** Used where a sentence needs an area but none applies, e.g. the whole-year timeline. */
export const GENERAL_AREA: Row = ['your plans and daily life', 'మీ ప్రణాళికలు, దైనందిన జీవితం', 'आपकी योजनाओं और दैनिक जीवन', 'உங்கள் திட்டங்கள், அன்றாட வாழ்க்கை'];
export const RELIEF_NONE: Row = [
  'No month in 2027 is truly difficult here, so the aim is to make the good months count.',
  '2027లో ఇక్కడ నిజంగా కష్టమైన నెల లేదు; మంచి నెలలను సద్వినియోగం చేసుకోవడమే లక్ష్యం.',
  '2027 में यहाँ कोई महीना सचमुच कठिन नहीं है; लक्ष्य अच्छे महीनों का पूरा लाभ उठाना है।',
  '2027-இல் இங்கே உண்மையில் கடினமான மாதம் இல்லை; நல்ல மாதங்களைப் பயன்படுத்துவதே இலக்கு.',
];
/** The hurdle, stated plainly. {from} {to} */
export const HURDLE: Row = [
  'The hardest stretch is {range}.',
  'అత్యంత కఠినమైన కాలం {range}.',
  'सबसे कठिन दौर {range} है।',
  'மிகக் கடினமான காலம் {range}.',
];
/** Planet moving into a sign: {planet} {sign} {mh} {date} */
export const INGRESS_CAUSE: Row = [
  '{planet} moves into {sign} on {date} ({mh})',
  '{date}న {planet} {sign}లోకి ప్రవేశిస్తాడు ({mh})',
  '{date} को {planet} {sign} में प्रवेश करता है ({mh})',
  '{date} அன்று {planet} {sign}-க்குள் நுழைகிறார் ({mh})',
];
/** {planet} {date} */
export const ANTAR_CAUSE: Row = [
  'the {planet} Antardasha begins on {date}',
  '{date}న {planet} అంతర్దశ ప్రారంభమవుతుంది',
  '{date} को {planet} अंतर्दशा शुरू होती है',
  '{date} அன்று {planet} அந்தர தசை தொடங்குகிறது',
];

// ── what you can control, per area ──────────────────────────────────

export const CONTROL: Record<OutlookCategory, Row> = {
  career: [
    'Keep a written record of your results, finish what you start, and ask a trusted senior for feedback before any big move.',
    'మీ ఫలితాలను రాసి ఉంచండి, మొదలుపెట్టింది పూర్తి చేయండి, ఏ పెద్ద నిర్ణయానికైనా ముందు నమ్మకమైన పెద్దల అభిప్రాయం అడగండి.',
    'अपने परिणामों का लिखित रिकॉर्ड रखें, जो शुरू करें उसे पूरा करें और किसी बड़े कदम से पहले भरोसेमंद वरिष्ठ से सलाह लें।',
    'உங்கள் சாதனைகளை எழுதி வைத்து, தொடங்கியதை முடித்து, பெரிய முடிவுக்கு முன் நம்பகமான மூத்தவரின் கருத்தைக் கேளுங்கள்.',
  ],
  finances: [
    'Fix a monthly budget, build a reserve of three months of expenses, and take advice before any loan, guarantee or big purchase.',
    'నెలవారీ బడ్జెట్ నిర్ణయించండి, మూడు నెలల ఖర్చుల నిల్వ ఏర్పరచుకోండి, అప్పు, హామీ, పెద్ద కొనుగోలుకు ముందు సలహా తీసుకోండి.',
    'मासिक बजट तय करें, तीन महीने के खर्च जितनी पूँजी रखें और किसी कर्ज़, जमानत या बड़ी खरीद से पहले सलाह लें।',
    'மாதாந்திர பட்ஜெட் வகுத்து, மூன்று மாதச் செலவுக்கான இருப்பு சேர்த்து, கடன், உத்தரவாதம், பெரிய வாங்குதலுக்கு முன் ஆலோசனை பெறுங்கள்.',
  ],
  health: [
    'Keep fixed hours for sleep and meals, walk daily, and book the checkup you have been postponing.',
    'నిద్ర, భోజనానికి స్థిర సమయాలు పాటించండి, రోజూ నడవండి, వాయిదా వేస్తున్న ఆరోగ్య పరీక్షను చేయించుకోండి.',
    'नींद और भोजन के समय तय रखें, रोज़ टहलें और जो जाँच टाल रहे हैं उसे करवाएँ।',
    'தூக்கத்துக்கும் உணவுக்கும் நிலையான நேரம் வைத்து, தினமும் நடந்து, தள்ளிப்போட்ட பரிசோதனையைச் செய்து கொள்ளுங்கள்.',
  ],
  relationships: [
    'Set aside regular family time, listen before you answer, and settle old misunderstandings in a calm, private conversation.',
    'కుటుంబంతో క్రమం తప్పకుండా సమయం గడపండి, జవాబిచ్చే ముందు వినండి, పాత అపార్థాలను ప్రశాంతంగా, ఏకాంతంగా మాట్లాడి పరిష్కరించుకోండి.',
    'परिवार के लिए नियमित समय निकालें, जवाब से पहले सुनें और पुरानी गलतफहमियाँ शांति से, एकांत में बात करके सुलझाएँ।',
    'குடும்பத்துக்காக நேரம் ஒதுக்கி, பதில் சொல்லும் முன் கேட்டு, பழைய தவறான புரிதல்களை அமைதியாகத் தனிமையில் பேசித் தீர்த்துக் கொள்ளுங்கள்.',
  ],
  love: [
    'Say what you feel plainly and kindly, keep promises small and real, and give trust time to grow.',
    'మీ భావాన్ని సూటిగా, దయతో చెప్పండి, వాగ్దానాలు చిన్నవిగా, నిజమైనవిగా ఉంచండి, నమ్మకం పెరగడానికి సమయం ఇవ్వండి.',
    'अपनी बात सीधे और स्नेह से कहें, वादे छोटे और सच्चे रखें और भरोसे को बढ़ने का समय दें।',
    'உங்கள் உணர்வை நேரடியாகவும் அன்புடனும் சொல்லுங்கள், வாக்குறுதிகளைச் சிறியதாகவும் உண்மையாகவும் வையுங்கள், நம்பிக்கை வளர நேரம் கொடுங்கள்.',
  ],
};

// ── month by month ──────────────────────────────────────────────────

/** {sign} {mh} {date}: first month of a stay, or the month of an ingress. */
export const SAT_STATE: Record<Class3, Row> = {
  support: [
    'Saturn in {sign} ({mh}) supports steady progress.',
    'శని {sign}లో ({mh}) స్థిరమైన పురోగతికి తోడ్పడతాడు.',
    'शनि {sign} में ({mh}) स्थिर प्रगति में सहायक है।',
    'சனி {sign}-இல் ({mh}) நிலையான முன்னேற்றத்துக்கு உதவுகிறார்.',
  ],
  mixed: [
    'Saturn in {sign} ({mh}) brings steady workload and slow, lasting gains.',
    'శని {sign}లో ({mh}) పని భారం, నెమ్మదిగా నిలిచే లాభాలు ఇస్తాడు.',
    'शनि {sign} में ({mh}) काम का बोझ और धीमे पर टिकाऊ लाभ देता है।',
    'சனி {sign}-இல் ({mh}) வேலைப்பளுவையும் மெதுவான நிலைத்த பலன்களையும் தருகிறார்.',
  ],
  pressure: [
    'Saturn in {sign} ({mh}) presses on routine and health, so pace yourself.',
    'శని {sign}లో ({mh}) దినచర్య, ఆరోగ్యంపై ఒత్తిడి పెడతాడు; తొందరపడకండి.',
    'शनि {sign} में ({mh}) दिनचर्या और सेहत पर दबाव डालता है, इसलिए धीरे चलें।',
    'சனி {sign}-இல் ({mh}) வழக்கத்தையும் உடல்நலத்தையும் அழுத்துகிறார்; நிதானமாகச் செல்லுங்கள்.',
  ],
};
export const JUP_STATE: Record<Class3, Row> = {
  support: [
    'Jupiter in {sign} ({mh}) supports growth, learning and good advice.',
    'గురుడు {sign}లో ({mh}) ఎదుగుదల, విద్య, మంచి సలహాలకు తోడ్పడతాడు.',
    'गुरु {sign} में ({mh}) विकास, सीख और अच्छी सलाह में सहायक है।',
    'குரு {sign}-இல் ({mh}) வளர்ச்சி, கற்றல், நல்ல ஆலோசனைக்கு உதவுகிறார்.',
  ],
  mixed: [
    'Jupiter in {sign} ({mh}) gives mixed results, so choose big commitments carefully.',
    'గురుడు {sign}లో ({mh}) మిశ్రమ ఫలితాలు ఇస్తాడు; పెద్ద నిబద్ధతలను జాగ్రత్తగా ఎంచుకోండి.',
    'गुरु {sign} में ({mh}) मिश्रित फल देता है, इसलिए बड़े वादे सोच-समझकर चुनें।',
    'குரு {sign}-இல் ({mh}) கலவையான பலன் தருகிறார்; பெரிய கடமைகளைக் கவனமாகத் தேர்ந்தெடுங்கள்.',
  ],
  pressure: [
    'Jupiter in {sign} ({mh}) asks for caution with big promises and spending.',
    'గురుడు {sign}లో ({mh}) పెద్ద వాగ్దానాలు, ఖర్చుల్లో జాగ్రత్త కోరుతాడు.',
    'गुरु {sign} में ({mh}) बड़े वादों और खर्च में सावधानी माँगता है।',
    'குரு {sign}-இல் ({mh}) பெரிய வாக்குறுதி, செலவில் கவனம் கேட்கிறார்.',
  ],
};
/** {date} prefix for a new stay */
export const FROM_DATE: Row = ['From {date}:', '{date} నుండి:', '{date} से:', '{date} முதல்:'];
/** {planet} {sign} {date} {tail} */
export const CONTINUES: Row = [
  '{planet} stays in {sign} until {date}; {tail}.',
  '{planet} {date} వరకు {sign}లోనే ఉంటాడు; {tail}.',
  '{planet} {date} तक {sign} में ही रहता है; {tail}।',
  '{planet} {date} வரை {sign}-இலேயே இருக்கிறார்; {tail}.',
];
export const CONTINUES_TAIL: Record<Class3, Row> = {
  support: ['its support continues', 'ఆ అనుకూలత కొనసాగుతుంది', 'उसका सहयोग जारी रहता है', 'அந்த ஆதரவு தொடரும்'],
  mixed: ['its steady influence continues', 'ఆ స్థిర ప్రభావం కొనసాగుతుంది', 'उसका स्थिर प्रभाव जारी रहता है', 'அந்த நிலையான தாக்கம் தொடரும்'],
  pressure: ['keep to routine and it passes', 'దినచర్యను పాటిస్తే అది గడిచిపోతుంది', 'दिनचर्या पर टिके रहें, यह गुज़र जाएगा', 'ஒழுங்கைப் பின்பற்றினால் அது கடந்து போகும்'],
};
/** {planet} {date} */
export const ANTAR_START: Row = [
  'The {planet} Antardasha begins on {date}.',
  '{date}న {planet} అంతర్దశ మొదలవుతుంది.',
  '{date} को {planet} अंतर्दशा शुरू होती है।',
  '{date} அன்று {planet} அந்தர தசை தொடங்குகிறது.',
];
/** {area} */
export const BEST_AREA: Row = ['Strongest area: {area}.', 'బలమైన రంగం: {area}.', 'सबसे मजबूत क्षेत्र: {area}।', 'வலுவான துறை: {area}.'];
export const GENTLE_AREA: Row = ['Go gently with {area}.', '{area} విషయంలో మెల్లగా సాగండి.', '{area} में धीरे चलें।', '{area} விஷயத்தில் மெதுவாகச் செல்லுங்கள்.'];
/** {month} */
export const EASIER_FROM: Row = ['Easier days begin in {month}.', '{month} నుండి సులభమైన రోజులు మొదలవుతాయి.', '{month} से आसान दिन शुरू होते हैं।', '{month} முதல் எளிய நாட்கள் தொடங்குகின்றன.'];
/** {festival} {date} */
export const FESTIVAL_LINE: Row = ['{festival}: {date}.', '{festival}: {date}.', '{festival}: {date}।', '{festival}: {date}.'];

// ── the deep dive ───────────────────────────────────────────────────

/** {area} */
export const DEEP_VERDICT: Record<'high' | 'mid' | 'low', Row> = {
  high: [
    'Yes: 2027 is a favourable year for {area}, and good timing will make it better still.',
    'అవును: 2027 {area} విషయంలో అనుకూల సంవత్సరం; సరైన సమయం ఎంచుకుంటే మరింత మంచి ఫలితం.',
    'हाँ: 2027 {area} के लिए अनुकूल वर्ष है, और सही समय चुनने से और भी अच्छा रहेगा।',
    'ஆம்: 2027 {area} விஷயத்தில்ச் சாதகமான ஆண்டு; சரியான நேரம் தேர்ந்தால் இன்னும் சிறப்பு.',
  ],
  mid: [
    'Mostly yes, with care: 2027 is a steady year for {area}, and timing decides how well it goes.',
    'చాలావరకు అవును, జాగ్రత్తతో: 2027 {area} విషయంలో స్థిరమైన సంవత్సరం; ఎంత బాగా సాగుతుందో సమయం నిర్ణయిస్తుంది.',
    'ज़्यादातर हाँ, सावधानी के साथ: 2027 {area} के लिए स्थिर वर्ष है, और समय तय करता है कि कितना अच्छा जाएगा।',
    'பெரும்பாலும் ஆம், கவனத்துடன்: 2027 {area} விஷயத்தில் நிலையான ஆண்டு; எவ்வளவு சிறக்கும் என்பதை நேரம் தீர்மானிக்கும்.',
  ],
  low: [
    'It is a demanding year for {area}, but a workable one: patience and good timing turn it in your favour.',
    '2027 {area} విషయంలో కఠినమైన సంవత్సరం, అయినా సాధ్యమే: ఓర్పు, సరైన సమయం దీన్ని మీకు అనుకూలంగా మారుస్తాయి.',
    '2027 {area} के लिए कठिन वर्ष है, फिर भी निभाने योग्य: धैर्य और सही समय इसे आपके पक्ष में मोड़ते हैं।',
    '2027 {area} விஷயத்தில் கடினமான ஆண்டு, ஆனால் சமாளிக்கக்கூடியது: பொறுமையும் சரியான நேரமும் அதை உங்களுக்குச் சாதகமாக்கும்.',
  ],
};
/** {list} */
export const DEEP_ACT: Row = ['Best windows to act: {list}.', 'చర్యకు ఉత్తమ కాలాలు: {list}.', 'कदम उठाने के सबसे अच्छे समय: {list}।', 'செயல்பட சிறந்த காலங்கள்: {list}.'];
export const DEEP_ACT_NONE: Row = [
  'No single window stands out; the steadiest months are {list}.',
  'ప్రత్యేకంగా ఒక కాలం కనిపించదు; అత్యంత స్థిరమైన నెలలు {list}.',
  'कोई एक समय विशेष नहीं है; सबसे स्थिर महीने {list} हैं।',
  'தனியாக ஒரு காலம் மட்டும் சிறப்பாகத் தெரியவில்லை; நிலையான மாதங்கள் {list}.',
];
export const DEEP_PAUSE: Row = ['Pause and double-check in: {list}.', 'ఆగి, మళ్ళీ పరిశీలించాల్సిన కాలాలు: {list}.', 'रुककर दोबारा जाँचने के समय: {list}।', 'நிறுத்தி மீண்டும் சரிபார்க்க வேண்டிய காலங்கள்: {list}.'];
export const DEEP_PAUSE_NONE: Row = [
  'No month calls for a full pause.',
  'ఏ నెలలోనూ పూర్తిగా ఆగాల్సిన అవసరం లేదు.',
  'किसी महीने में पूरी तरह रुकने की ज़रूरत नहीं है।',
  'எந்த மாதத்திலும் முழுமையாக நிறுத்த வேண்டிய அவசியம் இல்லை.',
];
/** {act} {pause}; each is a list of months or a fallback phrase */
export const DEEP_TIMING_STEP: Row = [
  'Time it well: start important steps in {act}, and use {pause} to review, repair and prepare.',
  'సమయం చూసుకోండి: ముఖ్యమైన చర్యలను {act}లో మొదలుపెట్టండి; {pause}ను సమీక్ష, సరిదిద్దడం, సిద్ధతకు వాడండి.',
  'समय का ध्यान रखें: महत्वपूर्ण कदम {act} में शुरू करें, और {pause} को समीक्षा, सुधार और तैयारी के लिए रखें।',
  'நேரத்தைக் கவனியுங்கள்: முக்கிய படிகளை {act}-இல் தொடங்குங்கள்; {pause}-ஐ மறுஆய்வு, சீரமைப்பு, தயாரிப்புக்குப் பயன்படுத்துங்கள்.',
];
export const ACT_FALLBACK: Row = ['the steadier months', 'స్థిరమైన నెలల', 'अपेक्षाकृत स्थिर महीनों', 'நிலையான மாதங்கள்'];
export const PAUSE_FALLBACK: Row = ['any quieter weeks', 'నెమ్మదిగా ఉన్న వారాల', 'शांत हफ्तों', 'அமைதியான வாரங்கள்'];

/** Short labels for what the person said is on their mind: [area][option id]. */
export const DECISION_LABEL: Partial<Record<OutlookCategory, Record<string, Row>>> = {
  career: {
    change: ['Changing jobs', 'ఉద్యోగం మారడం', 'नौकरी बदलना', 'வேலை மாறுதல்'],
    promo: ['A promotion or raise', 'పదోన్నతి లేదా జీతం పెంపు', 'पदोन्नति या वेतन वृद्धि', 'பதவி உயர்வு அல்லது சம்பள உயர்வு'],
    start: ['Starting something of your own', 'సొంతంగా ఏదైనా ప్రారంభించడం', 'अपना कुछ शुरू करना', 'சொந்தமாக ஒன்றைத் தொடங்குதல்'],
    move: ['Relocating', 'ప్రాంతం మారడం', 'स्थान बदलना', 'இடம் மாறுதல்'],
  },
  finances: {
    home: ['Buying a home or vehicle', 'ఇల్లు లేదా వాహనం కొనడం', 'घर या वाहन खरीदना', 'வீடு அல்லது வாகனம் வாங்குதல்'],
    invest: ['Investing', 'పెట్టుబడి పెట్టడం', 'निवेश करना', 'முதலீடு செய்தல்'],
    loan: ['Clearing a loan', 'అప్పు తీర్చడం', 'कर्ज़ चुकाना', 'கடனை அடைத்தல்'],
    venture: ['Starting a venture', 'వ్యాపారం ప్రారంభించడం', 'उद्यम शुरू करना', 'தொழில் தொடங்குதல்'],
  },
  love: {
    meet: ['Meeting someone', 'తగిన వ్యక్తిని కలవడం', 'किसी से मिलना', 'ஒருவரைச் சந்தித்தல்'],
    bond: ['A stronger bond', 'బంధం బలపడటం', 'रिश्ते का मजबूत होना', 'உறவு வலுப்பெறுதல்'],
    marriage: ['Marriage and its timing', 'వివాహం, దాని సమయం', 'विवाह और उसका समय', 'திருமணமும் அதன் நேரமும்'],
    heal: ['Healing a conflict', 'విభేదాన్ని సరిదిద్దడం', 'विवाद सुलझाना', 'மனக்கசப்பைத் தீர்த்தல்'],
  },
  health: {
    steady: ['Keeping regular habits', 'క్రమమైన అలవాట్లను కొనసాగించడం', 'नियमित आदतें बनाए रखना', 'ஒழுங்கான பழக்கங்களைத் தொடர்தல்'],
    onoff: ['On-and-off habits', 'అప్పుడప్పుడే పాటించే అలవాట్లు', 'कभी-कभी निभने वाली आदतें', 'அவ்வப்போது பின்பற்றும் பழக்கங்கள்'],
    hard: ['Habits that are hard to keep', 'పాటించడం కష్టమైన అలవాట్లు', 'निभाने में कठिन आदतें', 'தொடர்வது கடினமான பழக்கங்கள்'],
  },
  relationships: {
    harmony: ['Harmony at home', 'ఇంట్లో సామరస్యం', 'घर में सामंजस्य', 'வீட்டில் இணக்கம்'],
    health: ["Your family's good health", 'కుటుంబ ఆరోగ్యం', 'परिवार का अच्छा स्वास्थ्य', 'குடும்பத்தின் நல்ல ஆரோக்கியம்'],
    settle: ['A big move or settling down', 'పెద్ద మార్పు లేదా స్థిరపడటం', 'बड़ा बदलाव या स्थिर होना', 'பெரிய இடமாற்றம் அல்லது நிலைபெறுதல்'],
    celebrate: ['An event or celebration', 'శుభకార్యం లేదా వేడుక', 'कोई आयोजन या उत्सव', 'ஒரு நிகழ்வு அல்லது விழா'],
  },
};

/**
 * "All of the above" (quiz option `all`): the person ticked every concern listed for the area. The deep dive and the focus line name it
 * generally, and the action step is the area's default step (DECISION_STEP has no `all` entry, so DEFAULT_STEP applies).
 */
export const ALL_LABEL: Row = ['Everything on your mind', 'మీ మనసులోని అన్ని విషయాలు', 'आपके मन की सभी बातें', 'உங்கள் மனதில் உள்ள அனைத்தும்'];
for (const byOption of Object.values(DECISION_LABEL)) if (byOption) byOption.all = ALL_LABEL;

/** One concrete step per option; a default per area when the person named nothing specific. */
export const DECISION_STEP: Partial<Record<OutlookCategory, Record<string, Row>>> = {
  career: {
    change: [
      'Line up the new role and the offer in writing before you resign, and avoid signing anything in a slower month.',
      'రాజీనామా చేసే ముందు కొత్త ఉద్యోగం, ఆఫర్ లిఖితపూర్వకంగా ఖరారు చేసుకోండి; నెమ్మదైన నెలలో ఏదీ సంతకం చేయకండి.',
      'इस्तीफ़ा देने से पहले नई भूमिका और ऑफर लिखित में पक्का करें, और धीमे महीने में कुछ भी हस्ताक्षर न करें।',
      'ராஜினாமா செய்யும் முன் புதிய பணியையும் சலுகையையும் எழுத்தில் உறுதி செய்யுங்கள்; மெதுவான மாதத்தில் எதிலும் கையெழுத்திட வேண்டாம்.',
    ],
    promo: [
      'Write down your results now, ask for the conversation in an easier month, and ask for a clear timeline, not only a yes.',
      'ఇప్పుడే మీ ఫలితాలను రాసుకోండి, సులభమైన నెలలో చర్చ అడగండి; కేవలం "అవును" కాకుండా స్పష్టమైన కాలపరిమితి అడగండి.',
      'अभी अपने परिणाम लिख लें, आसान महीने में बातचीत माँगें, और सिर्फ़ "हाँ" नहीं, स्पष्ट समय-सीमा भी माँगें।',
      'இப்போதே உங்கள் சாதனைகளை எழுதுங்கள், எளிய மாதத்தில் பேச்சு கேளுங்கள்; வெறும் "சரி" அல்ல, தெளிவான கால அட்டவணையும் கேளுங்கள்.',
    ],
    start: [
      'Test the idea small first with a few paying customers, keep six months of expenses aside, and register formally before you scale.',
      'ముందుగా కొద్దిమంది చెల్లించే కస్టమర్లతో చిన్నగా పరీక్షించండి, ఆరు నెలల ఖర్చులు పక్కన పెట్టండి, విస్తరించే ముందు అధికారికంగా నమోదు చేయండి.',
      'पहले कुछ भुगतान करने वाले ग्राहकों के साथ छोटे स्तर पर परखें, छह महीने का खर्च अलग रखें और बढ़ाने से पहले औपचारिक पंजीकरण करें।',
      'முதலில் சில பணம் செலுத்தும் வாடிக்கையாளர்களுடன் சிறிதாகச் சோதியுங்கள், ஆறு மாதச் செலவை ஒதுக்குங்கள், விரிவாக்கும் முன் முறையாகப் பதிவு செய்யுங்கள்.',
    ],
    move: [
      'Visit before you commit, settle housing and work details first, and move in a supportive month rather than a slower one.',
      'నిర్ణయించే ముందు ఆ ప్రదేశం చూసి రండి, ఇల్లు, పని వివరాలను ముందే ఖరారు చేయండి; నెమ్మదైన నెలలో కాకుండా అనుకూల నెలలో మారండి.',
      'तय करने से पहले जगह देख आएँ, घर और काम के ब्योरे पहले पक्के करें, और धीमे नहीं, अनुकूल महीने में जाएँ।',
      'முடிவெடுக்கும் முன் அந்த இடத்தைப் பார்த்து வாருங்கள், வீடு, வேலை விவரங்களை முதலில் உறுதி செய்யுங்கள்; மெதுவான மாதத்தில் அல்ல, சாதகமான மாதத்தில் இடம் மாறுங்கள்.',
    ],
  },
  finances: {
    home: [
      'Check titles and documents with a professional, compare at least three options, and sign in a supportive month.',
      'హక్కు పత్రాలను నిపుణులతో పరిశీలించండి, కనీసం మూడు ఎంపికలు పోల్చండి, అనుకూల నెలలో సంతకం చేయండి.',
      'स्वामित्व और दस्तावेज़ किसी विशेषज्ञ से जँचवाएँ, कम से कम तीन विकल्प तुलना करें और अनुकूल महीने में हस्ताक्षर करें।',
      'உரிமை ஆவணங்களை நிபுணரிடம் சரிபார்த்து, குறைந்தது மூன்று தேர்வுகளை ஒப்பிட்டு, சாதகமான மாதத்தில் கையெழுத்திடுங்கள்.',
    ],
    invest: [
      'Spread money across safe and growth options, invest small amounts regularly, and avoid putting in a large sum in a slower month.',
      'డబ్బును సురక్షిత, వృద్ధి ఎంపికల్లో పంచండి, చిన్న మొత్తాలను క్రమం తప్పకుండా పెట్టండి; నెమ్మదైన నెలలో పెద్ద మొత్తం పెట్టకండి.',
      'पैसा सुरक्षित और वृद्धि वाले विकल्पों में बाँटें, छोटी राशि नियमित लगाएँ और धीमे महीने में बड़ी राशि न लगाएँ।',
      'பணத்தைப் பாதுகாப்பான, வளர்ச்சி தரும் தேர்வுகளில் பிரித்து, சிறு தொகைகளை முறையாக முதலிடுங்கள்; மெதுவான மாதத்தில் பெரிய தொகையை இடாதீர்கள்.',
    ],
    loan: [
      'List every loan by interest rate, prepay the costliest first, and avoid new borrowing while you clear it.',
      'ప్రతి అప్పును వడ్డీ రేటు ప్రకారం జాబితా చేయండి, ఎక్కువ వడ్డీది ముందు తీర్చండి, తీరుస్తున్నప్పుడు కొత్త అప్పులు చేయకండి.',
      'हर कर्ज़ को ब्याज दर के क्रम में लिखें, सबसे महँगा पहले चुकाएँ और चुकाते समय नया कर्ज़ न लें।',
      'ஒவ்வொரு கடனையும் வட்டி விகிதப்படி பட்டியலிட்டு, அதிக வட்டியுள்ளதை முதலில் அடையுங்கள்; அடைக்கும் போது புதிய கடன் வாங்காதீர்கள்.',
    ],
    venture: [
      'Keep the money you put at risk small, write the numbers down before you start, and begin in a supportive month.',
      'ప్రమాదంలో పెట్టే డబ్బును తక్కువగా ఉంచండి, మొదలుపెట్టే ముందు లెక్కలు రాసుకోండి, అనుకూల నెలలో ప్రారంభించండి.',
      'जोखिम में डाली जाने वाली राशि छोटी रखें, शुरू करने से पहले हिसाब लिखें और अनुकूल महीने में आरंभ करें।',
      'ஆபத்தில் இடும் பணத்தைச் சிறிதாக வைத்து, தொடங்கும் முன் கணக்குகளை எழுதி, சாதகமான மாதத்தில் தொடங்குங்கள்.',
    ],
  },
  love: {
    meet: [
      'Say yes to introductions through family and friends, and keep early meetings light and unhurried.',
      'కుటుంబం, స్నేహితుల ద్వారా వచ్చే పరిచయాలకు అంగీకరించండి; తొలి కలయికలను తేలికగా, తొందర లేకుండా ఉంచండి.',
      'परिवार और मित्रों के ज़रिए आने वाले परिचयों के लिए हाँ कहें, और शुरुआती मुलाक़ातें हल्की और बिना जल्दबाज़ी की रखें।',
      'குடும்பம், நண்பர்கள் மூலம் வரும் அறிமுகங்களை ஏற்றுக்கொள்ளுங்கள்; முதல் சந்திப்புகளை எளிதாகவும் அவசரமின்றியும் வையுங்கள்.',
    ],
    bond: [
      'Plan one regular shared activity each week and say one honest, kind thing to each other every day.',
      'వారానికి ఒక క్రమమైన ఉమ్మడి కార్యక్రమం పెట్టుకోండి, రోజూ ఒకరికొకరు ఒక నిజాయితీ, దయగల మాట చెప్పుకోండి.',
      'हर हफ़्ते एक नियमित साझा गतिविधि तय करें और रोज़ एक-दूसरे से एक सच्ची, स्नेह भरी बात कहें।',
      'வாரம் ஒரு முறை ஒன்றாகச் செய்யும் செயலைத் திட்டமிட்டு, தினமும் ஒரு நேர்மையான, அன்பான சொல்லைச் சொல்லிக் கொள்ளுங்கள்.',
    ],
    marriage: [
      'Let both families meet in supportive months, and fix dates only after matching the horoscopes with a trusted astrologer.',
      'అనుకూల నెలల్లో ఇరు కుటుంబాలు కలుసుకోనివ్వండి; నమ్మకమైన జ్యోతిష్కుడితో జాతకాలు కలిపిన తర్వాతే ముహూర్తాలు నిర్ణయించండి.',
      'अनुकूल महीनों में दोनों परिवारों को मिलने दें, और भरोसेमंद ज्योतिषी से कुंडली मिलान के बाद ही तिथियाँ तय करें।',
      'சாதகமான மாதங்களில் இரு குடும்பங்களும் சந்திக்கட்டும்; நம்பகமான ஜோதிடருடன் ஜாதகம் பொருத்திய பின்பே நாள் குறியுங்கள்.',
    ],
    heal: [
      'Choose a calm moment, speak about your own feelings rather than blame, and listen fully before you reply.',
      'ప్రశాంతమైన సమయాన్ని ఎంచుకోండి, నిందించకుండా మీ భావాలను చెప్పండి, జవాబిచ్చే ముందు పూర్తిగా వినండి.',
      'शांत क्षण चुनें, दोष देने के बजाय अपनी भावनाएँ कहें और जवाब देने से पहले पूरा सुनें।',
      'அமைதியான நேரத்தைத் தேர்ந்து, குற்றம் சாட்டாமல் உங்கள் உணர்வுகளைச் சொல்லி, பதில் சொல்லும் முன் முழுமையாகக் கேளுங்கள்.',
    ],
  },
  health: {
    steady: [
      'Keep your routine and add one small improvement each quarter, such as longer walks or an earlier bedtime.',
      'మీ దినచర్యను కొనసాగిస్తూ ప్రతి మూడు నెలలకు ఒక చిన్న మెరుగుదల చేర్చండి: ఎక్కువ నడక లేదా త్వరగా నిద్ర.',
      'अपनी दिनचर्या बनाए रखें और हर तिमाही एक छोटा सुधार जोड़ें, जैसे लंबी सैर या जल्दी सोना।',
      'உங்கள் வழக்கத்தைத் தொடர்ந்து, ஒவ்வொரு காலாண்டிலும் ஒரு சிறிய மேம்பாட்டைச் சேர்க்கவும்: நீண்ட நடை அல்லது சீக்கிரம் உறக்கம்.',
    ],
    onoff: [
      'Anchor one habit to a fixed time each day and tick it off on a calendar; consistency matters more than intensity.',
      'ఒక అలవాటును రోజూ స్థిర సమయానికి కట్టిపెట్టి క్యాలెండర్‌లో టిక్ చేయండి; తీవ్రత కన్నా నిలకడ ముఖ్యం.',
      'एक आदत को रोज़ तय समय से जोड़ें और कैलेंडर पर निशान लगाएँ; तीव्रता से ज़्यादा निरंतरता मायने रखती है।',
      'ஒரு பழக்கத்தைத் தினமும் நிலையான நேரத்துடன் இணைத்து நாள்காட்டியில் குறியிடுங்கள்; தீவிரத்தை விட தொடர்ச்சியே முக்கியம்.',
    ],
    hard: [
      'Start with ten minutes a day at the same time, and ask someone in the family to join you.',
      'రోజూ ఒకే సమయంలో పది నిమిషాలతో మొదలుపెట్టండి, కుటుంబంలో ఎవరైనా మీతో చేరమని అడగండి.',
      'रोज़ एक ही समय पर दस मिनट से शुरू करें और परिवार में किसी से साथ देने को कहें।',
      'தினமும் ஒரே நேரத்தில் பத்து நிமிடத்தில் தொடங்கி, குடும்பத்தில் ஒருவரை உடன் சேரச் சொல்லுங்கள்.',
    ],
  },
  relationships: {
    harmony: [
      'Keep one unhurried family meal or call each week, and keep disagreements out of it.',
      'వారానికి ఒక తొందర లేని కుటుంబ భోజనం లేదా ఫోన్ సంభాషణ పెట్టుకోండి, అందులో విభేదాలను తీసుకురాకండి.',
      'हर हफ़्ते एक बिना जल्दबाज़ी का पारिवारिक भोजन या बातचीत रखें और उसमें मतभेद न लाएँ।',
      'வாரம் ஒரு அவசரமில்லாத குடும்ப உணவு அல்லது உரையாடல் வைத்து, அதில் கருத்து வேறுபாடுகளைக் கொண்டு வராதீர்கள்.',
    ],
    health: [
      'Book checkups for elders early in the year and keep medicines and records in one place.',
      'సంవత్సరం ప్రారంభంలోనే పెద్దలకు ఆరోగ్య పరీక్షలు ఏర్పాటు చేయండి, మందులు, రికార్డులను ఒకే చోట ఉంచండి.',
      'वर्ष की शुरुआत में बुज़ुर्गों की जाँच करवाएँ और दवाइयाँ व रिकॉर्ड एक ही जगह रखें।',
      'ஆண்டின் தொடக்கத்திலேயே பெரியவர்களுக்குப் பரிசோதனை ஏற்பாடு செய்து, மருந்துகள், பதிவுகளை ஒரே இடத்தில் வையுங்கள்.',
    ],
    settle: [
      'Decide the budget and timeline together, and plan the move or purchase for a supportive month.',
      'బడ్జెట్, కాలపరిమితిని కలిసి నిర్ణయించండి; మార్పు లేదా కొనుగోలును అనుకూల నెలలో ప్లాన్ చేయండి.',
      'बजट और समय-सीमा साथ मिलकर तय करें, और बदलाव या खरीद को अनुकूल महीने में रखें।',
      'பட்ஜெட்டையும் கால அட்டவணையையும் சேர்ந்து முடிவு செய்து, இடமாற்றம் அல்லது வாங்குதலைச் சாதகமான மாதத்தில் திட்டமிடுங்கள்.',
    ],
    celebrate: [
      'Fix the date in a supportive month, share the work among family members, and confirm key arrangements early.',
      'అనుకూల నెలలో తేదీ నిర్ణయించండి, పనులను కుటుంబ సభ్యులు పంచుకోండి, ముఖ్య ఏర్పాట్లను ముందే ఖరారు చేయండి.',
      'अनुकूल महीने में तिथि तय करें, काम परिवार में बाँटें और मुख्य इंतज़ाम पहले ही पक्के कर लें।',
      'சாதகமான மாதத்தில் தேதியை உறுதி செய்து, வேலைகளைக் குடும்பத்தினர் பகிர்ந்து, முக்கிய ஏற்பாடுகளை முன்பே உறுதிப்படுத்துங்கள்.',
    ],
  },
};
export const DEFAULT_STEP: Record<OutlookCategory, Row> = {
  career: [
    'Pick one career goal for the year and break it into quarterly milestones you can check.',
    'ఈ సంవత్సరానికి ఒక వృత్తి లక్ష్యం ఎంచుకొని, దాన్ని మూడు నెలల మైలురాళ్లుగా విభజించండి.',
    'वर्ष के लिए एक करियर लक्ष्य चुनें और उसे तिमाही पड़ावों में बाँट लें जिन्हें आप जाँच सकें।',
    'ஆண்டுக்கு ஒரு தொழில் இலக்கைத் தேர்ந்து, அதைச் சரிபார்க்கக்கூடிய காலாண்டு இலக்குகளாகப் பிரியுங்கள்.',
  ],
  finances: [
    'Track every expense for the year and move a fixed amount to savings on the day your income arrives.',
    'ఏడాదంతా ప్రతి ఖర్చును రాసుకోండి, ఆదాయం వచ్చిన రోజే నిర్ణీత మొత్తాన్ని పొదుపుకు మళ్లించండి.',
    'पूरे वर्ष हर खर्च लिखें और आय आने के दिन ही एक तय राशि बचत में डालें।',
    'ஆண்டு முழுவதும் ஒவ்வொரு செலவையும் குறித்து, வருமானம் வரும் நாளிலேயே நிலையான தொகையைச் சேமிப்புக்கு மாற்றுங்கள்.',
  ],
  love: [
    'Keep communication honest and gentle, and let trust build at its own pace.',
    'మాటల్లో నిజాయితీ, మృదుత్వం ఉంచండి; నమ్మకం తనదైన వేగంతో పెరగనివ్వండి.',
    'संवाद ईमानदार और कोमल रखें, और भरोसे को अपनी गति से बढ़ने दें।',
    'உரையாடலை நேர்மையாகவும் மென்மையாகவும் வைத்து, நம்பிக்கை தன் வேகத்தில் வளரட்டும்.',
  ],
  health: [
    'Fix a sleep time, walk every day and have one full checkup this year.',
    'నిద్ర సమయాన్ని స్థిరంగా ఉంచండి, రోజూ నడవండి, ఈ ఏడాది ఒక పూర్తి ఆరోగ్య పరీక్ష చేయించుకోండి.',
    'सोने का समय तय रखें, रोज़ टहलें और इस वर्ष एक पूरी जाँच करवाएँ।',
    'தூக்க நேரத்தை நிலையாக வைத்து, தினமும் நடந்து, இந்த ஆண்டு ஒரு முழுப் பரிசோதனை செய்து கொள்ளுங்கள்.',
  ],
  relationships: [
    'Give your family one fixed time each week, free of phones and work.',
    'ప్రతి వారం కుటుంబానికి ఒక నిర్ణీత సమయం ఇవ్వండి; ఆ సమయంలో ఫోన్లు, పని వద్దు.',
    'हर हफ़्ते परिवार को एक तय समय दें, जिसमें फ़ोन और काम न हो।',
    'வாரம் ஒரு நிலையான நேரத்தைக் குடும்பத்துக்கு ஒதுக்குங்கள்; அதில் தொலைபேசி, வேலை வேண்டாம்.',
  ],
};

/** The Sun changes sign once a month (Sankranti): its house from the Moon sets the flavour of that month. */
export const SUN_TONE: Record<'good' | 'even' | 'test', Row> = {
  good: [
    'Sun enters {sign} on {date} ({mh}): a supportive place, so confidence and visibility rise.',
    'సూర్యుడు {date}న {sign}లోకి ({mh}): అనుకూల స్థానం, ఆత్మవిశ్వాసం, గుర్తింపు పెరుగుతాయి.',
    'सूर्य {date} को {sign} में ({mh}): अनुकूल स्थान, आत्मविश्वास और पहचान बढ़ती है।',
    'சூரியன் {date} அன்று {sign}-க்குள் ({mh}): சாதகமான இடம், தன்னம்பிக்கையும் அங்கீகாரமும் உயரும்.',
  ],
  even: [
    'Sun enters {sign} on {date} ({mh}): a neutral place, so steady routine decides the result.',
    'సూర్యుడు {date}న {sign}లోకి ({mh}): సాధారణ స్థానం, క్రమబద్ధమైన దినచర్యే ఫలితం నిర్ణయిస్తుంది.',
    'सूर्य {date} को {sign} में ({mh}): सामान्य स्थान, नियमित दिनचर्या ही नतीजा तय करती है।',
    'சூரியன் {date} அன்று {sign}-க்குள் ({mh}): நடுநிலை இடம், சீரான பழக்கமே பலனைத் தீர்மானிக்கும்.',
  ],
  test: [
    'Sun enters {sign} on {date} ({mh}): a testing place, so rest well and avoid arguments.',
    'సూర్యుడు {date}న {sign}లోకి ({mh}): పరీక్షా స్థానం, బాగా విశ్రాంతి తీసుకోండి, వాదనలు వద్దు.',
    'सूर्य {date} को {sign} में ({mh}): परीक्षा का स्थान, पर्याप्त आराम करें और बहस से बचें।',
    'சூரியன் {date} அன்று {sign}-க்குள் ({mh}): சோதனையான இடம், நன்கு ஓய்வெடுங்கள், வாக்குவாதம் தவிர்ங்கள்.',
  ],
};
