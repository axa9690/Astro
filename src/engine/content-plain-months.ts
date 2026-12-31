/**
 * Page 6 month notes in plain language: what flows well, where to focus, one encouraging tip.
 * No planet, house, sign, star, moon, festival or dasha words. All rows are [en, te, hi, ta] (AI-drafted: native review needed).
 * Frames take {area} plus one action phrase; the four areas are career, finances, health and relationships.
 */
import type { Row } from './content';
import { BOOST_EXTRA, HOLD_EXTRA, CARE_EXTRA, BUILD_EXTRA } from './content-plain-months-pool';

export type NoteArea = 'career' | 'finances' | 'health' | 'relationships';
const r = (en: string, te: string, hi: string, ta: string): Row => [en, te, hi, ta];

/** Short names of the four areas inside a month note (a month note is a small box, so the long area names would crowd it). */
export const AREA_SHORT: Record<NoteArea, Row> = {
  career: r('career', 'వృత్తి', 'करियर', 'தொழில்'),
  finances: r('finances', 'ఆర్థిక స్థితి', 'वित्त', 'நிதி நிலை'),
  health: r('health', 'ఆరోగ్యం', 'स्वास्थ्य', 'ஆரோக்கியம்'),
  relationships: r('relationships', 'బంధాలు', 'रिश्ते', 'உறவுகள்'),
};

/** A month that goes well for an area. {area} {boost} */
export const FRAME_GOOD: Row[] = [
  r('You have good support in your {area} this month: {boost}.', 'ఈ నెల మీ {area} విషయంలో మంచి తోడ్పాటు ఉంది: {boost}.', 'इस महीने आपके {area} को अच्छा सहारा मिलता है: {boost}।', 'இந்த மாதம் உங்கள் {area} விஷயத்தில் நல்ல ஆதரவு உள்ளது: {boost}.'),
  r('This is a good month for your {area}: {boost}.', 'ఇది మీ {area} విషయంలో మంచి నెల: {boost}.', 'यह आपके {area} के लिए अच्छा महीना है: {boost}।', 'இது உங்கள் {area} விஷயத்தில் நல்ல மாதம்: {boost}.'),
  r('Momentum builds in your {area}: {boost}.', 'మీ {area} విషయంలో ఊపు పెరుగుతుంది: {boost}.', 'आपके {area} में गति बढ़ती है: {boost}।', 'உங்கள் {area} விஷயத்தில் வேகம் கூடுகிறது: {boost}.'),
  r('You get a welcome lift in your {area}: {boost}.', 'మీ {area} విషయంలో స్వాగతించదగిన ఊతం లభిస్తుంది: {boost}.', 'आपके {area} को स्वागत योग्य बढ़ावा मिलता है: {boost}।', 'உங்கள் {area} விஷயத்தில் வரவேற்கத்தக்க உந்துதல் கிடைக்கிறது: {boost}.'),
  r('Expect pleasant progress in your {area}: {boost}.', 'మీ {area} విషయంలో ఆహ్లాదకరమైన పురోగతి ఉంటుంది: {boost}.', 'आपके {area} में सुखद प्रगति की उम्मीद रखें: {boost}।', 'உங்கள் {area} விஷயத்தில் இனிய முன்னேற்றம் எதிர்பார்க்கலாம்: {boost}.'),
  r('Things line up nicely for your {area}: {boost}.', 'మీ {area} విషయంలో పరిస్థితులు చక్కగా కలిసివస్తాయి: {boost}.', 'आपके {area} के लिए हालात अच्छे बनते हैं: {boost}।', 'உங்கள் {area} விஷயத்தில் சூழல் நன்றாக அமைகிறது: {boost}.'),
];
export const BOOST: Record<NoteArea, Row> = {
  career: r('put your best work forward and ask for visibility', 'మీ ఉత్తమ పనిని ముందుంచండి, గుర్తింపు అడగండి', 'अपना सर्वश्रेष्ठ काम सामने रखें और पहचान माँगें', 'உங்கள் சிறந்த பணியை முன்வைத்து அங்கீகாரம் கேளுங்கள்'),
  finances: r('move ahead with planned savings or purchases', 'ప్రణాళికాబద్ధమైన పొదుపు లేదా కొనుగోళ్లతో ముందుకు సాగండి', 'योजनाबद्ध बचत या खरीद के साथ आगे बढ़ें', 'திட்டமிட்ட சேமிப்பு அல்லது கொள்முதலுடன் முன்னேறுங்கள்'),
  health: r('build a routine you can keep', 'మీరు కొనసాగించగల దినచర్యను ఏర్పరచుకోండి', 'ऐसी दिनचर्या बनाएँ जिसे निभा सकें', 'உங்களால் தொடர முடிந்த வழக்கத்தை அமைத்துக்கொள்ளுங்கள்'),
  relationships: r('reach out and plan time together', 'సంప్రదించండి, కలసి గడిపే సమయం ప్రణాళిక వేయండి', 'संपर्क करें और साथ बिताने का समय तय करें', 'தொடர்புகொண்டு சேர்ந்து செலவிடும் நேரத்தைத் திட்டமிடுங்கள்'),
};

