/* Languages for the reservation page: English (the source text), Nepali and Hindi.
 *
 * How it works
 *  - The English wording written in app/markup.ts and in lib/reservation.ts is the key.
 *  - RAW below maps each English text to [Nepali, Hindi].
 *  - Elements marked data-i18n in the markup are re-written when the language changes; t() does the same for text built in code.
 *  - Numbers are always written with Western digits (0-9) in every language, so dates, phone numbers and references never mix scripts.
 */

export type Lang = 'en' | 'ne' | 'hi';
export const LANGS: Lang[] = ['en', 'ne', 'hi'];
export const LANG_KEY = 'hhl-lang';
export const LANG_NAMES: Record<Lang, string> = { en: 'English', ne: 'नेपाली', hi: 'हिन्दी' };

/* [Nepali, Hindi] */
const RAW: Record<string, [string, string]> = {
  /* ---- header and contact ---- */
  'Online Guest': ['अनलाइन पाहुना', 'ऑनलाइन अतिथि'],
  'Reservation': ['आरक्षण', 'आरक्षण'],
  'Contact the hotel': ['होटलसँग सम्पर्क गर्नुहोस्', 'होटल से संपर्क करें'],
  'Call / WhatsApp': ['फोन / व्हाट्सएप', 'कॉल / व्हाट्सऐप'],
  'Second line': ['दोस्रो लाइन', 'दूसरी लाइन'],
  'Email us': ['हामीलाई इमेल गर्नुहोस्', 'हमें ईमेल करें'],
  'Start your reservation': ['आफ्नो आरक्षण सुरु गर्नुहोस्', 'अपना आरक्षण शुरू करें'],
  'Install this as an app': ['यसलाई एपका रूपमा इन्स्टल गर्नुहोस्', 'इसे ऐप के रूप में इंस्टॉल करें'],
  'On iPhone: tap <b>Share</b> → <b>Add to Home Screen</b>.': ['iPhone मा: <b>Share</b> (सेयर) → <b>Add to Home Screen</b> (होम स्क्रिनमा थप्नुहोस्) मा ट्याप गर्नुहोस्।', 'iPhone पर: <b>Share</b> (शेयर) → <b>Add to Home Screen</b> (होम स्क्रीन में जोड़ें) पर टैप करें।'],
  'Design by': ['डिजाइन:', 'डिज़ाइन:'],
  'Language': ['भाषा', 'भाषा'],
  'Language is locked while your reservation is being filled in. Tap “Start over” to choose another language.': ['आरक्षण भरिरहँदा भाषा परिवर्तन गर्न मिल्दैन। अर्को भाषा छान्न “फेरि सुरु गर्नुहोस्” मा ट्याप गर्नुहोस्।', 'आरक्षण भरते समय भाषा बदली नहीं जा सकती। दूसरी भाषा चुनने के लिए “फिर से शुरू करें” पर टैप करें।'],

  /* ---- panel ---- */
  'Start over': ['फेरि सुरु गर्नुहोस्', 'फिर से शुरू करें'],
  '<b>Reservation form</b> · takes about 2 minutes': ['<b>आरक्षण फारम</b> · करिब 2 मिनेट लाग्छ', '<b>आरक्षण फ़ॉर्म</b> · लगभग 2 मिनट लगते हैं'],
  "You're offline. You can still fill this in. We'll send it when you're back online.": ['तपाईं अफलाइन हुनुहुन्छ। तैपनि तपाईं यो फारम भर्न सक्नुहुन्छ। इन्टरनेट फर्कनासाथ हामी यसलाई पठाउनेछौं।', 'आप ऑफ़लाइन हैं। फिर भी आप यह फ़ॉर्म भर सकते हैं। इंटरनेट वापस आते ही हम इसे भेज देंगे।'],
  'Four quick steps. A PDF confirmation with your booking details is emailed to you automatically.': ['चार छिटा चरण। तपाईंको बुकिङ विवरणसहितको PDF पुष्टि स्वतः तपाईंको इमेलमा पठाइनेछ।', 'चार आसान चरण। आपके बुकिंग विवरण के साथ PDF पुष्टि अपने-आप आपके ईमेल पर भेज दी जाएगी।'],
  '<b>1</b>Stay': ['<b>1</b>बसाइ', '<b>1</b>ठहराव'],
  '<b>2</b>Arrival': ['<b>2</b>आगमन', '<b>2</b>आगमन'],
  '<b>3</b>You': ['<b>3</b>तपाईं', '<b>3</b>आप'],
  '<b>4</b>Confirm': ['<b>4</b>पुष्टि', '<b>4</b>पुष्टि'],
  'Step {n} of {total}': ['चरण {n} / {total}', 'चरण {n} / {total}'],
  '<span class="star">*</span> required · everything else is optional': ['<span class="star">*</span> अनिवार्य · बाँकी सबै ऐच्छिक', '<span class="star">*</span> अनिवार्य · बाकी सब वैकल्पिक'],

  /* ---- step 1 ---- */
  'Your stay': ['तपाईंको बसाइ', 'आपका ठहराव'],
  'When are you arriving and leaving?': ['तपाईं कहिले आउँदै र जाँदै हुनुहुन्छ?', 'आप कब आ रहे हैं और कब जा रहे हैं?'],
  'When do you <em>arrive</em>? <span class="star">*</span>': ['तपाईं कहिले <em>आइपुग्नुहुन्छ</em>? <span class="star">*</span>', 'आप कब <em>पहुँचेंगे</em>? <span class="star">*</span>'],
  'When do you <em>leave</em>? <span class="star">*</span>': ['तपाईं कहिले <em>प्रस्थान गर्नुहुन्छ</em>? <span class="star">*</span>', 'आप कब <em>रवाना होंगे</em>? <span class="star">*</span>'],
  'Day': ['मिति', 'तारीख़'],
  'Time': ['समय', 'समय'],
  'Today': ['आज', 'आज'],
  'Tomorrow': ['भोलि', 'कल'],
  '1 night': ['1 रात', '1 रात'],
  '2 nights': ['2 रात', '2 रातें'],
  '3 nights': ['3 रात', '3 रातें'],
  '1 week': ['1 हप्ता', '1 सप्ताह'],
  '{n} night': ['{n} रात', '{n} रात'],
  '{n} nights': ['{n} रात', '{n} रातें'],
  'Adults <span class="star">*</span>': ['वयस्क <span class="star">*</span>', 'वयस्क <span class="star">*</span>'],
  'Children <small>(under 12)</small>': ['बालबालिका <small>(12 वर्षमुनि)</small>', 'बच्चे <small>(12 वर्ष से कम)</small>'],
  'Rooms <span class="star">*</span>': ['कोठा <span class="star">*</span>', 'कमरे <span class="star">*</span>'],
  'Room type <span class="star">*</span>': ['कोठाको प्रकार <span class="star">*</span>', 'कमरे का प्रकार <span class="star">*</span>'],
  'Standard Room': ['स्ट्यान्डर्ड कोठा', 'स्टैंडर्ड कमरा'],
  'Comfortable, great value': ['आरामदायक र उत्कृष्ट मूल्य', 'आरामदायक और किफ़ायती'],
  'Single Room': ['सिंगल कोठा', 'सिंगल कमरा'],
  'Ideal for solo travellers': ['एक्लै यात्रा गर्नेका लागि उपयुक्त', 'अकेले यात्रा करने वालों के लिए उपयुक्त'],
  'Double Room': ['डबल कोठा', 'डबल कमरा'],
  'Ideal for couples or two guests': ['जोडी वा दुई पाहुनाका लागि उपयुक्त', 'जोड़ों या दो अतिथियों के लिए उपयुक्त'],
  'Deluxe Room': ['डिलक्स कोठा', 'डीलक्स कमरा'],
  'Deluxe Room with Private Bathroom': ['निजी बाथरूमसहितको डिलक्स कोठा', 'निजी बाथरूम वाला डीलक्स कमरा'],
  'With private attached bathroom': ['निजी एट्याच्ड बाथरूमसहित', 'निजी अटैच्ड बाथरूम सहित'],
  'For groups of 5 or more, we\'ll confirm the arrangement by phone.': ['5 वा सोभन्दा बढी जनाको समूहका लागि हामी फोनमार्फत व्यवस्था पुष्टि गर्नेछौं।', '5 या उससे अधिक लोगों के समूह के लिए हम फ़ोन पर व्यवस्था की पुष्टि करेंगे।'],
  "That's a lot of guests for the number of rooms. Consider adding a room.": ['कोठाको संख्याका लागि पाहुना धेरै भए। एउटा कोठा थप्ने विचार गर्नुहोस्।', 'कमरों की संख्या के हिसाब से अतिथि बहुत अधिक हैं। एक कमरा और जोड़ने पर विचार करें।'],

  /* ---- step 2 ---- */
  'Your arrival': ['तपाईंको आगमन', 'आपका आगमन'],
  'Help us welcome you the right way.': ['तपाईंलाई राम्ररी स्वागत गर्न हामीलाई सहयोग गर्नुहोस्।', 'सही ढंग से आपका स्वागत करने में हमारी सहायता करें।'],
  'Airport pickup <span class="star">*</span>': ['एयरपोर्ट पिकअप <span class="star">*</span>', 'एयरपोर्ट पिकअप <span class="star">*</span>'],
  'Airport pickup': ['एयरपोर्ट पिकअप', 'एयरपोर्ट पिकअप'],
  'Yes, please': ['हो, कृपया', 'हाँ, कृपया'],
  "Tribhuvan Int'l Airport": ['त्रिभुवन अन्तर्राष्ट्रिय विमानस्थल', 'त्रिभुवन अंतर्राष्ट्रीय हवाई अड्डा'],
  'No thanks': ['पर्दैन, धन्यवाद', 'नहीं, धन्यवाद'],
  "I'll arrange my own way": ['मेरो आफ्नै व्यवस्था छ', 'मेरी अपनी व्यवस्था है'],
  'Which airline? <span class="star">*</span>': ['कुन एयरलाइन? <span class="star">*</span>', 'कौन सी एयरलाइन? <span class="star">*</span>'],
  'Choose your airline': ['आफ्नो एयरलाइन छान्नुहोस्', 'अपनी एयरलाइन चुनें'],
  'Which airline are you flying with?': ['तपाईं कुन एयरलाइनमा उड्दै हुनुहुन्छ?', 'आप किस एयरलाइन से आ रहे हैं?'],
  'Nepal': ['नेपाल', 'नेपाल'],
  'Other airlines': ['अन्य एयरलाइन्स', 'अन्य एयरलाइंस'],
  'Nepal Airlines (RA)': ['नेपाल एयरलाइन्स (RA)', 'नेपाल एयरलाइंस (RA)'],
  'Buddha Air (U4)': ['बुद्ध एयर (U4)', 'बुद्ध एयर (U4)'],
  'Yeti Airlines (YT)': ['यति एयरलाइन्स (YT)', 'येति एयरलाइंस (YT)'],
  'Himalaya Airlines (H9)': ['हिमालया एयरलाइन्स (H9)', 'हिमालया एयरलाइंस (H9)'],
  'Shree Airlines (N9)': ['श्री एयरलाइन्स (N9)', 'श्री एयरलाइंस (N9)'],
  'Qatar Airways (QR)': ['कतार एयरवेज (QR)', 'क़तर एयरवेज़ (QR)'],
  'Emirates (EK)': ['एमिरेट्स (EK)', 'एमिरेट्स (EK)'],
  'flydubai (FZ)': ['फ्लाइदुबई (FZ)', 'फ़्लाईदुबई (FZ)'],
  'Air Arabia (G9)': ['एयर अरेबिया (G9)', 'एयर अरेबिया (G9)'],
  'Etihad Airways (EY)': ['इतिहाद एयरवेज (EY)', 'इत्तिहाद एयरवेज़ (EY)'],
  'Turkish Airlines (TK)': ['टर्किश एयरलाइन्स (TK)', 'टर्किश एयरलाइंस (TK)'],
  'Air India (AI)': ['एयर इन्डिया (AI)', 'एयर इंडिया (AI)'],
  'IndiGo (6E)': ['इन्डिगो (6E)', 'इंडिगो (6E)'],
  'SpiceJet (SG)': ['स्पाइसजेट (SG)', 'स्पाइसजेट (SG)'],
  'Thai Airways (TG)': ['थाई एयरवेज (TG)', 'थाई एयरवेज़ (TG)'],
  'Malaysia Airlines (MH)': ['मलेसिया एयरलाइन्स (MH)', 'मलेशिया एयरलाइंस (MH)'],
  'Singapore Airlines (SQ)': ['सिंगापुर एयरलाइन्स (SQ)', 'सिंगापुर एयरलाइंस (SQ)'],
  'Cathay Pacific (CX)': ['क्याथे प्यासिफिक (CX)', 'कैथे पैसिफ़िक (CX)'],
  'Korean Air (KE)': ['कोरियन एयर (KE)', 'कोरियन एयर (KE)'],
  'China Southern (CZ)': ['चाइना साउदर्न (CZ)', 'चाइना साउदर्न (CZ)'],
  'Air China (CA)': ['एयर चाइना (CA)', 'एयर चाइना (CA)'],
  'Biman Bangladesh (BG)': ['बिमान बंगलादेश (BG)', 'बिमान बांग्लादेश (BG)'],
  'My airline is not listed': ['मेरो एयरलाइन सूचीमा छैन', 'मेरी एयरलाइन सूची में नहीं है'],
  "Airline's 2 letters, e.g. QR": ['एयरलाइनका 2 अक्षर, जस्तै QR', 'एयरलाइन के 2 अक्षर, जैसे QR'],
  'Flight number <span class="star">*</span>': ['उडान नम्बर <span class="star">*</span>', 'फ़्लाइट नंबर <span class="star">*</span>'],
  'Flight number digits': ['उडान नम्बरका अंक', 'फ़्लाइट नंबर के अंक'],
  'Landing time <span class="star">*</span>': ['ल्यान्डिङ समय <span class="star">*</span>', 'लैंडिंग का समय <span class="star">*</span>'],
  'All of this is on your ticket. Not sure of the exact minute? Pick the nearest time.': ['यी सबै जानकारी तपाईंको टिकटमा हुन्छ। ठ्याक्कै मिनेट थाहा छैन? नजिकको समय छान्नुहोस्।', 'ये सब जानकारी आपके टिकट पर होती है। सटीक मिनट पता नहीं? सबसे नज़दीकी समय चुनें।'],
  'Arriving from <small>(optional)</small>': ['कहाँबाट आउँदै हुनुहुन्छ <small>(ऐच्छिक)</small>', 'कहाँ से आ रहे हैं <small>(वैकल्पिक)</small>'],
  'City / country': ['सहर / देश', 'शहर / देश'],
  'Purpose of stay <span class="star">*</span>': ['बसाइको उद्देश्य <span class="star">*</span>', 'ठहरने का उद्देश्य <span class="star">*</span>'],
  'Visa &amp; Immigration': ['भिसा तथा अध्यागमन', 'वीज़ा एवं आव्रजन'],
  'Visa and Immigration': ['भिसा तथा अध्यागमन', 'वीज़ा एवं आव्रजन'],
  'Tourism &amp; Leisure': ['पर्यटन तथा मनोरञ्जन', 'पर्यटन एवं अवकाश'],
  'Tourism and Leisure': ['पर्यटन तथा मनोरञ्जन', 'पर्यटन एवं अवकाश'],
  'Departing flight / Transit': ['प्रस्थान उडान / ट्रान्जिट', 'प्रस्थान फ़्लाइट / ट्रांज़िट'],
  'Departing Flight (Transit Stay)': ['प्रस्थान उडान (ट्रान्जिट बसाइ)', 'प्रस्थान फ़्लाइट (ट्रांज़िट ठहराव)'],
  'General stay (Locals)': ['सामान्य बसाइ (स्थानीय)', 'सामान्य ठहराव (स्थानीय निवासी)'],
  'General Stay (Locals)': ['सामान्य बसाइ (स्थानीय)', 'सामान्य ठहराव (स्थानीय निवासी)'],
  'Visiting family or a guest': ['परिवारका सदस्य वा पाहुना भेट्न', 'परिवार के सदस्य या अतिथि से मिलने'],
  'Visiting Family Members or Guest': ['परिवारका सदस्य वा पाहुना भेट्न', 'परिवार के सदस्य या अतिथि से मिलने'],
  "Guest's name <span class=\"star\">*</span>": ['पाहुनाको नाम <span class="star">*</span>', 'अतिथि का नाम <span class="star">*</span>'],
  'e.g. Ram Shah': ['जस्तै: राम शाह', 'जैसे: राम शाह'],
  'Room no. <span class="star">*</span>': ['कोठा नं. <span class="star">*</span>', 'कमरा नं. <span class="star">*</span>'],
  'e.g. 203': ['जस्तै: 203', 'जैसे: 203'],
  'Room': ['कोठा', 'कमरा'],
  'Special requests <small>(optional)</small>': ['विशेष अनुरोध <small>(ऐच्छिक)</small>', 'विशेष अनुरोध <small>(वैकल्पिक)</small>'],
  'Early check-in': ['चाँडो चेक-इन', 'जल्दी चेक-इन'],
  'Late check-out': ['ढिलो चेक-आउट', 'देर से चेक-आउट'],
  'Quiet room': ['शान्त कोठा', 'शांत कमरा'],
  'Extra bed': ['अतिरिक्त ओछ्यान', 'अतिरिक्त बिस्तर'],
  'Extra bed / bedding': ['अतिरिक्त ओछ्यान / ओढ्ने-ओछ्याउने', 'अतिरिक्त बिस्तर / बिछौना'],
  'Dietary needs': ['खानपानसम्बन्धी आवश्यकता', 'खान-पान संबंधी आवश्यकताएँ'],
  'Anything else we should know?': ['हामीले थप के जान्नुपर्छ?', 'क्या हमें कुछ और जानना चाहिए?'],

  /* ---- step 3 ---- */
  'About you': ['तपाईंको बारेमा', 'आपके बारे में'],
  'Used for your official reservation confirmation and guest registration.': ['तपाईंको आधिकारिक आरक्षण पुष्टि र पाहुना दर्ताका लागि प्रयोग गरिन्छ।', 'आपकी आधिकारिक आरक्षण पुष्टि और अतिथि पंजीकरण के लिए उपयोग किया जाता है।'],
  'Full name as on ID <span class="star">*</span>': ['परिचयपत्रमा भएअनुसारको पूरा नाम <span class="star">*</span>', 'पहचान पत्र के अनुसार पूरा नाम <span class="star">*</span>'],
  'Email address <span class="star">*</span>': ['इमेल ठेगाना <span class="star">*</span>', 'ईमेल पता <span class="star">*</span>'],
  'Your confirmation PDF is sent here.': ['तपाईंको पुष्टि PDF यहीँ पठाइनेछ।', 'आपकी पुष्टि PDF यहीं भेजी जाएगी।'],
  'Primary contact number <span class="star">*</span>': ['मुख्य सम्पर्क नम्बर <span class="star">*</span>', 'मुख्य संपर्क नंबर <span class="star">*</span>'],
  'This number is on WhatsApp': ['यो नम्बरमा व्हाट्सएप छ', 'इस नंबर पर व्हाट्सऐप है'],
  'Emergency contact number <span class="star">*</span>': ['आपतकालीन सम्पर्क नम्बर <span class="star">*</span>', 'आपातकालीन संपर्क नंबर <span class="star">*</span>'],
  'ID type <span class="star">*</span>': ['परिचयपत्रको प्रकार <span class="star">*</span>', 'पहचान पत्र का प्रकार <span class="star">*</span>'],
  'Select…': ['छान्नुहोस्…', 'चुनें…'],
  'Select your ID': ['आफ्नो परिचयपत्र छान्नुहोस्', 'अपना पहचान पत्र चुनें'],
  'Which ID will you use?': ['तपाईं कुन परिचयपत्र प्रयोग गर्नुहुन्छ?', 'आप कौन सा पहचान पत्र उपयोग करेंगे?'],
  'Passport': ['राहदानी (पासपोर्ट)', 'पासपोर्ट'],
  'National ID / Citizenship Card': ['राष्ट्रिय परिचयपत्र / नागरिकता प्रमाणपत्र', 'राष्ट्रीय पहचान पत्र / नागरिकता कार्ड'],
  'Driving Licence': ['सवारी चालक अनुमतिपत्र', 'ड्राइविंग लाइसेंस'],
  'Other Government ID': ['अन्य सरकारी परिचयपत्र', 'अन्य सरकारी पहचान पत्र'],
  'Passport or national ID number <span class="star">*</span>': ['राहदानी वा राष्ट्रिय परिचयपत्र नम्बर <span class="star">*</span>', 'पासपोर्ट या राष्ट्रीय पहचान पत्र संख्या <span class="star">*</span>'],
  'Nationality / country <span class="star">*</span>': ['राष्ट्रियता / देश <span class="star">*</span>', 'राष्ट्रीयता / देश <span class="star">*</span>'],
  'Which country are you from?': ['तपाईं कुन देशबाट हुनुहुन्छ?', 'आप किस देश से हैं?'],
  'Choose your country': ['आफ्नो देश छान्नुहोस्', 'अपना देश चुनें'],
  'Nepal visa expiry date <small>(optional, for foreign guests)</small>': ['नेपाल भिसा समाप्ति मिति <small>(ऐच्छिक, विदेशी पाहुनाका लागि)</small>', 'नेपाल वीज़ा समाप्ति तिथि <small>(वैकल्पिक, विदेशी अतिथियों के लिए)</small>'],
  'Passport or national ID photo <span class="star">*</span>': ['राहदानी वा राष्ट्रिय परिचयपत्रको फोटो <span class="star">*</span>', 'पासपोर्ट या राष्ट्रीय पहचान पत्र की फ़ोटो <span class="star">*</span>'],
  'Tap to take or choose a photo': ['फोटो खिच्न वा छान्न ट्याप गर्नुहोस्', 'फ़ोटो लेने या चुनने के लिए टैप करें'],
  'Clear photo of the photo page · JPG / PNG / HEIC': ['फोटो भएको पृष्ठको स्पष्ट तस्बिर · JPG / PNG / HEIC', 'फ़ोटो वाले पृष्ठ की स्पष्ट तस्वीर · JPG / PNG / HEIC'],
  'Replace': ['बदल्नुहोस्', 'बदलें'],
  'Preview of uploaded ID': ['अपलोड गरिएको परिचयपत्रको पूर्वावलोकन', 'अपलोड किए गए पहचान पत्र का पूर्वावलोकन'],
  '🔒 Used only to verify your identity for registration. Large photos are shrunk automatically.': ['🔒 दर्ताका लागि तपाईंको पहिचान प्रमाणित गर्न मात्र प्रयोग गरिन्छ। ठूला फोटो स्वतः सानो बनाइन्छ।', '🔒 केवल पंजीकरण के लिए आपकी पहचान सत्यापित करने हेतु उपयोग की जाती है। बड़ी फ़ोटो अपने-आप छोटी कर दी जाती हैं।'],

  /* ---- step 4 ---- */
  'Review &amp; confirm': ['समीक्षा र पुष्टि', 'समीक्षा और पुष्टि'],
  'Please check everything. Tap <b>Edit</b> to change anything.': ['कृपया सबै कुरा जाँच गर्नुहोस्। केही परिवर्तन गर्न <b>सम्पादन</b> मा ट्याप गर्नुहोस्।', 'कृपया सब कुछ जाँच लें। कुछ बदलने के लिए <b>संपादित करें</b> पर टैप करें।'],
  'I confirm that all information provided is correct. I understand that Hotel Hera Lodge will use these details to generate and email my official reservation confirmation PDF, and will store my ID photo securely for guest registration.': ['म पुष्टि गर्छु कि प्रदान गरिएका सबै जानकारी सही छन्। म बुझ्छु कि होटल हेरा लजले यी विवरण प्रयोग गरी मेरो आधिकारिक आरक्षण पुष्टिको PDF तयार पारेर इमेल गर्नेछ, र पाहुना दर्ताका लागि मेरो परिचयपत्रको फोटो सुरक्षित रूपमा राख्नेछ।', 'मैं पुष्टि करता/करती हूँ कि दी गई सभी जानकारी सही है। मैं समझता/समझती हूँ कि होटल हेरा लज इन विवरणों का उपयोग करके मेरी आधिकारिक आरक्षण पुष्टि की PDF तैयार कर ईमेल करेगा, और अतिथि पंजीकरण के लिए मेरे पहचान पत्र की फ़ोटो सुरक्षित रखेगा।'],
  '<b>Note:</b> Your reservation with us has been confirmed; however, the final availability of the room will be confirmed in person once you arrive at the Hotel.': ['<b>सूचना:</b> तपाईंको आरक्षण पुष्टि भएको छ; तर कोठाको अन्तिम उपलब्धता तपाईं होटलमा आइपुगेपछि प्रत्यक्ष रूपमा पुष्टि गरिनेछ।', '<b>सूचना:</b> आपका आरक्षण पुष्ट हो चुका है; हालाँकि कमरे की अंतिम उपलब्धता आपके होटल पहुँचने पर व्यक्तिगत रूप से पुष्ट की जाएगी।'],
  'I understand that the final availability of the room will be confirmed in person when I arrive at Hotel Hera Lodge.': ['म बुझ्छु कि होटल हेरा लजमा आइपुगेपछि कोठाको अन्तिम उपलब्धता प्रत्यक्ष रूपमा पुष्टि गरिनेछ।', 'मैं समझता/समझती हूँ कि होटल हेरा लज पहुँचने पर कमरे की अंतिम उपलब्धता व्यक्तिगत रूप से पुष्ट की जाएगी।'],
  'Back': ['पछाडि', 'पीछे'],
  'Continue': ['जारी राख्नुहोस्', 'आगे बढ़ें'],
  'Submit reservation': ['आरक्षण पठाउनुहोस्', 'आरक्षण जमा करें'],
  'Submitting…': ['पठाइँदैछ…', 'भेजा जा रहा है…'],
  'Reservation received!': ['आरक्षण प्राप्त भयो!', 'आरक्षण प्राप्त हुआ!'],
  'Add to calendar': ['पात्रोमा थप्नुहोस्', 'कैलेंडर में जोड़ें'],
  'Call the hotel': ['होटलमा फोन गर्नुहोस्', 'होटल को कॉल करें'],
  'New reservation': ['नयाँ आरक्षण', 'नया आरक्षण'],
  'Hotel Hera Lodge logo': ['होटल हेरा लजको लोगो', 'होटल हेरा लज का लोगो'],
  'Hotel Hera Lodge. Hotel and Lodging Services': ['होटल हेरा लज। होटल तथा आवास सेवा', 'होटल हेरा लज। होटल एवं आवास सेवाएँ'],
  'Progress': ['प्रगति', 'प्रगति'],
  'Fewer adults': ['वयस्क घटाउनुहोस्', 'वयस्क कम करें'],
  'More adults': ['वयस्क बढाउनुहोस्', 'वयस्क बढ़ाएँ'],
  'Fewer children': ['बालबालिका घटाउनुहोस्', 'बच्चे कम करें'],
  'More children': ['बालबालिका बढाउनुहोस्', 'बच्चे बढ़ाएँ'],
  'Fewer rooms': ['कोठा घटाउनुहोस्', 'कमरे कम करें'],
  'More rooms': ['कोठा बढाउनुहोस्', 'कमरे बढ़ाएँ'],

  /* ---- time pickers ---- */
  'Morning': ['बिहान', 'सुबह'],
  'Afternoon': ['दिउँसो', 'दोपहर'],
  'Evening': ['साँझ', 'शाम'],
  'Night': ['राति', 'रात'],
  'AM': ['पूर्वाह्न', 'पूर्वाह्न'],
  'PM': ['अपराह्न', 'अपराह्न'],
  'Choose time': ['समय छान्नुहोस्', 'समय चुनें'],
  'Choose a time': ['समय छान्नुहोस्', 'समय चुनें'],
  'What hour?': ['कति बजे?', 'कितने बजे?'],
  'what minute?': ['कति मिनेट?', 'कितने मिनट?'],
  'Close': ['बन्द गर्नुहोस्', 'बंद करें'],
  'What time do you arrive?': ['तपाईं कति बजे आइपुग्नुहुन्छ?', 'आप कितने बजे पहुँचेंगे?'],
  'What time do you leave?': ['तपाईं कति बजे प्रस्थान गर्नुहुन्छ?', 'आप कितने बजे रवाना होंगे?'],
  'What time does your flight land?': ['तपाईंको उडान कति बजे ल्यान्ड हुन्छ?', 'आपकी फ़्लाइट कितने बजे उतरेगी?'],
  'Type to search…': ['खोज्न टाइप गर्नुहोस्…', 'खोजने के लिए टाइप करें…'],
  'Search': ['खोज्नुहोस्', 'खोजें'],
  'Use “{q}”': ['“{q}” प्रयोग गर्नुहोस्', '“{q}” का उपयोग करें'],
  '(not in the list)': ['(सूचीमा छैन)', '(सूची में नहीं है)'],

  /* ---- messages under fields ---- */
  'Please pick the day you arrive.': ['कृपया आइपुग्ने मिति छान्नुहोस्।', 'कृपया पहुँचने की तारीख़ चुनें।'],
  'Please pick the time you arrive.': ['कृपया आइपुग्ने समय छान्नुहोस्।', 'कृपया पहुँचने का समय चुनें।'],
  'Please pick the day you leave.': ['कृपया प्रस्थान गर्ने मिति छान्नुहोस्।', 'कृपया रवाना होने की तारीख़ चुनें।'],
  'Please pick the time you leave.': ['कृपया प्रस्थान गर्ने समय छान्नुहोस्।', 'कृपया रवाना होने का समय चुनें।'],
  'Your leaving time must be after your arrival.': ['प्रस्थानको समय आगमनपछिको हुनुपर्छ।', 'रवाना होने का समय पहुँचने के समय के बाद का होना चाहिए।'],
  'Please pick a room type.': ['कृपया कोठाको प्रकार छान्नुहोस्।', 'कृपया कमरे का प्रकार चुनें।'],
  'Please choose whether you need airport pickup.': ['एयरपोर्ट पिकअप चाहिन्छ कि चाहिँदैन, कृपया छान्नुहोस्।', 'कृपया चुनें कि आपको एयरपोर्ट पिकअप चाहिए या नहीं।'],
  'Please pick your airline.': ['कृपया आफ्नो एयरलाइन छान्नुहोस्।', 'कृपया अपनी एयरलाइन चुनें।'],
  'Type the 2 letters of your airline, e.g. QR.': ['आफ्नो एयरलाइनका 2 अक्षर लेख्नुहोस्, जस्तै QR।', 'अपनी एयरलाइन के 2 अक्षर लिखें, जैसे QR।'],
  'Type the numbers on your ticket after the airline letters (1 to 4 digits, not starting with 0).': ['टिकटमा एयरलाइनका अक्षरपछि आउने नम्बर लेख्नुहोस् (1 देखि 4 अंक, 0 बाट सुरु नहुने)।', 'टिकट पर एयरलाइन के अक्षरों के बाद आने वाला नंबर लिखें (1 से 4 अंक, 0 से शुरू न होने वाला)।'],
  'Pick your landing time.': ['कृपया ल्यान्डिङ समय छान्नुहोस्।', 'कृपया लैंडिंग का समय चुनें।'],
  'Please select the purpose of your stay.': ['कृपया बसाइको उद्देश्य छान्नुहोस्।', 'कृपया ठहरने का उद्देश्य चुनें।'],
  'Enter the name of the guest you are visiting.': ['तपाईंले भेट्न आउनुभएको पाहुनाको नाम लेख्नुहोस्।', 'जिस अतिथि से मिलने आए हैं उनका नाम लिखें।'],
  'Enter their room number.': ['उहाँको कोठा नम्बर लेख्नुहोस्।', 'उनका कमरा नंबर लिखें।'],
  'Please enter your full name as on your ID.': ['कृपया परिचयपत्रमा भएअनुसार आफ्नो पूरा नाम लेख्नुहोस्।', 'कृपया पहचान पत्र के अनुसार अपना पूरा नाम लिखें।'],
  'Please enter your email address.': ['कृपया आफ्नो इमेल ठेगाना लेख्नुहोस्।', 'कृपया अपना ईमेल पता लिखें।'],
  "That email address doesn't look right.": ['यो इमेल ठेगाना सही देखिएन।', 'यह ईमेल पता सही नहीं लग रहा।'],
  'Enter a valid number, e.g. +977 98…': ['मान्य नम्बर लेख्नुहोस्, जस्तै +977 98…', 'मान्य नंबर लिखें, जैसे +977 98…'],
  'Enter a valid emergency number.': ['मान्य आपतकालीन नम्बर लेख्नुहोस्।', 'मान्य आपातकालीन नंबर लिखें।'],
  'Use a different number from your primary one.': ['मुख्य नम्बरभन्दा फरक नम्बर प्रयोग गर्नुहोस्।', 'मुख्य नंबर से अलग नंबर का उपयोग करें।'],
  'Select your ID type.': ['कृपया परिचयपत्रको प्रकार छान्नुहोस्।', 'कृपया पहचान पत्र का प्रकार चुनें।'],
  'Please enter your ID number.': ['कृपया आफ्नो परिचयपत्र नम्बर लेख्नुहोस्।', 'कृपया अपना पहचान पत्र नंबर लिखें।'],
  'Please enter your nationality.': ['कृपया आफ्नो राष्ट्रियता लेख्नुहोस्।', 'कृपया अपनी राष्ट्रीयता लिखें।'],
  'Please upload a clear photo of your ID.': ['कृपया आफ्नो परिचयपत्रको स्पष्ट फोटो अपलोड गर्नुहोस्।', 'कृपया अपने पहचान पत्र की स्पष्ट फ़ोटो अपलोड करें।'],
  'Please confirm to submit your reservation.': ['आरक्षण पठाउन कृपया पुष्टि गर्नुहोस्।', 'आरक्षण जमा करने के लिए कृपया पुष्टि करें।'],
  'Please tick this box to confirm you understand.': ['तपाईंले बुझ्नुभएको पुष्टि गर्न कृपया यो बाकसमा चिन्ह लगाउनुहोस्।', 'यह पुष्टि करने के लिए कि आप समझ गए हैं, कृपया इस बॉक्स पर निशान लगाएँ।'],
  'Please pick the day you arrive first.': ['कृपया पहिले आइपुग्ने मिति छान्नुहोस्।', 'कृपया पहले पहुँचने की तारीख़ चुनें।'],
  'Please choose an image file.': ['कृपया तस्बिर फाइल छान्नुहोस्।', 'कृपया एक छवि फ़ाइल चुनें।'],
  'That photo is still over {mb} MB. Please choose a smaller one.': ['त्यो फोटो अझै {mb} MB भन्दा ठूलो छ। कृपया सानो फोटो छान्नुहोस्।', 'वह फ़ोटो अब भी {mb} MB से बड़ी है। कृपया छोटी फ़ोटो चुनें।'],
  "We couldn't read that photo. Try a JPG or PNG.": ['हामीले त्यो फोटो पढ्न सकेनौं। JPG वा PNG प्रयोग गरेर हेर्नुहोस्।', 'हम वह फ़ोटो नहीं पढ़ सके। कृपया JPG या PNG आज़माएँ।'],
  'ready': ['तयार', 'तैयार'],

  /* ---- review summary ---- */
  'Stay': ['बसाइ', 'ठहराव'],
  'Arrival': ['आगमन', 'आगमन'],
  'Guest': ['पाहुना', 'अतिथि'],
  'Edit': ['सम्पादन', 'संपादित करें'],
  'Check-in': ['चेक-इन', 'चेक-इन'],
  'Check-out': ['चेक-आउट', 'चेक-आउट'],
  'Guests': ['पाहुना', 'अतिथि'],
  'Rooms': ['कोठा', 'कमरे'],
  'Room type': ['कोठाको प्रकार', 'कमरे का प्रकार'],
  'Flight': ['उडान', 'फ़्लाइट'],
  'Purpose': ['उद्देश्य', 'उद्देश्य'],
  'Visiting': ['भेट्न आएको', 'मिलने आए हैं'],
  'Arriving from': ['कहाँबाट आउँदै', 'कहाँ से आ रहे हैं'],
  'Requests': ['अनुरोध', 'अनुरोध'],
  'Name': ['नाम', 'नाम'],
  'Email': ['इमेल', 'ईमेल'],
  'Phone': ['फोन', 'फ़ोन'],
  'WhatsApp': ['व्हाट्सएप', 'व्हाट्सऐप'],
  'Emergency': ['आपतकालीन', 'आपातकालीन'],
  'ID': ['परिचयपत्र', 'पहचान पत्र'],
  'Nationality': ['राष्ट्रियता', 'राष्ट्रीयता'],
  'ID photo': ['परिचयपत्रको फोटो', 'पहचान पत्र की फ़ोटो'],
  'Attached ✓': ['संलग्न ✓', 'संलग्न ✓'],
  'Yes': ['हो', 'हाँ'],
  'No': ['होइन', 'नहीं'],
  '{n} adult': ['{n} वयस्क', '{n} वयस्क'],
  '{n} adults': ['{n} वयस्क', '{n} वयस्क'],
  '{n}+ adults': ['{n}+ वयस्क', '{n}+ वयस्क'],
  '{n} child': ['{n} बालबालिका', '{n} बच्चा'],
  '{n} children': ['{n} बालबालिका', '{n} बच्चे'],
  '{n} Guest': ['{n} पाहुना', '{n} अतिथि'],
  '{n} Guests': ['{n} पाहुना', '{n} अतिथि'],
  '5+ Guests': ['5+ पाहुना', '5+ अतिथि'],

  /* ---- sending, code box, success ---- */
  'Check your email': ['आफ्नो इमेल हेर्नुहोस्', 'अपना ईमेल देखें'],
  'Enter your email code': ['इमेलमा आएको कोड हाल्नुहोस्', 'ईमेल पर आया कोड दर्ज करें'],
  'We sent a 6-digit code to {email}. Type it here to finish your reservation. Check your spam folder if you can\'t see it.': ['हामीले {email} मा 6 अंकको कोड पठाएका छौं। आरक्षण पूरा गर्न यहाँ टाइप गर्नुहोस्। देख्नुभएन भने स्प्याम फोल्डर हेर्नुहोस्।', 'हमने {email} पर 6 अंकों का कोड भेजा है। आरक्षण पूरा करने के लिए इसे यहाँ टाइप करें। न दिखे तो स्पैम फ़ोल्डर देखें।'],
  '6-digit code': ['6 अंकको कोड', '6 अंकों का कोड'],
  'Verify and submit': ['प्रमाणित गरी पठाउनुहोस्', 'सत्यापित करें और जमा करें'],
  'Send a new code': ['नयाँ कोड पठाउनुहोस्', 'नया कोड भेजें'],
  'Cancel': ['रद्द गर्नुहोस्', 'रद्द करें'],
  'Please type the 6 digits from the email.': ['कृपया इमेलमा आएका 6 अंक टाइप गर्नुहोस्।', 'कृपया ईमेल में आए 6 अंक टाइप करें।'],
  'Sending a new code…': ['नयाँ कोड पठाइँदैछ…', 'नया कोड भेजा जा रहा है…'],
  'A new code is on its way.': ['नयाँ कोड पठाइँदैछ।', 'नया कोड भेजा जा रहा है।'],
  'We could not send a new code.': ['हामीले नयाँ कोड पठाउन सकेनौं।', 'हम नया कोड नहीं भेज सके।'],
  'We could not send the code.': ['हामीले कोड पठाउन सकेनौं।', 'हम कोड नहीं भेज सके।'],
  'The security check could not load. Please check your internet and try again.': ['सुरक्षा जाँच लोड हुन सकेन। कृपया इन्टरनेट जाँच गरी फेरि प्रयास गर्नुहोस्।', 'सुरक्षा जाँच लोड नहीं हो सकी। कृपया इंटरनेट जाँचें और फिर प्रयास करें।'],
  'The security check took too long. Please try again.': ['सुरक्षा जाँचमा धेरै समय लाग्यो। कृपया फेरि प्रयास गर्नुहोस्।', 'सुरक्षा जाँच में बहुत समय लगा। कृपया फिर प्रयास करें।'],
  'The security check did not pass. Please refresh the page and try again.': ['सुरक्षा जाँच सफल भएन। कृपया पेज रिफ्रेस गरी फेरि प्रयास गर्नुहोस्।', 'सुरक्षा जाँच सफल नहीं हुई। कृपया पेज रीफ़्रेश करके फिर प्रयास करें।'],
  'You are offline. Please reconnect to the internet: we email you a code to confirm your address before sending your reservation.': ['तपाईं अफलाइन हुनुहुन्छ। कृपया इन्टरनेट जोड्नुहोस्: आरक्षण पठाउनुअघि तपाईंको ठेगाना पुष्टि गर्न हामी इमेलमा कोड पठाउँछौं।', 'आप ऑफ़लाइन हैं। कृपया इंटरनेट से जुड़ें: आरक्षण भेजने से पहले आपका पता सत्यापित करने के लिए हम ईमेल पर एक कोड भेजते हैं।'],
  "We couldn't reach the booking service right now. Your details are saved on this device. Please try again in a moment, or call {phone}.": ['अहिले बुकिङ सेवासँग सम्पर्क हुन सकेन। तपाईंको विवरण यही उपकरणमा सुरक्षित छ। कृपया केही बेरमा फेरि प्रयास गर्नुहोस्, वा {phone} मा फोन गर्नुहोस्।', 'अभी बुकिंग सेवा से संपर्क नहीं हो सका। आपका विवरण इसी डिवाइस पर सुरक्षित है। कृपया थोड़ी देर बाद फिर प्रयास करें, या {phone} पर कॉल करें।'],
  'Something went wrong. Please try again.': ['केही गडबड भयो। कृपया फेरि प्रयास गर्नुहोस्।', 'कुछ गड़बड़ हो गई। कृपया फिर प्रयास करें।'],
  'Submission failed.': ['पठाउन सकिएन।', 'जमा नहीं हो सका।'],
  'We have your reservation. We could not send the confirmation email just now, so the hotel will contact you shortly. You can also call us.': ['हामीले तपाईंको आरक्षण पाएका छौं। पुष्टिको इमेल अहिले पठाउन सकिएन, त्यसैले होटलले छिट्टै तपाईंलाई सम्पर्क गर्नेछ। तपाईं हामीलाई फोन पनि गर्न सक्नुहुन्छ।', 'हमें आपका आरक्षण मिल गया है। पुष्टि का ईमेल अभी नहीं भेजा जा सका, इसलिए होटल जल्द ही आपसे संपर्क करेगा। आप हमें कॉल भी कर सकते हैं।'],
  "A confirmation PDF is on its way to {email}. Check your spam folder if you don't see it.": ['पुष्टिको PDF {email} मा पठाइँदैछ। नदेखिए स्प्याम फोल्डर हेर्नुहोस्।', 'पुष्टि की PDF {email} पर भेजी जा रही है। न दिखे तो स्पैम फ़ोल्डर देखें।'],
  'Booking confirmation no.': ['बुकिङ पुष्टि नम्बर', 'बुकिंग पुष्टि संख्या'],
  'Reservation reference no.': ['आरक्षण सन्दर्भ नम्बर', 'आरक्षण संदर्भ संख्या'],
  'Saved. Sending soon': ['सुरक्षित भयो। छिट्टै पठाइनेछ', 'सहेजा गया। जल्द भेजा जाएगा'],
  "You're offline, so we've stored your reservation safely on this device. It will be sent automatically as soon as you're back online. Keep this app installed.": ['तपाईं अफलाइन हुनुहुन्छ, त्यसैले हामीले तपाईंको आरक्षण यही उपकरणमा सुरक्षित राखेका छौं। इन्टरनेट फर्कनासाथ यो स्वतः पठाइनेछ। कृपया यो एप इन्स्टल गरिराख्नुहोस्।', 'आप ऑफ़लाइन हैं, इसलिए हमने आपका आरक्षण इसी डिवाइस पर सुरक्षित रख लिया है। इंटरनेट वापस आते ही यह अपने-आप भेज दिया जाएगा। कृपया यह ऐप इंस्टॉल रखें।'],
  'Offline reservation sent ✓ Ref {ref}': ['अफलाइन आरक्षण पठाइयो ✓ सन्दर्भ {ref}', 'ऑफ़लाइन आरक्षण भेज दिया गया ✓ संदर्भ {ref}'],
  'Start over?': ['फेरि सुरु गर्ने?', 'फिर से शुरू करें?'],
  'This clears everything you have typed so far, and you begin again from step 1.': ['यसले तपाईंले अहिलेसम्म लेखेको सबै मेटाउँछ, र तपाईं चरण 1 बाट फेरि सुरु गर्नुहुन्छ।', 'इससे अब तक आपने जो कुछ भी लिखा है वह मिट जाएगा, और आप चरण 1 से फिर शुरू करेंगे।'],
  'Yes, clear the form': ['हुन्छ, फारम खाली गर्नुहोस्', 'हाँ, फ़ॉर्म खाली करें'],
  'No, keep my answers': ['होइन, मेरा उत्तर राख्नुहोस्', 'नहीं, मेरे उत्तर रहने दें'],
  'Cleared. You can start again.': ['खाली गरियो। तपाईं फेरि सुरु गर्न सक्नुहुन्छ।', 'फ़ॉर्म खाली हो गया। आप फिर शुरू कर सकते हैं।'],
  'Welcome back. We restored your draft 👋': ['फेरि स्वागत छ। हामीले तपाईंको ड्राफ्ट फर्काइदियौं 👋', 'वापसी पर स्वागत है। हमने आपका ड्राफ़्ट वापस ला दिया है 👋'],
  'Stay at Hotel Hera Lodge': ['होटल हेरा लजमा बसाइ', 'होटल हेरा लज में ठहराव'],
  'Ref:': ['सन्दर्भ:', 'संदर्भ:'],
  'Call:': ['फोन:', 'कॉल:'],
  'Road No. 5, Tilganga, Kathmandu 44600, Nepal': ['रोड नं. 5, तिलगंगा, काठमाडौं 44600, नेपाल', 'रोड नं. 5, तिलगंगा, काठमांडू 44600, नेपाल'],

  /* ---- page title ---- */
  'Reserve Your Stay · Hotel Hera Lodge, Tilganga Kathmandu': ['आफ्नो बसाइ आरक्षण गर्नुहोस् · होटल हेरा लज, तिलगंगा काठमाडौं', 'अपना ठहराव आरक्षित करें · होटल हेरा लज, तिलगंगा काठमांडू'],
  'Reserve a room at Hotel Hera Lodge, Tilganga, Kathmandu near Tribhuvan International Airport. A PDF confirmation is emailed to you automatically.': ['त्रिभुवन अन्तर्राष्ट्रिय विमानस्थल नजिकै, तिलगंगा, काठमाडौंस्थित होटल हेरा लजमा कोठा आरक्षण गर्नुहोस्। PDF पुष्टि स्वतः तपाईंको इमेलमा पठाइन्छ।', 'त्रिभुवन अंतर्राष्ट्रीय हवाई अड्डे के पास, तिलगंगा, काठमांडू स्थित होटल हेरा लज में कमरा आरक्षित करें। PDF पुष्टि अपने-आप आपके ईमेल पर भेजी जाती है।'],
};

