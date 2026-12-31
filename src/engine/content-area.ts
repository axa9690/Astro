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

/** The reader chose "everything on your mind" (a general plan): the same advice without quoting a sub-question. {act} {pause} */
export const GUIDE_GENERAL: Row = [
  'Treat {act} as your best windows for moving ahead, and use {pause} to prepare and review.',
  '{act}ను ముందుకు సాగడానికి మీ ఉత్తమ కాలాలుగా భావించండి, {pause}ను సిద్ధత, సమీక్షకు వాడుకోండి.',
  '{act} को आगे बढ़ने के लिए अपने सबसे अच्छे समय मानें और {pause} को तैयारी व समीक्षा के लिए रखें।',
  '{act}-ஐ முன்னேறுவதற்கான உங்கள் சிறந்த காலங்களாகக் கொள்ளுங்கள், {pause}-ஐ தயாரிப்புக்கும் மறுஆய்வுக்கும் பயன்படுத்துங்கள்.',
];

/** The chosen question shapes the focus area's guidance. {label} {act} {pause} */
export const GUIDE_FOCUS: Row = [
  'You are weighing "{label}". Treat {act} as your windows for it, and use {pause} to prepare and review.',
  'మీరు “{label}” గురించి ఆలోచిస్తున్నారు; {act}ను దానికి అనుకూల కాలాలుగా భావించండి, {pause}ను సిద్ధత, సమీక్షకు వాడుకోండి.',
  'आप “{label}” पर विचार कर रहे हैं। {act} को इसके लिए अनुकूल समय मानें और {pause} को तैयारी व समीक्षा के लिए रखें।',
  'நீங்கள் “{label}” பற்றி யோசிக்கிறீர்கள்; {act}-ஐ அதற்கான சாதகக் காலங்களாகக் கொள்ளுங்கள், {pause}-ஐ தயாரிப்புக்கும் மறுஆய்வுக்கும் பயன்படுத்துங்கள்.',
];
