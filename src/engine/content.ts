/**
 * Text bank for the rule-based predictions. All strings are [en, te, hi, ta].
 * Drafted by AI; a native reader should review te/hi/ta before customer use.
 * Placeholders in {braces} are filled by predict.ts. Tone is tasteful and non-explicit.
 */
import type { LocalizedText, OutlookCategory, Rating } from '../types/report';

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

export const SUMMARY: Record<OutlookCategory, Record<Tier, Row>> = {
  career: {
    high: [
      'A rewarding year for your work. Effort turns into visible recognition, and new responsibilities come with real growth.',
      'మీ వృత్తికి ఫలప్రదమైన సంవత్సరం. కృషి స్పష్టమైన గుర్తింపుగా మారుతుంది; కొత్త బాధ్యతలతో పాటు నిజమైన ఎదుగుదల ఉంటుంది.',
      'आपके कार्यक्षेत्र के लिए फलदायी वर्ष। मेहनत स्पष्ट पहचान में बदलेगी और नई जिम्मेदारियों के साथ वास्तविक उन्नति मिलेगी।',
      'உங்கள் தொழிலுக்குப் பலன் தரும் ஆண்டு. முயற்சி தெளிவான அங்கீகாரமாக மாறும்; புதிய பொறுப்புகளுடன் உண்மையான வளர்ச்சியும் கிடைக்கும்.',
    ],
    mid: [
      'A steady year at work. Progress comes from consistency; choose your moments for big moves carefully.',
      'ఉద్యోగంలో స్థిరమైన సంవత్సరం. నిలకడ వల్లే పురోగతి వస్తుంది; పెద్ద నిర్ణయాలకు సరైన సమయాన్ని జాగ్రత్తగా ఎంచుకోండి.',
      'कार्यक्षेत्र में स्थिर वर्ष। निरंतरता से प्रगति होगी; बड़े कदमों के लिए सही समय सोच-समझकर चुनें।',
      'வேலையில் நிலையான ஆண்டு. தொடர்ச்சியால் முன்னேற்றம் வரும்; பெரிய முடிவுகளுக்குச் சரியான நேரத்தை கவனமாகத் தேர்ந்தெடுங்கள்.',
    ],
    low: [
      'A testing year for work. Keep your head down, protect what you have built, and avoid abrupt changes.',
      'వృత్తిలో పరీక్షా సమయం. ఓర్పుతో పని చేయండి, ఇప్పటికే సాధించినదాన్ని కాపాడుకోండి, ఆకస్మిక మార్పులు వద్దు.',
      'कार्यक्षेत्र के लिए परीक्षा का वर्ष। धैर्य से काम करें, जो बना है उसे सुरक्षित रखें और अचानक बदलाव से बचें।',
      'தொழிலில் சோதனையான ஆண்டு. பொறுமையாக உழையுங்கள், இதுவரை சேர்த்ததைக் காத்துக்கொள்ளுங்கள், திடீர் மாற்றங்களைத் தவிர்க்குங்கள்.',
    ],
  },
  finances: {
    high: [
      'Income looks strong and savings can grow. Good months for investments made with patience and advice.',
      'ఆదాయం బలంగా ఉంటుంది, పొదుపు పెరగవచ్చు. ఓర్పుతో, సలహాతో చేసే పెట్టుబడులకు మంచి నెలలు ఉన్నాయి.',
      'आय मजबूत दिखती है और बचत बढ़ सकती है। धैर्य और सलाह के साथ किए निवेश के लिए अच्छे महीने हैं।',
      'வருமானம் வலுவாக இருக்கும், சேமிப்பு உயரலாம். பொறுமையுடனும் ஆலோசனையுடனும் செய்யும் முதலீடுகளுக்கு நல்ல மாதங்கள் உள்ளன.',
    ],
    mid: [
      'Money flows evenly, with gains and expenses close together. Budget well and keep a reserve.',
      'ఆదాయం, ఖర్చులు దాదాపు సమానంగా సాగుతాయి. బడ్జెట్ వేసుకొని, కొంత నిల్వ ఉంచుకోండి.',
      'आय और खर्च लगभग बराबर चलेंगे। अच्छा बजट बनाएँ और कुछ पूँजी सुरक्षित रखें।',
      'வரவும் செலவும் கிட்டத்தட்ட சமமாக இருக்கும். நல்ல பட்ஜெட் போட்டு, சிறிது இருப்பு வைத்துக்கொள்ளுங்கள்.',
    ],
    low: [
      'Expenses can outrun income. Postpone risky investments and loans, and track every major spend.',
      'ఖర్చులు ఆదాయాన్ని మించవచ్చు. ప్రమాదకర పెట్టుబడులు, అప్పులు వాయిదా వేసి, ముఖ్యమైన ఖర్చులను లెక్కపెట్టుకోండి.',
      'खर्च आय से आगे निकल सकते हैं। जोखिम भरे निवेश और कर्ज़ टालें और हर बड़े खर्च का हिसाब रखें।',
      'செலவுகள் வருமானத்தைவிட அதிகரிக்கலாம். ஆபத்தான முதலீடுகளையும் கடன்களையும் தள்ளிப்போட்டு, பெரிய செலவுகளைக் கணக்கிடுங்கள்.',
    ],
  },
  health: {
    high: [
      'Energy and vitality are good. Use the year to build lasting routines of exercise, sleep and diet.',
      'శక్తి, ఉత్సాహం బాగుంటాయి. వ్యాయామం, నిద్ర, ఆహారంలో స్థిరమైన అలవాట్లు ఏర్పరచుకోవడానికి ఈ సంవత్సరం ఉపయోగించండి.',
      'ऊर्जा और स्फूर्ति अच्छी रहेगी। व्यायाम, नींद और आहार की स्थायी दिनचर्या बनाने के लिए वर्ष का उपयोग करें।',
      'ஆற்றலும் உற்சாகமும் நன்றாக இருக்கும். உடற்பயிற்சி, தூக்கம், உணவில் நிலையான பழக்கங்களை உருவாக்க இந்த ஆண்டைப் பயன்படுத்துங்கள்.',
    ],
    mid: [
      'Health is generally stable, with some tiredness in busy periods. Regular rest and checkups keep you steady.',
      'ఆరోగ్యం సాధారణంగా స్థిరంగా ఉంటుంది; బిజీ సమయాల్లో కొంత అలసట ఉండవచ్చు. క్రమం తప్పని విశ్రాంతి, పరీక్షలు మిమ్మల్ని స్థిరంగా ఉంచుతాయి.',
      'स्वास्थ्य सामान्यतः स्थिर रहेगा, व्यस्त समय में कुछ थकान हो सकती है। नियमित आराम और जाँच आपको संतुलित रखेंगे।',
      'ஆரோக்கியம் பொதுவாக நிலையாக இருக்கும்; பரபரப்பான காலங்களில் சிறிது சோர்வு இருக்கலாம். ஓய்வும் பரிசோதனைகளும் உங்களை நிலையாக வைக்கும்.',
    ],
    low: [
      'Health needs attention this year. Do not ignore small symptoms; prioritise rest, routine and timely checkups.',
      'ఈ సంవత్సరం ఆరోగ్యంపై శ్రద్ధ అవసరం. చిన్న లక్షణాలను నిర్లక్ష్యం చేయకండి; విశ్రాంతి, క్రమశిక్షణ, సకాల పరీక్షలకు ప్రాధాన్యం ఇవ్వండి.',
      'इस वर्ष स्वास्थ्य पर ध्यान देना आवश्यक है। छोटे लक्षणों को न टालें; आराम, दिनचर्या और समय पर जाँच को प्राथमिकता दें।',
      'இந்த ஆண்டு ஆரோக்கியத்தில் கவனம் தேவை. சிறிய அறிகுறிகளையும் புறக்கணிக்காதீர்கள்; ஓய்வு, ஒழுங்கு, உரிய நேரப் பரிசோதனைக்கு முன்னுரிமை தாருங்கள்.',
    ],
  },
  relationships: {
    high: [
      'Family and friendships grow warmer. Celebrations, reunions and shared decisions bring harmony at home.',
      'కుటుంబం, స్నేహాలు మరింత ఆత్మీయంగా మారతాయి. వేడుకలు, కలయికలు, కలసి తీసుకునే నిర్ణయాలు ఇంట్లో సామరస్యాన్ని ఇస్తాయి.',
      'परिवार और मित्रता में निकटता बढ़ेगी। उत्सव, मिलन और साझा निर्णय घर में सामंजस्य लाएँगे।',
      'குடும்பமும் நட்பும் மேலும் நெருக்கமாகும். விழாக்கள், சந்திப்புகள், சேர்ந்து எடுக்கும் முடிவுகள் வீட்டில் இணக்கத்தைத் தரும்.',
    ],
    mid: [
      'Relationships are mostly smooth, with a few misunderstandings. Listening first resolves most of them.',
      'బంధాలు చాలావరకు సాఫీగా ఉంటాయి, కొన్ని అపార్థాలు రావచ్చు. ముందు వినడం ద్వారా చాలావరకు పరిష్కారమవుతాయి.',
      'रिश्ते अधिकतर सहज रहेंगे, कुछ गलतफहमियाँ हो सकती हैं। पहले सुनने से ज़्यादातर सुलझ जाएँगी।',
      'உறவுகள் பெரும்பாலும் சுமுகமாக இருக்கும், சில தவறான புரிதல்கள் வரலாம். முதலில் கேட்பதால் பெரும்பாலானவை தீரும்.',
    ],
    low: [
      'Family matters call for patience. Avoid arguments in haste, and give loved ones time and clear words.',
      'కుటుంబ విషయాల్లో ఓర్పు అవసరం. తొందరపాటు వాదనలు వద్దు; ఆత్మీయులకు సమయం, స్పష్టమైన మాటలు ఇవ్వండి.',
      'पारिवारिक मामलों में धैर्य की आवश्यकता है। जल्दबाज़ी में बहस न करें और अपनों को समय व स्पष्ट शब्द दें।',
      'குடும்ப விஷயங்களில் பொறுமை தேவை. அவசர வாதங்களைத் தவிர்த்து, அன்புக்குரியவர்களுக்கு நேரமும் தெளிவான வார்த்தைகளும் கொடுங்கள்.',
    ],
  },
  love: {
    high: [
      'A warm and affectionate year for love. Bonds deepen through honest conversation, care and shared plans.',
      'ప్రేమకు ఆత్మీయమైన సంవత్సరం. నిజాయితీతో కూడిన మాటలు, శ్రద్ధ, కలసి వేసే ప్రణాళికల ద్వారా బంధం గాఢమవుతుంది.',
      'प्रेम के लिए आत्मीय और स्नेहपूर्ण वर्ष। ईमानदार बातचीत, देखभाल और साझा योजनाओं से रिश्ता गहरा होगा।',
      'காதலுக்கு அன்பான ஆண்டு. நேர்மையான உரையாடல், அக்கறை, சேர்ந்து போடும் திட்டங்களால் பந்தம் ஆழமாகும்.',
    ],
    mid: [
      'Love is steady, with some quiet phases. Small gestures and time together matter more than big promises.',
      'ప్రేమలో స్థిరత్వం ఉంటుంది, కొన్ని నిశ్శబ్ద దశలు ఉంటాయి. పెద్ద వాగ్దానాల కంటే చిన్న చర్యలు, కలసి గడిపే సమయం ముఖ్యం.',
      'प्रेम में स्थिरता रहेगी, कुछ शांत दौर भी आएँगे। बड़े वादों से अधिक छोटे इशारे और साथ बिताया समय मायने रखता है।',
      'காதலில் நிலைத்தன்மை இருக்கும், சில அமைதியான கட்டங்களும் வரும். பெரிய வாக்குறுதிகளைவிட சிறிய செயல்களும் சேர்ந்து செலவிடும் நேரமும் முக்கியம்.',
    ],
    low: [
      'Emotions run sensitive this year. Communicate calmly, avoid pressure in decisions, and let trust grow at its own pace.',
      'ఈ సంవత్సరం భావోద్వేగాలు సున్నితంగా ఉంటాయి. ప్రశాంతంగా మాట్లాడండి, నిర్ణయాల్లో ఒత్తిడి వద్దు, నమ్మకం తనంతట తానే పెరగనివ్వండి.',
      'इस वर्ष भावनाएँ संवेदनशील रहेंगी। शांति से संवाद करें, निर्णयों में दबाव न डालें और विश्वास को अपनी गति से बढ़ने दें।',
      'இந்த ஆண்டு உணர்வுகள் மென்மையாக இருக்கும். அமைதியாகப் பேசுங்கள், முடிவுகளில் அழுத்தம் வேண்டாம், நம்பிக்கை தானாக வளரட்டும்.',
    ],
  },
};

