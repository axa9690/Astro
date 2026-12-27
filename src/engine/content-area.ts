/**
 * Text bank for the per-area reasoning on pages 4 and 5 (career, finances, health, relationships, love).
 * Each area is read through its own houses, house lords and natural significators, the way a Vedic astrologer would:
 *   career 10th house, Saturn and Sun · finances 2nd and 11th houses, Jupiter · health 1st (lagna lord) and 6th houses, Sun ·
 *   relationships 7th house, Venus (and Jupiter) · love 5th and 7th houses, Venus.
 * Rows are [en, te, hi, ta]; drafted by AI, so a native reader should review te/hi/ta before customer use. Digits stay Latin.
 */
import type { OutlookCategory } from '../types/report';
import type { Row } from './content';

/** What each house is about, used inside sentences. */
export const HOUSE_TOPIC: Record<number, Row> = {
  1: ['body and vitality', 'శరీరం, జీవశక్తి', 'शरीर और जीवन-शक्ति', 'உடல் மற்றும் உயிராற்றல்'],
  2: ['savings and family wealth', 'పొదుపు, కుటుంబ సంపద', 'बचत और पारिवारिक धन', 'சேமிப்பு மற்றும் குடும்பச் செல்வம்'],
  4: ['home and peace of mind', 'ఇల్లు, మనశ్శాంతి', 'घर और मन की शांति', 'இல்லம் மற்றும் மன அமைதி'],
  5: ['romance and affection', 'ప్రేమ, అనురాగం', 'प्रेम और स्नेह', 'காதல் மற்றும் அன்பு'],
  6: ['illness, routine and recovery', 'అనారోగ్యం, దినచర్య, కోలుకోవడం', 'रोग, दिनचर्या और स्वास्थ्य-लाभ', 'நோய், வழக்கம் மற்றும் குணமாதல்'],
  7: ['partnership and marriage', 'భాగస్వామ్యం, వివాహం', 'साझेदारी और विवाह', 'கூட்டுறவு மற்றும் திருமணம்'],
  10: ['career and status', 'వృత్తి, హోదా', 'करियर और प्रतिष्ठा', 'தொழில் மற்றும் அந்தஸ்து'],
  11: ['gains and income', 'లాభాలు, ఆదాయం', 'लाभ और आय', 'லாபம் மற்றும் வருமானம்'],
};

/** Natural significators and what they stand for in each area. Key: "area.planet". */
export const ROLE: Record<string, Row> = {
  'career.saturn': ['work and discipline', 'పని, క్రమశిక్షణ', 'कर्म और अनुशासन', 'உழைப்பு மற்றும் ஒழுக்கம்'],
  'career.sun': ['authority and recognition', 'అధికారం, గుర్తింపు', 'अधिकार और मान्यता', 'அதிகாரம் மற்றும் அங்கீகாரம்'],
  'finances.jupiter': ['wealth and good advice', 'సంపద, మంచి సలహా', 'धन और सही सलाह', 'செல்வம் மற்றும் நல்ல ஆலோசனை'],
  'health.sun': ['vitality', 'జీవశక్తి', 'जीवन-शक्ति', 'உயிராற்றல்'],
  'relationships.venus': ['partnership and affection', 'భాగస్వామ్యం, అనురాగం', 'साझेदारी और स्नेह', 'கூட்டுறவு மற்றும் அன்பு'],
  'relationships.jupiter': ['blessings and commitment', 'ఆశీస్సులు, నిబద్ధత', 'आशीर्वाद और प्रतिबद्धता', 'ஆசீர்வாதம் மற்றும் உறுதி'],
  'love.venus': ['romance and attraction', 'ప్రేమ, ఆకర్షణ', 'प्रेम और आकर्षण', 'காதல் மற்றும் ஈர்ப்பு'],
};

// ── foundation: the natal chart ─────────────────────────────────────

