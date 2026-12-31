/**
 * All static (non-per-user) text. Each entry lists en / te / hi / ta side by side so a
 * missing translation is a compile error, not a blank in the PDF.
 *
 * NOTE: te / hi / ta strings were drafted by an AI. Have a native reader review
 * them before sending reports to customers.
 */
import type { Lang, LocalizedText, PlanetKey, SignKey } from './types/report';

const t = (en: string, te: string, hi: string, ta: string): LocalizedText => ({ en, te, hi, ta });

/** Product name, printed as written in every language (Latin letters). The logo files live in `src/assets` (PDF) and `src/site` (website). */
export const BRAND = 'Tara Astro Kundli';

/** BCP-47 locales used for date / weekday / month formatting via Intl. */
export const LOCALES: Record<Lang, string> = { en: 'en-IN', te: 'te-IN', hi: 'hi-IN', ta: 'ta-IN' };

// ───────────────────────── UI labels ─────────────────────────

/**
 * The business's disclaimer, word for word. It is shown in full on /terms, under the checkout button, in the delivery email and (all four
 * report languages) on page 7 of the PDF. Telugu, Hindi and Tamil PDFs carry the same four sentences (`DISCLAIMER_BODY`). Change it only
 * with the owner's say-so: `npm run check:disclaimer` compares every copy with the exact wording.
 */
export const DISCLAIMER_EN =
  'Disclaimer: Astrological guidance is an interpretation only and does not guarantee specific outcomes or results. Any health-related insights in this report are strictly astrological in nature and should not be taken as medical testing, diagnosis, or treatment advice. This report is not a substitute for professional medical, financial, or legal advice. Always consult qualified professionals before making major health, financial, or legal decisions.';
/** The same text without the "Disclaimer:" lead-in (the PDF box has "Disclaimer" as its title). */
const DISCLAIMER_EN_BODY = DISCLAIMER_EN.replace(/^Disclaimer:\s*/, '');

/**
 * The same four sentences in Telugu, Hindi and Tamil (without the lead-in word), as printed on page 7 of those PDFs. They are the
 * translations already used under the checkout button (`co.disclaimer` in `src/site/i18n/*.json`); `npm run check:disclaimer`
 * fails if the two copies drift apart. AI-drafted: a native reader should review them.
 */
export const DISCLAIMER_BODY: Record<'te' | 'hi' | 'ta', string> = {
  te: 'జ్యోతిష్య మార్గదర్శనం కేవలం ఒక వివరణ మాత్రమే; నిర్దిష్ట ఫలితాలకు హామీ ఇవ్వదు. ఈ నివేదికలోని ఆరోగ్య సంబంధిత విషయాలు పూర్తిగా జ్యోతిష్యపరమైనవే; వాటిని వైద్య పరీక్ష, నిర్ధారణ లేదా చికిత్స సలహాగా భావించకూడదు. ఈ నివేదిక వృత్తిపరమైన వైద్య, ఆర్థిక లేదా న్యాయ సలహాకు ప్రత్యామ్నాయం కాదు. ఆరోగ్యం, ఆర్థికం లేదా న్యాయపరమైన ముఖ్య నిర్ణయాలు తీసుకునే ముందు అర్హులైన నిపుణులను తప్పకుండా సంప్రదించండి.',
  hi: 'ज्योतिषीय मार्गदर्शन केवल एक व्याख्या है और किसी विशेष परिणाम की गारंटी नहीं देता। इस रिपोर्ट में स्वास्थ्य से जुड़ी बातें पूरी तरह ज्योतिषीय हैं; इन्हें चिकित्सीय जाँच, निदान या उपचार की सलाह न समझें। यह रिपोर्ट पेशेवर चिकित्सीय, वित्तीय या कानूनी सलाह का विकल्प नहीं है। स्वास्थ्य, वित्त या कानून से जुड़े बड़े निर्णय लेने से पहले हमेशा योग्य विशेषज्ञों से सलाह लें।',
  ta: 'ஜோதிட வழிகாட்டுதல் ஒரு விளக்கம் மட்டுமே; குறிப்பிட்ட பலன்களுக்கு உத்தரவாதம் அளிக்காது. இந்த அறிக்கையில் உள்ள உடல்நலம் தொடர்பான கருத்துகள் முழுக்க ஜோதிடம் சார்ந்தவை; அவற்றை மருத்துவப் பரிசோதனை, நோய் கண்டறிதல் அல்லது சிகிச்சை ஆலோசனையாகக் கருதக்கூடாது. இந்த அறிக்கை தொழில்முறை மருத்துவ, நிதி அல்லது சட்ட ஆலோசனைக்கு மாற்று அல்ல. உடல்நலம், நிதி அல்லது சட்டம் தொடர்பான முக்கிய முடிவுகளை எடுக்கும் முன் தகுதியுள்ள நிபுணர்களை எப்போதும் கலந்தாலோசியுங்கள்.',
};

