/** Name tables for the Panchangam limbs, as [en, te, hi, ta]. Drafted by AI: native review recommended. */
import type { LocalizedText } from '../types/report';

type Row = readonly [string, string, string, string];
const lt = ([en, te, hi, ta]: Row): LocalizedText => ({ en, te, hi, ta });

const SAMVATSARA: readonly Row[] = [
  ['Prabhava', 'ప్రభవ', 'प्रभव', 'பிரபவ'],
  ['Vibhava', 'విభవ', 'विभव', 'விபவ'],
  ['Shukla', 'శుక్ల', 'शुक्ल', 'சுக்ல'],
  ['Pramodoota', 'ప్రమోదూత', 'प्रमोदूत', 'பிரமோதூத'],
  ['Prajotpatti', 'ప్రజోత్పత్తి', 'प्रजोत्पत्ति', 'பிரஜோத்பத்தி'],
  ['Angirasa', 'అంగీరస', 'अंगिरा', 'ஆங்கீரச'],
  ['Shrimukha', 'శ్రీముఖ', 'श्रीमुख', 'ஸ்ரீமுக'],
  ['Bhava', 'భావ', 'भाव', 'பவ'],
  ['Yuva', 'యువ', 'युवा', 'யுவ'],
  ['Dhatu', 'ధాతు', 'धातु', 'தாது'],
  ['Ishvara', 'ఈశ్వర', 'ईश्वर', 'ஈஸ்வர'],
  ['Bahudhanya', 'బహుధాన్య', 'बहुधान्य', 'பகுதான்ய'],
  ['Pramathi', 'ప్రమాథి', 'प्रमाथी', 'பிரமாதி'],
  ['Vikrama', 'విక్రమ', 'विक्रम', 'விக்ரம'],
  ['Vrisha', 'వృష', 'वृष', 'விஷு'],
  ['Chitrabhanu', 'చిత్రభాను', 'चित्रभानु', 'சித்ரபானு'],
  ['Svabhanu', 'స్వభాను', 'स्वभानु', 'சுபானு'],
  ['Tarana', 'తారణ', 'तारण', 'தாரண'],
  ['Parthiva', 'పార్థివ', 'पार्थिव', 'பார்த்திப'],
  ['Vyaya', 'వ్యయ', 'व्यय', 'விய'],
  ['Sarvajit', 'సర్వజిత్తు', 'सर्वजित्', 'சர்வஜித்'],
  ['Sarvadhari', 'సర్వధారి', 'सर्वधारी', 'சர்வதாரி'],
  ['Virodhi', 'విరోధి', 'विरोधी', 'விரோதி'],
  ['Vikruti', 'వికృతి', 'विकृति', 'விக்ருதி'],
  ['Khara', 'ఖర', 'खर', 'கர'],
  ['Nandana', 'నందన', 'नंदन', 'நந்தன'],
  ['Vijaya', 'విజయ', 'विजय', 'விஜய'],
  ['Jaya', 'జయ', 'जय', 'ஜய'],
  ['Manmatha', 'మన్మథ', 'मन्मथ', 'மன்மத'],
  ['Durmukhi', 'దుర్ముఖి', 'दुर्मुखी', 'துர்முகி'],
  ['Hevilambi', 'హేవిళంబి', 'हेविलंबी', 'ஹேவிளம்பி'],
  ['Vilambi', 'విళంబి', 'विलंबी', 'விளம்பி'],
  ['Vikari', 'వికారి', 'विकारी', 'விகாரி'],
  ['Sharvari', 'శార్వరి', 'शार्वरी', 'சார்வரி'],
  ['Plava', 'ప్లవ', 'प्लव', 'பிலவ'],
  ['Shubhakrut', 'శుభకృత్తు', 'शुभकृत्', 'சுபகிருது'],
  ['Shobhakrut', 'శోభకృత్తు', 'शोभकृत्', 'சோபகிருது'],
  ['Krodhi', 'క్రోధి', 'क्रोधी', 'குரோதி'],
  ['Vishvavasu', 'విశ్వావసు', 'विश्वावसु', 'விசுவாவசு'],
  ['Parabhava', 'పరాభవ', 'पराभव', 'பராபவ'],
  ['Plavanga', 'ప్లవంగ', 'प्लवंग', 'பிலவங்க'],
  ['Keelaka', 'కీలక', 'कीलक', 'கீலக'],
  ['Saumya', 'సౌమ్య', 'सौम्य', 'சௌமிய'],
  ['Sadharana', 'సాధారణ', 'साधारण', 'சாதாரண'],
  ['Virodhikrut', 'విరోధికృత్తు', 'विरोधिकृत्', 'விரோதிகிருது'],
  ['Paridhavi', 'పరీధావి', 'परिधावी', 'பரிதாபி'],
  ['Pramadicha', 'ప్రమాదీచ', 'प्रमादी', 'பிரமாதீச'],
  ['Ananda', 'ఆనంద', 'आनंद', 'ஆனந்த'],
  ['Rakshasa', 'రాక్షస', 'राक्षस', 'ராட்சச'],
  ['Nala', 'నల', 'नल', 'நள'],
  ['Pingala', 'పింగళ', 'पिंगल', 'பிங்கள'],
  ['Kalayukti', 'కాళయుక్తి', 'कालयुक्ति', 'காளயுக்தி'],
  ['Siddharthi', 'సిద్ధార్థి', 'सिद्धार्थी', 'சித்தார்த்தி'],
  ['Raudri', 'రౌద్రి', 'रौद्री', 'ரௌத்திரி'],
  ['Durmati', 'దుర్మతి', 'दुर्मति', 'துன்மதி'],
  ['Dundubhi', 'దుందుభి', 'दुंदुभि', 'துந்துபி'],
  ['Rudhirodgari', 'రుధిరోద్గారి', 'रुधिरोद्गारी', 'ருத்ரோத்காரி'],
  ['Raktakshi', 'రక్తాక్షి', 'रक्ताक्षी', 'ரக்தாட்சி'],
  ['Krodhana', 'క్రోధన', 'क्रोधन', 'குரோதன'],
  ['Akshaya', 'అక్షయ', 'अक्षय', 'அட்சய'],
];