/** "Your house 10 (career and status) falls in Dhanu and is ruled by Jupiter. Jupiter sits in house 4 in Karka, {tone}." */
export const KEY_HOUSE: Row = [
  'Your {house} ({topic}) falls in {sign} and is ruled by {lord}. {lord} sits in {lordHouse} in {lordSign}, {tone}.{dig}',
  'మీ {house} ({topic}) {sign} రాశిలో ఉంది; దీని అధిపతి {lord}. {lord} {lordSign}లో, {lordHouse} ఉన్నాడు; {tone}.{dig}',
  'आपका {house} ({topic}) {sign} राशि में है और इसके स्वामी {lord} हैं। {lord} {lordSign} में, {lordHouse} बैठे हैं; {tone}।{dig}',
  'உங்கள் {house} ({topic}) {sign} ராசியில் உள்ளது; அதன் அதிபதி {lord}. {lord} {lordSign}-இல், {lordHouse} இருக்கிறார்; {tone}.{dig}',
];
/** The sixth house is read differently: a strong sixth lord is not the goal, steady routine is. */
export const KEY_HOUSE_SIXTH: Row = [
  'Your {house} ({topic}) falls in {sign} and is ruled by {lord}, which sits in {lordHouse} in {lordSign}, {tone}.',
  'మీ {house} ({topic}) {sign} రాశిలో ఉంది; అధిపతి {lord} {lordSign}లో, {lordHouse} ఉన్నాడు; {tone}.',
  'आपका {house} ({topic}) {sign} राशि में है; स्वामी {lord} {lordSign} में, {lordHouse} हैं; {tone}।',
  'உங்கள் {house} ({topic}) {sign} ராசியில் உள்ளது; அதிபதி {lord} {lordSign}-இல், {lordHouse} இருக்கிறார்; {tone}.',
];
export const TONE_SIXTH: Record<'good' | 'plain', Row> = {
  good: [
    'a placement traditionally seen as helping you recover and overcome illness, as long as you keep a steady routine',
    'సంప్రదాయంగా అనారోగ్యాన్ని అధిగమించి కోలుకోవడానికి సహాయపడే స్థానం, క్రమమైన దినచర్య ఉంటే',
    'परंपरा से रोग पर विजय और स्वास्थ्य-लाभ में सहायक स्थिति, यदि दिनचर्या नियमित रहे',
    'நோயை வென்று குணமடைய உதவும் என்று மரபு கூறும் நிலை, நிலையான வழக்கம் இருந்தால்',
  ],
  plain: [
    'so regular routines matter most here: this is where your health is most easily won or lost',
    'కాబట్టి ఇక్కడ క్రమమైన దినచర్యే ముఖ్యం; ఆరోగ్యం ఇక్కడే నిలుస్తుంది లేదా చెడుతుంది',
    'इसलिए यहाँ नियमित दिनचर्या सबसे महत्वपूर्ण है; स्वास्थ्य यहीं बनता या बिगड़ता है',
    'ஆகவே இங்கே நிலையான வழக்கமே முக்கியம்; ஆரோக்கியம் இங்குதான் காக்கப்படும் அல்லது கெடும்',
  ],
};
/** How the lord's own house reads. {topic} */
export const LORD_TONE: Record<'strong' | 'mid' | 'hard', Row> = {
  strong: [
    'a strong position that supports {topic}',
    'ఇది {topic}కు బలమైన స్థానం',
    '{topic} के लिए बलवान स्थिति',
    '{topic}-க்கு வலிமை தரும் நிலை',
  ],
  mid: [
    'a steady position: results come through effort and time',
    'స్థిరమైన స్థానం: ప్రయత్నం, కాలంతో ఫలితాలు వస్తాయి',
    'स्थिर स्थिति: परिश्रम और समय से फल मिलते हैं',
    'நிலையான நிலை: முயற்சியாலும் காலத்தாலும் பலன் கிடைக்கும்',
  ],
  hard: [
    'a position that asks for patience and extra care in {topic}',
    '{topic} విషయంలో ఓర్పు, అదనపు జాగ్రత్త అవసరమయ్యే స్థానం',
    'ऐसी स्थिति जिसमें {topic} में धैर्य और अतिरिक्त सावधानी चाहिए',
    '{topic} விஷயத்தில் பொறுமையும் கூடுதல் கவனமும் தேவைப்படும் நிலை',
  ],
};
export const DIGNITY_SENTENCE: Record<'exalted' | 'own' | 'debilitated', Row> = {
  exalted: [' It is exalted there, which adds real strength.', ' అక్కడ ఉచ్చస్థితిలో ఉండటం నిజమైన బలాన్నిస్తుంది.', ' वह वहाँ उच्च का है, जो सच्चा बल देता है।', ' அங்கே உச்சம் பெற்றிருப்பது உண்மையான வலிமை தரும்.'],
  own: [' It is in its own sign, which adds strength.', ' స్వక్షేత్రంలో ఉండటం బలాన్నిస్తుంది.', ' वह अपनी राशि में है, जो बल देता है।', ' சொந்த ராசியில் இருப்பது வலிமை தரும்.'],
  debilitated: [
    ' It is debilitated there, so it needs support from effort and good timing.',
    ' అక్కడ నీచస్థితిలో ఉన్నందున ప్రయత్నం, మంచి సమయం తోడు కావాలి.',
    ' वह वहाँ नीच का है, इसलिए परिश्रम और अच्छे समय का सहारा चाहिए।',
    ' அங்கே நீசம் பெற்றிருப்பதால் முயற்சியும் நல்ல நேரமும் துணை தேவை.',
  ],
};