const LABEL_TEXT = {
  reportTitle: t('2027 Panchangam Report', '2027 పంచాంగ ఫలితాల నివేదిక', '2027 पंचांग फल रिपोर्ट', '2027 பஞ்சாங்கப் பலன் அறிக்கை'),
  reportSubtitle: t(
    'Your personal Vedic forecast for the year',
    'మీ జాతకం ఆధారంగా సంవత్సర ఫలాలు',
    'आपकी कुंडली पर आधारित वार्षिक वैदिक फल',
    'உங்கள் ஜாதகத்தின் அடிப்படையிலான ஆண்டுப் பலன்கள்',
  ),
  preparedFor: t('Prepared for', 'తయారైనది', 'तैयार किया गया', 'தயாரிக்கப்பட்டது'),
  samvatsaraSuffix: t('Nama Samvatsaram', 'నామ సంవత్సరం', 'नाम संवत्सर', 'ஆண்டு'),
  ugadi: t('New Year', 'ఉగాది', 'उगादी', 'உகாதி'),
  rajaLine: t('King of the year: {planet}', 'సంవత్సర రాజు: {planet}', 'वर्ष के राजा: {planet}', 'ஆண்டின் ராஜா: {planet}'),
  yearTheme: t('Your 2027 theme', 'మీ 2027 సారాంశం', 'आपके 2027 का सार', 'உங்கள் 2027 சாரம்'),

  birthProfile: t('Birth Profile', 'జన్మ వివరాలు', 'जन्म विवरण', 'பிறப்பு விவரங்கள்'),
  dob: t('Date of birth', 'పుట్టిన తేదీ', 'जन्म तिथि', 'பிறந்த தேதி'),
  tob: t('Time of birth', 'పుట్టిన సమయం', 'जन्म समय', 'பிறந்த நேரம்'),
  pob: t('Place of birth', 'పుట్టిన ప్రదేశం', 'जन्म स्थान', 'பிறந்த இடம்'),
  coordinates: t('Coordinates', 'అక్షాంశ, రేఖాంశాలు', 'अक्षांश, देशांतर', 'அட்சரேகை, தீர்க்கரேகை'),
  gender: t('Gender', 'లింగం', 'लिंग', 'பாலினம்'),
  genderMale: t('Male', 'పురుషుడు', 'पुरुष', 'ஆண்'),
  genderFemale: t('Female', 'స్త్రీ', 'महिला', 'பெண்'),
  genderOther: t('Other', 'ఇతరులు', 'अन्य', 'மற்றவர்'),
  lagna: t('Zodiac sign (Lagna)', 'లగ్న రాశి', 'लग्न राशि', 'லக்ன ராசி'),
  lagnaShort: t('Zodiac sign', 'లగ్న రాశి', 'लग्न राशि', 'லக்ன ராசி'),
  rashi: t('Rashi (Moon sign)', 'రాశి (చంద్ర రాశి)', 'राशि (चंद्र राशि)', 'ராசி (சந்திர ராசி)'),
  nakshatra: t('Nakshatra', 'నక్షత్రం', 'नक्षत्र', 'நட்சத்திரம்'),
  /** Label of the Nakshatra tile in the Birth Panchangam grid (the profile card keeps "Nakshatra"). */
  birthStar: t('Birth Star', 'నక్షత్రం', 'नक्षत्र', 'நட்சத்திரம்'),
  pada: t('Pada', 'పాదం', 'चरण', 'பாதம்'),
  starLord: t('Star lord', 'నక్షత్రాధిపతి', 'नक्षत्र स्वामी', 'நட்சத்திர அதிபதி'),
  ayanamsa: t('Ayanamsa', 'అయనాంశ', 'अयनांश', 'அயனாம்சம்'),
  lahiri: t('Lahiri', 'లాహిరి', 'लाहिरी', 'லாஹிரி'),
  runningDasha: t('Running dasha', 'నడుస్తున్న దశ', 'वर्तमान दशा', 'நடப்பு தசை'),
  dashaLine: t(
    '{md} Mahadasha · {ad1} until {date}, then {ad2}',
    '{md} మహాదశ · {ad1} అంతర్దశ {date} వరకు, తరువాత {ad2}',
    '{md} महादशा · {ad1} अंतर्दशा {date} तक, फिर {ad2}',
    '{md} மகா தசை · {ad1} புத்தி {date} வரை, பின்னர் {ad2}',
  ),
  dashaLineSingle: t('{md} Mahadasha · {ad1}', '{md} మహాదశ · {ad1} అంతర్దశ', '{md} महादशा · {ad1} अंतर्दशा', '{md} மகா தசை · {ad1} புத்தி'),

  birthChart: t('Birth Chart (Rashi)', 'జన్మ కుండలి (రాశి చక్రం)', 'जन्म कुंडली (राशि चक्र)', 'ஜாதகக் கட்டம் (ராசி)'),
  southStyle: t('South Indian style', 'దక్షిణ భారత శైలి', 'दक्षिण भारतीय शैली', 'தென்னிந்திய முறை'),
  northStyle: t('North Indian style', 'ఉత్తర భారత శైలి', 'उत्तर भारतीय शैली', 'வட இந்திய முறை'),
  chartCenter: t('Rashi', 'రాశి', 'राशि', 'ராசி'),

  birthPanchangam: t('Birth Panchangam', 'జన్మ పంచాంగం', 'जन्म पंचांग', 'பிறப்பு பஞ்சாங்கம்'),
  samvatsara: t('Vedic Year', 'సంవత్సరం', 'संवत्सर', 'ஆண்டு'),
  masa: t('Lunar Month', 'మాసం', 'मास', 'மாதம்'),
  paksha: t('Lunar Fortnight', 'పక్షం', 'पक्ष', 'பட்சம்'),
  tithi: t('Lunar Day', 'తిథి', 'तिथि', 'திதி'),
  vara: t('Weekday', 'వారం', 'वार', 'கிழமை'),
  yoga: t('Sun-Moon Yoga', 'యోగం', 'योग', 'யோகம்'),
  karana: t('Half Lunar Day', 'కరణం', 'करण', 'கரணம்'),

  planetaryPositions: t('Planetary Positions (Nirayana)', 'గ్రహ స్థితులు (నిరయన)', 'ग्रह स्थिति (निरयन)', 'கிரக நிலைகள் (நிரயனம்)'),
  thPlanet: t('Planet', 'గ్రహం', 'ग्रह', 'கிரகம்'),
  thSign: t('Sign', 'రాశి', 'राशि', 'ராசி'),
  thDegree: t('Degree', 'అంశలు', 'अंश', 'டிகிரி'),
  thNakshatraPada: t('Nakshatra · Pada', 'నక్షత్రం · పాదం', 'नक्षत्र · चरण', 'நட்சத்திரம் · பாதம்'),
  thHouse: t('House', 'భావం', 'भाव', 'பாவம்'),
  thStatus: t('Status', 'స్థితి', 'स्थिति', 'நிலை'),
  retro: t('Retrograde', 'వక్రి', 'वक्री', 'வக்ரம்'),
  exalted: t('Exalted', 'ఉచ్చ', 'उच्च', 'உச்சம்'),
  own: t('Own sign', 'స్వక్షేత్రం', 'स्वराशि', 'ஆட்சி'),
  debilitated: t('Debilitated', 'నీచ', 'नीच', 'நீசம்'),

  transitOverview: t('2027 Transit Overview', '2027 గోచార ఫలాలు', '2027 गोचर अवलोकन', '2027 கோசார நிலவரம்'),
  thPeriod: t('Period', 'కాలం', 'अवधि', 'காலம்'),
  fromLagna: t('From Zodiac sign', 'లగ్న రాశి నుండి', 'लग्न राशि से', 'லக்ன ராசியிலிருந்து'),
  fromMoon: t('From Moon', 'చంద్రుని నుండి', 'चंद्र से', 'சந்திர பாவம்'),
  nodesLine: t(
    'Rahu: {rahu} · Ketu: {ketu} — all year, until {until}',
    'రాహువు: {rahu} · కేతువు: {ketu} — ఏడాది పొడవునా, {until} వరకు',
    'राहु: {rahu} · केतु: {ketu} — पूरे वर्ष, {until} तक',
    'ராகு: {rahu} · கேது: {ketu} — ஆண்டு முழுவதும், {until} வரை',
  ),
  transitNote: t(
    'Sign-change dates follow nirayana (Lahiri) calculations in IST and can differ by a day between almanacs.',
    'గ్రహ రాశి మార్పు తేదీలు నిరయన (లాహిరి) గణన ప్రకారం IST లో ఇవ్వబడ్డాయి; పంచాంగాన్ని బట్టి ఒక రోజు తేడా ఉండవచ్చు.',
    'ग्रह राशि-परिवर्तन की तिथियाँ निरयन (लाहिरी) गणना के अनुसार IST में हैं; पंचांग के अनुसार एक दिन का अंतर हो सकता है।',
    'கிரகப் பெயர்ச்சி தேதிகள் நிரயன (லாஹிரி) கணிப்பின்படி IST-இல் தரப்பட்டுள்ளன; பஞ்சாங்கத்தைப் பொறுத்து ஒரு நாள் வேறுபடலாம்.',
  ),

  career: t('Career', 'వృత్తి, ఉద్యోగం', 'करियर', 'தொழில்'),
  finances: t('Finances', 'ఆర్థిక స్థితి', 'आर्थिक स्थिति', 'நிதி நிலை'),
  health: t('Health', 'ఆరోగ్యం', 'स्वास्थ्य', 'ஆரோக்கியம்'),
  relationships: t('Relationships', 'బంధాలు, కుటుంబం', 'संबंध', 'உறவுகள்'),
  love: t(
    'Love, Romance & Intimacy',
    'ప్రేమ, దాంపత్య జీవితం',
    'प्रेम, रोमांस और दांपत्य जीवन',
    'காதல், இல்லற வாழ்வு',
  ),
  adultsNote: t('For readers aged 21 and over', '21 ఏళ్లు నిండిన వారికి మాత్రమే', '21 वर्ष या उससे अधिक आयु के पाठकों के लिए', '21 வயது நிரம்பியவர்களுக்கு மட்டும்'),

  yearAtGlance: t('2027 Rashi Phala', '2027 రాశి ఫలాలు', '2027 राशि फल', '2027 ராசி பலன்'),
  aadayam: t('Aadayam (income)', 'ఆదాయం', 'आय', 'வரவு'),
  vyayam: t('Vyayam (expense)', 'వ్యయం', 'व्यय', 'செலவு'),
  rajapujyam: t('Raja Pujyam (honour)', 'రాజపూజ్యం', 'राजपूज्य', 'ராஜபூஜ்யம்'),
  avamanam: t('Avamanam (disrespect)', 'అవమానం', 'अवमान', 'அவமானம்'),
  rashiLine: t('For {rashi} rashi', '{rashi} రాశి వారికి', '{rashi} राशि के लिए', '{rashi} ராசிக்கு'),

  monthStrip: t('2027 Month by Month', '2027 నెలవారీ ఫలితం', '2027 माह-दर-माह', '2027 மாதவாரி பலன்'),
  forYou: t('For you', 'మీ కోసం', 'आपके लिए', 'உங்களுக்காக'),
  keyMonthNote: t('Outlined: the month you asked about', 'గీత గీసిన నెల: మీరు అడిగినది', 'रेखांकित: आपका चुना हुआ महीना', 'கோடிட்டது: நீங்கள் கேட்ட மாதம்'),
  legendLow: t('Challenging', 'కఠినం', 'कठिन', 'சவால்'),
  legendHigh: t('Excellent', 'అద్భుతం', 'उत्तम', 'மிகச் சிறப்பு'),
  monthNotes: t('What each month brings', 'ప్రతి నెల ఏమి తెస్తుంది', 'हर महीना क्या लाता है', 'ஒவ்வொரு மாதமும் தருவது'),
  glanceTitle: t('Your 2027 at a glance', 'మీ 2027 ఒక్క చూపులో', 'आपका 2027 एक नज़र में', 'உங்கள் 2027 ஒரே பார்வையில்'),
  glanceNote: t('The months when each part of your life is strongest. Plan your biggest steps for these, and use the rest to prepare.', 'మీ జీవితంలోని ప్రతి భాగం అత్యంత బలంగా ఉండే నెలలు. మీ పెద్ద అడుగులను వీటికి ప్రణాళిక వేయండి, మిగిలిన నెలలను సిద్ధతకు వాడుకోండి.', 'आपके जीवन के हर हिस्से के सबसे मज़बूत महीने। अपने सबसे बड़े कदम इन्हीं के लिए तय करें और बाकी महीनों को तैयारी में लगाएँ।', 'உங்கள் வாழ்வின் ஒவ்வொரு பகுதியும் மிக வலுவாக இருக்கும் மாதங்கள். உங்கள் பெரிய அடிகளை இவற்றுக்குத் திட்டமிட்டு, மற்ற மாதங்களைத் தயாரிப்புக்குப் பயன்படுத்துங்கள்.'),
  glanceNone: t('Steady through the year', 'సంవత్సరమంతా స్థిరంగా', 'पूरे वर्ष स्थिर', 'ஆண்டு முழுவதும் நிலையானது'),
  bestMonths: t('Best months', 'అనుకూల నెలలు', 'अनुकूल महीने', 'நல்ல மாதங்கள்'),
  caution: t('Watch out', 'జాగ్రత్త', 'सावधानी', 'கவனம்'),
  scoreNote: t(
    'How to read the numbers: each month is scored from the houses Jupiter and Saturn occupy from your Moon sign, adjusted for Mars, Rahu, Ketu and your dasha. 4 or 5 is a good time to act, 1 or 2 a time for care, 3 a steady month.',
    'అంకెలను ఎలా చదవాలి: గురు, శని మీ చంద్ర రాశి నుండి ఉన్న భావాల ఆధారంగా, కుజ, రాహు, కేతు, దశలతో సర్దుబాటు చేసి ప్రతి నెలకు స్కోరు ఇచ్చాం. 4 లేదా 5 చర్యకు మంచి సమయం, 1 లేదా 2 జాగ్రత్త, 3 సాధారణ నెల.',
    'अंकों को कैसे पढ़ें: हर महीने का अंक आपकी चंद्र राशि से गुरु और शनि के भाव, और मंगल, राहु, केतु व दशा के समायोजन से तय होता है। 4 या 5 कदम उठाने का अच्छा समय, 1 या 2 सावधानी, 3 स्थिर महीना।',
    'எண்களை எப்படிப் படிப்பது: குரு, சனி உங்கள் சந்திர ராசியிலிருந்து இருக்கும் பாவங்கள், செவ்வாய், ராகு, கேது, தசை ஆகியவற்றால் சரிசெய்யப்பட்டு ஒவ்வொரு மாதமும் மதிப்பிடப்படுகிறது. 4 அல்லது 5 செயல்பட நல்ல நேரம், 1 அல்லது 2 கவனம், 3 சீரான மாதம்.',
  ),
  blockFoundation: t('What your birth chart shows', 'మీ జాతకం ఏం చెబుతోంది', 'आपकी जन्म कुंडली क्या दिखाती है', 'உங்கள் ஜாதகம் என்ன சொல்கிறது'),
  blockTiming: t('How 2027 plays out', '2027లో ఎలా సాగుతుంది', '2027 में क्या होगा', '2027-ல் எப்படி நடக்கும்'),
  blockGuidance: t('What to do about it', 'ఏం చేయాలి', 'आप क्या करें', 'என்ன செய்யலாம்'),
  reliefTitle: t('When it eases', 'ఉపశమనం ఎప్పుడు', 'राहत कब', 'நிவாரணம் எப்போது'),
  timelineTitle: t('The planets at work in 2027: cause, effect, timing', '2027లో గ్రహాల పని: కారణం, ఫలితం, సమయం', '2027 में ग्रहों का कार्य: कारण, प्रभाव, समय', '2027-இல் கிரகங்கள்: காரணம், விளைவு, நேரம்'),
  colPeriod: t('Period', 'కాలం', 'अवधि', 'காலம்'),
  colSaturn: t('Saturn (from Moon)', 'శని (చంద్రుని నుండి)', 'शनि (चंद्र से)', 'சனி (சந்திரனிலிருந்து)'),
  colJupiter: t('Jupiter (from Moon)', 'గురుడు (చంద్రుని నుండి)', 'गुरु (चंद्र से)', 'குரு (சந்திரனிலிருந்து)'),
  colEffect: t('Combined effect', 'కలిపి ఫలితం', 'संयुक्त प्रभाव', 'இணைந்த விளைவு'),
  nodesDashaTitle: t('Rahu, Ketu and your dasha', 'రాహు, కేతు, మీ దశ', 'राहु, केतु और आपकी दशा', 'ராகு, கேது, உங்கள் தசை'),
  deepTitle: t('Your Primary Question: Deep Dive', 'మీ ప్రధాన ప్రశ్న: లోతైన విశ్లేషణ', 'आपका मुख्य प्रश्न: विस्तृत विश्लेषण', 'உங்கள் முதன்மைக் கேள்வி: ஆழ்ந்த பார்வை'),
  deepAnswer: t('The short answer', 'సూటి సమాధానం', 'सीधा उत्तर', 'நேரடியான பதில்'),
  deepAct: t('Best time to act', 'చర్య తీసుకోవడానికి మంచి సమయం', 'कदम उठाने का अच्छा समय', 'செயல்பட நல்ல நேரம்'),
  deepPause: t('Pause and review', 'ఆగి సమీక్షించే సమయం', 'रुककर समीक्षा का समय', 'நிறுத்தி ஆராயும் நேரம்'),
  deepSteps: t('Three steps you can take', 'మీరు తీసుకోగల మూడు చర్యలు', 'आप ये तीन कदम उठा सकते हैं', 'நீங்கள் எடுக்கக்கூடிய மூன்று படிகள்'),

  remedies: t('Key Remedies', 'ముఖ్య పరిహారాలు', 'प्रमुख उपाय', 'முக்கிய பரிகாரங்கள்'),
  luckyDays: t(
    'Lucky Indicators & Favourable Days',
    'శుభ సూచనలు, శుభ వారాలు',
    'शुभ संकेत और शुभ वार',
    'சுப அடையாளங்கள், சுப கிழமைகள்',
  ),
  luckyWeekdays: t('Lucky weekdays', 'శుభ వారాలు', 'शुभ वार', 'சுப கிழமைகள்'),
  luckyNumbers: t('Lucky numbers', 'శుభ సంఖ్యలు', 'शुभ अंक', 'அதிர்ஷ்ட எண்கள்'),
  luckyColors: t('Lucky colours', 'శుభ రంగులు', 'शुभ रंग', 'அதிர்ஷ்ட நிறங்கள்'),
  gemstone: t('Gemstone', 'రత్నం', 'रत्न', 'ரத்தினம்'),
  direction: t('Direction', 'దిక్కు', 'दिशा', 'திசை'),
  auspiciousDates: t('Auspicious Dates (Muhurtham) 2027', '2027 శుభ ముహూర్త తేదీలు', '2027 के शुभ मुहूर्त', '2027 சுப முகூர்த்த நாட்கள்'),
  muhurthamWork: t('Starting new work', 'కొత్త పని ప్రారంభం', 'नया कार्य आरंभ', 'புதிய பணி தொடக்கம்'),
  muhurthamInvest: t('Money and big purchases', 'పెట్టుబడులు, పెద్ద కొనుగోళ్లు', 'निवेश और बड़ी खरीद', 'முதலீடு, பெரிய கொள்முதல்'),
  muhurthamTravel: t('Travel', 'ప్రయాణం', 'यात्रा', 'பயணம்'),
  muhurthamDecide: t('Big decisions', 'ముఖ్య నిర్ణయాలు, ఒప్పందాలు', 'बड़े निर्णय और समझौते', 'முக்கிய முடிவுகள், ஒப்பந்தங்கள்'),
  specialSarvartha: t('Sarvartha Siddhi', 'సర్వార్థ సిద్ధి', 'सर्वार्थ सिद्धि', 'சர்வார்த்த சித்தி'),
  specialGuruPushya: t('Guru Pushya', 'గురు పుష్య', 'गुरु पुष्य', 'குரு புஷ்யம்'),
  specialRaviPushya: t('Ravi Pushya', 'రవి పుష్య', 'रवि पुष्य', 'ரவி புஷ்யம்'),
  muhurthamNote: t(
    'Chosen from the Tithi (lunar day), Nakshatra (star) and Yoga at sunrise at your birth place, to suit your birth star and Moon sign. Please confirm the exact muhurtham time with a priest or a printed Panchangam.',
    'మీ జన్మ స్థలంలో సూర్యోదయ సమయంలోని తిథి, నక్షత్రం, యోగం ఆధారంగా, మీ జన్మ నక్షత్రం, చంద్ర రాశికి అనుకూలంగా ఎంచిన రోజులు. ఖచ్చితమైన ముహూర్త సమయాన్ని పురోహితుడు లేదా ముద్రిత పంచాంగంతో నిర్ధారించుకోండి.',
    'आपके जन्म स्थान पर सूर्योदय के समय की तिथि, नक्षत्र और योग से, आपके जन्म नक्षत्र और चंद्र राशि के अनुकूल चुने गए दिन। सटीक मुहूर्त का समय पुरोहित या छपे पंचांग से पक्का कर लें।',
    'உங்கள் பிறந்த இடத்தில் சூரிய உதய நேரத்தின் திதி, நட்சத்திரம், யோகம் ஆகியவற்றின் அடிப்படையில், உங்கள் ஜன்ம நட்சத்திரம், சந்திர ராசிக்கு ஏற்றவாறு தேர்ந்தெடுக்கப்பட்ட நாட்கள். துல்லியமான முகூர்த்த நேரத்தை புரோகிதர் அல்லது அச்சிட்ட பஞ்சாங்கத்தில் உறுதிசெய்யுங்கள்.',
  ),

  closingBlessing: t('Sarve Jana Sukhino Bavanthu', 'సర్వే జనాః సుఖినో భవంతు', 'सर्वे जनाः सुखिनो भवन्तु', 'ஸர்வே ஜனா: ஸுகினோ பவந்து'),

  disclaimerTitle: t('Disclaimer', 'నిరాకరణ', 'अस्वीकरण', 'பொறுப்புத் துறப்பு'),
  disclaimer: t(
    `This report is based on traditional Vedic (nirayana, Lahiri) calculations and the Telugu Panchangam for 2027. ${DISCLAIMER_EN_BODY}`,
    `ఈ నివేదిక సంప్రదాయ వైదిక (నిరయన, లాహిరి) గణనలు మరియు 2027 తెలుగు పంచాంగం ఆధారంగా రూపొందించబడింది. ${DISCLAIMER_BODY.te}`,
    `यह रिपोर्ट पारंपरिक वैदिक (निरयन, लाहिरी) गणनाओं और 2027 के तेलुगु पंचांग पर आधारित है। ${DISCLAIMER_BODY.hi}`,
    `இந்த அறிக்கை பாரம்பரிய வேத (நிரயன, லாஹிரி) கணிதங்கள் மற்றும் 2027 தெலுங்கு பஞ்சாங்கத்தை அடிப்படையாகக் கொண்டது. ${DISCLAIMER_BODY.ta}`,
  ),
  sampleNote: t('Sample chart for demonstration', 'ఇది నమూనా జాతకం (డెమో)', 'यह नमूना कुंडली (डेमो) है', 'இது மாதிரி ஜாதகம் (டெமோ)'),
} satisfies Record<string, LocalizedText>;