/* Countries: English name -> [Nepali, Hindi]. The list shown to the guest and the value stored both use the chosen language. */
const COUNTRY_RAW: Record<string, [string, string]> = {
  'Nepal': ['नेपाल', 'नेपाल'], 'India': ['भारत', 'भारत'], 'China': ['चीन', 'चीन'],
  'United States': ['संयुक्त राज्य अमेरिका', 'संयुक्त राज्य अमेरिका'], 'United Kingdom': ['संयुक्त अधिराज्य (बेलायत)', 'यूनाइटेड किंगडम (ब्रिटेन)'],
  'Australia': ['अस्ट्रेलिया', 'ऑस्ट्रेलिया'], 'Canada': ['क्यानडा', 'कनाडा'], 'Germany': ['जर्मनी', 'जर्मनी'], 'France': ['फ्रान्स', 'फ़्रांस'],
  'Italy': ['इटाली', 'इटली'], 'Spain': ['स्पेन', 'स्पेन'], 'Netherlands': ['नेदरल्यान्ड्स', 'नीदरलैंड'], 'Switzerland': ['स्विट्जरल्यान्ड', 'स्विट्ज़रलैंड'],
  'Austria': ['अस्ट्रिया', 'ऑस्ट्रिया'], 'Belgium': ['बेल्जियम', 'बेल्जियम'], 'Sweden': ['स्वीडेन', 'स्वीडन'], 'Norway': ['नर्वे', 'नॉर्वे'],
  'Denmark': ['डेनमार्क', 'डेनमार्क'], 'Finland': ['फिनल्यान्ड', 'फ़िनलैंड'], 'Ireland': ['आयरल्यान्ड', 'आयरलैंड'], 'Poland': ['पोल्यान्ड', 'पोलैंड'],
  'Czech Republic': ['चेक गणतन्त्र', 'चेक गणराज्य'], 'Russia': ['रूस', 'रूस'], 'Ukraine': ['युक्रेन', 'यूक्रेन'], 'Japan': ['जापान', 'जापान'],
  'South Korea': ['दक्षिण कोरिया', 'दक्षिण कोरिया'], 'Thailand': ['थाइल्यान्ड', 'थाईलैंड'], 'Malaysia': ['मलेसिया', 'मलेशिया'], 'Singapore': ['सिंगापुर', 'सिंगापुर'],
  'Indonesia': ['इन्डोनेसिया', 'इंडोनेशिया'], 'Philippines': ['फिलिपिन्स', 'फ़िलीपींस'], 'Vietnam': ['भियतनाम', 'वियतनाम'], 'Sri Lanka': ['श्रीलङ्का', 'श्रीलंका'],
  'Bangladesh': ['बंगलादेश', 'बांग्लादेश'], 'Bhutan': ['भुटान', 'भूटान'], 'Pakistan': ['पाकिस्तान', 'पाकिस्तान'], 'Afghanistan': ['अफगानिस्तान', 'अफ़ग़ानिस्तान'],
  'Maldives': ['माल्दिभ्स', 'मालदीव'], 'United Arab Emirates': ['संयुक्त अरब इमिरेट्स', 'संयुक्त अरब अमीरात'], 'Qatar': ['कतार', 'क़तर'],
  'Saudi Arabia': ['साउदी अरब', 'सऊदी अरब'], 'Kuwait': ['कुवेत', 'कुवैत'], 'Oman': ['ओमान', 'ओमान'], 'Bahrain': ['बहराइन', 'बहरीन'], 'Israel': ['इजरायल', 'इज़राइल'],
  'Turkey': ['टर्की', 'तुर्की'], 'Iran': ['इरान', 'ईरान'], 'Iraq': ['इराक', 'इराक़'], 'Egypt': ['इजिप्ट', 'मिस्र'], 'South Africa': ['दक्षिण अफ्रिका', 'दक्षिण अफ़्रीका'],
  'Kenya': ['केन्या', 'केन्या'], 'Nigeria': ['नाइजेरिया', 'नाइजीरिया'], 'Ethiopia': ['इथियोपिया', 'इथियोपिया'], 'Ghana': ['घाना', 'घाना'], 'Brazil': ['ब्राजिल', 'ब्राज़ील'],
  'Argentina': ['अर्जेन्टिना', 'अर्जेंटीना'], 'Chile': ['चिली', 'चिली'], 'Colombia': ['कोलम्बिया', 'कोलंबिया'], 'Mexico': ['मेक्सिको', 'मेक्सिको'], 'Peru': ['पेरु', 'पेरू'],
  'New Zealand': ['न्युजिल्यान्ड', 'न्यूज़ीलैंड'], 'Portugal': ['पोर्चुगल', 'पुर्तगाल'], 'Greece': ['ग्रिस', 'ग्रीस'], 'Hungary': ['हंगेरी', 'हंगरी'],
  'Romania': ['रोमानिया', 'रोमानिया'], 'Bulgaria': ['बुल्गेरिया', 'बुल्गारिया'], 'Croatia': ['क्रोएसिया', 'क्रोएशिया'], 'Serbia': ['सर्बिया', 'सर्बिया'],
  'Slovakia': ['स्लोभाकिया', 'स्लोवाकिया'], 'Slovenia': ['स्लोभेनिया', 'स्लोवेनिया'], 'Estonia': ['इस्टोनिया', 'एस्टोनिया'], 'Latvia': ['लाटभिया', 'लातविया'],
  'Lithuania': ['लिथुआनिया', 'लिथुआनिया'], 'Iceland': ['आइसल्यान्ड', 'आइसलैंड'], 'Luxembourg': ['लक्जमबर्ग', 'लक्ज़मबर्ग'], 'Hong Kong': ['हङकङ', 'हांगकांग'],
  'Taiwan': ['ताइवान', 'ताइवान'], 'Mongolia': ['मङ्गोलिया', 'मंगोलिया'], 'Myanmar': ['म्यानमार', 'म्यांमार'], 'Cambodia': ['कम्बोडिया', 'कंबोडिया'], 'Laos': ['लाओस', 'लाओस'],
  'Kazakhstan': ['काजकिस्तान', 'कज़ाख़स्तान'], 'Uzbekistan': ['उज्बेकिस्तान', 'उज़्बेकिस्तान'], 'Tibet': ['तिब्बत', 'तिब्बत'], 'Jordan': ['जोर्डन', 'जॉर्डन'],
  'Lebanon': ['लेबनान', 'लेबनान'], 'Morocco': ['मोरक्को', 'मोरक्को'], 'Tunisia': ['टुनिसिया', 'ट्यूनीशिया'], 'Tanzania': ['तान्जानिया', 'तंज़ानिया'],
  'Uganda': ['युगान्डा', 'युगांडा'], 'Zimbabwe': ['जिम्बाब्वे', 'ज़िम्बाब्वे'], 'Cuba': ['क्युबा', 'क्यूबा'], 'Venezuela': ['भेनेजुएला', 'वेनेज़ुएला'],
  'Ecuador': ['इक्वेडर', 'इक्वाडोर'], 'Bolivia': ['बोलिभिया', 'बोलीविया'], 'Uruguay': ['उरुग्वे', 'उरुग्वे'], 'Paraguay': ['प्याराग्वे', 'पराग्वे'],
  'Costa Rica': ['कोस्टा रिका', 'कोस्टा रिका'], 'Panama': ['पानामा', 'पनामा'], 'Jamaica': ['जमैका', 'जमैका'],
};
export const COUNTRIES: string[] = Object.keys(COUNTRY_RAW);