export const OCCUPIED: Row = [
  '{houseLoc} holds {list}. {mix}',
  '{houseLoc} {list} ఉన్నారు. {mix}',
  '{houseLoc} {list} हैं। {mix}',
  '{houseLoc} {list} இருக்கிறார்கள். {mix}',
];
export const EMPTY_HOUSE: Row = [
  'No planet sits in {houseLoc}, so its lord {lord} and the planets that look at it decide the results.',
  '{houseLoc} ఏ గ్రహమూ లేదు; కాబట్టి దాని అధిపతి {lord}, దాన్ని చూసే గ్రహాలు ఫలితాన్ని నిర్ణయిస్తాయి.',
  '{houseLoc} कोई ग्रह नहीं है, इसलिए उसके स्वामी {lord} और उसे देखने वाले ग्रह फल तय करते हैं।',
  '{houseLoc} எந்தக் கிரகமும் இல்லை; ஆகவே அதன் அதிபதி {lord}, அதைப் பார்க்கும் கிரகங்கள் பலனை நிர்ணயிக்கும்.',
];
export const OCCUPANT_MIX: Record<'benefic' | 'malefic' | 'mixed', Row> = {
  benefic: ['Gentle company supports this area.', 'సౌమ్య గ్రహాల తోడు ఈ రంగానికి మేలు.', 'सौम्य ग्रहों का साथ इस क्षेत्र को सहारा देता है।', 'சௌமிய கிரகங்களின் துணை இந்தப் பகுதிக்கு நன்மை.'],
  malefic: ['Strong planets here add drive, and also some pressure.', 'ఇక్కడి కఠిన గ్రహాలు వేగాన్ని, కొంత ఒత్తిడిని కూడా ఇస్తాయి.', 'यहाँ के कठोर ग्रह गति भी देते हैं और कुछ दबाव भी।', 'இங்குள்ள கடுமையான கிரகங்கள் வேகத்தையும் சிறிது அழுத்தத்தையும் தரும்.'],
  mixed: ['Support and pressure are both present, so balance matters.', 'సహాయం, ఒత్తిడి రెండూ ఉన్నాయి; సమతుల్యం ముఖ్యం.', 'सहारा और दबाव दोनों हैं, इसलिए संतुलन ज़रूरी है।', 'ஆதரவும் அழுத்தமும் இரண்டும் உள்ளன; சமநிலை முக்கியம்.'],
};
export const ONLY_ASPECTED: Row = [
  'Your {house} is also looked at by {list}.',
  'మీ {house}ను {list} కూడా చూస్తున్నారు.',
  'आपके {house} को {list} भी देखते हैं।',
  'உங்கள் {house}-ஐ {list} பார்க்கிறார்கள்.',
];
export const ASPECTED: Row = [' It is looked at by {list}.', ' దీన్ని {list} చూస్తున్నారు.', ' इसे {list} देखते हैं।', ' இதை {list} பார்க்கிறார்கள்.'];

/** Significator line: "Saturn, the significator of work and discipline, is in Meena (house 9, own sign)". */
export const KARAKA: Row = [
  '{planet}, the significator of {role}, is in {sign} ({detail})',
  '{role}కు కారకుడైన {planet} {sign}లో ఉన్నాడు ({detail})',
  '{role} के कारक {planet} {sign} में हैं ({detail})',
  '{role}-க்குக் காரகரான {planet} {sign}-இல் இருக்கிறார் ({detail})',
];
export const DIGNITY_WORD: Record<'exalted' | 'own' | 'debilitated', Row> = {
  exalted: ['exalted', 'ఉచ్చ', 'उच्च', 'உச்சம்'],
  own: ['own sign', 'స్వక్షేత్రం', 'स्वराशि', 'சொந்த ராசி'],
  debilitated: ['debilitated', 'నీచ', 'नीच', 'நீசம்'],
};

// ── timing: transits and dasha in 2027 ──────────────────────────────