export type LabelKey = keyof typeof LABEL_TEXT;
export type Labels = Record<LabelKey, string>;

export function labelsFor(lang: Lang): Labels {
  const out = {} as Labels;
  for (const key of Object.keys(LABEL_TEXT) as LabelKey[]) out[key] = LABEL_TEXT[key][lang];
  return out;
}

/** Replace `{name}` placeholders. Unknown placeholders throw, so typos are caught. */
export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_m, key: string) => {
    const v = vars[key];
    if (v === undefined) throw new Error(`Missing template variable {${key}} in "${template}"`);
    return v;
  });
}

// ───────────────────────── Name tables ─────────────────────────

export const PLANET_NAMES: Record<PlanetKey, LocalizedText> = {
  sun: t('Sun', 'సూర్యుడు', 'सूर्य', 'சூரியன்'),
  moon: t('Moon', 'చంద్రుడు', 'चंद्र', 'சந்திரன்'),
  mars: t('Mars', 'కుజుడు', 'मंगल', 'செவ்வாய்'),
  mercury: t('Mercury', 'బుధుడు', 'बुध', 'புதன்'),
  jupiter: t('Jupiter', 'గురుడు', 'गुरु', 'குரு'),
  venus: t('Venus', 'శుక్రుడు', 'शुक्र', 'சுக்கிரன்'),
  saturn: t('Saturn', 'శని', 'शनि', 'சனி'),
  rahu: t('Rahu', 'రాహువు', 'राहु', 'ராகு'),
  ketu: t('Ketu', 'కేతువు', 'केतु', 'கேது'),
};

