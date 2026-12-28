/**
 * Chart-dependent advice rows for pages 4-5. Each row is [en, te, hi, ta].
 * The engine picks a row from the person's running Mahadasha, the strength of the area's house lord
 * and their own best and weakest months, then fills the {placeholders}. te/hi/ta are AI-drafted: native review needed.
 */
import type { PlanetKey } from '../types/report';
import type { Row } from './content';

type OutlookCategory = 'career' | 'finances' | 'health' | 'relationships' | 'love';

/** One practical habit for the running Mahadasha. {maha} {area} */
export const DASHA_DO: Record<PlanetKey, Row> = {
  sun: [
    'In your {maha} Mahadasha, lead openly in your {area}: ask for credit, keep your word and let your efforts be seen.',
    'మీ {maha} మహాదశలో మీ {area}లో బహిరంగంగా ముందుండండి: గుర్తింపు అడగండి, మాట నిలబెట్టుకోండి, మీ కృషి కనబడనివ్వండి.',
    'आपकी {maha} महादशा में अपने {area} में खुलकर नेतृत्व करें: श्रेय माँगें, वचन निभाएँ और अपने प्रयास दिखने दें।',
    'உங்கள் {maha} மகா தசையில் உங்கள் {area}-இல் வெளிப்படையாக முன்னிற்குங்கள்: அங்கீகாரம் கேளுங்கள், சொன்னதைக் காப்பாற்றுங்கள், உங்கள் முயற்சி தெரியட்டும்.',
  ],
  moon: [
    'Your {maha} Mahadasha makes mood and routine matter most: keep a steady daily rhythm and protect your sleep so your {area} stays even.',
    'మీ {maha} మహాదశలో మనస్థితి, దినచర్య ముఖ్యం: స్థిరమైన దినచర్య, తగినంత నిద్రతో మీ {area} సమతుల్యంగా ఉంచుకోండి.',
    'आपकी {maha} महादशा में मन और दिनचर्या सबसे अहम हैं: नियमित दिनचर्या और नींद रखें ताकि आपका {area} संतुलित रहे।',
    'உங்கள் {maha} மகா தசையில் மனநிலையும் வழக்கமும் முக்கியம்: நிலையான தினசரி ஒழுங்கும் தூக்கமும் வைத்து உங்கள் {area} சமமாக இருக்கச் செய்யுங்கள்.',
  ],
  mars: [
    'Your {maha} Mahadasha gives drive and also haste: pick one clear goal for your {area} and wait a day before any heated reply.',
    'మీ {maha} మహాదశ ఉత్సాహాన్నీ తొందరనూ ఇస్తుంది: మీ {area} కోసం ఒకే స్పష్టమైన లక్ష్యం ఎంచుకోండి, కోపంగా స్పందించే ముందు ఒక రోజు ఆగండి.',
    'आपकी {maha} महादशा जोश भी देती है और जल्दबाज़ी भी: अपने {area} के लिए एक साफ़ लक्ष्य चुनें और गुस्से में जवाब देने से पहले एक दिन रुकें।',
    'உங்கள் {maha} மகா தசை வேகத்தையும் அவசரத்தையும் தரும்: உங்கள் {area}-க்கு ஒரே தெளிவான இலக்கைத் தேர்ந்து, கோபமான பதிலுக்கு முன் ஒரு நாள் காத்திருங்கள்.',
  ],
  mercury: [
    'Your {maha} Mahadasha favours learning, talking and paperwork: write things down, compare options and ask questions before you decide about your {area}.',
    'మీ {maha} మహాదశ చదువు, మాటలు, పత్రాలకు అనుకూలం: మీ {area} గురించి నిర్ణయించే ముందు రాసుకోండి, ఎంపికలు పోల్చండి, ప్రశ్నలు అడగండి.',
    'आपकी {maha} महादशा सीखने, बातचीत और कागज़ी काम के अनुकूल है: अपने {area} पर निर्णय से पहले लिखें, विकल्प तुलना करें और सवाल पूछें।',
    'உங்கள் {maha} மகா தசை கற்றல், பேச்சு, ஆவண வேலைகளுக்குச் சாதகம்: உங்கள் {area} பற்றி முடிவெடுக்கும் முன் எழுதிவைத்து, வாய்ப்புகளை ஒப்பிட்டு, கேள்விகள் கேளுங்கள்.',
  ],
  jupiter: [
    'Your {maha} Mahadasha rewards patience, teachers and honest advice: find a mentor and keep even small promises about your {area}.',
    'మీ {maha} మహాదశ సహనం, గురువులు, నిజాయితీ సలహాకు ఫలమిస్తుంది: మార్గదర్శిని వెతకండి, మీ {area} గురించి చిన్న వాగ్దానాలనూ నిలబెట్టుకోండి.',
    'आपकी {maha} महादशा धैर्य, गुरुजनों और ईमानदार सलाह को फल देती है: कोई मार्गदर्शक खोजें और अपने {area} के छोटे वादे भी निभाएँ।',
    'உங்கள் {maha} மகா தசை பொறுமை, குருமார்கள், நேர்மையான ஆலோசனைக்குப் பலன் தரும்: வழிகாட்டியைத் தேடி, உங்கள் {area} பற்றிய சிறு வாக்குறுதிகளையும் காப்பாற்றுங்கள்.',
  ],
  venus: [
    'Your {maha} Mahadasha favours harmony and comfort: build goodwill and keep agreements clear in your {area}, and avoid overspending.',
    'మీ {maha} మహాదశ సామరస్యం, సౌఖ్యానికి అనుకూలం: మీ {area}లో సద్భావన పెంచుకుని ఒప్పందాలు స్పష్టంగా ఉంచండి, అతిగా ఖర్చు చేయకండి.',
    'आपकी {maha} महादशा सामंजस्य और सुख के अनुकूल है: अपने {area} में सद्भाव बनाएँ, समझौते साफ़ रखें और ज़्यादा खर्च से बचें।',
    'உங்கள் {maha} மகா தசை இணக்கம், சுகத்துக்குச் சாதகம்: உங்கள் {area}-இல் நல்லெண்ணத்தை வளர்த்து, ஒப்பந்தங்களைத் தெளிவாக வைத்து, அதிகச் செலவைத் தவிருங்கள்.',
  ],
  saturn: [
    'Your {maha} Mahadasha rewards slow, steady work: be disciplined and honest, finish what you start, and expect your {area} to improve step by step.',
    'మీ {maha} మహాదశ నెమ్మదైన, స్థిరమైన కృషికి ఫలమిస్తుంది: క్రమశిక్షణ, నిజాయితీతో మొదలుపెట్టినది పూర్తి చేయండి; మీ {area} అడుగడుగునా మెరుగవుతుంది.',
    'आपकी {maha} महादशा धीमे, स्थिर परिश्रम को फल देती है: अनुशासित और ईमानदार रहें, शुरू किया काम पूरा करें; आपका {area} कदम-दर-कदम सुधरेगा।',
    'உங்கள் {maha} மகா தசை மெதுவான, நிலையான உழைப்புக்குப் பலன் தரும்: ஒழுக்கமாகவும் நேர்மையாகவும் இருந்து தொடங்கியதை முடியுங்கள்; உங்கள் {area} படிப்படியாக மேம்படும்.',
  ],
  rahu: [
    'Your {maha} Mahadasha brings sudden chances and some confusion: check every offer in writing and avoid shortcuts in your {area}.',
    'మీ {maha} మహాదశ ఆకస్మిక అవకాశాలనూ కొంత గందరగోళాన్నీ తెస్తుంది: ప్రతి ప్రతిపాదనను రాతపూర్వకంగా సరిచూడండి, మీ {area}లో అడ్డదారులు వద్దు.',
    'आपकी {maha} महादशा अचानक अवसर और कुछ भ्रम लाती है: हर प्रस्ताव लिखित में जाँचें और अपने {area} में शॉर्टकट से बचें।',
    'உங்கள் {maha} மகா தசை திடீர் வாய்ப்புகளையும் சற்றுக் குழப்பத்தையும் தரும்: ஒவ்வொரு வாய்ப்பையும் எழுத்தில் சரிபார்த்து, உங்கள் {area}-இல் குறுக்குவழிகளைத் தவிருங்கள்.',
  ],
  ketu: [
    'Your {maha} Mahadasha turns you inward and away from show: simplify, let go of what no longer fits, and keep to essentials in your {area}.',
    'మీ {maha} మహాదశ మిమ్మల్ని అంతర్ముఖం చేసి ఆడంబరం నుండి దూరం చేస్తుంది: సరళం చేసుకోండి, సరిపడనిది వదిలేయండి, మీ {area}లో ముఖ్యమైనవాటికే పరిమితం అవ్వండి.',
    'आपकी {maha} महादशा आपको भीतर की ओर मोड़ती है और दिखावे से दूर करती है: सरल बनाएँ, जो अब ठीक नहीं बैठता उसे छोड़ें और अपने {area} में ज़रूरी बातों पर टिकें।',
    'உங்கள் {maha} மகா தசை உங்களை உள்நோக்கித் திருப்பி ஆடம்பரத்திலிருந்து விலக்கும்: எளிமையாக்கி, பொருந்தாததை விட்டு, உங்கள் {area}-இல் அவசியமானவற்றில் நிற்குங்கள்.',
  ],
};