export const SLOW_OCCUPIES: Row = [
  '{range}: {planet} moves through {sign}, which is your {house} ({topic}).',
  '{range}: {planet} {sign}లో సంచరిస్తాడు; ఇది మీ {house} ({topic}).',
  '{range}: {planet} {sign} में गोचर करता है, जो आपका {house} ({topic}) है।',
  '{range}: {planet} {sign}-இல் சஞ்சரிக்கிறார்; இது உங்கள் {house} ({topic}).',
];
export const SLOW_ASPECTS: Row = [
  '{range}: {planet} in {sign} looks at your {house} ({topic}).',
  '{range}: {planet} {sign}లో ఉండి మీ {house} ({topic}) వైపు చూస్తాడు.',
  '{range}: {planet} {sign} में रहकर आपके {house} ({topic}) को देखता है।',
  '{range}: {planet} {sign}-இல் இருந்து உங்கள் {house} ({topic}) பாவத்தைப் பார்க்கிறார்.',
];
export const SLOW_AWAY: Row = [
  '{planet} does not touch your {topic} houses in 2027, so it stays in the background.',
  '2027లో {planet} మీ {topic} భావాలను తాకడు; కాబట్టి నేపథ్యంలోనే ఉంటాడు.',
  '2027 में {planet} आपके {topic} भावों को नहीं छूता, इसलिए पृष्ठभूमि में रहता है।',
  '2027-ல் {planet} உங்கள் {topic} பாவங்களைத் தொடுவதில்லை; ஆகவே பின்னணியில் இருப்பார்.',
];
/** Appended once when Saturn touches the area. */
export const SATURN_EFFECT: Record<OutlookCategory, Row> = {
  career: [
    'Saturn rules work: expect more responsibility and slower, lasting progress, and patience is rewarded.',
    'శని పనికి అధిపతి: బాధ్యతలు పెరిగి, పురోగతి నెమ్మదిగా కానీ స్థిరంగా ఉంటుంది; ఓర్పుకు ఫలితం దక్కుతుంది.',
    'शनि कर्म के स्वामी हैं: ज़िम्मेदारी बढ़ेगी, प्रगति धीमी पर स्थायी होगी, और धैर्य का फल मिलेगा।',
    'சனி உழைப்பின் அதிபதி: பொறுப்புகள் கூடும், முன்னேற்றம் மெதுவாக ஆனால் நிலையாக இருக்கும்; பொறுமைக்குப் பலன் உண்டு.',
  ],
  finances: [
    'Saturn tightens spending and rewards steady saving, so avoid risky shortcuts.',
    'శని ఖర్చులను బిగిస్తాడు, క్రమమైన పొదుపును ఆదరిస్తాడు; ప్రమాదకర దగ్గరి దారులు వద్దు.',
    'शनि खर्च कसते हैं और नियमित बचत का फल देते हैं, इसलिए जोखिम भरे शॉर्टकट से बचें।',
    'சனி செலவுகளை இறுக்கி, நிலையான சேமிப்புக்குப் பலன் தருவார்; ஆபத்தான குறுக்கு வழிகள் வேண்டாம்.',
  ],
  health: [
    'Saturn asks for regular routine and rest, with care for bones, joints and teeth, and no overwork.',
    'శని క్రమమైన దినచర్య, విశ్రాంతిని కోరుతాడు; ఎముకలు, కీళ్ళు, దంతాల పట్ల జాగ్రత్త, అతిగా పని వద్దు.',
    'शनि नियमित दिनचर्या और विश्राम माँगते हैं; हड्डियों, जोड़ों और दाँतों का ध्यान रखें, अधिक काम न करें।',
    'சனி நிலையான வழக்கத்தையும் ஓய்வையும் கேட்பார்; எலும்பு, மூட்டு, பல் கவனம் தேவை; அதிக வேலை வேண்டாம்.',
  ],
  relationships: [
    'Saturn tests commitments and asks for patience and honesty, and bonds that last grow deeper.',
    'శని బాధ్యతలను పరీక్షిస్తాడు; ఓర్పు, నిజాయితీ కోరతాడు; నిలిచే బంధాలు మరింత లోతవుతాయి.',
    'शनि प्रतिबद्धता की परीक्षा लेते हैं और धैर्य व ईमानदारी माँगते हैं; टिकने वाले रिश्ते और गहरे होते हैं।',
    'சனி உறுதிப்பாட்டைச் சோதிப்பார்; பொறுமையும் நேர்மையும் கேட்பார்; நிலைக்கும் உறவுகள் ஆழமாகும்.',
  ],
  love: [
    'Saturn slows romance and asks for sincerity, so avoid hurry and let trust grow.',
    'శని ప్రేమను నెమ్మదింపజేసి నిజాయితీని కోరతాడు; తొందర వద్దు, నమ్మకం పెరగనివ్వండి.',
    'शनि प्रेम की गति धीमी करते हैं और सच्चाई माँगते हैं; जल्दबाज़ी न करें, भरोसा बढ़ने दें।',
    'சனி காதலை மெதுவாக்கி நேர்மையைக் கேட்பார்; அவசரம் வேண்டாம், நம்பிக்கை வளரட்டும்.',
  ],
};
export const JUPITER_EFFECT: Record<OutlookCategory, Row> = {
  career: [
    'Jupiter brings guidance, good advisers and recognition: a fine time for learning and for stepping up.',
    'గురుడు మార్గదర్శనం, మంచి సలహాదారులు, గుర్తింపును ఇస్తాడు; నేర్చుకోవడానికి, ఎదగడానికి మంచి సమయం.',
    'गुरु मार्गदर्शन, अच्छे सलाहकार और मान्यता देते हैं; सीखने और आगे बढ़ने का अच्छा समय।',
    'குரு வழிகாட்டுதல், நல்ல ஆலோசகர்கள், அங்கீகாரம் தருவார்; கற்கவும் உயரவும் நல்ல நேரம்.',
  ],
  finances: [
    'Jupiter is the planet of wealth: gains, savings and good financial advice come more easily.',
    'గురుడు సంపదకు కారకుడు: లాభాలు, పొదుపు, మంచి ఆర్థిక సలహా సులభంగా అందుతాయి.',
    'गुरु धन के कारक हैं: लाभ, बचत और अच्छी आर्थिक सलाह अधिक सहजता से मिलती है।',
    'குரு செல்வத்தின் காரகர்: லாபம், சேமிப்பு, நல்ல நிதி ஆலோசனை எளிதில் கிடைக்கும்.',
  ],
  health: [
    'Jupiter supports recovery and a hopeful mind, though watch overeating and weight.',
    'గురుడు కోలుకోవడానికి, ఆశావహ మనసుకు తోడ్పడతాడు; అతిగా తినడం, బరువు పట్ల జాగ్రత్త.',
    'गुरु स्वास्थ्य-लाभ और आशावादी मन में सहायक हैं; अधिक खाने और वज़न का ध्यान रखें।',
    'குரு குணமாதலுக்கும் நம்பிக்கை மனத்திற்கும் உதவுவார்; அதிகம் சாப்பிடுவதும் எடையும் கவனம்.',
  ],
  relationships: [
    'Jupiter blesses family bonds and brings goodwill, support and chances to commit.',
    'గురుడు కుటుంబ బంధాలను ఆశీర్వదిస్తాడు; సద్భావం, తోడ్పాటు, నిబద్ధతకు అవకాశాలను ఇస్తాడు.',
    'गुरु पारिवारिक बंधनों को आशीर्वाद देते हैं और सद्भाव, सहयोग व प्रतिबद्धता के अवसर लाते हैं।',
    'குரு குடும்ப உறவுகளை ஆசீர்வதித்து நல்லெண்ணம், ஆதரவு, உறுதிப்பாட்டுக்கான வாய்ப்புகளைத் தருவார்.',
  ],
  love: [
    'Jupiter brings warmth and sincerity to romance: a good time for honest talks and commitment.',
    'గురుడు ప్రేమకు ఆప్యాయత, నిజాయితీని తెస్తాడు; మనసు విప్పి మాట్లాడటానికి, నిబద్ధతకు మంచి సమయం.',
    'गुरु प्रेम में गर्मजोशी और सच्चाई लाते हैं; खुलकर बात करने और प्रतिबद्धता का अच्छा समय।',
    'குரு காதலுக்கு அன்பையும் நேர்மையையும் தருவார்; மனம்விட்டுப் பேசவும் உறுதி கொள்ளவும் நல்ல நேரம்.',
  ],
};

