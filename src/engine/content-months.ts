/**
 * Text bank for the month-by-month notes (page 6). Each note is built from that month's own sky events:
 * Sun, Mars, Venus and Mercury sign changes, Mercury's backward stretch, the new and full moons, the lunar month, the dasha and the festival.
 * Effects follow the classical "gochara" rule: the house a planet passes through counted from the birth Moon sign.
 * Rows are [en, te, hi, ta]; drafted by AI, so a native reader should review te/hi/ta before customer use.
 */
import type { Row } from './content';

/** What each house from the Moon is about, used inside sentences. Index = house 1-12. */
export const HOUSE_THEME: readonly Row[] = [
  ['your own health and energy', 'మీ ఆరోగ్యం, శక్తి', 'आपका स्वास्थ्य और ऊर्जा', 'உங்கள் ஆரோக்கியம், ஆற்றல்'],
  ['money and speech', 'ధనం, వాక్కు', 'धन और वाणी', 'பணம், பேச்சு'],
  ['courage, effort and siblings', 'ధైర్యం, ప్రయత్నం, తోబుట్టువులు', 'साहस, प्रयास और भाई-बहन', 'துணிவு, முயற்சி, உடன்பிறப்புகள்'],
  ['home and peace of mind', 'ఇల్లు, మనశ్శాంతి', 'घर और मन की शांति', 'இல்லம், மன அமைதி'],
  ['study, children and creativity', 'చదువు, పిల్లలు, సృజనాత్మకత', 'पढ़ाई, बच्चे और रचनात्मकता', 'படிப்பு, குழந்தைகள், படைப்பாற்றல்'],
  ['health routines and rivals', 'ఆరోగ్య దినచర్య, ప్రత్యర్థులు', 'स्वास्थ्य-दिनचर्या और प्रतिद्वंद्वी', 'ஆரோக்கிய வழக்கம், எதிரிகள்'],
  ['partners and travel', 'భాగస్వాములు, ప్రయాణం', 'साथी और यात्रा', 'துணை, பயணம்'],
  ['sudden changes and hidden matters', 'ఆకస్మిక మార్పులు, రహస్య విషయాలు', 'अचानक बदलाव और छिपे मामले', 'திடீர் மாற்றங்கள், மறைவான விஷயங்கள்'],
  ['luck, mentors and long journeys', 'అదృష్టం, గురువులు, దూర ప్రయాణాలు', 'भाग्य, मार्गदर्शक और लंबी यात्राएँ', 'அதிர்ஷ்டம், வழிகாட்டிகள், நீண்ட பயணங்கள்'],
  ['work and status', 'పని, హోదా', 'काम और प्रतिष्ठा', 'வேலை, அந்தஸ்து'],
  ['gains and friends', 'లాభాలు, స్నేహితులు', 'लाभ और मित्र', 'லாபம், நண்பர்கள்'],
  ['expenses and rest', 'ఖర్చులు, విశ్రాంతి', 'खर्च और विश्राम', 'செலவு, ஓய்வு'],
];