/* ---------------- lookup ---------------- */
const norm = (s: string) => s.replace(/\s+/g, ' ').trim();
const DICT = new Map<string, [string, string]>();
Object.entries(RAW).forEach(([k, v]) => { DICT.set(norm(k), v); if (k.includes('&amp;')) DICT.set(norm(k.replace(/&amp;/g, '&')), v); });
Object.entries(COUNTRY_RAW).forEach(([k, v]) => { if (!DICT.has(k)) DICT.set(k, v); });

let lang: Lang = 'en';
export const getLang = (): Lang => lang;
export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'ne' || v === 'hi';

function fill(s: string, vars?: Record<string, string | number>) {
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}
/** Translate an English text (with optional {placeholders}) into the current language. Unknown text is returned unchanged. */
export function t(key: string, vars?: Record<string, string | number>): string {
  if (lang === 'en') return fill(key, vars);
  const hit = DICT.get(norm(key));
  return fill(hit ? hit[lang === 'ne' ? 0 : 1] : key, vars);
}
/** Same as t(), but for a fixed language (used for text that must not follow the page, e.g. English-only labels). */
export function tIn(l: Lang, key: string, vars?: Record<string, string | number>): string {
  if (l === 'en') return fill(key, vars);
  const hit = DICT.get(norm(key));
  return fill(hit ? hit[l === 'ne' ? 0 : 1] : key, vars);
}
/** The English original of a text that may have been translated (or the text itself). */
export function toEnglish(text: string): string {
  const x = norm(text);
  for (const [k, v] of DICT) if (v[0] === x || v[1] === x) return k;
  return text;
}