/** An even month for an area. {area} {hold} */
export const FRAME_STEADY: Row[] = [
  r('Things move at an even pace in your {area} this month: {hold}.', 'ఈ నెల మీ {area} విషయంలో సమంగా సాగుతుంది: {hold}.', 'इस महीने आपके {area} में एक सम गति बनी रहती है: {hold}।', 'இந்த மாதம் உங்கள் {area} விஷயத்தில் சீரான வேகத்தில் செல்கிறது: {hold}.'),
  r('It is a calm month for your {area}: {hold}.', 'మీ {area} విషయంలో ప్రశాంతమైన నెల: {hold}.', 'आपके {area} के लिए यह शांत महीना है: {hold}।', 'உங்கள் {area} விஷயத்தில் அமைதியான மாதம்: {hold}.'),
  r('Nothing rushes your {area} now: {hold}.', 'ఇప్పుడు మీ {area} విషయంలో తొందర లేదు: {hold}.', 'अभी आपके {area} में कोई जल्दबाज़ी नहीं है: {hold}।', 'இப்போது உங்கள் {area} விஷயத்தில் அவசரம் இல்லை: {hold}.'),
  r('Steady progress is the theme for your {area}: {hold}.', 'మీ {area} విషయంలో స్థిరమైన పురోగతే ఈ నెల సారాంశం: {hold}.', 'आपके {area} में स्थिर प्रगति इस महीने का सार है: {hold}।', 'உங்கள் {area} விஷயத்தில் நிலையான முன்னேற்றமே இந்த மாதத்தின் சாரம்: {hold}.'),
  r('Small steps pay off in your {area} this month: {hold}.', 'ఈ నెల మీ {area} విషయంలో చిన్న అడుగులకు ఫలితం దక్కుతుంది: {hold}.', 'इस महीने आपके {area} में छोटे कदम फल देते हैं: {hold}।', 'இந்த மாதம் உங்கள் {area} விஷயத்தில் சிறிய அடிகளுக்குப் பலன் கிடைக்கும்: {hold}.'),
  r('Keep things simple in your {area}: {hold}.', 'మీ {area} విషయంలో సరళంగా ఉంచండి: {hold}.', 'अपने {area} में चीज़ें सरल रखें: {hold}।', 'உங்கள் {area} விஷயத்தில் எளிமையாக வையுங்கள்: {hold}.'),
];
export const HOLD: Record<NoteArea, Row> = {
  career: r('finish pending tasks and keep learning', 'పెండింగ్ పనులు పూర్తి చేసి నేర్చుకుంటూ ఉండండి', 'लंबित काम पूरे करें और सीखते रहें', 'நிலுவைப் பணிகளை முடித்து கற்றுக்கொண்டே இருங்கள்'),
  finances: r('keep spending planned and savings regular', 'ఖర్చును ప్రణాళికతో, పొదుపును క్రమంగా ఉంచండి', 'खर्च योजनाबद्ध और बचत नियमित रखें', 'செலவைத் திட்டமிட்டும் சேமிப்பை ஒழுங்காகவும் வையுங்கள்'),
  health: r('keep meals, sleep and movement regular', 'భోజనం, నిద్ర, కదలికను క్రమంగా ఉంచండి', 'भोजन, नींद और गतिविधि नियमित रखें', 'உணவு, தூக்கம், இயக்கத்தை ஒழுங்காக வையுங்கள்'),
  relationships: r('stay in touch with small, kind gestures', 'చిన్న ఆదరణలతో సంప్రదింపులో ఉండండి', 'छोटे स्नेह भरे इशारों से संपर्क में रहें', 'சிறிய அன்புச் செயல்களால் தொடர்பில் இருங்கள்'),
};