/** The Sun passes into a new sign: {sign} {date} {mh} {tail}. */
export const SUN_FRAME: Row = [
  'The Sun enters {sign} on {date} ({mh}): {tail}',
  '{date}న సూర్యుడు {sign}లోకి ({mh}): {tail}',
  '{date} को सूर्य {sign} में ({mh}): {tail}',
  '{date} அன்று சூரியன் {sign}-க்குள் ({mh}): {tail}',
];
/** What the Sun does in each house from the Moon (index = house 1-12). */
export const SUN_HOUSE: readonly Row[] = [
  ['your energy and ego run high, so watch your health and temper.', 'శక్తి, అహంకారం పెరుగుతాయి; ఆరోగ్యం, కోపం పట్ల జాగ్రత్త.', 'ऊर्जा और अहं बढ़ते हैं, इसलिए स्वास्थ्य और क्रोध पर ध्यान रखें।', 'ஆற்றலும் அகங்காரமும் கூடும்; ஆரோக்கியத்திலும் கோபத்திலும் கவனம்.'],
  ['spending and sharp words need care, since money and speech are tested.', 'ఖర్చులు, పదునైన మాటల పట్ల జాగ్రత్త; ధనం, వాక్కు పరీక్షకు గురవుతాయి.', 'खर्च और कठोर शब्दों में सावधानी रखें; धन और वाणी की परीक्षा होती है।', 'செலவிலும் கடுமையான பேச்சிலும் கவனம்; பணமும் வாக்கும் சோதிக்கப்படும்.'],
  ['courage and effort pay off, so take the initiative.', 'ధైర్యం, ప్రయత్నానికి ఫలితం దక్కుతుంది; ముందడుగు వేయండి.', 'साहस और प्रयास का फल मिलता है, इसलिए पहल करें।', 'துணிவும் முயற்சியும் பலன் தரும்; முன்முயற்சி எடுங்கள்.'],
  ['home and peace of mind need care, so avoid friction indoors.', 'ఇల్లు, మనశ్శాంతికి జాగ్రత్త అవసరం; ఇంట్లో విభేదాలు వద్దు.', 'घर और मन की शांति पर ध्यान दें, घर में खींचतान से बचें।', 'வீட்டிலும் மன அமைதியிலும் கவனம்; வீட்டில் மனக்கசப்பைத் தவிருங்கள்.'],
  ['the mind can feel pressed, so keep decisions simple and give time to study and children.', 'మనసు ఒత్తిడికి గురికావచ్చు; నిర్ణయాలు సరళంగా ఉంచండి, చదువు, పిల్లలకు సమయం ఇవ్వండి.', 'मन पर दबाव लग सकता है; निर्णय सरल रखें और पढ़ाई व बच्चों को समय दें।', 'மனம் அழுத்தப்படலாம்; முடிவுகளை எளிமையாக வையுங்கள், படிப்புக்கும் குழந்தைகளுக்கும் நேரம் கொடுங்கள்.'],
  ['you stand strong against rivals and obstacles, a good month to finish pending work.', 'ప్రత్యర్థులు, అడ్డంకులపై మీరు బలంగా ఉంటారు; పెండింగ్ పనులు పూర్తి చేయడానికి మంచి నెల.', 'आप प्रतिद्वंद्वियों और बाधाओं के सामने मज़बूत रहते हैं; अधूरे काम निपटाने का अच्छा महीना।', 'எதிரிகள், தடைகள் முன் நீங்கள் வலிமையாக இருப்பீர்கள்; நிலுவைப் பணிகளை முடிக்க நல்ல மாதம்.'],
  ['travel and talks with a partner need patience, so avoid friction.', 'ప్రయాణం, భాగస్వామితో సంభాషణలో ఓర్పు అవసరం; విభేదాలు వద్దు.', 'यात्रा और साथी से बातचीत में धैर्य रखें, खींचतान से बचें।', 'பயணத்திலும் துணையுடனான பேச்சிலும் பொறுமை தேவை; மனக்கசப்பைத் தவிருங்கள்.'],
  ['health and sudden worries need care, so avoid risks and rest well.', 'ఆరోగ్యం, ఆకస్మిక ఆందోళనల పట్ల జాగ్రత్త; ప్రమాదాలు వద్దు, బాగా విశ్రాంతి తీసుకోండి.', 'स्वास्थ्य और अचानक चिंताओं में सावधानी रखें; जोखिम से बचें और ठीक से आराम करें।', 'ஆரோக்கியத்திலும் திடீர்க் கவலைகளிலும் கவனம்; ஆபத்தைத் தவிர்த்து நன்கு ஓய்வெடுங்கள்.'],
  ['progress may feel slow, so lean on mentors and avoid arguments with elders.', 'పురోగతి నెమ్మదిగా అనిపించవచ్చు; గురువులపై ఆధారపడండి, పెద్దలతో వాదన వద్దు.', 'प्रगति धीमी लग सकती है; मार्गदर्शकों का सहारा लें और बड़ों से बहस न करें।', 'முன்னேற்றம் மெதுவாகத் தோன்றலாம்; வழிகாட்டிகளை நாடுங்கள், பெரியவர்களுடன் வாதம் வேண்டாம்.'],
  ['work, authority and status get a boost, so be seen and take on responsibility.', 'పని, అధికారం, హోదాకు బలం; కనిపించండి, బాధ్యత తీసుకోండి.', 'काम, अधिकार और प्रतिष्ठा को बल मिलता है; सामने आएँ और ज़िम्मेदारी लें।', 'வேலை, அதிகாரம், அந்தஸ்துக்கு ஊக்கம்; வெளிப்படுங்கள், பொறுப்பேற்றுக்கொள்ளுங்கள்.'],
  ['gains and good contacts come your way, a rewarding month for income and friends.', 'లాభాలు, మంచి పరిచయాలు వస్తాయి; ఆదాయం, స్నేహితులకు లాభదాయక నెల.', 'लाभ और अच्छे संपर्क मिलते हैं; आय और मित्रों के लिए फलदायी महीना।', 'லாபமும் நல்ல தொடர்புகளும் வரும்; வருமானத்துக்கும் நண்பர்களுக்கும் பலன் தரும் மாதம்.'],
  ['expenses and tiredness rise, so sleep well and watch spending.', 'ఖర్చులు, అలసట పెరుగుతాయి; బాగా నిద్రపోండి, ఖర్చులను గమనించండి.', 'खर्च और थकान बढ़ते हैं; अच्छी नींद लें और खर्च पर नज़र रखें।', 'செலவும் களைப்பும் கூடும்; நன்கு தூங்குங்கள், செலவைக் கவனியுங்கள்.'],
];