/** How strong the area's house lord is: 'strong', 'steady' or 'tested'. {lord} {house} {lordHouseLoc} */
export const LORD_ADVICE: Record<OutlookCategory, Record<'strong' | 'steady' | 'tested', Row>> = {
  career: {
    strong: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, a supportive place: take visible responsibility and aim for a step up rather than a sideways move.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది అనుకూల స్థానం: కనిపించే బాధ్యత తీసుకోండి, పక్కకు కాకుండా పైకి ఎదగడమే లక్ష్యం పెట్టుకోండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो सहायक स्थान है: दिखने वाली ज़िम्मेदारी लें और बग़ल की जगह ऊपर की सीढ़ी का लक्ष्य रखें।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது ஆதரவான இடம்: கண்ணுக்குத் தெரியும் பொறுப்பை ஏற்று, பக்கவாட்டு மாற்றத்தை விட உயர்வை இலக்காக்குங்கள்.',
    ],
    steady: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, a middling place: results come from consistency, so build skills quietly and let your record speak.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది మధ్యస్థ స్థానం: స్థిరత్వంతోనే ఫలితం; నిశ్శబ్దంగా నైపుణ్యాలు పెంచుకోండి, మీ పని మాట్లాడనివ్వండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो मध्यम स्थान है: नतीजे निरंतरता से आते हैं, इसलिए चुपचाप कौशल बढ़ाएँ और अपने काम को बोलने दें।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது நடுத்தர இடம்: தொடர்ச்சியே பலன் தரும்; அமைதியாகத் திறன்களை வளர்த்து, உங்கள் பணி பேசட்டும்.',
    ],
    tested: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, which tests patience: avoid big career jumps on impulse, and strengthen skills and savings first.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది ఓర్పును పరీక్షిస్తుంది: ఆవేశంతో పెద్ద వృత్తి మార్పులు వద్దు; ముందు నైపుణ్యాలు, పొదుపు బలపరచుకోండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो धैर्य की परीक्षा लेता है: आवेश में बड़े करियर बदलाव न करें; पहले कौशल और बचत मज़बूत करें।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது பொறுமையைச் சோதிக்கும்: ஆவேசத்தில் பெரிய தொழில் மாற்றங்கள் வேண்டாம்; முதலில் திறன்களையும் சேமிப்பையும் வலுப்படுத்துங்கள்.',
    ],
  },
  finances: {
    strong: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, a supportive place: money responds to planning, so set a savings target and put surplus into something lasting.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది అనుకూల స్థానం: ప్రణాళికకు ధనం స్పందిస్తుంది; పొదుపు లక్ష్యం పెట్టుకుని మిగులును స్థిరమైన దానిలో పెట్టండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो सहायक स्थान है: धन योजना पर साथ देता है, इसलिए बचत का लक्ष्य रखें और अधिशेष को टिकाऊ चीज़ में लगाएँ।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது ஆதரவான இடம்: திட்டமிடலுக்குப் பணம் பதிலளிக்கும்; சேமிப்பு இலக்கு வைத்து மிச்சத்தை நிலையான ஒன்றில் போடுங்கள்.',
    ],
    steady: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, a middling place: income and spending run close, so track both monthly and trim one habit that leaks money.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది మధ్యస్థ స్థానం: ఆదాయం, ఖర్చు దగ్గరగా సాగుతాయి; నెలనెలా రెండూ లెక్కించి డబ్బు జారే ఒక అలవాటును తగ్గించండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो मध्यम स्थान है: आय और खर्च पास-पास चलते हैं, इसलिए हर महीने दोनों जाँचें और पैसा बहाने वाली एक आदत घटाएँ।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது நடுத்தர இடம்: வருமானமும் செலவும் நெருக்கமாக ஓடும்; மாதந்தோறும் இரண்டையும் கணக்கிட்டு, பணம் கசியும் ஒரு பழக்கத்தைக் குறையுங்கள்.',
    ],
    tested: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, which tests money habits: build an emergency fund first, and avoid loans and guarantees this year.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది ధన అలవాట్లను పరీక్షిస్తుంది: ముందు అత్యవసర నిధి ఏర్పరచుకోండి; ఈ ఏడాది అప్పులు, హామీలు వద్దు.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो धन की आदतों की परीक्षा लेता है: पहले आपातकालीन निधि बनाएँ और इस वर्ष कर्ज़ व जमानत से बचें।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது பணப் பழக்கங்களைச் சோதிக்கும்: முதலில் அவசர நிதி சேருங்கள்; இந்த ஆண்டு கடன், உத்தரவாதம் வேண்டாம்.',
    ],
  },
  health: {
    strong: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, a supportive place: your constitution recovers well, so use the strong months to build stamina.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది అనుకూల స్థానం: మీ శరీరం బాగా కోలుకుంటుంది; బలమైన నెలల్లో సత్తువ పెంచుకోండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो सहायक स्थान है: आपकी प्रकृति जल्दी सँभलती है, इसलिए मज़बूत महीनों में सहनशक्ति बढ़ाएँ।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது ஆதரவான இடம்: உடல் நன்றாக மீளும்; வலுவான மாதங்களில் தாங்கும் திறனை வளர்த்துக்கொள்ளுங்கள்.',
    ],
    steady: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, a middling place: health holds with routine, so fix meal and sleep times and book the check-ups you have postponed.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది మధ్యస్థ స్థానం: దినచర్యతో ఆరోగ్యం నిలుస్తుంది; భోజన, నిద్ర వేళలు నిర్ణయించి వాయిదా వేసిన పరీక్షలు చేయించుకోండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो मध्यम स्थान है: दिनचर्या से स्वास्थ्य टिकता है, इसलिए भोजन-नींद का समय तय करें और टाली हुई जाँचें करवाएँ।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது நடுத்தர இடம்: வழக்கத்தால் ஆரோக்கியம் நிற்கும்; உணவு, தூக்க நேரங்களை நிர்ணயித்து தள்ளிப்போட்ட பரிசோதனைகளைச் செய்யுங்கள்.',
    ],
    tested: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, which asks for care: do not ignore small symptoms, keep regular check-ups, and rest before you are exhausted.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది జాగ్రత్తను కోరుతుంది: చిన్న లక్షణాలను నిర్లక్ష్యం చేయకండి, క్రమం తప్పక పరీక్షలు చేయించుకోండి, అలసిపోకముందే విశ్రాంతి తీసుకోండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो सावधानी माँगता है: छोटे लक्षणों को अनदेखा न करें, नियमित जाँच कराएँ और थकने से पहले आराम करें।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது கவனத்தைக் கோரும்: சிறு அறிகுறிகளைப் புறக்கணிக்காதீர்கள், தவறாமல் பரிசோதனை செய்து, களைப்பதற்கு முன் ஓய்வெடுங்கள்.',
    ],
  },
  relationships: {
    strong: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, a supportive place: bonds deepen when you show up, so plan time with family and say thanks aloud.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది అనుకూల స్థానం: మీరు అందుబాటులో ఉంటే బంధాలు గాఢమవుతాయి; కుటుంబంతో సమయం కేటాయించి కృతజ్ఞత చెప్పండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो सहायक स्थान है: आप उपस्थित रहें तो रिश्ते गहरे होते हैं, इसलिए परिवार के लिए समय रखें और खुलकर धन्यवाद कहें।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது ஆதரவான இடம்: நீங்கள் உடனிருந்தால் உறவுகள் ஆழமாகும்; குடும்பத்துடன் நேரம் ஒதுக்கி நன்றி சொல்லுங்கள்.',
    ],
    steady: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, a middling place: relationships need regular attention, so make one fixed time each week to listen without fixing.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది మధ్యస్థ స్థానం: బంధాలకు క్రమమైన శ్రద్ధ కావాలి; వారానికి ఒక నిర్ణీత సమయం కేటాయించి పరిష్కరించకుండా వినండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो मध्यम स्थान है: रिश्तों को नियमित ध्यान चाहिए, इसलिए हफ़्ते में एक तय समय सिर्फ़ सुनने के लिए रखें।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது நடுத்தர இடம்: உறவுகளுக்கு வழக்கமான கவனம் தேவை; வாரத்தில் ஒரு நிர்ணய நேரத்தில் தீர்வு சொல்லாமல் கேளுங்கள்.',
    ],
    tested: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, which tests closeness: pause before replying in anger, and settle old misunderstandings in person rather than by message.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది సాన్నిహిత్యాన్ని పరీక్షిస్తుంది: కోపంతో బదులివ్వక ఆగండి; పాత అపార్థాలను సందేశాల్లో కాక ప్రత్యక్షంగా తీర్చుకోండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो निकटता की परीक्षा लेता है: गुस्से में जवाब देने से पहले रुकें और पुरानी ग़लतफ़हमियाँ संदेश से नहीं, आमने-सामने सुलझाएँ।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது நெருக்கத்தைச் சோதிக்கும்: கோபத்தில் பதில் சொல்லுமுன் நில்லுங்கள்; பழைய தவறான புரிதல்களை செய்தியில் அல்ல, நேரில் தீருங்கள்.',
    ],
  },
  love: {
    strong: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, a supportive place: affection flows easily, so be warm and clear about what you want.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది అనుకూల స్థానం: ఆప్యాయత సులభంగా ప్రవహిస్తుంది; ఆత్మీయంగా ఉంటూ మీకేం కావాలో స్పష్టంగా చెప్పండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो सहायक स्थान है: स्नेह सहजता से बहता है, इसलिए आत्मीय रहें और अपनी चाह साफ़ बताएँ।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது ஆதரவான இடம்: அன்பு எளிதாகப் பாயும்; அன்பாக இருந்து உங்கள் விருப்பத்தைத் தெளிவாகச் சொல்லுங்கள்.',
    ],
    steady: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, a middling place: affection grows through small, regular gestures rather than grand ones.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది మధ్యస్థ స్థానం: ఆప్యాయత పెద్ద ప్రదర్శనల కన్నా చిన్న, క్రమమైన చేష్టలతో పెరుగుతుంది.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो मध्यम स्थान है: स्नेह बड़े प्रदर्शन से नहीं, छोटे और नियमित भावों से बढ़ता है।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது நடுத்தர இடம்: அன்பு பெரிய காட்சிகளால் அல்ல, சிறிய தொடர் செயல்களால் வளரும்.',
    ],
    tested: [
      'Your {house} lord {lord} sits in {lordHouseLoc}, which tests the heart: take time before big commitments, and let trust build before you promise.',
      'మీ {house} అధిపతి {lord} {lordHouseLoc} ఉన్నాడు, ఇది హృదయాన్ని పరీక్షిస్తుంది: పెద్ద నిబద్ధతలకు ముందు సమయం తీసుకోండి; వాగ్దానం చేసే ముందు నమ్మకం పెరగనివ్వండి.',
      'आपके {house} के स्वामी {lord} {lordHouseLoc} हैं, जो हृदय की परीक्षा लेता है: बड़े वादों से पहले समय लें और वचन देने से पहले भरोसा बनने दें।',
      'உங்கள் {house} அதிபதி {lord} {lordHouseLoc} இருக்கிறார், இது இதயத்தைச் சோதிக்கும்: பெரிய உறுதிமொழிகளுக்கு முன் நேரம் எடுத்து, வாக்களிக்கும் முன் நம்பிக்கை வளரட்டும்.',
    ],
  },
};