/** The month needs care in one area. {area} {care} */
export const FRAME_CARE: Row[] = [
  r('Give your {area} a little extra care: {care}.', 'మీ {area} విషయంలో కొంచెం అదనపు శ్రద్ధ ఇవ్వండి: {care}.', 'अपने {area} पर थोड़ा अतिरिक्त ध्यान दें: {care}।', 'உங்கள் {area} விஷயத்தில் சற்றுக் கூடுதல் கவனம் செலுத்துங்கள்: {care}.'),
  r('Handle your {area} gently this month: {care}.', 'ఈ నెల మీ {area} విషయంలో మృదువుగా వ్యవహరించండి: {care}.', 'इस महीने अपने {area} को कोमलता से सँभालें: {care}।', 'இந்த மாதம் உங்கள் {area} விஷயத்தில் மென்மையாக நடந்துகொள்ளுங்கள்: {care}.'),
  r('Be patient with your {area} now: {care}.', 'ఇప్పుడు మీ {area} విషయంలో ఓర్పు అవసరం: {care}.', 'अभी आपके {area} में धैर्य चाहिए: {care}।', 'இப்போது உங்கள் {area} விஷயத்தில் பொறுமை தேவை: {care}.'),
  r('Stay steady with your {area} and you will protect your momentum: {care}.', 'మీ {area} విషయంలో స్థిరంగా ఉంటే మీ ఊపు నిలుస్తుంది: {care}.', 'अपने {area} में स्थिर रहेंगे तो आपकी गति बनी रहेगी: {care}।', 'உங்கள் {area} விஷயத்தில் நிலையாக இருந்தால் உங்கள் வேகம் காக்கப்படும்: {care}.'),
  r('Slow and thoughtful wins in your {area}: {care}.', 'మీ {area} విషయంలో నెమ్మదిగా, ఆలోచనతో వ్యవహరిస్తే గెలుపు: {care}.', 'आपके {area} में धीमा और सोच-समझकर चलना जीतता है: {care}।', 'உங்கள் {area} விஷயத்தில் நிதானமும் சிந்தனையுமே வெல்லும்: {care}.'),
  r('A little care now keeps your {area} on track: {care}.', 'ఇప్పుడు కొంచెం జాగ్రత్త తీసుకుంటే మీ {area} విషయంలో పనులు దారిలో ఉంటాయి: {care}.', 'अभी थोड़ी सावधानी आपके {area} को पटरी पर रखती है: {care}।', 'இப்போது சிறிது கவனம் உங்கள் {area} விஷயத்தைப் பாதையில் வைத்திருக்கும்: {care}.'),
];
export const CARE: Record<NoteArea, Row> = {
  career: r('avoid rushed decisions and double-check your work', 'తొందరపాటు నిర్ణయాలు వద్దు, మీ పనిని మళ్లీ సరిచూసుకోండి', 'जल्दबाज़ी के निर्णय न लें और अपना काम दोबारा जाँचें', 'அவசர முடிவுகளைத் தவிர்த்து உங்கள் வேலையை மீண்டும் சரிபாருங்கள்'),
  finances: r('delay big purchases and track every expense', 'పెద్ద కొనుగోళ్లు వాయిదా వేసి ప్రతి ఖర్చును లెక్కించండి', 'बड़ी खरीद टालें और हर खर्च का हिसाब रखें', 'பெரிய கொள்முதலைத் தள்ளி வைத்து ஒவ்வொரு செலவையும் கணக்கிடுங்கள்'),
  health: r('rest well and do not skip meals', 'బాగా విశ్రాంతి తీసుకోండి, భోజనం మానకండి', 'अच्छी तरह आराम करें और भोजन न छोड़ें', 'நன்கு ஓய்வெடுத்து உணவைத் தவிர்க்காதீர்கள்'),
  relationships: r('listen first and keep your tone soft', 'ముందు వినండి, మాటల్లో మృదుత్వం ఉంచండి', 'पहले सुनें और लहजा नरम रखें', 'முதலில் கேட்டு, குரலை மென்மையாக வையுங்கள்'),
};