export const MAHA_RULES: Row = [
  'Your {maha} Mahadasha runs all year, and {maha} rules your {house} ({topic}), so this area stays in focus.',
  'మీ {maha} మహాదశ సంవత్సరమంతా నడుస్తుంది; {maha} మీ {house} ({topic}) అధిపతి కాబట్టి ఈ రంగం ప్రధానంగా ఉంటుంది.',
  'आपकी {maha} महादशा पूरे वर्ष चलती है और {maha} आपके {house} ({topic}) के स्वामी हैं, इसलिए यह क्षेत्र केंद्र में रहता है।',
  'உங்கள் {maha} மகா தசை ஆண்டு முழுவதும் நடக்கிறது; {maha} உங்கள் {house} ({topic}) அதிபதி என்பதால் இந்தப் பகுதி முன்னிலையில் இருக்கும்.',
];
export const ANTAR_RULES: Row = [
  'From {from} to {to} your {antar} sub-period runs. {antar} rules your {house} ({topic}), so this area comes to the front then.',
  '{from} నుండి {to} వరకు మీ {antar} అంతర్దశ నడుస్తుంది; {antar} మీ {house} ({topic}) అధిపతి కాబట్టి ఆ సమయంలో ఈ రంగం ముందుకు వస్తుంది.',
  '{from} से {to} तक आपकी {antar} अंतर्दशा चलती है; {antar} आपके {house} ({topic}) के स्वामी हैं, इसलिए तब यह क्षेत्र सामने आता है।',
  '{from} முதல் {to} வரை உங்கள் {antar} புத்தி நடக்கிறது; {antar} உங்கள் {house} ({topic}) அதிபதி என்பதால் அப்போது இந்தப் பகுதி முன்னே வரும்.',
];
export const DASHA_PLAIN: Row = [
  'Your {maha} Mahadasha runs all year. {maha} does not rule a house of this area, so it acts through its own nature.',
  'మీ {maha} మహాదశ సంవత్సరమంతా నడుస్తుంది; ఈ రంగపు భావానికి {maha} అధిపతి కాడు, కాబట్టి తన స్వభావంతో పనిచేస్తాడు.',
  'आपकी {maha} महादशा पूरे वर्ष चलती है; {maha} इस क्षेत्र के किसी भाव के स्वामी नहीं हैं, इसलिए अपने स्वभाव से काम करते हैं।',
  'உங்கள் {maha} மகா தசை ஆண்டு முழுவதும் நடக்கிறது; இந்தப் பகுதியின் பாவத்திற்கு {maha} அதிபதி அல்ல, ஆகவே தன் இயல்பால் செயல்படுவார்.',
];
export const NODE_HIT: Record<'rahu' | 'ketu', Row> = {
  rahu: [
    'Rahu sits in your {house} ({topic}) until {until}: expect new ideas, unusual events and some restlessness here.',
    '{until} వరకు రాహువు మీ {house} ({topic})లో ఉన్నాడు; కొత్త ఆలోచనలు, అసాధారణ సంఘటనలు, కొంత చంచలత్వం ఉండవచ్చు.',
    '{until} तक राहु आपके {house} ({topic}) में है: नए विचार, असामान्य घटनाएँ और कुछ बेचैनी संभव है।',
    '{until} வரை ராகு உங்கள் {house} ({topic})-இல் இருக்கிறார்: புதிய எண்ணங்கள், வழக்கத்திற்கு மாறான நிகழ்வுகள், சிறிது அமைதியின்மை இருக்கலாம்.',
  ],
  ketu: [
    'Ketu sits in your {house} ({topic}) until {until}: expect detachment, simplicity and a need to look inward here.',
    '{until} వరకు కేతువు మీ {house} ({topic})లో ఉన్నాడు; నిర్లిప్తత, సరళత, అంతర్ముఖత కనిపించవచ్చు.',
    '{until} तक केतु आपके {house} ({topic}) में है: वैराग्य, सादगी और भीतर झाँकने की ज़रूरत महसूस हो सकती है।',
    '{until} வரை கேது உங்கள் {house} ({topic})-இல் இருக்கிறார்: பற்றின்மை, எளிமை, உள்நோக்கிப் பார்க்கும் தேவை இருக்கலாம்.',
  ],
};
/** Career only: the Sun passes through the tenth house for about a month. */
export const SUN_TENTH: Row = [
  'The Sun, the significator of authority, passes through your {house} ({topic}) from {from} to {to}: the best stretch of the year to be seen and recognised.',
  'అధికార కారకుడైన సూర్యుడు {from} నుండి {to} వరకు మీ {house} ({topic}) గుండా సంచరిస్తాడు; గుర్తింపు పొందడానికి ఏడాదిలో ఉత్తమ కాలం.',
  'अधिकार के कारक सूर्य {from} से {to} तक आपके {house} ({topic}) से गुज़रते हैं: पहचान पाने का वर्ष का सबसे अच्छा समय।',
  'அதிகார காரகரான சூரியன் {from} முதல் {to} வரை உங்கள் {house} ({topic}) வழியாகச் செல்கிறார்: அங்கீகாரம் பெற ஆண்டின் சிறந்த காலம்.',
];

