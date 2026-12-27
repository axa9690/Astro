/** Per-planet remedies, lucky attributes and festival labels. [en, te, hi, ta]; AI-drafted, native review advised. */
import type { PlanetKey, Weekday } from '../types/report';
import type { Row } from './content';

export const REMEDY_WEEKDAY: Record<PlanetKey, Weekday> = {
  sun: 0, moon: 1, mars: 2, mercury: 3, jupiter: 4, venus: 5, saturn: 6, rahu: 6, ketu: 2,
};

export const REMEDY: Record<PlanetKey, Row> = {
  sun: [
    'Offer water to the rising Sun and recite the Aditya Hridayam. This strengthens the Sun.',
    'సూర్యోదయ సమయంలో సూర్యునికి అర్ఘ్యం ఇచ్చి ఆదిత్య హృదయం పఠించండి. ఇది సూర్యుని బలపరుస్తుంది.',
    'सूर्योदय पर सूर्य को अर्घ्य दें और आदित्य हृदयम् का पाठ करें। इससे सूर्य को बल मिलता है।',
    'சூரிய உதயத்தில் சூரியனுக்கு அர்க்கியம் அளித்து ஆதித்ய ஹிருதயம் படியுங்கள். இது சூரியனை வலுப்படுத்தும்.',
  ],
  moon: [
    'Worship Goddess Parvati or Shiva on Mondays and offer milk or white flowers. This calms the mind.',
    'సోమవారం పార్వతీదేవిని లేదా శివుని ఆరాధించి పాలు, తెల్ల పూలు సమర్పించండి. ఇది మనసుకు శాంతినిస్తుంది.',
    'सोमवार को देवी पार्वती या शिव की पूजा करें और दूध या सफेद फूल अर्पित करें। इससे मन शांत होता है।',
    'திங்கள்கிழமை பார்வதி தேவியையோ சிவனையோ வழிபட்டு பால், வெண்மலர் சமர்ப்பியுங்கள். இது மனதிற்கு அமைதி தரும்.',
  ],
  mars: [
    'Worship Lord Subrahmanya or Hanuman on Tuesdays and recite the Hanuman Chalisa. This strengthens Mars.',
    'మంగళవారం సుబ్రహ్మణ్య స్వామిని లేదా హనుమంతుని ఆరాధించి హనుమాన్ చాలీసా పఠించండి. ఇది కుజుని బలపరుస్తుంది.',
    'मंगलवार को भगवान सुब्रह्मण्य या हनुमान जी की पूजा करें और हनुमान चालीसा पढ़ें। इससे मंगल को बल मिलता है।',
    'செவ்வாய்க்கிழமை முருகனையோ அனுமனையோ வழிபட்டு ஹனுமான் சாலீசா படியுங்கள். இது செவ்வாயை வலுப்படுத்தும்.',
  ],
  mercury: [
    'Worship Lord Vishnu on Wednesdays, recite the Vishnu Sahasranamam and donate green gram. This supports Mercury.',
    'బుధవారం విష్ణుమూర్తిని ఆరాధించి విష్ణు సహస్రనామం పఠించండి, పెసలు దానం చేయండి. ఇది బుధుని బలపరుస్తుంది.',
    'बुधवार को भगवान विष्णु की पूजा करें, विष्णु सहस्रनाम पढ़ें और हरी मूँग दान करें। इससे बुध को बल मिलता है।',
    'புதன்கிழமை விஷ்ணுவை வழிபட்டு விஷ்ணு சகஸ்ரநாமம் படித்து, பச்சைப்பயறு தானம் செய்யுங்கள். இது புதனை வலுப்படுத்தும்.',
  ],
  jupiter: [
    'On Thursdays worship Dakshinamurthy or your Guru, and help a student or teacher. This strengthens Jupiter.',
    'గురువారం దక్షిణామూర్తిని లేదా మీ గురువును ఆరాధించి, ఒక విద్యార్థికి లేదా ఉపాధ్యాయునికి సహాయం చేయండి. ఇది గురుని బలపరుస్తుంది.',
    'गुरुवार को दक्षिणामूर्ति या अपने गुरु की पूजा करें और किसी विद्यार्थी या शिक्षक की सहायता करें। इससे गुरु को बल मिलता है।',
    'வியாழக்கிழமை தட்சிணாமூர்த்தியையோ உங்கள் குருவையோ வழிபட்டு, ஒரு மாணவருக்கோ ஆசிரியருக்கோ உதவுங்கள். இது குருவை வலுப்படுத்தும்.',
  ],
  venus: [
    'Worship Goddess Lakshmi on Fridays and offer white flowers. Keep your home clean and peaceful. This supports Venus.',
    'శుక్రవారం లక్ష్మీదేవిని ఆరాధించి తెల్ల పూలు సమర్పించండి; ఇంటిని శుభ్రంగా, ప్రశాంతంగా ఉంచండి. ఇది శుక్రుని బలపరుస్తుంది.',
    'शुक्रवार को देवी लक्ष्मी की पूजा करें और सफेद फूल चढ़ाएँ; घर को स्वच्छ और शांत रखें। इससे शुक्र को बल मिलता है।',
    'வெள்ளிக்கிழமை லட்சுமி தேவியை வழிபட்டு வெண்மலர் சமர்ப்பியுங்கள்; வீட்டைத் தூய்மையாகவும் அமைதியாகவும் வைத்திருங்கள். இது சுக்கிரனை வலுப்படுத்தும்.',
  ],
  saturn: [
    'On Saturdays light a sesame-oil lamp, recite Shani stotram and help the elderly or workers. This eases Saturn.',
    'శనివారం నువ్వుల నూనె దీపం వెలిగించి శని స్తోత్రం పఠించండి, పెద్దలకు, శ్రామికులకు సహాయం చేయండి. ఇది శని ప్రభావాన్ని తగ్గిస్తుంది.',
    'शनिवार को तिल के तेल का दीपक जलाएँ, शनि स्तोत्र पढ़ें और बुज़ुर्गों या श्रमिकों की सहायता करें। इससे शनि का प्रभाव सौम्य होता है।',
    'சனிக்கிழமை எள் எண்ணெய் தீபம் ஏற்றி சனி ஸ்தோத்திரம் படித்து, பெரியவர்களுக்கும் தொழிலாளர்களுக்கும் உதவுங்கள். இது சனியின் தாக்கத்தைக் குறைக்கும்.',
  ],
  rahu: [
    'On Saturdays worship Goddess Durga, recite the Durga Chalisa or Lalita Sahasranamam. This eases Rahu.',
    'శనివారం దుర్గాదేవిని ఆరాధించి దుర్గా చాలీసా లేదా లలితా సహస్రనామం పఠించండి. ఇది రాహు ప్రభావాన్ని తగ్గిస్తుంది.',
    'शनिवार को देवी दुर्गा की पूजा करें, दुर्गा चालीसा या ललिता सहस्रनाम पढ़ें। इससे राहु का प्रभाव सौम्य होता है।',
    'சனிக்கிழமை துர்கா தேவியை வழிபட்டு துர்கா சாலீசா அல்லது லலிதா சகஸ்ரநாமம் படியுங்கள். இது ராகுவின் தாக்கத்தைக் குறைக்கும்.',
  ],
  ketu: [
    'On Tuesdays worship Lord Ganesha, recite the Ganapati Atharvashirsha and feed a dog. This eases Ketu.',
    'మంగళవారం గణపతిని ఆరాధించి గణపతి అథర్వశీర్షం పఠించండి, కుక్కకు ఆహారం పెట్టండి. ఇది కేతు ప్రభావాన్ని తగ్గిస్తుంది.',
    'मंगलवार को भगवान गणेश की पूजा करें, गणपति अथर्वशीर्ष पढ़ें और कुत्ते को भोजन दें। इससे केतु का प्रभाव सौम्य होता है।',
    'செவ்வாய்க்கிழமை விநாயகரை வழிபட்டு கணபதி அதர்வசீர்ஷம் படித்து, நாய்க்கு உணவளியுங்கள். இது கேதுவின் தாக்கத்தைக் குறைக்கும்.',
  ],
};