/** A month with no weak area: build on one. {area} {build} */
export const FRAME_BUILD: Row[] = [
  r('Use this month to strengthen your {area}: {build}.', 'ఈ నెలను మీ {area} విషయంలో బలపడటానికి వాడుకోండి: {build}.', 'इस महीने को अपने {area} को मज़बूत करने में लगाएँ: {build}।', 'இந்த மாதத்தை உங்கள் {area} விஷயத்தை வலுப்படுத்தப் பயன்படுத்துங்கள்: {build}.'),
  r('It is a good month to invest effort in your {area}: {build}.', 'మీ {area} విషయంలో కృషి పెట్టడానికి మంచి నెల: {build}.', 'आपके {area} में प्रयास लगाने के लिए अच्छा महीना है: {build}।', 'உங்கள் {area} விஷயத்தில் முயற்சி செலுத்த நல்ல மாதம்: {build}.'),
  r('Put a little energy into your {area}: {build}.', 'మీ {area} విషయంలో కొంత శక్తిని పెట్టండి: {build}.', 'अपने {area} में थोड़ी ऊर्जा लगाएँ: {build}।', 'உங்கள் {area} விஷயத்தில் சிறிது ஆற்றலைச் செலுத்துங்கள்: {build}.'),
  r('Attention now pays off in your {area}: {build}.', 'ఇప్పుడు శ్రద్ధ పెడితే మీ {area} విషయంలో లాభం: {build}.', 'अभी ध्यान देने से आपके {area} को लाभ होता है: {build}।', 'இப்போது கவனம் செலுத்தினால் உங்கள் {area} விஷயத்தில் பலன்: {build}.'),
  r('Small efforts in your {area} pay off: {build}.', 'మీ {area} విషయంలో చిన్న ప్రయత్నాలు ఫలిస్తాయి: {build}.', 'आपके {area} में छोटे प्रयास फल देते हैं: {build}।', 'உங்கள் {area} விஷயத்தில் சிறிய முயற்சிகள் பலன் தரும்: {build}.'),
  r('Plant a seed for your {area}: {build}.', 'మీ {area} విషయంలో ఒక విత్తనం నాటండి: {build}.', 'अपने {area} के लिए एक बीज बोएँ: {build}।', 'உங்கள் {area} விஷயத்தில் ஒரு விதை விதையுங்கள்: {build}.'),
];
export const BUILD: Record<NoteArea, Row> = {
  career: r('learn something new or share an idea', 'కొత్తది నేర్చుకోండి లేదా ఒక ఆలోచన పంచుకోండి', 'कुछ नया सीखें या कोई विचार साझा करें', 'புதிதாக ஒன்றைக் கற்று அல்லது ஒரு யோசனையைப் பகிருங்கள்'),
  finances: r('review your budget and set a clear goal', 'బడ్జెట్‌ను సమీక్షించి స్పష్టమైన లక్ష్యం పెట్టుకోండి', 'बजट की समीक्षा करें और स्पष्ट लक्ष्य रखें', 'பட்ஜெட்டை மதிப்பாய்வு செய்து தெளிவான இலக்கை வையுங்கள்'),
  health: r('add a short daily walk or stretch', 'రోజూ చిన్న నడక లేదా స్ట్రెచ్ జోడించండి', 'रोज़ थोड़ी सैर या स्ट्रेचिंग जोड़ें', 'தினமும் ஒரு சிறிய நடை அல்லது நீட்சிப் பயிற்சியைச் சேருங்கள்'),
  relationships: r('plan a call or a meal with someone dear', 'ఆత్మీయులతో ఫోన్ కాల్ లేదా భోజనం ప్రణాళిక వేయండి', 'किसी प्रिय के साथ फ़ोन या भोजन की योजना बनाएँ', 'அன்பானவருடன் அழைப்பு அல்லது உணவைத் திட்டமிடுங்கள்'),
};