/** 1–3 character labels used inside chart cells and planet chips. */
export const PLANET_ABBR: Record<PlanetKey, LocalizedText> = {
  sun: t('Su', 'సూ', 'सू', 'சூ'),
  moon: t('Mo', 'చం', 'चं', 'சந்'),
  mars: t('Ma', 'కు', 'मं', 'செ'),
  mercury: t('Me', 'బు', 'बु', 'பு'),
  jupiter: t('Ju', 'గు', 'गु', 'கு'),
  venus: t('Ve', 'శు', 'शु', 'சு'),
  saturn: t('Sa', 'శ', 'श', 'சனி'),
  rahu: t('Ra', 'రా', 'रा', 'ரா'),
  ketu: t('Ke', 'కే', 'के', 'கே'),
};

export const LAGNA_ABBR: LocalizedText = t('Zod', 'లగ్న', 'लग्न', 'லக்');

export const PLANET_COLORS: Record<PlanetKey, string> = {
  sun: '#D9731A',
  moon: '#5F78A8',
  mars: '#B5301F',
  mercury: '#2E8B57',
  jupiter: '#B8860B',
  venus: '#B8467F',
  saturn: '#3B3A5C',
  rahu: '#5B4B8A',
  ketu: '#7B5A3A',
};

export const SIGN_NAMES: Record<SignKey, LocalizedText> = {
  mesha: t('Mesha', 'మేషం', 'मेष', 'மேஷம்'),
  vrishabha: t('Vrishabha', 'వృషభం', 'वृषभ', 'ரிஷபம்'),
  mithuna: t('Mithuna', 'మిథునం', 'मिथुन', 'மிதுனம்'),
  karka: t('Karka', 'కర్కాటకం', 'कर्क', 'கடகம்'),
  simha: t('Simha', 'సింహం', 'सिंह', 'சிம்மம்'),
  kanya: t('Kanya', 'కన్య', 'कन्या', 'கன்னி'),
  tula: t('Tula', 'తుల', 'तुला', 'துலாம்'),
  vrischika: t('Vrischika', 'వృశ్చికం', 'वृश्चिक', 'விருச்சிகம்'),
  dhanu: t('Dhanu', 'ధనుస్సు', 'धनु', 'தனுசு'),
  makara: t('Makara', 'మకరం', 'मकर', 'மகரம்'),
  kumbha: t('Kumbha', 'కుంభం', 'कुंभ', 'கும்பம்'),
  meena: t('Meena', 'మీనం', 'मीन', 'மீனம்'),
};