export const LUCKY_NUMBER: Record<PlanetKey, number> = {
  sun: 1, moon: 2, jupiter: 3, rahu: 4, mercury: 5, venus: 6, ketu: 7, saturn: 8, mars: 9,
};

export const LUCKY_COLOR: Record<PlanetKey, { name: Row; hex: string }> = {
  sun: { name: ['Orange', 'నారింజ', 'नारंगी', 'ஆரஞ்சு'], hex: '#E07B1A' },
  moon: { name: ['White', 'తెలుపు', 'सफेद', 'வெள்ளை'], hex: '#EFE9DA' },
  mars: { name: ['Red', 'ఎరుపు', 'लाल', 'சிவப்பு'], hex: '#B5301F' },
  mercury: { name: ['Green', 'ఆకుపచ్చ', 'हरा', 'பச்சை'], hex: '#2E8B57' },
  jupiter: { name: ['Yellow', 'పసుపు', 'पीला', 'மஞ்சள்'], hex: '#E3A71C' },
  venus: { name: ['Pink', 'గులాబీ', 'गुलाबी', 'இளஞ்சிவப்பு'], hex: '#D96BA0' },
  saturn: { name: ['Blue', 'నీలం', 'नीला', 'நீலம்'], hex: '#2F4F9E' },
  rahu: { name: ['Smoky Grey', 'బూడిద', 'धूसर', 'சாம்பல்'], hex: '#7A7F87' },
  ketu: { name: ['Brown', 'గోధుమ', 'भूरा', 'பழுப்பு'], hex: '#8A5A3B' },
};