/** One encouraging tip per month, January first. */
export const TIPS: Row[] = [
  r('Tip: start the month by writing three goals, with one small step for each.', 'సూచన: నెల ప్రారంభంలో మూడు లక్ష్యాలు రాసి, ప్రతిదానికి ఒక చిన్న అడుగు నిర్ణయించుకోండి.', 'सुझाव: महीने की शुरुआत में तीन लक्ष्य लिखें और हर एक के लिए एक छोटा कदम तय करें।', 'குறிப்பு: மாதத் தொடக்கத்தில் மூன்று இலக்குகளை எழுதி, ஒவ்வொன்றுக்கும் ஒரு சிறிய அடியை நிர்ணயியுங்கள்.'),
  r('Tip: tidy your space and your schedule; a clear desk supports a clear mind.', 'సూచన: మీ చోటును, షెడ్యూల్‌ను సర్దుకోండి; శుభ్రమైన బల్ల స్పష్టమైన మనసుకు తోడ్పడుతుంది.', 'सुझाव: अपनी जगह और अपना कार्यक्रम व्यवस्थित करें; साफ़ मेज़ साफ़ मन में मदद करती है।', 'குறிப்பு: உங்கள் இடத்தையும் அட்டவணையையும் ஒழுங்குபடுத்துங்கள்; தெளிவான மேசை தெளிவான மனதுக்கு உதவும்.'),
  r('Tip: celebrate one small win this week, however modest.', 'సూచన: ఈ వారం ఎంత చిన్నదైనా ఒక విజయాన్ని జరుపుకోండి.', 'सुझाव: इस सप्ताह एक छोटी जीत का जश्न मनाएँ, चाहे वह कितनी भी मामूली हो।', 'குறிப்பு: இந்த வாரம் எவ்வளவு சிறியதாக இருந்தாலும் ஒரு வெற்றியைக் கொண்டாடுங்கள்.'),
  r('Tip: thank someone who helped you recently; goodwill returns to you.', 'సూచన: ఇటీవల మీకు సహాయం చేసిన వారికి ధన్యవాదాలు చెప్పండి; సద్భావన మీకే తిరిగి వస్తుంది.', 'सुझाव: जिसने हाल में आपकी मदद की उसे धन्यवाद कहें; सद्भाव लौटकर आपके पास आता है।', 'குறிப்பு: சமீபத்தில் உதவியவருக்கு நன்றி சொல்லுங்கள்; நல்லெண்ணம் உங்களிடமே திரும்பும்.'),
  r('Tip: protect one hour a day for the thing that matters most to you.', 'సూచన: మీకు అత్యంత ముఖ్యమైన దాని కోసం రోజూ ఒక గంట కాపాడుకోండి.', 'सुझाव: रोज़ एक घंटा उस काम के लिए बचाएँ जो आपके लिए सबसे ज़रूरी है।', 'குறிப்பு: உங்களுக்கு மிக முக்கியமானதற்காக தினமும் ஒரு மணி நேரத்தைக் காத்து வையுங்கள்.'),
  r('Tip: review your progress at mid-year and adjust your plans without guilt.', 'సూచన: సంవత్సరం మధ్యలో మీ పురోగతిని సమీక్షించి, అపరాధభావం లేకుండా ప్రణాళికలను మార్చుకోండి.', 'सुझाव: वर्ष के मध्य में अपनी प्रगति की समीक्षा करें और बिना अपराधबोध के योजनाएँ बदलें।', 'குறிப்பு: ஆண்டின் நடுவில் உங்கள் முன்னேற்றத்தை மதிப்பாய்வு செய்து, குற்ற உணர்வின்றி திட்டங்களை மாற்றுங்கள்.'),
  r('Tip: learn something new; even twenty minutes a day adds up.', 'సూచన: కొత్తది నేర్చుకోండి; రోజుకు ఇరవై నిమిషాలైనా కలిసి పెద్ద ఫలితం ఇస్తాయి.', 'सुझाव: कुछ नया सीखें; रोज़ बीस मिनट भी जुड़कर बड़ा फल देते हैं।', 'குறிப்பு: புதிதாக ஒன்றைக் கற்றுக்கொள்ளுங்கள்; தினமும் இருபது நிமிடமும் சேர்ந்து பெரிய பலன் தரும்.'),
  r('Tip: spend a little time outdoors each day; fresh air resets your mind.', 'సూచన: రోజూ కొంత సమయం బయట గడపండి; స్వచ్ఛమైన గాలి మనసును సేదతీరుస్తుంది.', 'सुझाव: रोज़ थोड़ा समय बाहर बिताएँ; ताज़ी हवा मन को तरोताज़ा करती है।', 'குறிப்பு: தினமும் சிறிது நேரம் வெளியில் செலவிடுங்கள்; புதிய காற்று மனதை புத்துணர்வாக்கும்.'),
  r('Tip: keep promises small and keep every one of them.', 'సూచన: వాగ్దానాలు చిన్నవిగా ఉంచి, ప్రతిదాన్నీ నిలబెట్టుకోండి.', 'सुझाव: वादे छोटे रखें और हर एक निभाएँ।', 'குறிப்பு: வாக்குறுதிகளைச் சிறியதாக வைத்து, ஒவ்வொன்றையும் காப்பாற்றுங்கள்.'),
  r('Tip: simplify by letting go of one commitment that no longer serves you.', 'సూచన: ఇక మీకు ఉపయోగపడని ఒక బాధ్యతను వదిలి జీవితాన్ని సరళం చేసుకోండి.', 'सुझाव: जो एक ज़िम्मेदारी अब आपके काम की नहीं, उसे छोड़कर जीवन सरल करें।', 'குறிப்பு: இனி உங்களுக்குப் பயன்படாத ஒரு பொறுப்பை விட்டுவிட்டு வாழ்க்கையை எளிமையாக்குங்கள்.'),
  r('Tip: reconnect with a friend or relative you have not spoken to for a while.', 'సూచన: చాలా కాలంగా మాట్లాడని స్నేహితుడిని లేదా బంధువును మళ్లీ సంప్రదించండి.', 'सुझाव: जिस मित्र या रिश्तेदार से काफ़ी समय से बात नहीं हुई, उनसे फिर जुड़ें।', 'குறிப்பு: நீண்ட நாட்களாகப் பேசாத நண்பர் அல்லது உறவினருடன் மீண்டும் தொடர்புகொள்ளுங்கள்.'),
  r('Tip: close the year by listing what went well and what you will carry forward.', 'సూచన: బాగా జరిగినవి, ముందుకు తీసుకెళ్లేవి జాబితా రాసి సంవత్సరాన్ని ముగించండి.', 'सुझाव: क्या अच्छा रहा और क्या आगे ले जाना है, इसकी सूची बनाकर वर्ष समाप्त करें।', 'குறிப்பு: நன்றாக நடந்ததையும் முன்னெடுத்துச் செல்வதையும் பட்டியலிட்டு ஆண்டை முடியுங்கள்.'),
];