export const CAUTION: Record<OutlookCategory, Row> = {
  career: [
    'Avoid resigning, signing contracts or confronting seniors in haste.',
    'తొందరపడి రాజీనామా చేయడం, ఒప్పందాలపై సంతకం చేయడం, పై అధికారులతో ఘర్షణ పడటం మానండి.',
    'जल्दबाज़ी में इस्तीफ़ा देने, अनुबंध पर हस्ताक्षर करने या वरिष्ठों से टकराने से बचें।',
    'அவசரமாக ராஜினாமா செய்வது, ஒப்பந்தங்களில் கையெழுத்திடுவது, மேலதிகாரிகளுடன் மோதுவதைத் தவிர்க்குங்கள்.',
  ],
  finances: [
    'Do not stand guarantee for others or chase quick-profit schemes.',
    'ఇతరులకు హామీ ఉండకండి; త్వరిత లాభాల పథకాల వెంట పరుగెత్తకండి.',
    'दूसरों की जमानत न लें और जल्दी मुनाफ़े की योजनाओं के पीछे न भागें।',
    'பிறருக்கு உத்தரவாதம் தர வேண்டாம்; விரைவு லாபத் திட்டங்களை நாடாதீர்கள்.',
  ],
  health: [
    'Avoid skipping meals, late nights and self-medication.',
    'భోజనం మానడం, రాత్రి ఆలస్యంగా మేల్కొనడం, సొంత వైద్యం చేసుకోవడం మానండి.',
    'भोजन छोड़ने, देर रात जागने और स्वयं दवा लेने से बचें।',
    'உணவைத் தவிர்ப்பது, இரவு தாமதமாக விழிப்பது, சுயமருத்துவம் செய்வதைத் தவிர்க்குங்கள்.',
  ],
  relationships: [
    'Keep sharp words and old grievances out of family discussions.',
    'కుటుంబ చర్చల్లో కఠిన మాటలు, పాత మనస్తాపాలను తీసుకురాకండి.',
    'पारिवारिक चर्चाओं में कठोर शब्द और पुरानी शिकायतें न लाएँ।',
    'குடும்ப விவாதங்களில் கடுமையான சொற்களையும் பழைய மனக்கசப்புகளையும் கொண்டு வராதீர்கள்.',
  ],
  love: [
    'Avoid jealousy, secrecy and decisions taken only on strong emotion.',
    'అసూయ, దాపరికాలు, కేవలం తీవ్ర భావోద్వేగంతో తీసుకునే నిర్ణయాలు వద్దు.',
    'ईर्ष्या, छिपाव और केवल तीव्र भावना में लिए गए निर्णयों से बचें।',
    'பொறாமை, மறைப்பு, வெறும் தீவிர உணர்வில் எடுக்கும் முடிவுகளைத் தவிர்க்குங்கள்.',
  ],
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

export const MONTH_NOTE: Record<Rating, Row> = {
  5: [
    'An excellent month: move ahead with important plans.',
    'అద్భుతమైన నెల: ముఖ్యమైన ప్రణాళికలను ముందుకు తీసుకెళ్లండి.',
    'उत्तम महीना: महत्वपूर्ण योजनाओं को आगे बढ़ाएँ।',
    'மிகச் சிறந்த மாதம்: முக்கியமான திட்டங்களை முன்னெடுங்கள்.',
  ],
  4: [
    'A good month: results follow steady effort.',
    'మంచి నెల: స్థిరమైన కృషికి ఫలితం లభిస్తుంది.',
    'अच्छा महीना: स्थिर प्रयास का फल मिलेगा।',
    'நல்ல மாதம்: நிலையான முயற்சிக்குப் பலன் கிடைக்கும்.',
  ],
  3: [
    'A balanced month: keep routines and avoid overcommitting.',
    'సమతుల్య నెల: దినచర్యను కొనసాగించండి, ఎక్కువ బాధ్యతలు తీసుకోకండి.',
    'संतुलित महीना: दिनचर्या बनाए रखें और अधिक वचन न दें।',
    'சமநிலையான மாதம்: வழக்கத்தைத் தொடருங்கள், அதிகப் பொறுப்புகளை ஏற்காதீர்கள்.',
  ],
  2: [
    'A slower month: be patient and double-check important matters.',
    'నెమ్మదిగా సాగే నెల: ఓర్పుగా ఉండండి, ముఖ్య విషయాలను రెండుసార్లు చూసుకోండి.',
    'धीमा महीना: धैर्य रखें और महत्वपूर्ण बातों को दोबारा जाँचें।',
    'மெதுவான மாதம்: பொறுமையாக இருங்கள், முக்கிய விஷயங்களை இருமுறை சரிபார்க்குங்கள்.',
  ],
  1: [
    'A demanding month: avoid big decisions and protect your health.',
    'సవాలుతో కూడిన నెల: పెద్ద నిర్ణయాలు వద్దు, ఆరోగ్యాన్ని కాపాడుకోండి.',
    'चुनौतीपूर्ण महीना: बड़े निर्णय न लें और स्वास्थ्य का ध्यान रखें।',
    'சவாலான மாதம்: பெரிய முடிவுகளைத் தவிர்த்து, ஆரோக்கியத்தைக் காத்துக்கொள்ளுங்கள்.',
  ],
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