/** Telugu/Hindi cycle: Ugadi 1987 began Prabhava. `year` is the year the Ugadi (Chaitra Shukla 1) fell in. */
export const samvatsaraOf = (ugadiYear: number): LocalizedText => {
  const row = SAMVATSARA[(((ugadiYear - 1987) % 60) + 60) % 60];
  if (!row) throw new Error('samvatsara index');
  return lt(row);
};

const MASA: readonly Row[] = [
  ['Chaitra', 'చైత్రం', 'चैत्र', 'சித்திரை'],
  ['Vaishakha', 'వైశాఖం', 'वैशाख', 'வைகாசி'],
  ['Jyeshtha', 'జ్యేష్ఠం', 'ज्येष्ठ', 'ஆனி'],
  ['Ashadha', 'ఆషాఢం', 'आषाढ़', 'ஆஷாடம்'],
  ['Shravana', 'శ్రావణం', 'श्रावण', 'ஸ்ராவணம்'],
  ['Bhadrapada', 'భాద్రపదం', 'भाद्रपद', 'பாத்ரபதம்'],
  ['Ashwayuja', 'ఆశ్వయుజం', 'आश्विन', 'ஆஸ்வயுஜம்'],
  ['Kartika', 'కార్తీకం', 'कार्तिक', 'கார்த்திகை'],
  ['Margashira', 'మార్గశిరం', 'मार्गशीर्ष', 'மார்கழி'],
  ['Pushya', 'పుష్యం', 'पौष', 'புஷ்யம்'],
  ['Magha', 'మాఘం', 'माघ', 'மாசி'],
  ['Phalguna', 'ఫాల్గుణం', 'फाल्गुन', 'பங்குனி'],
];
export const masaName = (index: number): LocalizedText => {
  const row = MASA[((index % 12) + 12) % 12];
  if (!row) throw new Error('masa index');
  return lt(row);
};
/** Index of Chaitra-based masa for use by festival rules. */
export const MASA_INDEX = { chaitra: 0, shravana: 4, bhadrapada: 5, ashwayuja: 6, magha: 10 } as const;

export const PAKSHA: Record<'shukla' | 'krishna', LocalizedText> = {
  shukla: lt(['Waxing (Shukla)', 'శుక్ల', 'शुक्ल', 'சுக்ல']),
  krishna: lt(['Waning (Krishna)', 'కృష్ణ', 'कृष्ण', 'கிருஷ்ண']),
};

const TITHI: readonly Row[] = [
  ['Pratipada', 'పాడ్యమి', 'प्रतिपदा', 'பிரதமை'],
  ['Dwitiya', 'విదియ', 'द्वितीया', 'துவிதியை'],
  ['Tritiya', 'తదియ', 'तृतीया', 'திருதியை'],
  ['Chaturthi', 'చవితి', 'चतुर्थी', 'சதுர்த்தி'],
  ['Panchami', 'పంచమి', 'पंचमी', 'பஞ்சமி'],
  ['Shashthi', 'షష్ఠి', 'षष्ठी', 'சஷ்டி'],
  ['Saptami', 'సప్తమి', 'सप्तमी', 'சப்தமி'],
  ['Ashtami', 'అష్టమి', 'अष्टमी', 'அஷ்டமி'],
  ['Navami', 'నవమి', 'नवमी', 'நவமி'],
  ['Dashami', 'దశమి', 'दशमी', 'தசமி'],
  ['Ekadashi', 'ఏకాదశి', 'एकादशी', 'ஏகாதசி'],
  ['Dwadashi', 'ద్వాదశి', 'द्वादशी', 'துவாதசி'],
  ['Trayodashi', 'త్రయోదశి', 'त्रयोदशी', 'த்ரயோதசி'],
  ['Chaturdashi', 'చతుర్దశి', 'चतुर्दशी', 'சதுர்தசி'],
];
const PURNIMA: Row = ['Purnima', 'పౌర్ణమి', 'पूर्णिमा', 'பௌர்ணமி'];
const AMAVASYA: Row = ['Amavasya', 'అమావాస్య', 'अमावस्या', 'அமாவாசை'];