// ── guidance ────────────────────────────────────────────────────────

export const GUIDE_COND: Record<OutlookCategory, Record<'strong' | 'hard', Row>> = {
  career: {
    strong: [
      'Your career house is well supported, so aim high: ask for the bigger role, put your name forward and let your work be seen.',
      'మీ వృత్తి భావం బలంగా ఉంది; కాబట్టి ఉన్నత లక్ష్యం పెట్టుకోండి: పెద్ద బాధ్యత అడగండి, మీ పేరును ముందుకు తెండి, మీ పని కనిపించనివ్వండి.',
      'आपका करियर भाव मज़बूत है, इसलिए ऊँचा लक्ष्य रखें: बड़ी भूमिका माँगें, अपना नाम आगे रखें और अपना काम दिखने दें।',
      'உங்கள் தொழில் பாவம் வலிமையாக உள்ளது; உயர்ந்த இலக்கு வையுங்கள்: பெரிய பொறுப்பைக் கேளுங்கள், உங்கள் பெயரை முன்வையுங்கள், உங்கள் உழைப்பு தெரியட்டும்.',
    ],
    hard: [
      'Your career house needs patience: build skills and a record of results first, and avoid quitting or changing field in a hurry.',
      'మీ వృత్తి భావానికి ఓర్పు అవసరం; ముందుగా నైపుణ్యాలు, ఫలితాల రికార్డు పెంచుకోండి; తొందరపడి ఉద్యోగం మానడం, రంగం మార్చడం వద్దు.',
      'आपके करियर भाव को धैर्य चाहिए: पहले कौशल और परिणामों का रिकॉर्ड बनाएँ, जल्दबाज़ी में नौकरी छोड़ने या क्षेत्र बदलने से बचें।',
      'உங்கள் தொழில் பாவத்திற்குப் பொறுமை தேவை: முதலில் திறமையையும் சாதனைப் பதிவையும் வளர்த்துக்கொள்ளுங்கள்; அவசரமாக வேலையை விடுவதோ துறையை மாற்றுவதோ வேண்டாம்.',
    ],
  },
  finances: {
    strong: [
      'Your wealth houses are well placed: save a fixed share of income every month and put the surplus into steady, long-term options.',
      'మీ ధన భావాలు బాగా ఉన్నాయి; ప్రతి నెలా ఆదాయంలో నిర్ణీత భాగాన్ని పొదుపు చేసి, మిగులును స్థిరమైన దీర్ఘకాలిక మార్గాల్లో పెట్టండి.',
      'आपके धन भाव अच्छी स्थिति में हैं: हर महीने आय का एक तय हिस्सा बचाएँ और बचत को स्थिर, दीर्घकालिक विकल्पों में लगाएँ।',
      'உங்கள் செல்வ பாவங்கள் நல்ல நிலையில் உள்ளன; ஒவ்வொரு மாதமும் வருமானத்தில் ஒரு நிலையான பங்கைச் சேமித்து, மிச்சத்தை நிலையான நீண்டகால வழிகளில் இடுங்கள்.',
    ],
    hard: [
      'Your wealth houses need care: keep a cash reserve, avoid loans taken for show and hold big purchases until the stronger months.',
      'మీ ధన భావాలకు జాగ్రత్త అవసరం; నగదు నిల్వ ఉంచండి, ఆడంబరం కోసం అప్పులు వద్దు, పెద్ద కొనుగోళ్లను బలమైన నెలల వరకు ఆపండి.',
      'आपके धन भावों में सावधानी चाहिए: नकद भंडार रखें, दिखावे के लिए कर्ज़ न लें और बड़ी खरीद मज़बूत महीनों तक टालें।',
      'உங்கள் செல்வ பாவங்களுக்குக் கவனம் தேவை: கையிருப்புப் பணம் வைத்திருங்கள், ஆடம்பரத்திற்குக் கடன் வாங்காதீர்கள், பெரிய கொள்முதலை வலிமையான மாதங்கள் வரை தள்ளிவையுங்கள்.',
    ],
  },
  health: {
    strong: [
      'Your vitality is well supported: use it to build habits such as walking, enough sleep and regular meals that keep it that way.',
      'మీ జీవశక్తి బలంగా ఉంది; నడక, తగినంత నిద్ర, క్రమమైన భోజనం వంటి అలవాట్లతో దాన్ని నిలుపుకోండి.',
      'आपकी जीवन-शक्ति मज़बूत है: सैर, पर्याप्त नींद और नियमित भोजन जैसी आदतों से इसे बनाए रखें।',
      'உங்கள் உயிராற்றல் வலிமையாக உள்ளது; நடை, போதுமான தூக்கம், நேரத்திற்கு உணவு போன்ற பழக்கங்களால் அதைக் காத்துக்கொள்ளுங்கள்.',
    ],
    hard: [
      'Your health houses ask for care: do not postpone check-ups, keep a steady sleep and meal routine, and treat small signs early.',
      'మీ ఆరోగ్య భావాలకు జాగ్రత్త అవసరం; పరీక్షలను వాయిదా వేయకండి, నిద్ర, భోజనంలో క్రమం పాటించండి, చిన్న సంకేతాలను ముందే చూడండి.',
      'आपके स्वास्थ्य भावों में सावधानी चाहिए: जाँच टालें नहीं, नींद और भोजन में नियम रखें और छोटे संकेतों का जल्दी इलाज करें।',
      'உங்கள் ஆரோக்கிய பாவங்களுக்குக் கவனம் தேவை: பரிசோதனைகளைத் தள்ளிப்போடாதீர்கள், தூக்கமும் உணவும் நேரத்தில் வையுங்கள், சிறு அறிகுறிகளை முன்கூட்டியே கவனியுங்கள்.',
    ],
  },
  relationships: {
    strong: [
      'Your partnership house is well placed: give time to family occasions and say thanks often, because goodwill is easy to build this year.',
      'మీ భాగస్వామ్య భావం బాగుంది; కుటుంబ వేడుకలకు సమయం ఇవ్వండి, తరచూ కృతజ్ఞత చెప్పండి; ఈ ఏడాది సద్భావం పెంచడం సులభం.',
      'आपका साझेदारी भाव अच्छी स्थिति में है: पारिवारिक अवसरों को समय दें और अक्सर धन्यवाद कहें; इस वर्ष सद्भाव बनाना आसान है।',
      'உங்கள் கூட்டுறவு பாவம் நல்ல நிலையில் உள்ளது; குடும்ப நிகழ்வுகளுக்கு நேரம் கொடுங்கள், அடிக்கடி நன்றி சொல்லுங்கள்; இந்த ஆண்டு நல்லெண்ணத்தை வளர்ப்பது எளிது.',
    ],
    hard: [
      'Your partnership house asks for patience: listen first, avoid deciding things in anger and let important talks wait for a calm day.',
      'మీ భాగస్వామ్య భావానికి ఓర్పు అవసరం; ముందు వినండి, కోపంలో నిర్ణయాలు వద్దు, ముఖ్యమైన మాటలను ప్రశాంతమైన రోజుకు వాయిదా వేయండి.',
      'आपके साझेदारी भाव को धैर्य चाहिए: पहले सुनें, क्रोध में निर्णय न लें और ज़रूरी बातचीत शांत दिन के लिए रखें।',
      'உங்கள் கூட்டுறவு பாவத்திற்குப் பொறுமை தேவை: முதலில் கேளுங்கள், கோபத்தில் முடிவெடுக்காதீர்கள், முக்கியப் பேச்சை அமைதியான நாளுக்கு விடுங்கள்.',
    ],
  },
  love: {
    strong: [
      'Romance is well supported: be sincere, let things grow naturally and plan time together.',
      'ప్రేమకు తోడ్పాటు ఉంది; నిజాయితీగా ఉండండి, సహజంగా పెరగనివ్వండి, కలిసి గడపడానికి సమయం పెట్టుకోండి.',
      'प्रेम को सहारा मिल रहा है: सच्चे रहें, रिश्ते को स्वाभाविक रूप से बढ़ने दें और साथ समय बिताने की योजना बनाएँ।',
      'காதலுக்கு ஆதரவு உள்ளது; நேர்மையாக இருங்கள், இயல்பாக வளரட்டும், சேர்ந்து நேரம் செலவிடத் திட்டமிடுங்கள்.',
    ],
    hard: [
      'Romance needs patience: take it slowly, be honest about what you want and avoid promises made in a hurry.',
      'ప్రేమకు ఓర్పు అవసరం; నెమ్మదిగా సాగండి, మీకు ఏం కావాలో నిజాయితీగా చెప్పండి, తొందరలో వాగ్దానాలు వద్దు.',
      'प्रेम में धैर्य चाहिए: धीरे चलें, अपनी चाह के बारे में ईमानदार रहें और जल्दबाज़ी में वादे न करें।',
      'காதலுக்குப் பொறுமை தேவை: மெதுவாகச் செல்லுங்கள், உங்கள் விருப்பத்தை நேர்மையாகச் சொல்லுங்கள், அவசரத்தில் வாக்குறுதி கொடுக்காதீர்கள்.',
    ],
  },
};