/* ---------------- numbers and dates ---------------- */
const DEV = '०१२३४५६७८९';
export const latinDigits = (s: string) => String(s ?? '').replace(/[०-९]/g, (d) => String(DEV.indexOf(d)));

const MONTHS: Record<Lang, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ne: ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
};
const DAYS: Record<Lang, string[]> = { // Sunday first
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  ne: ['आइतबार', 'सोमबार', 'मङ्गलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
};
/** "Tue, 8 Dec 2026" in the chosen language (Western digits). */
export function fmtDay(d: Date, l: Lang = lang, weekday = true): string {
  return (weekday ? DAYS[l][d.getDay()] + ', ' : '') + d.getDate() + ' ' + MONTHS[l][d.getMonth()] + ' ' + d.getFullYear();
}
/** "2:30 PM" (or पूर्वाह्न / अपराह्न) */
export function fmtTime(h: number, m: number, l: Lang = lang): string {
  return (h % 12 || 12) + ':' + String(m).padStart(2, '0') + ' ' + tIn(l, h < 12 ? 'AM' : 'PM');
}
export function fmtDayTime(d: Date, l: Lang = lang): string { return fmtDay(d, l) + ', ' + fmtTime(d.getHours(), d.getMinutes(), l); }

/* ---------------- page ---------------- */
const ASSETS: Record<Lang, { cover: string; logo: string }> = {
  en: { cover: '/assets/hhl-cover.svg', logo: '/assets/hhl-logo-english.svg' },
  ne: { cover: '/assets/hhl-cover-nepali.svg', logo: '/assets/hhl-logo-nepali.svg' },
  hi: { cover: '/assets/hhl-cover-hindi.svg', logo: '/assets/hhl-logo-hindi.svg' },
};
const ATTRS = ['placeholder', 'aria-label', 'alt', 'label'];

/** Re-write every marked element, attribute, the logo/cover pictures, the page title and <html lang>. */
export function applyDom(root: ParentNode = document) {
  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el: any) => {
    if (el.__en === undefined) el.__en = el.innerHTML;          // remember the English original once
    const hit = lang === 'en' ? null : DICT.get(norm(el.__en));
    const next = hit ? hit[lang === 'ne' ? 0 : 1] : el.__en;
    if (el.innerHTML !== next) el.innerHTML = next;
  });
  root.querySelectorAll<HTMLElement>(ATTRS.map((a) => `[${a}]`).join(',')).forEach((el: any) => {
    el.__enAttr = el.__enAttr || {};
    ATTRS.forEach((a) => {
      if (!el.hasAttribute(a)) return;
      if (el.__enAttr[a] === undefined) el.__enAttr[a] = el.getAttribute(a);
      const hit = lang === 'en' ? null : DICT.get(norm(el.__enAttr[a]));
      el.setAttribute(a, hit ? hit[lang === 'ne' ? 0 : 1] : el.__enAttr[a]);
    });
  });
  const A = ASSETS[lang];
  document.querySelectorAll<HTMLImageElement>('.cover-img').forEach((i) => { if (!i.src.endsWith(A.cover)) i.src = A.cover; });
  document.querySelectorAll<HTMLImageElement>('.brand-logo').forEach((i) => { if (!i.src.endsWith(A.logo)) i.src = A.logo; });
  document.documentElement.lang = lang;
  document.title = t('Reserve Your Stay · Hotel Hera Lodge, Tilganga Kathmandu');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('Reserve a room at Hotel Hera Lodge, Tilganga, Kathmandu near Tribhuvan International Airport. A PDF confirmation is emailed to you automatically.'));
  document.querySelectorAll<HTMLButtonElement>('#langSwitch [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
}

export function setLang(l: Lang) {
  lang = l;
  try { localStorage.setItem(LANG_KEY, l); } catch { /* private mode: the choice just isn't remembered */ }
  applyDom();
}
export function initialLang(): Lang {
  try { const v = localStorage.getItem(LANG_KEY); if (isLang(v)) return v; } catch { /* ignore */ }
  return 'en';
}
/** For testing in the browser console: marked texts that have no translation yet. */
export function missingKeys(): string[] {
  const out: string[] = [];
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((el: any) => {
    const k = norm(el.__en !== undefined ? el.__en : el.innerHTML);
    if (!DICT.has(k)) out.push(k);
  });
  return [...new Set(out)];
}