/** Used in the decision line when every month is a good window. */
export const ALL_YEAR: Row = ['every month of the year', 'సంవత్సరంలోని ఏ నెలైనా', 'वर्ष का कोई भी महीना', 'ஆண்டின் எந்த மாதமும்'];

/** The planetary cause behind the weakest month, as a caution. {area} {month} {planet} {house} {antar} */
export const CAUTION_CAUSE: Record<'satMoon' | 'jupMoon' | 'satHouse' | 'rahu' | 'ketu' | 'mars' | 'antar', Row> = {
  satMoon: [
    'Saturn presses on your Moon sign around {month}, so your {area} feels slow and heavy: do not force results.',
    '{month} సమయంలో శని మీ చంద్ర రాశిపై ఒత్తిడి చూపుతాడు, మీ {area} నెమ్మదిగా, భారంగా అనిపిస్తుంది: ఫలితాలను బలవంతంగా రాబట్టకండి.',
    '{month} के आसपास शनि आपकी चंद्र राशि पर दबाव डालता है, इसलिए आपका {area} धीमा और भारी लगता है: नतीजे ज़बरदस्ती न खींचें।',
    '{month} சமயத்தில் சனி உங்கள் சந்திர ராசியின் மீது அழுத்தம் தருகிறார், உங்கள் {area} மெதுவாகவும் கனமாகவும் தோன்றும்: பலனை வலுக்கட்டாயமாக எடுக்காதீர்கள்.',
  ],
  jupMoon: [
    'Jupiter gives less support to your Moon sign around {month}, so avoid big promises about your {area}.',
    '{month} సమయంలో గురు మీ చంద్ర రాశికి తక్కువ తోడ్పాటు ఇస్తాడు, మీ {area} గురించి పెద్ద వాగ్దానాలు వద్దు.',
    '{month} के आसपास गुरु आपकी चंद्र राशि को कम सहारा देता है, इसलिए अपने {area} के बारे में बड़े वादे न करें।',
    '{month} சமயத்தில் குரு உங்கள் சந்திர ராசிக்கு குறைவான ஆதரவு தருகிறார், உங்கள் {area} பற்றிய பெரிய வாக்குறுதிகள் வேண்டாம்.',
  ],
  satHouse: [
    'Saturn looks at the houses of your {area} around {month}: expect delays and extra responsibility, and plan more time than you think you need.',
    '{month} సమయంలో శని మీ {area} భావాలను చూస్తాడు: ఆలస్యాలు, అదనపు బాధ్యత ఉంటాయి; అనుకున్న దానికంటే ఎక్కువ సమయం పెట్టుకోండి.',
    '{month} के आसपास शनि आपके {area} के भावों को देखता है: देरी और अतिरिक्त ज़िम्मेदारी रहेगी, सोच से ज़्यादा समय रखें।',
    '{month} சமயத்தில் சனி உங்கள் {area} பாவங்களைப் பார்க்கிறார்: தாமதமும் கூடுதல் பொறுப்பும் இருக்கும்; நினைத்ததை விட அதிக நேரம் ஒதுக்குங்கள்.',
  ],
  rahu: [
    'Rahu sits on the houses of your {area}: read the fine print and check facts twice, especially around {month}.',
    'రాహువు మీ {area} భావాలపై ఉన్నాడు: ముఖ్యంగా {month} సమయంలో చిన్న అక్షరాలు చదవండి, వాస్తవాలను రెండుసార్లు సరిచూడండి.',
    'राहु आपके {area} के भावों पर है: ख़ासकर {month} के आसपास बारीक शर्तें पढ़ें और तथ्य दो बार जाँचें।',
    'ராகு உங்கள் {area} பாவங்களில் இருக்கிறார்: குறிப்பாக {month} சமயத்தில் நுணுக்கமான விதிகளைப் படித்து, உண்மைகளை இரண்டு முறை சரிபாருங்கள்.',
  ],
  ketu: [
    'Ketu touches the houses of your {area} and can make you want to withdraw around {month}: do not quit anything in a low mood.',
    'కేతువు మీ {area} భావాలను తాకుతున్నాడు, {month} సమయంలో వైదొలగాలనిపించవచ్చు: నిరుత్సాహంలో దేన్నీ వదిలేయకండి.',
    'केतु आपके {area} के भावों को छूता है और {month} के आसपास पीछे हटने का मन हो सकता है: उदास मन में कुछ न छोड़ें।',
    'கேது உங்கள் {area} பாவங்களைத் தொடுகிறார், {month} சமயத்தில் விலகத் தோன்றலாம்: சோர்வில் எதையும் விட்டுவிடாதீர்கள்.',
  ],
  mars: [
    'Mars looks at the houses of your {area} around {month}: watch your temper, haste and accidents.',
    '{month} సమయంలో కుజుడు మీ {area} భావాలను చూస్తాడు: కోపం, తొందర, ప్రమాదాల విషయంలో జాగ్రత్త.',
    '{month} के आसपास मंगल आपके {area} के भावों को देखता है: गुस्से, जल्दबाज़ी और दुर्घटनाओं से सावधान रहें।',
    '{month} சமயத்தில் செவ்வாய் உங்கள் {area} பாவங்களைப் பார்க்கிறார்: கோபம், அவசரம், விபத்துகளில் கவனம்.',
  ],
  antar: [
    'Your {antar} sub-period is a testing one for {area} around {month}: keep steady and postpone big changes.',
    '{month} సమయంలో మీ {antar} అంతర్దశ మీ {area}కు పరీక్షాకాలం: స్థిరంగా ఉండి పెద్ద మార్పులను వాయిదా వేయండి.',
    '{month} के आसपास आपकी {antar} अंतर्दशा आपके {area} के लिए परीक्षा की है: स्थिर रहें और बड़े बदलाव टालें।',
    '{month} சமயத்தில் உங்கள் {antar} புத்தி உங்கள் {area}-க்குச் சோதனைக் காலம்: நிலையாக இருந்து பெரிய மாற்றங்களைத் தள்ளிவையுங்கள்.',
  ],
};

/** Second sentence of an area summary, from this person's own months. {months} {pause} */
export const SUMMARY_WINDOW: Record<'both' | 'bestOnly', Row> = {
  both: [
    'Your strongest stretch is {months}; the quietest is {pause}.',
    'మీ బలమైన కాలం {months}; నెమ్మదైన కాలం {pause}.',
    'आपका सबसे मज़बूत दौर {months} है; सबसे धीमा {pause}।',
    'உங்கள் வலுவான காலம் {months}; மெதுவான காலம் {pause}.',
  ],
  bestOnly: [
    'Your strongest stretch is {months}.',
    'మీ బలమైన కాలం {months}.',
    'आपका सबसे मज़बूत दौर {months} है।',
    'உங்கள் வலுவான காலம் {months}.',
  ],
};