/** Mars, Venus or Mercury changes sign: {date} {planet} {sign} {mh} {effect}. */
export const MOVER_FRAME: Row = [
  '{date}: {planet} enters {sign} ({mh}). {effect}',
  '{date}: {planet} {sign}లోకి ప్రవేశిస్తాడు ({mh}). {effect}',
  '{date}: {planet} {sign} में प्रवेश करता है ({mh})। {effect}',
  '{date}: {planet} {sign}-க்குள் நுழைகிறார் ({mh}). {effect}',
];
/** Effect by planet and tone; {theme} is what that house from the Moon is about, so each month reads differently. */
export const MOVER_EFFECT: Record<'mars' | 'venus' | 'mercury', Record<'good' | 'test', Row>> = {
  mars: {
    good: ['Energy and courage rise around {theme}: a good time to act.', '{theme} విషయంలో శక్తి, ధైర్యం పెరుగుతాయి: చర్యకు మంచి సమయం.', '{theme} में ऊर्जा और साहस बढ़ते हैं: कदम उठाने का अच्छा समय।', '{theme} விஷயத்தில் ஆற்றலும் துணிவும் கூடும்: செயல்பட நல்ல நேரம்.'],
    test: ['Tempers and haste can flare around {theme}: think before you act.', '{theme} విషయంలో కోపం, తొందర పెరగవచ్చు: చేసే ముందు ఆలోచించండి.', '{theme} में क्रोध और जल्दबाज़ी भड़क सकते हैं: कदम से पहले सोचें।', '{theme} விஷயத்தில் கோபமும் அவசரமும் எழலாம்: செயல்படும் முன் யோசியுங்கள்.'],
  },
  venus: {
    good: ['Warmth and harmony grow around {theme}.', '{theme} విషయంలో ఆప్యాయత, సామరస్యం పెరుగుతాయి.', '{theme} में गर्मजोशी और सामंजस्य बढ़ता है।', '{theme} விஷயத்தில் அன்பும் இணக்கமும் வளரும்.'],
    test: ['Watch spending and mixed signals around {theme}.', '{theme} విషయంలో ఖర్చులు, అస్పష్ట సంకేతాల పట్ల జాగ్రత్త.', '{theme} में खर्च और उलझे संकेतों पर ध्यान रखें।', '{theme} விஷயத்தில் செலவிலும் குழப்பமான சமிக்ஞைகளிலும் கவனம்.'],
  },
  mercury: {
    good: ['Clear thinking and good talks help with {theme}.', '{theme} విషయంలో స్పష్టమైన ఆలోచన, మంచి చర్చలు తోడ్పడతాయి.', '{theme} में स्पष्ट सोच और अच्छी बातचीत सहायक होती है।', '{theme} விஷயத்தில் தெளிவான சிந்தனையும் நல்ல பேச்சும் உதவும்.'],
    test: ['Double-check messages and numbers about {theme}.', '{theme} గురించిన సందేశాలు, అంకెలను మళ్ళీ సరిచూడండి.', '{theme} से जुड़े संदेश और अंक दोबारा जाँचें।', '{theme} பற்றிய செய்திகளையும் எண்களையும் மீண்டும் சரிபாருங்கள்.'],
  },
};