/** Two more wordings of each action phrase, so the same frame and area never print the same sentence twice in a year. */
type More = Record<NoteArea, Row[]>;
export const BOOST_MORE: More = {
  career: [
    r('share your results with the people who decide and take on a stretch task', 'ఫలితాలను నిర్ణయాధికారులతో పంచుకోండి, సవాలు పనిని చేపట్టండి', 'अपने नतीजे निर्णय लेने वालों के साथ साझा करें और कोई चुनौतीपूर्ण काम लें', 'உங்கள் முடிவுகளை முடிவெடுப்பவர்களிடம் பகிர்ந்து சவாலான பணியை ஏற்றுக்கொள்ளுங்கள்'),
    r('speak up in meetings and say yes to a chance to lead', 'సమావేశాల్లో మాట్లాడండి, నాయకత్వ అవకాశానికి అవును అనండి', 'बैठकों में बोलें और नेतृत्व के अवसर को हाँ कहें', 'கூட்டங்களில் பேசி, தலைமை வாய்ப்புக்கு ஆம் என்று சொல்லுங்கள்'),
  ],
  finances: [
    r('review your investments and make the decisions you have been postponing', 'పెట్టుబడులను సమీక్షించి వాయిదా వేసిన నిర్ణయాలు తీసుకోండి', 'निवेश की समीक्षा करें और टले हुए फ़ैसले लें', 'முதலீடுகளை மதிப்பாய்வு செய்து தள்ளிப்போட்ட முடிவுகளை எடுங்கள்'),
    r('negotiate, collect what is owed and set a new savings target', 'చర్చించండి, రావలసిన బాకీలు వసూలు చేసి కొత్త పొదుపు లక్ష్యం పెట్టుకోండి', 'बातचीत करें, बकाया वसूलें और बचत का नया लक्ष्य रखें', 'பேச்சுவார்த்தை நடத்தி, வர வேண்டிய பாக்கியை வசூலித்து புதிய சேமிப்பு இலக்கை வையுங்கள்'),
  ],
  health: [
    r('book that checkup and start a fitness habit', 'ఆ ఆరోగ్య పరీక్ష బుక్ చేసి వ్యాయామ అలవాటు మొదలుపెట్టండి', 'वह जाँच करा लें और कसरत की आदत शुरू करें', 'அந்தப் பரிசோதனையை பதிவு செய்து உடற்பயிற்சிப் பழக்கத்தைத் தொடங்குங்கள்'),
    r('add outdoor exercise and cook fresh, simple meals', 'బయట వ్యాయామం చేర్చి తాజా, సాధారణ భోజనం వండండి', 'बाहर व्यायाम जोड़ें और ताज़ा, सादा खाना पकाएँ', 'வெளியில் உடற்பயிற்சி சேர்த்து, புதிய எளிய உணவை சமைக்கவும்'),
  ],
  relationships: [
    r('host a get-together or settle an old misunderstanding', 'కలయిక ఏర్పాటు చేయండి లేదా పాత అపార్థాన్ని తీర్చుకోండి', 'मिलन-समारोह रखें या पुरानी गलतफहमी सुलझाएँ', 'ஒரு கூடுகையை ஏற்பாடு செய்யுங்கள் அல்லது பழைய தவறான புரிதலைத் தீர்த்துக் கொள்ளுங்கள்'),
    r('say thank you, listen closely and share good news', 'కృతజ్ఞత చెప్పండి, జాగ్రత్తగా వినండి, శుభవార్తలు పంచుకోండి', 'धन्यवाद कहें, ध्यान से सुनें और अच्छी खबरें साझा करें', 'நன்றி சொல்லி, கவனமாகக் கேட்டு, நற்செய்திகளைப் பகிருங்கள்'),
  ],
};
export const HOLD_MORE: More = {
  career: [
    r('tidy your work, keep your records current and support your team', 'పనిని సర్దుకోండి, రికార్డులు తాజాగా ఉంచండి, బృందానికి తోడ్పడండి', 'काम व्यवस्थित करें, रिकॉर्ड अद्यतन रखें और टीम का साथ दें', 'வேலையை ஒழுங்குபடுத்தி, பதிவுகளைப் புதுப்பித்து, குழுவுக்குத் துணை நில்லுங்கள்'),
    r('build skills quietly and keep good relations at work', 'నిశ్శబ్దంగా నైపుణ్యాలు పెంచుకోండి, పనిలో మంచి సంబంధాలు ఉంచండి', 'चुपचाप कौशल बढ़ाएँ और काम में अच्छे संबंध रखें', 'அமைதியாகத் திறன்களை வளர்த்து, பணியிடத்தில் நல்லுறவை வைத்திருங்கள்'),
  ],
  finances: [
    r('track expenses and pay bills on time', 'ఖర్చులను లెక్కించండి, బిల్లులు సమయానికి చెల్లించండి', 'खर्च का हिसाब रखें और बिल समय पर चुकाएँ', 'செலவுகளைக் கண்காணித்து, கட்டணங்களை நேரத்தில் செலுத்துங்கள்'),
    r('review subscriptions and cut what you do not use', 'సబ్‌స్క్రిప్షన్లు సమీక్షించి వాడనివి తగ్గించండి', 'सदस्यताओं की समीक्षा करें और जो उपयोग में नहीं हैं उन्हें घटाएँ', 'சந்தாக்களை மதிப்பாய்வு செய்து, பயன்படுத்தாதவற்றைக் குறையுங்கள்'),
  ],
  health: [
    r('drink enough water and keep a steady bedtime', 'తగినంత నీరు తాగండి, నిద్ర వేళ స్థిరంగా ఉంచండి', 'पर्याप्त पानी पिएँ और सोने का समय स्थिर रखें', 'போதுமான தண்ணீர் குடித்து, தூக்க நேரத்தை நிலையாக வையுங்கள்'),
    r('stretch daily and keep your meals light', 'రోజూ స్ట్రెచ్ చేయండి, భోజనం తేలికగా ఉంచండి', 'रोज़ स्ट्रेचिंग करें और भोजन हल्का रखें', 'தினமும் நீட்சிப் பயிற்சி செய்து, உணவை இலகுவாக வையுங்கள்'),
  ],
  relationships: [
    r('make time for a simple meal or a short call', 'సాధారణ భోజనం లేదా చిన్న ఫోన్ కాల్ కోసం సమయం కేటాయించండి', 'एक सादे भोजन या छोटे फ़ोन-कॉल के लिए समय निकालें', 'எளிய உணவு அல்லது சிறிய அழைப்புக்கு நேரம் ஒதுக்குங்கள்'),
    r('listen more than you talk and keep your tone warm', 'మాట్లాడటం కంటే ఎక్కువ వినండి, మాటల్లో ఆప్యాయత ఉంచండి', 'बोलने से ज़्यादा सुनें और लहजा स्नेहपूर्ण रखें', 'பேசுவதைவிட அதிகம் கேட்டு, குரலை அன்பாக வையுங்கள்'),
  ],
};
export const CARE_MORE: More = {
  career: [
    r('keep emails polite and stay out of office arguments', 'ఇమెయిల్స్ మర్యాదగా ఉంచండి, కార్యాలయ వాదనలు వద్దు', 'ईमेल विनम्र रखें और दफ़्तर की बहस से बचें', 'மின்னஞ்சல்களை மரியாதையாக வைத்து, அலுவலக வாக்குவாதங்களைத் தவிர்க்கவும்'),
    r('delay big career changes and finish what you started', 'పెద్ద వృత్తి మార్పులు వాయిదా వేసి మొదలుపెట్టింది పూర్తి చేయండి', 'बड़े करियर बदलाव टालें और शुरू किया काम पूरा करें', 'பெரிய தொழில் மாற்றங்களைத் தள்ளி வைத்து, தொடங்கியதை முடியுங்கள்'),
  ],
  finances: [
    r('avoid lending, guarantees and risky schemes', 'అప్పులు ఇవ్వడం, హామీలు, ప్రమాదకర పథకాలు వద్దు', 'उधार देने, जमानत और जोखिम भरी योजनाओं से बचें', 'கடன் கொடுப்பது, உத்தரவாதம், ஆபத்தான திட்டங்களைத் தவிர்க்கவும்'),
    r('keep a cash reserve and read every agreement twice', 'నగదు నిల్వ ఉంచి ప్రతి ఒప్పందాన్ని రెండుసార్లు చదవండి', 'नकद पूँजी रखें और हर अनुबंध दो बार पढ़ें', 'கையில் பணம் வைத்து, ஒவ்வொரு ஒப்பந்தத்தையும் இருமுறை படியுங்கள்'),
  ],
  health: [
    r('slow down, sleep early and avoid overexertion', 'వేగం తగ్గించి, త్వరగా నిద్రపోయి, అతిశ్రమ వద్దు', 'गति धीमी करें, जल्दी सोएँ और अधिक श्रम से बचें', 'வேகத்தைக் குறைத்து, சீக்கிரம் தூங்கி, அதிக உழைப்பைத் தவிர்க்கவும்'),
    r('drive carefully and see a doctor early if something feels off', 'జాగ్రత్తగా నడపండి, ఏదైనా తేడాగా అనిపిస్తే ముందే వైద్యుడిని కలవండి', 'सावधानी से चलाएँ और कुछ ठीक न लगे तो जल्दी डॉक्टर को दिखाएँ', 'கவனமாக ஓட்டி, ஏதாவது சரியில்லை என்றால் முன்கூட்டியே மருத்துவரைப் பாருங்கள்'),
  ],
  relationships: [
    r('pause before replying and leave old arguments alone', 'జవాబిచ్చే ముందు ఆగండి, పాత వాదనలు తీసుకురాకండి', 'जवाब देने से पहले रुकें और पुरानी बहस न छेड़ें', 'பதில் சொல்லும் முன் நிறுத்தி, பழைய வாதங்களைக் கிளறாதீர்கள்'),
    r('be patient with family and say sorry quickly', 'కుటుంబంతో ఓర్పుగా ఉండి త్వరగా క్షమాపణ చెప్పండి', 'परिवार के साथ धैर्य रखें और माफ़ी जल्दी माँग लें', 'குடும்பத்தினரிடம் பொறுமையாக இருந்து, விரைவில் மன்னிப்புக் கேளுங்கள்'),
  ],
};
export const BUILD_MORE: More = {
  career: [
    r('plan the next quarter and note your wins', 'వచ్చే త్రైమాసికానికి ప్రణాళిక వేసి మీ విజయాలు రాసుకోండి', 'अगली तिमाही की योजना बनाएँ और अपनी उपलब्धियाँ लिखें', 'அடுத்த காலாண்டைத் திட்டமிட்டு உங்கள் வெற்றிகளைக் குறித்து வையுங்கள்'),
    r('connect with a mentor or a new colleague', 'ఒక గురువుతో లేదా కొత్త సహోద్యోగితో పరిచయం పెంచుకోండి', 'किसी मार्गदर्शक या नए सहकर्मी से जुड़ें', 'ஒரு வழிகாட்டியுடனோ புதிய சக ஊழியருடனோ தொடர்பு கொள்ளுங்கள்'),
  ],
  finances: [
    r('move a fixed amount to savings each month', 'ప్రతి నెలా నిర్ణీత మొత్తాన్ని పొదుపుకు మళ్లించండి', 'हर महीने एक तय राशि बचत में डालें', 'ஒவ்வொரு மாதமும் நிலையான தொகையை சேமிப்புக்கு மாற்றுங்கள்'),
    r('learn one new thing about saving or investing', 'పొదుపు లేదా పెట్టుబడి గురించి ఒక కొత్త విషయం నేర్చుకోండి', 'बचत या निवेश के बारे में एक नई बात सीखें', 'சேமிப்பு அல்லது முதலீடு பற்றி புதிய ஒன்றைக் கற்றுக்கொள்ளுங்கள்'),
  ],
  health: [
    r('try one healthier meal swap this week', 'ఈ వారం ఒక ఆరోగ్యకర భోజన మార్పు ప్రయత్నించండి', 'इस सप्ताह भोजन में एक स्वस्थ बदलाव आज़माएँ', 'இந்த வாரம் ஒரு ஆரோக்கியமான உணவு மாற்றத்தை முயலுங்கள்'),
    r('unwind with ten quiet minutes each evening', 'ప్రతి సాయంత్రం పది నిమిషాలు ప్రశాంతంగా గడపండి', 'हर शाम दस मिनट शांति से बिताएँ', 'ஒவ்வொரு மாலையும் பத்து நிமிடம் அமைதியாகச் செலவிடுங்கள்'),
  ],
  relationships: [
    r('write a kind message to someone you miss', 'మీరు మిస్ అయ్యే వారికి దయగల సందేశం రాయండి', 'जिसकी याद आती है उसे एक स्नेह भरा संदेश लिखें', 'நீங்கள் தவறவிடும் ஒருவருக்கு அன்பான செய்தி எழுதுங்கள்'),
    r('set aside one device-free hour with family', 'కుటుంబంతో ఒక గంట ఫోన్లు లేకుండా గడపండి', 'परिवार के साथ एक घंटा बिना फ़ोन के बिताएँ', 'குடும்பத்துடன் ஒரு மணி நேரம் கைபேசி இல்லாமல் செலவிடுங்கள்'),
  ],
};

export type NoteKind = 'boost' | 'hold' | 'care' | 'build';
const BASE: Record<NoteKind, Record<NoteArea, Row>> = { boost: BOOST, hold: HOLD, care: CARE, build: BUILD };
const MORE: Record<NoteKind, More> = { boost: BOOST_MORE, hold: HOLD_MORE, care: CARE_MORE, build: BUILD_MORE };
const EXTRA: Record<NoteKind, More> = { boost: BOOST_EXTRA, hold: HOLD_EXTRA, care: CARE_EXTRA, build: BUILD_EXTRA };

/** Every action phrase for one kind of sentence and area: 8 distinct phrases (base, two more, five extra). */
export const phrasePool = (kind: NoteKind, area: NoteArea): Row[] => [BASE[kind][area], ...MORE[kind][area], ...EXTRA[kind][area]];