/** `n` = 1…30 (1–15 Shukla, 16–30 Krishna). */
export function tithiName(n: number): LocalizedText {
  if (n === 15) return lt(PURNIMA);
  if (n === 30) return lt(AMAVASYA);
  const row = TITHI[(n - 1) % 15];
  if (!row) throw new Error('tithi index');
  return lt(row);
}

const YOGA: readonly Row[] = [
  ['Vishkambha', 'విష్కంభ', 'विष्कम्भ', 'விஷ்கம்பம்'],
  ['Priti', 'ప్రీతి', 'प्रीति', 'ப்ரீதி'],
  ['Ayushman', 'ఆయుష్మాన్', 'आयुष्मान', 'ஆயுஷ்மான்'],
  ['Saubhagya', 'సౌభాగ్య', 'सौभाग्य', 'சௌபாக்யம்'],
  ['Shobhana', 'శోభన', 'शोभन', 'சோபனம்'],
  ['Atiganda', 'అతిగండ', 'अतिगण्ड', 'அதிகண்டம்'],
  ['Sukarma', 'సుకర్మ', 'सुकर्मा', 'சுகர்மம்'],
  ['Dhriti', 'ధృతి', 'धृति', 'திருதி'],
  ['Shula', 'శూల', 'शूल', 'சூலம்'],
  ['Ganda', 'గండ', 'गण्ड', 'கண்டம்'],
  ['Vriddhi', 'వృద్ధి', 'वृद्धि', 'விருத்தி'],
  ['Dhruva', 'ధ్రువ', 'ध्रुव', 'துருவம்'],
  ['Vyaghata', 'వ్యాఘాత', 'व्याघात', 'வியாகாதம்'],
  ['Harshana', 'హర్షణ', 'हर्षण', 'ஹர்ஷணம்'],
  ['Vajra', 'వజ్ర', 'वज्र', 'வஜ்ரம்'],
  ['Siddhi', 'సిద్ధి', 'सिद्धि', 'சித்தி'],
  ['Vyatipata', 'వ్యతీపాత', 'व्यतीपात', 'வியதீபாதம்'],
  ['Variyan', 'వరీయాన్', 'वरीयान', 'வரீயான்'],
  ['Parigha', 'పరిఘ', 'परिघ', 'பரிகம்'],
  ['Shiva', 'శివ', 'शिव', 'சிவம்'],
  ['Siddha', 'సిద్ధ', 'सिद्ध', 'சித்தம்'],
  ['Sadhya', 'సాధ్య', 'साध्य', 'சாத்தியம்'],
  ['Shubha', 'శుభ', 'शुभ', 'சுபம்'],
  ['Shukla', 'శుక్ల', 'शुक्ल', 'சுக்லம்'],
  ['Brahma', 'బ్రహ్మ', 'ब्रह्म', 'பிரம்ம'],
  ['Indra', 'ఐంద్ర', 'ऐन्द्र', 'ஐந்திரம்'],
  ['Vaidhriti', 'వైధృతి', 'वैधृति', 'வைதிருதி'],
];
export const yogaName = (index: number): LocalizedText => {
  const row = YOGA[index];
  if (!row) throw new Error('yoga index');
  return lt(row);
};

const KARANA_MOVABLE: readonly Row[] = [
  ['Bava', 'బవ', 'बव', 'பவம்'],
  ['Balava', 'బాలవ', 'बालव', 'பாலவம்'],
  ['Kaulava', 'కౌలవ', 'कौलव', 'கௌலவ'],
  ['Taitila', 'తైతుల', 'तैतिल', 'தைதுலம்'],
  ['Gara', 'గరజ', 'गर', 'கரசை'],
  ['Vanija', 'వణిజ', 'वणिज', 'வணிசை'],
  ['Vishti', 'భద్ర (విష్టి)', 'विष्टि (भद्रा)', 'விஷ்டி (பத்திரை)'],
];
const KARANA_FIXED: readonly Row[] = [
  ['Shakuni', 'శకుని', 'शकुनि', 'சகுனி'],
  ['Chatushpada', 'చతుష్పాద', 'चतुष्पाद', 'சதுஷ்பாதம்'],
  ['Naga', 'నాగవ', 'नाग', 'நாகவம்'],
  ['Kimstughna', 'కింస్తుఘ్న', 'किंस्तुघ्न', 'கிம்ஸ்துக்னம்'],
];
/** `k` = 1…60 half-tithi counted from Shukla Pratipada. */
export function karanaName(k: number): LocalizedText {
  const fixed = k === 58 ? 0 : k === 59 ? 1 : k === 60 ? 2 : k === 1 ? 3 : -1;
  const row = fixed >= 0 ? KARANA_FIXED[fixed] : KARANA_MOVABLE[(k - 2) % 7];
  if (!row) throw new Error('karana index');
  return lt(row);
}