/** Added in brackets for English readers only. */
export const SIGN_WESTERN: Record<SignKey, string> = {
  mesha: 'Aries',
  vrishabha: 'Taurus',
  mithuna: 'Gemini',
  karka: 'Cancer',
  simha: 'Leo',
  kanya: 'Virgo',
  tula: 'Libra',
  vrischika: 'Scorpio',
  dhanu: 'Sagittarius',
  makara: 'Capricorn',
  kumbha: 'Aquarius',
  meena: 'Pisces',
};

/** Index 0 = Ashwini … 26 = Revati. */
export const NAKSHATRA_NAMES: readonly LocalizedText[] = [
  t('Ashwini', 'అశ్విని', 'अश्विनी', 'அஸ்வினி'),
  t('Bharani', 'భరణి', 'भरणी', 'பரணி'),
  t('Krittika', 'కృత్తిక', 'कृत्तिका', 'கிருத்திகை'),
  t('Rohini', 'రోహిణి', 'रोहिणी', 'ரோகிணி'),
  t('Mrigashira', 'మృగశిర', 'मृगशिरा', 'மிருகசீரிடம்'),
  t('Ardra', 'ఆర్ద్ర', 'आर्द्रा', 'திருவாதிரை'),
  t('Punarvasu', 'పునర్వసు', 'पुनर्वसु', 'புனர்பூசம்'),
  t('Pushya', 'పుష్యమి', 'पुष्य', 'பூசம்'),
  t('Ashlesha', 'ఆశ్లేష', 'आश्लेषा', 'ஆயில்யம்'),
  t('Magha', 'మఘ', 'मघा', 'மகம்'),
  t('Purva Phalguni', 'పూర్వ ఫల్గుణి', 'पूर्व फाल्गुनी', 'பூரம்'),
  t('Uttara Phalguni', 'ఉత్తర ఫల్గుణి', 'उत्तर फाल्गुनी', 'உத்திரம்'),
  t('Hasta', 'హస్త', 'हस्त', 'அஸ்தம்'),
  t('Chitra', 'చిత్ర', 'चित्रा', 'சித்திரை'),
  t('Swati', 'స్వాతి', 'स्वाति', 'சுவாதி'),
  t('Vishakha', 'విశాఖ', 'विशाखा', 'விசாகம்'),
  t('Anuradha', 'అనూరాధ', 'अनुराधा', 'அனுஷம்'),
  t('Jyeshtha', 'జ్యేష్ఠ', 'ज्येष्ठा', 'கேட்டை'),
  t('Mula', 'మూల', 'मूल', 'மூலம்'),
  t('Purva Ashadha', 'పూర్వాషాఢ', 'पूर्वाषाढ़ा', 'பூராடம்'),
  t('Uttara Ashadha', 'ఉత్తరాషాఢ', 'उत्तराषाढ़ा', 'உத்திராடம்'),
  t('Shravana', 'శ్రవణం', 'श्रवण', 'திருவோணம்'),
  t('Dhanishta', 'ధనిష్ఠ', 'धनिष्ठा', 'அவிட்டம்'),
  t('Shatabhisha', 'శతభిషం', 'शतभिषा', 'சதயம்'),
  t('Purva Bhadrapada', 'పూర్వాభాద్ర', 'पूर्व भाद्रपद', 'பூரட்டாதி'),
  t('Uttara Bhadrapada', 'ఉత్తరాభాద్ర', 'उत्तर भाद्रपद', 'உத்திரட்டாதி'),
  t('Revati', 'రేవతి', 'रेवती', 'ரேவதி'),
];