export const BLOCK_TITLE = {
  foundation: ['What your birth chart shows', 'మీ జాతకం ఏం చెబుతోంది', 'आपकी जन्म कुंडली क्या दिखाती है', 'உங்கள் ஜாதகம் என்ன சொல்கிறது'] as Row,
  timing: ['How 2027 plays out', '2027లో ఎలా సాగుతుంది', '2027 में क्या होगा', '2027-ல் எப்படி நடக்கும்'] as Row,
  guidance: ['What to do about it', 'ఏం చేయాలి', 'आप क्या करें', 'என்ன செய்யலாம்'] as Row,
};

/** The chosen question shapes the focus area's guidance. {label} {act} {pause} */
export const GUIDE_FOCUS: Row = [
  'You are weighing "{label}". Treat {act} as your windows for it, and use {pause} to prepare and review.',
  'మీరు “{label}” గురించి ఆలోచిస్తున్నారు; {act}ను దానికి అనుకూల కాలాలుగా భావించండి, {pause}ను సిద్ధత, సమీక్షకు వాడుకోండి.',
  'आप “{label}” पर विचार कर रहे हैं। {act} को इसके लिए अनुकूल समय मानें और {pause} को तैयारी व समीक्षा के लिए रखें।',
  'நீங்கள் “{label}” பற்றி யோசிக்கிறீர்கள்; {act}-ஐ அதற்கான சாதகக் காலங்களாகக் கொள்ளுங்கள், {pause}-ஐ தயாரிப்புக்கும் மறுஆய்வுக்கும் பயன்படுத்துங்கள்.',
];