export const GEMSTONE: Record<PlanetKey, Row> = {
  sun: ['Ruby', 'కెంపు', 'माणिक्य', 'மாணிக்கம்'],
  moon: ['Pearl', 'ముత్యం', 'मोती', 'முத்து'],
  mars: ['Red Coral', 'పగడం', 'मूंगा', 'பவளம்'],
  mercury: ['Emerald', 'పచ్చ', 'पन्ना', 'மரகதம்'],
  jupiter: ['Yellow Sapphire', 'పుష్యరాగం', 'पुखराज', 'புஷ்பராகம்'],
  venus: ['Diamond or White Sapphire', 'వజ్రం లేదా తెల్ల నీలం', 'हीरा या सफेद नीलम', 'வைரம் அல்லது வெள்ளை நீலக்கல்'],
  saturn: ['Blue Sapphire', 'నీలం', 'नीलम', 'நீலம்'],
  rahu: ['Hessonite (Gomed)', 'గోమేధికం', 'गोमेद', 'கோமேதகம்'],
  ketu: ['Cat\'s Eye', 'వైడూర్యం', 'लहसुनिया', 'வைடூரியம்'],
};

export const DIRECTION: Record<PlanetKey, Row> = {
  sun: ['East', 'తూర్పు', 'पूर्व', 'கிழக்கு'],
  moon: ['North-West', 'వాయవ్యం', 'उत्तर-पश्चिम', 'வடமேற்கு'],
  mars: ['South', 'దక్షిణం', 'दक्षिण', 'தெற்கு'],
  mercury: ['North', 'ఉత్తరం', 'उत्तर', 'வடக்கு'],
  jupiter: ['North-East', 'ఈశాన్యం', 'उत्तर-पूर्व', 'வடகிழக்கு'],
  venus: ['South-East', 'ఆగ్నేయం', 'दक्षिण-पूर्व', 'தென்கிழக்கு'],
  saturn: ['West', 'పడమర', 'पश्चिम', 'மேற்கு'],
  rahu: ['South-West', 'నైరుతి', 'दक्षिण-पश्चिम', 'தென்மேற்கு'],
  ketu: ['South-West', 'నైరుతి', 'दक्षिण-पश्चिम', 'தென்மேற்கு'],
};

/** Festival rules: lunar month (Chaitra = 0), tithi 1–30, when to test the tithi. */
export interface FestivalRule {
  key: string;
  masa: number;
  tithi: number;
  at: 'sunrise' | 'day' | 'evening' | 'night';
  label: Row;
}
export const FESTIVALS: readonly FestivalRule[] = [
  { key: 'shivaratri', masa: 10, tithi: 29, at: 'night', label: ['Maha Shivaratri', 'మహా శివరాత్రి', 'महाशिवरात्रि', 'மகா சிவராத்திரி'] },
  { key: 'ugadi', masa: 0, tithi: 1, at: 'sunrise', label: ['Ugadi (Telugu New Year)', 'ఉగాది (తెలుగు నూతన సంవత్సరం)', 'उगादी (तेलुगु नववर्ष)', 'உகாதி (தெலுங்கு புத்தாண்டு)'] },
  { key: 'ramanavami', masa: 0, tithi: 9, at: 'day', label: ['Sri Rama Navami', 'శ్రీరామ నవమి', 'श्रीराम नवमी', 'ஸ்ரீ ராம நவமி'] },
  { key: 'akshaya', masa: 1, tithi: 3, at: 'sunrise', label: ['Akshaya Tritiya', 'అక్షయ తృతీయ', 'अक्षय तृतीया', 'அட்சய திருதியை'] },
  { key: 'gurupurnima', masa: 3, tithi: 15, at: 'sunrise', label: ['Guru Purnima', 'గురు పౌర్ణమి', 'गुरु पूर्णिमा', 'குரு பூர்ணிமா'] },
  { key: 'krishnashtami', masa: 4, tithi: 23, at: 'night', label: ['Sri Krishnashtami', 'శ్రీ కృష్ణాష్టమి', 'श्री कृष्ण जन्माष्टमी', 'ஸ்ரீ கிருஷ்ண ஜெயந்தி'] },
  { key: 'vinayaka', masa: 5, tithi: 4, at: 'day', label: ['Vinayaka Chavithi', 'వినాయక చవితి', 'गणेश चतुर्थी', 'விநாயகர் சதுர்த்தி'] },
  { key: 'dasara', masa: 6, tithi: 10, at: 'day', label: ['Vijayadashami (Dasara)', 'విజయదశమి (దసరా)', 'विजयादशमी (दशहरा)', 'விஜயதசமி (தசரா)'] },
  { key: 'deepavali', masa: 6, tithi: 30, at: 'evening', label: ['Deepavali', 'దీపావళి', 'दीपावली', 'தீபாவளி'] },
  { key: 'karthika', masa: 7, tithi: 15, at: 'evening', label: ['Karthika Pournami', 'కార్తీక పౌర్ణమి', 'कार्तिक पूर्णिमा', 'கார்த்திகை பௌர்ணமி'] },
  { key: 'vaikuntha', masa: 8, tithi: 11, at: 'sunrise', label: ['Vaikuntha Ekadashi', 'వైకుంఠ ఏకాదశి', 'वैकुंठ एकादशी', 'வைகுண்ட ஏகாதசி'] },
];
export const SANKRANTI_LABEL: Row = ['Makara Sankranti', 'మకర సంక్రాంతి', 'मकर संक्रांति', 'மகர சங்கராந்தி'];