export const planetName = (p: PlanetKey, lang: Lang): string => PLANET_NAMES[p][lang];

/**
 * Fixed blessing shown at the top of page 1, identical in every language (always Devanagari).
 * Do not translate or reformat: this is sacred text supplied by the product owner.
 */
export const BLESSING = {
  gurubhyo: 'गुरुभ्यो नमः',
  slokaLines: ['श्रीमाता श्रीमहाराज्ञी श्रीमत्सिंहासनेश्वरी ।', 'चिदग्निकुण्डसम्भूता देवकार्यसमुद्यता'],
} as const;

export const OM = 'ॐ';

/** "Karka (Cancer)" for English when `western` is set; plain Vedic name otherwise. */
export function signLabel(sign: SignKey, lang: Lang, western = false): string {
  const name = SIGN_NAMES[sign][lang];
  return western && lang === 'en' ? `${name} (${SIGN_WESTERN[sign]})` : name;
}

// ───────────────────────── Date helpers (Intl) ─────────────────────────

const intl = (lang: Lang, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat(LOCALES[lang], { ...opts, timeZone: 'UTC' });

/** Some locales append a full stop to short names ("புத."). Remove it. */
const clean = (s: string): string => s.replace(/\.$/, '');

export const formatDate = (d: Date, lang: Lang, withYear = false): string =>
  intl(lang, { day: 'numeric', month: 'short', ...(withYear ? { year: 'numeric' } : {}) }).format(d);

export const formatLongDate = (d: Date, lang: Lang): string =>
  intl(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(d);

export const formatWeekdayShort = (d: Date, lang: Lang): string => clean(intl(lang, { weekday: 'short' }).format(d));

/** `weekday` 0 = Sunday. Uses a known Sunday (2023-01-01) as anchor. */
export const weekdayName = (weekday: number, lang: Lang, style: 'short' | 'long' = 'long'): string =>
  clean(intl(lang, { weekday: style }).format(new Date(Date.UTC(2023, 0, 1 + weekday))));

export const monthLongName = (month1to12: number, lang: Lang): string =>
  intl(lang, { month: 'long' }).format(new Date(Date.UTC(2027, month1to12 - 1, 1)));

export const monthName = (month1to12: number, lang: Lang): string =>
  clean(intl(lang, { month: 'short' }).format(new Date(Date.UTC(2027, month1to12 - 1, 1))));