/** Mercury's backward stretch. {from} {to} */
/** Alternative wording for the second and third backward stretch of the year, so the notes do not repeat. */
export const RETRO_ALT: Record<'start' | 'end', readonly Row[]> = {
  start: [
    [
      'Mercury slows and turns backward on {from}, to {to}: a time to review old work, finish pending tasks and keep records tidy.',
      '{from} న బుధుడు వక్రించి {to} వరకు ఉంటాడు: పాత పనులను సమీక్షించి, పెండింగ్ పనులు ముగించి, రికార్డులను చక్కగా ఉంచండి.',
      '{from} को बुध वक्री होकर {to} तक रहता है: पुराने काम परखें, अधूरे काम निपटाएँ और काग़ज़ात व्यवस्थित रखें।',
      '{from} அன்று புதன் வக்ரமாகி {to} வரை இருப்பார்: பழைய வேலைகளை மறுஆய்வு செய்து, நிலுவை பணிகளை முடித்து, பதிவுகளை ஒழுங்காக வைத்திருங்கள்.',
    ],
    [
      'Mercury goes backward from {from} until {to}: expect small delays, so leave extra time for travel and paperwork.',
      '{from} నుండి {to} వరకు బుధుడు వక్రగతిలో ఉంటాడు: చిన్న ఆలస్యాలు ఉండవచ్చు, ప్రయాణం, పత్రాలకు అదనపు సమయం ఉంచుకోండి.',
      '{from} से {to} तक बुध वक्री रहता है: छोटी देरी हो सकती है, यात्रा और कागज़ी काम के लिए अतिरिक्त समय रखें।',
      '{from} முதல் {to} வரை புதன் வக்ரத்தில் இருப்பார்: சிறு தாமதங்கள் வரலாம், பயணம், ஆவணங்களுக்கு கூடுதல் நேரம் வைத்துக்கொள்ளுங்கள்.',
    ],
  ],
  end: [
    [
      'Mercury goes direct on {to}: plans put on hold can move again.',
      '{to}న బుధుడు మార్గి అవుతాడు: నిలిపిన పనులు మళ్ళీ కదులుతాయి.',
      '{to} को बुध मार्गी होता है: रुकी हुई योजनाएँ फिर चल पड़ती हैं।',
      '{to} அன்று புதன் நேர்கதிக்கு வருகிறார்: நிறுத்திவைத்த திட்டங்கள் மீண்டும் நகரும்.',
    ],
    [
      'From {to} Mercury is direct again, and talks and paperwork run smoothly.',
      '{to} నుండి బుధుడు మళ్ళీ మార్గి: చర్చలు, పత్రాల పనులు సాఫీగా సాగుతాయి.',
      '{to} से बुध फिर मार्गी: बातचीत और कागज़ी काम सहज चलते हैं।',
      '{to} முதல் புதன் மீண்டும் நேர்கதி: பேச்சுவார்த்தையும் ஆவண வேலைகளும் சீராக நடக்கும்.',
    ],
  ],
};

export const RETRO: Record<'start' | 'end' | 'inside' | 'both', Row> = {
  start: [
    'From {from} Mercury moves backward until {to}: re-check plans, messages and travel, and avoid signing big deals in haste.',
    '{from} నుండి {to} వరకు బుధుడు వక్రగతిలో ఉంటాడు; ప్రణాళికలు, సందేశాలు, ప్రయాణాలు మళ్ళీ సరిచూడండి, తొందరగా పెద్ద ఒప్పందాలు వద్దు.',
    '{from} से {to} तक बुध वक्री रहता है: योजनाएँ, संदेश और यात्रा दोबारा जाँचें, और जल्दबाज़ी में बड़े सौदे न करें।',
    '{from} முதல் {to} வரை புதன் வக்ர கதியில் இருப்பார்: திட்டங்கள், செய்திகள், பயணங்களை மீண்டும் சரிபாருங்கள்; அவசரமாகப் பெரிய ஒப்பந்தங்கள் வேண்டாம்.',
  ],
  end: [
    'Mercury turns direct on {to}, so delays and mix-ups begin to clear after that.',
    '{to}న బుధుడు మార్గి అవుతాడు; ఆ తర్వాత ఆలస్యాలు, గందరగోళాలు తొలగడం మొదలవుతుంది.',
    '{to} को बुध मार्गी होता है, उसके बाद देरी और उलझनें सुलझने लगती हैं।',
    '{to} அன்று புதன் நேர்கதிக்கு வருகிறார்; அதன் பிறகு தாமதங்களும் குழப்பங்களும் தெளியத் தொடங்கும்.',
  ],
  inside: [
    'Mercury stays backward all month (until {to}), so re-check plans and messages before acting.',
    'ఈ నెలంతా బుధుడు వక్రగతిలోనే ఉంటాడు ({to} వరకు); పనిచేసే ముందు ప్రణాళికలు, సందేశాలు మళ్ళీ చూడండి.',
    'इस पूरे महीने बुध वक्री रहता है ({to} तक), इसलिए कदम उठाने से पहले योजनाएँ और संदेश दोबारा जाँचें।',
    'இந்த மாதம் முழுவதும் புதன் வக்ரத்தில் இருப்பார் ({to} வரை); செயல்படும் முன் திட்டங்களையும் செய்திகளையும் மீண்டும் சரிபாருங்கள்.',
  ],
  both: [
    'Mercury moves backward from {from} and turns direct on {to}: a short stretch to re-check and tidy up.',
    '{from} నుండి బుధుడు వక్రగతిలో ఉండి {to}న మార్గి అవుతాడు; మళ్ళీ చూసుకుని సరిదిద్దడానికి చిన్న కాలం.',
    '{from} से बुध वक्री होकर {to} को मार्गी होता है: दोबारा जाँचने और समेटने का छोटा समय।',
    '{from} முதல் புதன் வக்ரமாகி {to} அன்று நேர்கதிக்கு வருகிறார்: மீண்டும் சரிபார்த்துச் சீரமைக்கும் சிறு காலம்.',
  ],
};

/** New moon: {date} {sign} {mh} {masa} {theme}. */
export const NEW_MOON: Record<'good' | 'test', Row> = {
  good: [
    'New moon on {date} in {sign} ({mh}) starts the lunar month of {masa}: set a quiet intention about {theme}.',
    '{date}న {sign}లో ({mh}) అమావాస్య, {masa} మాసం ఆరంభం: {theme} గురించి సంకల్పం చేసుకోండి.',
    '{date} को {sign} में ({mh}) अमावस्या, {masa} मास का आरंभ: {theme} के बारे में संकल्प लें।',
    '{date} அன்று {sign}-இல் ({mh}) அமாவாசை, {masa} மாதம் தொடக்கம்: {theme} பற்றி சங்கல்பம் செய்யுங்கள்.',
  ],
  test: [
    'New moon on {date} in {sign} ({mh}) starts the lunar month of {masa}: rest, and finish old tasks about {theme}.',
    '{date}న {sign}లో ({mh}) అమావాస్య, {masa} మాసం ఆరంభం: విశ్రాంతి తీసుకుని {theme} పాత పనులు ముగించండి.',
    '{date} को {sign} में ({mh}) अमावस्या, {masa} मास का आरंभ: आराम करें और {theme} के पुराने काम निपटाएँ।',
    '{date} அன்று {sign}-இல் ({mh}) அமாவாசை, {masa} மாதம் தொடக்கம்: ஓய்வெடுத்து {theme} பற்றிய பழைய வேலைகளை முடியுங்கள்.',
  ],
};
/** Full moon: {date} {sign} {mh} {star} {theme}. */
export const FULL_MOON: Record<'good' | 'test', Row> = {
  good: [
    'Full moon on {date} in {sign} ({mh}), star {star}: earlier effort around {theme} shows, a good day to celebrate.',
    '{date}న {sign}లో ({mh}) పౌర్ణమి, {star} నక్షత్రం: {theme} విషయంలో పూర్వ ప్రయత్నం ఫలిస్తుంది, వేడుకకు మంచి రోజు.',
    '{date} को {sign} में ({mh}) पूर्णिमा, {star} नक्षत्र: {theme} में पिछला प्रयास फल दिखाता है, उत्सव का अच्छा दिन।',
    '{date} அன்று {sign}-இல் ({mh}) பௌர்ணமி, {star} நட்சத்திரம்: {theme} விஷயத்தில் முந்தைய முயற்சி பலன் தரும், கொண்டாட நல்ல நாள்.',
  ],
  test: [
    'Full moon on {date} in {sign} ({mh}), star {star}: feelings run high around {theme}, so avoid heated talks.',
    '{date}న {sign}లో ({mh}) పౌర్ణమి, {star} నక్షత్రం: {theme} విషయంలో భావోద్వేగాలు ఎక్కువ, వేడి వాదనలు వద్దు.',
    '{date} को {sign} में ({mh}) पूर्णिमा, {star} नक्षत्र: {theme} में भावनाएँ तीव्र रहती हैं, गरमागरम बहस से बचें।',
    '{date} அன்று {sign}-இல் ({mh}) பௌர்ணமி, {star} நட்சத்திரம்: {theme} விஷயத்தில் உணர்ச்சிகள் உயரும், சூடான வாதம் வேண்டாம்.',
  ],
};

/** A month's strongest or most delicate area, with the planetary cause. {area} {reason} */
export const AREA_STRONG: Row = [
  'Strongest area: {area}. {reason}.',
  'బలమైన రంగం: {area}. {reason}.',
  'सबसे मजबूत क्षेत्र: {area}। {reason}।',
  'வலிமையான பகுதி: {area}. {reason}.',
];
export const AREA_GENTLE: Row = [
  'Go gently with {area}. {reason}.',
  '{area} విషయంలో మెల్లగా సాగండి. {reason}.',
  '{area} में धीरे चलें। {reason}।',
  '{area} விஷயத்தில் மெதுவாகச் செல்லுங்கள். {reason}.',
];
