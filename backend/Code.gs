/**
 * HOTEL HERA LODGE · COMPLETE RESERVATION BACKEND  (Google Apps Script)
 * ---------------------------------------------------------------------------
 * Paste this whole file into the Apps Script that is attached to your reservations
 * Google Sheet (Extensions > Apps Script). Then follow backend/README.md.
 *
 * What it does for every reservation the website sends:
 *   1. checks the data, and ignores a repeated send of the same reservation
 *   2. saves the guest's ID photo in a PRIVATE Drive folder (one sub-folder per booking)
 *   3. gives the booking its numbers (Booking confirmation no. + Reservation reference no.)
 *   4. makes a PDF confirmation and keeps a copy in a private Drive folder
 *   5. writes one row in the "Reservations" sheet
 *   6. emails the guest the PDF, and emails the hotel a new-booking notice
 *   7. replies to the website with the two numbers
 */

/* ============================ 1. SETTINGS ============================ */

var HOTEL = {
  name: 'Hotel Hera Lodge',
  tagline: 'Hotel and Lodging Services',
  address: 'Road No. 5, Tilganga, Kathmandu 44600, Nepal',
  phones: '+977 985-1090217  ·  +977 984-1625002',
  email: 'hotelheralodge@gmail.com'          // new-booking notices go here, and guests can reply to it
};

var SHEET_NAME = 'Reservations';
var ID_FOLDER_NAME = 'Hotel Hera Lodge - Guest ID photos (PRIVATE)';
var PDF_FOLDER_NAME = 'Hotel Hera Lodge - Confirmation PDFs (PRIVATE)';
var ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
var MAX_PHOTO_BASE64_CHARS = 8 * 1024 * 1024;   // about a 6 MB picture; the website already shrinks photos

var HEADERS = ['Received', 'Booking confirmation no.', 'Reservation reference no.', 'Guest name', 'Email', 'Phone', 'WhatsApp',
  'Emergency contact', 'ID type', 'ID number', 'Nationality', 'Nepal visa expiry', 'Check-in', 'Check-out', 'Nights', 'Adults',
  'Children', 'Rooms', 'Room type', 'Airport pickup', 'Flight', 'Purpose of stay', 'Visiting guest / room', 'Arriving from',
  'Special requests', 'ID photo', 'ID folder', 'Confirmation PDF', 'Email to guest', 'Client id', 'Language'];

/* ============================ 1b. LANGUAGES (English, Nepali, Hindi) ============================ */
/*
 * The website sends d.lang = 'en' | 'ne' | 'hi', plus the guest's own words in that language. Everything the guest sees back
 * (PDF, emails, replies to the website) is written in that language, and the sheet row keeps the values exactly as the guest
 * filled them. Booking numbers do not depend on the language: they come from one shared counter (see nextNumbers_).
 * Sheet headings and the hotel's own notice email stay in English.
 */
var LANG_NAMES = { en: 'English', ne: 'नेपाली', hi: 'हिन्दी' };
var MONTHS_ = {
  ne: ['जनवरी', 'फेब्रुअरी', 'मार्च', 'अप्रिल', 'मे', 'जुन', 'जुलाई', 'अगस्ट', 'सेप्टेम्बर', 'अक्टोबर', 'नोभेम्बर', 'डिसेम्बर'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर']
};
var DAYS_ = {   // Sunday first
  ne: ['आइतबार', 'सोमबार', 'मङ्गलबार', 'बुधबार', 'बिहीबार', 'शुक्रबार', 'शनिबार'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार']
};
var TXT = {
  en: {
    hotel: 'Hotel Hera Lodge', tagline: 'Hotel and Lodging Services', address: 'Road No. 5, Tilganga, Kathmandu 44600, Nepal',
    yes: 'Yes', no: 'No',
    missing: 'Missing information: {field}.',
    badEmail: 'The email address does not look right.',
    terms: 'Please confirm the details are correct before submitting.',
    avail: 'Please tick the box to confirm you understand that room availability is confirmed in person on arrival.',
    dates: 'Check-out must be after check-in.',
    flight: 'Please give your flight number and landing time.',
    photoNeed: 'Please upload a photo of your ID.',
    photoType: 'The ID photo must be a JPG, PNG or WebP picture.',
    photoBig: 'The ID photo is too large. Please choose a smaller one.',
    errServer: 'Sorry, something went wrong on our side. Please call the hotel on {phone}. ({err})',
    hpCode: 'Sorry, we could not send the code. Please call the hotel.',
    hpRes: 'Sorry, this reservation could not be accepted. Please call the hotel.',
    tooFast: 'Please take a moment to check your details, then try again.',
    disposable: 'Please use your own email address. Temporary email services are not accepted.',
    turnstile: 'The security check did not pass. Please wait a moment and try again.',
    codesEmail: 'We have already sent several codes to this address. Please check your inbox and spam folder, or try again in an hour.',
    busy: 'We are very busy right now. Please try again later or call the hotel on {phone}.',
    codeSendFail: 'We could not send the code to that address. Please check it, or call the hotel.',
    codeSent: 'Code sent.',
    dupe: 'We have just received this reservation, so there is no need to send it again. If you need a change, please call the hotel on {phone}.',
    dayLimit: 'We cannot take more online reservations today. Please call the hotel on {phone}.',
    codeExpired: 'Your code has expired. Please ask for a new one.',
    codeTries: 'Too many wrong tries. Please ask for a new code.',
    codeWrong: 'That code is not right. Please check your email and try again.',
    codeSubj: 'Your {hotel} verification code: {code}',
    codeBody: 'Your verification code is {code}\n\nType it on the reservation page to finish your booking. It works for {min} minutes.\n\nIf you did not ask for this, you can ignore this email.\n\n{hotel}\n{phones}',
    guestSubj: 'Your reservation at {hotel} · {booking}',
    guestBody: 'Dear {name},\n\nThank you for your reservation at {hotel}.\n\nBooking confirmation no.: {booking}\nReservation reference no.: {ref}\nCheck-in:  {in}\nCheck-out: {out}\nRoom: {room}\n\nYour PDF confirmation is attached.\n\nIf anything is not right, reply to this email or call {phones}.\n\n{hotel}\n{address}',
    lblBooking: 'Booking confirmation no.', lblRef: 'Reservation reference no.', lblName: 'Guest name', lblIn: 'Check-in', lblOut: 'Check-out',
    lblNights: 'Nights', lblGuests: 'Guests', lblRooms: 'Rooms', lblRoom: 'Room type', lblPickup: 'Airport pickup', lblPurpose: 'Purpose of stay',
    lblPhone: 'Contact number', lblEmail: 'Email', lblVisiting: 'Visiting guest / room', lblRequests: 'Special requests',
    adults: '{n} adult(s)', children: ', {n} child(ren)', child1: ', {n} child(ren)', roomsOne: '{n} room', roomsMany: '{n} rooms',
    pdfTitle: 'Reservation confirmation',
    pdfDear: 'Dear {name}, thank you for choosing {hotel}. We have received your reservation. Please keep this confirmation and show it when you arrive.',
    pdfBring: 'Please bring the ID you registered with. If anything above is not right, or you need to change your booking, please contact us.',
    pdfIssued: 'Issued {date} · valid with the hotel stamp',
    pdfNote: '<b>Note:</b> Your reservation with us has been confirmed; however, the final availability of the room will be confirmed in person once you arrive at the Hotel.'
  },
  ne: {
    hotel: 'होटल हेरा लज', tagline: 'होटल तथा आवास सेवा', address: 'रोड नं. 5, तिलगंगा, काठमाडौं 44600, नेपाल',
    yes: 'हो', no: 'होइन',
    missing: 'जानकारी अपुरो छ: {field}।',
    badEmail: 'इमेल ठेगाना सही देखिएन।',
    terms: 'कृपया पठाउनुअघि विवरण सही छन् भनी पुष्टि गर्नुहोस्।',
    avail: 'कृपया कोठाको उपलब्धता आइपुगेपछि प्रत्यक्ष रूपमा पुष्टि गरिन्छ भन्ने बुझेको कुरा पुष्टि गर्न बाकसमा चिन्ह लगाउनुहोस्।',
    dates: 'चेक-आउट चेक-इनपछिको हुनुपर्छ।',
    flight: 'कृपया उडान नम्बर र ल्यान्डिङ समय दिनुहोस्।',
    photoNeed: 'कृपया आफ्नो परिचयपत्रको फोटो अपलोड गर्नुहोस्।',
    photoType: 'परिचयपत्रको फोटो JPG, PNG वा WebP तस्बिर हुनुपर्छ।',
    photoBig: 'परिचयपत्रको फोटो धेरै ठूलो छ। कृपया सानो फोटो छान्नुहोस्।',
    errServer: 'माफ गर्नुहोस्, हाम्रो तर्फबाट केही गडबड भयो। कृपया होटलमा {phone} मा फोन गर्नुहोस्। ({err})',
    hpCode: 'माफ गर्नुहोस्, हामीले कोड पठाउन सकेनौं। कृपया होटललाई फोन गर्नुहोस्।',
    hpRes: 'माफ गर्नुहोस्, यो आरक्षण स्वीकार गर्न सकिएन। कृपया होटललाई फोन गर्नुहोस्।',
    tooFast: 'कृपया आफ्नो विवरण जाँच्न केही समय लिनुहोस्, अनि फेरि प्रयास गर्नुहोस्।',
    disposable: 'कृपया आफ्नै इमेल ठेगाना प्रयोग गर्नुहोस्। अस्थायी इमेल सेवा स्वीकार गरिँदैन।',
    turnstile: 'सुरक्षा जाँच सफल भएन। कृपया केही बेर पर्खेर फेरि प्रयास गर्नुहोस्।',
    codesEmail: 'हामीले यो ठेगानामा पहिले नै धेरै कोड पठाइसकेका छौं। कृपया आफ्नो इनबक्स र स्प्याम फोल्डर हेर्नुहोस्, वा एक घण्टापछि फेरि प्रयास गर्नुहोस्।',
    busy: 'हामी अहिले धेरै व्यस्त छौं। कृपया पछि फेरि प्रयास गर्नुहोस् वा होटललाई {phone} मा फोन गर्नुहोस्।',
    codeSendFail: 'हामीले त्यो ठेगानामा कोड पठाउन सकेनौं। कृपया ठेगाना जाँच गर्नुहोस्, वा होटललाई फोन गर्नुहोस्।',
    codeSent: 'कोड पठाइयो।',
    dupe: 'हामीले यो आरक्षण भर्खरै पाइसकेका छौं, त्यसैले फेरि पठाउनु पर्दैन। परिवर्तन गर्नुपरे कृपया होटललाई {phone} मा फोन गर्नुहोस्।',
    dayLimit: 'आज हामी थप अनलाइन आरक्षण लिन सक्दैनौं। कृपया होटललाई {phone} मा फोन गर्नुहोस्।',
    codeExpired: 'तपाईंको कोडको समय सकियो। कृपया नयाँ कोड माग्नुहोस्।',
    codeTries: 'धेरै पटक गलत प्रयास भयो। कृपया नयाँ कोड माग्नुहोस्।',
    codeWrong: 'त्यो कोड सही छैन। कृपया आफ्नो इमेल जाँचेर फेरि प्रयास गर्नुहोस्।',
    codeSubj: '{hotel} को प्रमाणीकरण कोड: {code}',
    codeBody: 'तपाईंको प्रमाणीकरण कोड {code} हो।\n\nआरक्षण पूरा गर्न यसलाई आरक्षण पेजमा टाइप गर्नुहोस्। यो {min} मिनेटसम्म मान्य हुन्छ।\n\nयदि तपाईंले यो माग्नुभएको होइन भने, यो इमेललाई बेवास्ता गर्न सक्नुहुन्छ।\n\n{hotel}\n{phones}',
    guestSubj: '{hotel} मा तपाईंको आरक्षण · {booking}',
    guestBody: 'प्रिय {name},\n\n{hotel} मा आरक्षण गर्नुभएकोमा धन्यवाद।\n\nबुकिङ पुष्टि नम्बर: {booking}\nआरक्षण सन्दर्भ नम्बर: {ref}\nचेक-इन:  {in}\nचेक-आउट: {out}\nकोठा: {room}\n\nतपाईंको PDF पुष्टिपत्र संलग्न छ।\n\nकुनै जानकारी मिलेन भने यो इमेलमा जवाफ दिनुहोस् वा {phones} मा फोन गर्नुहोस्।\n\n{hotel}\n{address}',
    lblBooking: 'बुकिङ पुष्टि नम्बर', lblRef: 'आरक्षण सन्दर्भ नम्बर', lblName: 'पाहुनाको नाम', lblIn: 'चेक-इन', lblOut: 'चेक-आउट',
    lblNights: 'रात', lblGuests: 'पाहुना', lblRooms: 'कोठा', lblRoom: 'कोठाको प्रकार', lblPickup: 'एयरपोर्ट पिकअप', lblPurpose: 'बसाइको उद्देश्य',
    lblPhone: 'सम्पर्क नम्बर', lblEmail: 'इमेल', lblVisiting: 'भेट्न आएका पाहुना / कोठा', lblRequests: 'विशेष अनुरोध',
    adults: '{n} वयस्क', children: ', {n} बालबालिका', child1: ', {n} बालबालिका', roomsOne: '{n} कोठा', roomsMany: '{n} कोठा',
    pdfTitle: 'आरक्षण पुष्टि',
    pdfDear: 'प्रिय {name}, {hotel} रोज्नुभएकोमा धन्यवाद। हामीले तपाईंको आरक्षण प्राप्त गरेका छौं। कृपया यो पुष्टिपत्र सुरक्षित राख्नुहोस् र आइपुग्दा देखाउनुहोस्।',
    pdfBring: 'कृपया दर्ता गर्दा प्रयोग गरेको परिचयपत्र साथमा ल्याउनुहोस्। माथिको कुनै जानकारी मिलेन भने, वा बुकिङ परिवर्तन गर्नुपरे, कृपया हामीलाई सम्पर्क गर्नुहोस्।',
    pdfIssued: 'जारी मिति {date} · होटलको छापसहित मात्र मान्य',
    pdfNote: '<b>सूचना:</b> तपाईंको आरक्षण पुष्टि भएको छ; तर कोठाको अन्तिम उपलब्धता तपाईं होटलमा आइपुगेपछि प्रत्यक्ष रूपमा पुष्टि गरिनेछ।'
  },
  hi: {
    hotel: 'होटल हेरा लज', tagline: 'होटल एवं आवास सेवाएँ', address: 'रोड नं. 5, तिलगंगा, काठमांडू 44600, नेपाल',
    yes: 'हाँ', no: 'नहीं',
    missing: 'जानकारी अधूरी है: {field}।',
    badEmail: 'ईमेल पता सही नहीं लग रहा।',
    terms: 'कृपया जमा करने से पहले पुष्टि करें कि विवरण सही हैं।',
    avail: 'कृपया यह पुष्टि करने के लिए बॉक्स पर निशान लगाएँ कि आप समझते हैं कि कमरे की उपलब्धता पहुँचने पर व्यक्तिगत रूप से पुष्ट की जाती है।',
    dates: 'चेक-आउट चेक-इन के बाद का होना चाहिए।',
    flight: 'कृपया अपना फ़्लाइट नंबर और लैंडिंग का समय दें।',
    photoNeed: 'कृपया अपने पहचान पत्र की फ़ोटो अपलोड करें।',
    photoType: 'पहचान पत्र की फ़ोटो JPG, PNG या WebP छवि होनी चाहिए।',
    photoBig: 'पहचान पत्र की फ़ोटो बहुत बड़ी है। कृपया छोटी फ़ोटो चुनें।',
    errServer: 'क्षमा करें, हमारी ओर से कुछ गड़बड़ हो गई। कृपया होटल को {phone} पर कॉल करें। ({err})',
    hpCode: 'क्षमा करें, हम कोड नहीं भेज सके। कृपया होटल को कॉल करें।',
    hpRes: 'क्षमा करें, यह आरक्षण स्वीकार नहीं किया जा सका। कृपया होटल को कॉल करें।',
    tooFast: 'कृपया अपना विवरण जाँचने के लिए थोड़ा समय लें, फिर प्रयास करें।',
    disposable: 'कृपया अपना स्वयं का ईमेल पता उपयोग करें। अस्थायी ईमेल सेवाएँ स्वीकार नहीं की जातीं।',
    turnstile: 'सुरक्षा जाँच सफल नहीं हुई। कृपया थोड़ी देर रुककर फिर प्रयास करें।',
    codesEmail: 'हम इस पते पर पहले ही कई कोड भेज चुके हैं। कृपया अपना इनबॉक्स और स्पैम फ़ोल्डर देखें, या एक घंटे बाद फिर प्रयास करें।',
    busy: 'हम अभी बहुत व्यस्त हैं। कृपया बाद में फिर प्रयास करें या होटल को {phone} पर कॉल करें।',
    codeSendFail: 'हम उस पते पर कोड नहीं भेज सके। कृपया पता जाँचें, या होटल को कॉल करें।',
    codeSent: 'कोड भेज दिया गया।',
    dupe: 'हमें यह आरक्षण अभी-अभी मिल चुका है, इसलिए इसे दोबारा भेजने की आवश्यकता नहीं है। बदलाव के लिए कृपया होटल को {phone} पर कॉल करें।',
    dayLimit: 'आज हम और ऑनलाइन आरक्षण नहीं ले सकते। कृपया होटल को {phone} पर कॉल करें।',
    codeExpired: 'आपके कोड की समय-सीमा समाप्त हो गई है। कृपया नया कोड मँगवाएँ।',
    codeTries: 'बहुत बार गलत प्रयास हुआ। कृपया नया कोड मँगवाएँ।',
    codeWrong: 'वह कोड सही नहीं है। कृपया अपना ईमेल जाँचकर फिर प्रयास करें।',
    codeSubj: '{hotel} का सत्यापन कोड: {code}',
    codeBody: 'आपका सत्यापन कोड {code} है।\n\nअपनी बुकिंग पूरी करने के लिए इसे आरक्षण पेज पर टाइप करें। यह {min} मिनट तक मान्य है।\n\nयदि आपने यह नहीं मँगवाया है, तो आप इस ईमेल को अनदेखा कर सकते हैं।\n\n{hotel}\n{phones}',
    guestSubj: '{hotel} में आपका आरक्षण · {booking}',
    guestBody: 'प्रिय {name},\n\n{hotel} में आरक्षण करने के लिए धन्यवाद।\n\nबुकिंग पुष्टि संख्या: {booking}\nआरक्षण संदर्भ संख्या: {ref}\nचेक-इन:  {in}\nचेक-आउट: {out}\nकमरा: {room}\n\nआपकी PDF पुष्टि संलग्न है।\n\nयदि कुछ सही नहीं है, तो इस ईमेल का उत्तर दें या {phones} पर कॉल करें।\n\n{hotel}\n{address}',
    lblBooking: 'बुकिंग पुष्टि संख्या', lblRef: 'आरक्षण संदर्भ संख्या', lblName: 'अतिथि का नाम', lblIn: 'चेक-इन', lblOut: 'चेक-आउट',
    lblNights: 'रातें', lblGuests: 'अतिथि', lblRooms: 'कमरे', lblRoom: 'कमरे का प्रकार', lblPickup: 'एयरपोर्ट पिकअप', lblPurpose: 'ठहरने का उद्देश्य',
    lblPhone: 'संपर्क नंबर', lblEmail: 'ईमेल', lblVisiting: 'मिलने आए अतिथि / कमरा', lblRequests: 'विशेष अनुरोध',
    adults: '{n} वयस्क', children: ', {n} बच्चे', child1: ', {n} बच्चा', roomsOne: '{n} कमरा', roomsMany: '{n} कमरे',
    pdfTitle: 'आरक्षण पुष्टि',
    pdfDear: 'प्रिय {name}, {hotel} को चुनने के लिए धन्यवाद। हमें आपका आरक्षण प्राप्त हो गया है। कृपया इस पुष्टि को सँभालकर रखें और पहुँचने पर दिखाएँ।',
    pdfBring: 'कृपया पंजीकरण वाला पहचान पत्र साथ लाएँ। कुछ बदलना हो तो हमसे संपर्क करें।',
    pdfIssued: 'जारी तिथि {date} · होटल की मुहर के साथ ही मान्य',
    pdfNote: '<b>सूचना:</b> आपका आरक्षण पुष्ट हो चुका है; हालाँकि कमरे की अंतिम उपलब्धता आपके होटल पहुँचने पर व्यक्तिगत रूप से पुष्ट की जाएगी।'
  }
};

function lang_(d) { var l = d && d.lang; return (l === 'ne' || l === 'hi') ? l : 'en'; }

/* text in the guest's language; {name} style placeholders are filled from vars */
function tr_(lang, key, vars) {
  var s = (TXT[lang] && TXT[lang][key]) || TXT.en[key] || key;
  return s.replace(/\{(\w+)\}/g, function (m, k) { return (vars && vars[k] !== undefined) ? vars[k] : m; });
}

function firstPhone_() { return HOTEL.phones.split('·')[0].trim(); }

/* ============================ 2. RUN ONCE: SET EVERYTHING UP ============================ */

/**
 * Choose "setup" in the function list and press Run (once). It creates the sheet headings and the two
 * private Drive folders, and asks you to allow access to your Sheets, Drive and Gmail.
 */
function setup() {
  SpreadsheetApp.getActiveSpreadsheet().setSpreadsheetTimeZone(Session.getScriptTimeZone());
  sheet_();
  var idF = folder_('ID_FOLDER_ID', ID_FOLDER_NAME);
  var pdfF = folder_('PDF_FOLDER_ID', PDF_FOLDER_NAME);
  Logger.log('Sheet ready: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl());
  Logger.log('ID photos go to: ' + idF.getName() + '  ->  ' + idF.getUrl());
  Logger.log('PDFs go to:      ' + pdfF.getName() + '  ->  ' + pdfF.getUrl());
  Logger.log('Time zone is: ' + Session.getScriptTimeZone() + '  (set it to Asia/Kathmandu in Project Settings if needed)');
  Logger.log('Setup finished. Now deploy as a Web app.');
}

/**
 * OPTIONAL: to keep ID photos in a folder you already have, paste its ID below and run this once.
 * (The ID is the part of the folder address after /folders/ .)
 */
function useMyOwnIdFolder() {
  var folderId = 'PASTE-FOLDER-ID-HERE';
  var f = DriveApp.getFolderById(folderId);
  PropertiesService.getScriptProperties().setProperty('ID_FOLDER_ID', folderId);
  Logger.log('ID photos will now be saved in: ' + f.getName());
}

/**
 * OPTIONAL: run this to send a made-up test booking through the whole process.
 * The guest email goes to YOU only, and the hotel notice is skipped. Delete the test row afterwards.
 */
function testBooking() { testBookingIn_('en'); }

/** The same test booking written the way a Nepali or a Hindi guest's would be saved: check the PDF, the email and the sheet row. */
function testBookingNepali() { testBookingIn_('ne'); }
function testBookingHindi() { testBookingIn_('hi'); }

function testBookingIn_(L) {
  var me = Session.getEffectiveUser().getEmail() || HOTEL.email;
  var tiny = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  var T = {
    en: { name: 'Test Guest', id: 'Passport', nat: 'Germany', room: 'Double Room', purpose: 'Tourism and Leisure', flight: 'QR650 · 01:45 PM', from: 'Doha', req: 'Test booking, please ignore', yes: 'Yes' },
    ne: { name: 'परीक्षण पाहुना', id: 'राहदानी (पासपोर्ट)', nat: 'भारत', room: 'डबल कोठा', purpose: 'पर्यटन तथा मनोरञ्जन', flight: 'QR650 · 01:45 अपराह्न', from: 'दोहा', req: 'परीक्षण बुकिङ, कृपया बेवास्ता गर्नुहोस्', yes: 'हो' },
    hi: { name: 'परीक्षण अतिथि', id: 'पासपोर्ट', nat: 'भारत', room: 'डबल कमरा', purpose: 'पर्यटन एवं अवकाश', flight: 'QR650 · 01:45 अपराह्न', from: 'दोहा', req: 'परीक्षण बुकिंग, कृपया अनदेखा करें', yes: 'हाँ' }
  }[L];
  var d = {
    clientId: 'test-' + new Date().getTime(), __test: true, lang: L,
    customerName: T.name, customerEmail: me, contactNumber: '+977 9800000000', whatsapp: 'Yes', whatsappText: T.yes,
    emergencyContactNumber: '+977 9811111111', idType: T.id, passportId: 'TEST1234', nationality: T.nat, visaExpiry: '',
    checkIn: '2030-01-10T14:00', checkOut: '2030-01-12T11:00', adults: '2', children: '0', numberOfRooms: '1',
    roomType: T.room, airportPickup: 'Yes', airportPickupText: T.yes, flightDetails: T.flight, purposeOfStay: T.purpose,
    guestNameRoomNo: '', arrivingFrom: T.from, specialRequests: T.req, termsAccepted: 'Yes',
    en: { roomType: 'Double Room', purposeOfStay: 'Tourism and Leisure', idType: 'Passport', airportPickup: 'Yes' },
    passportPhoto: { fileName: 'test.png', mimeType: 'image/png', data: tiny }
  };
  var res = handleReservation_(d);
  Logger.log(JSON.stringify(res));
}

/**
 * Run ONCE before you go live, after your test bookings: the next booking will be number 1 again.
 * (Delete the test rows from the Reservations sheet yourself.)
 */
function resetNumbering() {
  PropertiesService.getScriptProperties().deleteProperty('SEQ_TOTAL');
  PropertiesService.getScriptProperties().deleteProperty('SEQ_DAY');
  PropertiesService.getScriptProperties().deleteProperty('SEQ_DAY_N');
  Logger.log('Numbering reset. The next reservation will be HHL-00001.');
}

/* ============================ 3. THE WEB ENTRY POINTS ============================ */

function doGet() {
  return json_({ success: true, message: 'Hotel Hera Lodge reservation backend is live.' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  var locked = false, reqLang = 'en';
  try {
    if (!e || !e.postData || !e.postData.contents) return json_({ success: false, message: 'Empty request.' });
    var body = JSON.parse(e.postData.contents);
    reqLang = lang_(body.data);

    if (body.action === 'ping') return json_({ success: true, message: 'Hotel Hera Lodge reservation backend is live.' });
    if (body.action === 'sendCode') {            // step 1 of sending: email the guest a 6-digit code
      lock.waitLock(15000);
      locked = true;
      return json_(sendCode_(body.data || {}));
    }
    if (body.action !== 'submitReservation') return json_({ success: false, message: 'Unknown action.' });

    var d = body.data || {};
    delete d.__test;               // only the in-editor testBooking() may use this
    var problem = validate_(d);
    if (problem) return json_({ success: false, message: problem });

    lock.waitLock(28000);          // one booking at a time, so numbers can never clash
    locked = true;

    // the same reservation sent twice (slow network, offline queue): answer again, do not book twice
    var cache = CacheService.getScriptCache();
    var key = d.clientId ? 'sub_' + String(d.clientId).slice(0, 80) : '';
    if (key) {
      var seen = cache.get(key);
      if (seen) return json_(JSON.parse(seen));
    }

    var blocked = guard_(d);       // spam checks: trap field, speed, emailed code, repeats, daily limit
    if (blocked) return json_({ success: false, message: blocked, codeError: blocked.codeError === true });

    var result = handleReservation_(d);
    if (result && result.success) markBooked_(d);
    if (key) cache.put(key, JSON.stringify(result), 21600);
    return json_(result);
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return json_({ success: false, message: tr_(reqLang, 'errServer', { phone: firstPhone_(), err: err }) });
  } finally {
    if (locked) { try { lock.releaseLock(); } catch (ignore) { } }
  }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* ============================ 4. CHECKS ============================ */

function validate_(d) {
  var need = ['customerName', 'customerEmail', 'contactNumber', 'emergencyContactNumber', 'idType', 'passportId',
    'nationality', 'checkIn', 'checkOut', 'roomType', 'airportPickup', 'purposeOfStay'];
  for (var i = 0; i < need.length; i++) {
    if (!d[need[i]] || !String(d[need[i]]).trim()) return tr_(lang_(d), 'missing', { field: need[i] });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.customerEmail))) return tr_(lang_(d), 'badEmail');
  if (String(d.termsAccepted) !== 'Yes') return tr_(lang_(d), 'terms');
  if (String(d.availabilityAck) !== 'Yes') return tr_(lang_(d), 'avail');
  var a = parseLocal_(d.checkIn), b = parseLocal_(d.checkOut);
  if (!a || !b || b <= a) return tr_(lang_(d), 'dates');
  if (d.airportPickup === 'Yes' && !String(d.flightDetails || '').trim()) return tr_(lang_(d), 'flight');
  var p = d.passportPhoto;
  if (!p || !p.data) return tr_(lang_(d), 'photoNeed');
  if (ALLOWED_PHOTO_TYPES.indexOf(p.mimeType) === -1) return tr_(lang_(d), 'photoType');
  if (String(p.data).length > MAX_PHOTO_BASE64_CHARS) return tr_(lang_(d), 'photoBig');
  return '';
}

/* ============================ 4b. ANTI-SPAM ============================ */
/*
 * Layers: (1) hidden trap field + minimum fill time, (2) Cloudflare Turnstile, (3) throw-away email blocklist,
 * duplicate and daily limits, (4) a 6-digit code emailed to the guest, which must be typed before the booking is accepted.
 * Turnstile needs the script property TURNSTILE_SECRET (see backend/README.md). Without it that one layer is skipped.
 */
var MIN_FILL_MS = 25000;            // a real person needs longer than this to fill 4 steps
var CODE_MINUTES = 10;              // how long an emailed code stays valid
var MAX_CODE_TRIES = 5;             // wrong guesses before the code is cancelled
var MAX_CODES_PER_EMAIL_HOUR = 3;   // codes sent to one address per hour
var MAX_CODES_PER_HOUR = 30;        // codes sent in total per hour (also protects the Gmail daily mail quota)
var DUPLICATE_MINUTES = 30;         // the same guest (email + check-in + name) cannot be sent again within this time
var MAX_BOOKINGS_PER_DAY = 80;     // a hard stop if something goes badly wrong
var DISPOSABLE_DOMAINS = ['mailinator.com', 'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org', 'guerrillamail.biz', 'sharklasers.com',
  'grr.la', 'spam4.me', 'yopmail.com', 'yopmail.net', 'yopmail.fr', 'cool.fr.nf', 'jetable.fr.nf', 'nospam.ze.tc', 'nomail.xl.cx', 'mega.zik.dj',
  'speed.1s.fr', 'courriel.fr.nf', 'moncourrier.fr.nf', 'monemail.fr.nf', 'monmail.fr.nf', '10minutemail.com', '10minutemail.net', '10minmail.com',
  '20minutemail.com', 'tempmail.com', 'temp-mail.org', 'temp-mail.io', 'tempmail.net', 'tempmailo.com', 'tempail.com', 'tmpmail.org', 'tmpmail.net',
  'throwawaymail.com', 'trashmail.com', 'trashmail.net', 'trashmail.de', 'trash-mail.com', 'fakeinbox.com', 'fakemail.net', 'fake-mail.net',
  'getnada.com', 'nada.email', 'dispostable.com', 'maildrop.cc', 'mailnesia.com', 'mailcatch.com', 'mintemail.com', 'mytemp.email', 'mohmal.com',
  'emailondeck.com', 'burnermail.io', 'anonbox.net', 'discard.email', 'discardmail.com', 'spambox.us', 'spamgourmet.com', 'getairmail.com',
  'harakirimail.com', 'inboxbear.com', 'instantemailaddress.com', 'jourrapide.com', 'mailforspam.com', 'mailnull.com', 'meltmail.com',
  'moakt.com', 'owlymail.com', 'rcpt.at', 'receiveee.com', 'spamex.com', 'tempinbox.com', 'tempr.email', 'throwam.com', 'vomoto.com',
  'wegwerfmail.de', 'wegwerfemail.de', 'zetmail.com', 'emailfake.com', 'fakemailgenerator.com', 'luxusmail.org', 'cuvox.de', 'dayrep.com',
  'einrot.com', 'fleckens.hu', 'gustr.com', 'rhyta.com', 'superrito.com', 'teleworm.us', 'armyspy.com', 'eelmail.com', 'example.com', 'test.com'];

function hash_(s) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function isDisposable_(email) {
  var dom = String(email).toLowerCase().split('@').pop().trim();
  for (var i = 0; i < DISPOSABLE_DOMAINS.length; i++) {
    var bad = DISPOSABLE_DOMAINS[i];
    if (dom === bad || dom.slice(-(bad.length + 1)) === '.' + bad) return true;
  }
  return false;
}

function verifyTurnstile_(token) {
  var secret = PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET');
  if (!secret) return true;                      // not set up yet: skip this one layer
  if (!token) return false;
  try {
    var res = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'post', payload: { secret: secret, response: String(token) }, muteHttpExceptions: true
    });
    return JSON.parse(res.getContentText()).success === true;
  } catch (err) { console.error('Turnstile check failed: ' + err); return false; }
}

/* counts something inside a time window; returns true if the limit has been reached */
function overLimit_(key, max, seconds) {
  var cache = CacheService.getScriptCache();
  var n = Number(cache.get(key) || 0);
  if (n >= max) return true;
  cache.put(key, String(n + 1), seconds);
  return false;
}

/* step 1 of sending: check the person, then email a 6-digit code */
function sendCode_(d) {
  var L = lang_(d);
  if (String(d.hpField || '').trim()) return { success: false, message: tr_(L, 'hpCode') };
  if (Number(d.elapsedMs) < MIN_FILL_MS) return { success: false, message: tr_(L, 'tooFast') };
  var email = String(d.customerEmail || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { success: false, message: tr_(L, 'badEmail') };
  if (isDisposable_(email)) return { success: false, message: tr_(L, 'disposable') };
  if (!verifyTurnstile_(d.turnstileToken)) return { success: false, message: tr_(L, 'turnstile') };
  if (overLimit_('codes_e_' + hash_(email), MAX_CODES_PER_EMAIL_HOUR, 3600)) return { success: false, message: tr_(L, 'codesEmail') };
  if (overLimit_('codes_all_' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH'), MAX_CODES_PER_HOUR, 3600)) return { success: false, message: tr_(L, 'busy', { phone: firstPhone_() }) };
  var code = ('000000' + Math.floor(Math.random() * 1000000)).slice(-6);
  CacheService.getScriptCache().put('otp_' + hash_(email), JSON.stringify({ h: hash_(code + '|' + email), n: 0 }), CODE_MINUTES * 60);
  try {
    MailApp.sendEmail({
      to: email, name: tr_(L, 'hotel'), replyTo: HOTEL.email,
      subject: tr_(L, 'codeSubj', { hotel: tr_(L, 'hotel'), code: code }),
      body: tr_(L, 'codeBody', { code: code, min: CODE_MINUTES, hotel: tr_(L, 'hotel'), phones: HOTEL.phones })
    });
  } catch (err) {
    console.error('Code email failed: ' + err);
    return { success: false, message: tr_(L, 'codeSendFail') };
  }
  return { success: true, message: tr_(L, 'codeSent') };
}

/* a String object carrying a flag, so the website can tell a wrong-code message from other refusals in any language */
function codeErr_(m) { var o = new String(m); o.codeError = true; return o; }

/* returns '' if the code is right, otherwise a message for the guest */
function verifyCode_(email, code, L) {
  L = L || 'en';
  var cache = CacheService.getScriptCache(), k = 'otp_' + hash_(String(email).trim().toLowerCase());
  var raw = cache.get(k);
  if (!raw) return codeErr_(tr_(L, 'codeExpired'));
  var o = JSON.parse(raw);
  if (o.n >= MAX_CODE_TRIES) { cache.remove(k); return codeErr_(tr_(L, 'codeTries')); }
  if (o.h !== hash_(String(code || '').trim() + '|' + String(email).trim().toLowerCase())) {
    o.n++; cache.put(k, JSON.stringify(o), CODE_MINUTES * 60);
    return codeErr_(tr_(L, 'codeWrong'));
  }
  cache.remove(k);
  return '';
}

/* A repeat is the SAME email, the SAME check-in AND the SAME guest name: it stops an accidental double send,
   but still lets an agent or a family book several different guests with one email or phone. */
function dupeKey_(d) {
  var name = String(d.customerName || '').toLowerCase().replace(/\s+/g, ' ').trim();
  return 'dupe2_' + hash_(String(d.customerEmail).trim().toLowerCase() + '|' + d.checkIn + '|' + name);
}

function guard_(d) {                // called while the lock is held; returns '' when all is fine
  var L = lang_(d);
  if (String(d.hpField || '').trim()) return tr_(L, 'hpRes');
  if (Number(d.elapsedMs) < MIN_FILL_MS) return tr_(L, 'tooFast');
  if (isDisposable_(d.customerEmail)) return tr_(L, 'disposable');
  var cache = CacheService.getScriptCache();
  if (cache.get(dupeKey_(d))) return tr_(L, 'dupe', { phone: firstPhone_() });
  var p = PropertiesService.getScriptProperties(), day = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd');
  if (p.getProperty('GUARD_DAY') === day && Number(p.getProperty('GUARD_N') || 0) >= MAX_BOOKINGS_PER_DAY) return tr_(L, 'dayLimit', { phone: firstPhone_() });
  var bad = verifyCode_(d.customerEmail, d.emailCode, L);
  if (bad) return bad;
  return '';
}

function markBooked_(d) {           // called while the lock is held, after a successful booking
  CacheService.getScriptCache().put(dupeKey_(d), '1', DUPLICATE_MINUTES * 60);
  var p = PropertiesService.getScriptProperties(), day = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd');
  var n = (p.getProperty('GUARD_DAY') === day) ? Number(p.getProperty('GUARD_N') || 0) + 1 : 1;
  p.setProperties({ GUARD_DAY: day, GUARD_N: String(n) });
}

/* ============================ 5. THE BOOKING ============================ */

function handleReservation_(d) {
  var L = lang_(d);
  var nums = nextNumbers_();
  var photo = saveIdPhoto_(d, nums);
  var nights = nightsBetween_(d.checkIn, d.checkOut);
  var pdfBlob = makePdf_(d, nums, nights, L);
  var pdfFile = folder_('PDF_FOLDER_ID', PDF_FOLDER_NAME).createFile(pdfBlob);

  var sh = sheet_();
  sh.appendRow(safeRow_([
    stamp_(), nums.booking, nums.reference, d.customerName, d.customerEmail, d.contactNumber, d.whatsappText || tr_(L, d.whatsapp === 'Yes' ? 'yes' : 'no'),
    d.emergencyContactNumber, d.idType, "'" + d.passportId, d.nationality, d.visaExpiry || '', fmtDT_(d.checkIn, L), fmtDT_(d.checkOut, L), nights,
    d.adults || '', d.children || '', d.numberOfRooms || '', d.roomType, pickupText_(d, L), d.flightDetails || '', d.purposeOfStay,
    d.guestNameRoomNo || '', d.arrivingFrom || '', d.specialRequests || '', photo.url, photo.folderUrl, pdfFile.getUrl(), 'sending…', d.clientId || '', LANG_NAMES[L]
  ]));
  var row = sh.getLastRow();

  var emailed = false;
  try {
    sendGuestEmail_(d, nums, pdfBlob, L);
    emailed = true;
  } catch (err) { console.error('Guest email failed: ' + err); }
  if (!d.__test) {
    try { sendHotelEmail_(d, nums, nights, photo, pdfFile); } catch (err2) { console.error('Hotel email failed: ' + err2); }
  }
  sh.getRange(row, HEADERS.indexOf('Email to guest') + 1).setValue(emailed ? 'sent' : 'FAILED - contact the guest');

  return { success: true, bookingConfirmationNo: nums.booking, reservationReferenceNo: nums.reference, emailSent: emailed };
}

function nextNumbers_() {            // called while the lock is held
  var p = PropertiesService.getScriptProperties();
  var today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyMMdd');
  var total = Number(p.getProperty('SEQ_TOTAL') || 0) + 1;
  var dayN = (p.getProperty('SEQ_DAY') === today) ? Number(p.getProperty('SEQ_DAY_N') || 0) + 1 : 1;
  p.setProperties({ SEQ_TOTAL: String(total), SEQ_DAY: today, SEQ_DAY_N: String(dayN) });
  return { booking: 'BCN-' + today + '-' + pad_(dayN, 3), reference: 'HHL-' + pad_(total, 5) };
}

/* ============================ 6. ID PHOTO -> PRIVATE DRIVE FOLDER ============================ */

function saveIdPhoto_(d, nums) {
  var p = d.passportPhoto;
  var root = folder_('ID_FOLDER_ID', ID_FOLDER_NAME);
  var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH-mm');
  var f = root.createFolder(stamp + ' - ' + nums.reference + ' - ' + safeName_(d.customerName)); // one folder per booking
  var ext = p.mimeType === 'image/png' ? 'png' : (p.mimeType === 'image/webp' ? 'webp' : 'jpg');
  var blob = Utilities.newBlob(Utilities.base64Decode(p.data), p.mimeType, 'id-photo.' + ext);
  var file = f.createFile(blob);
  file.setDescription('ID photo of ' + d.customerName + ' (' + d.idType + '), booking ' + nums.booking);
  // Sharing is never changed here: the file is as private as the folder it sits in.
  return { url: file.getUrl(), folderUrl: f.getUrl() };
}

/* ============================ 7. PDF CONFIRMATION ============================ */

function pickupText_(d, L) {         // "Yes" / "No" in the guest's language (the website sends both the plain value and the text)
  return d.airportPickupText || tr_(L, d.airportPickup === 'Yes' ? 'yes' : 'no');
}

function makePdf_(d, nums, nights, L) {
  L = L || lang_(d);
  var hotel = tr_(L, 'hotel');
  var C = L === 'hi';   // only Hindi needs the compact layout; English and Nepali fit on one page with the standard one
  var guestsTxt = tr_(L, 'adults', { n: d.adults || '1' }) + (Number(d.children) ? tr_(L, Number(d.children) === 1 ? 'child1' : 'children', { n: d.children }) : '');
  var roomsN = Number(d.numberOfRooms || 1);
  var rows = C ? [
    [tr_(L, 'lblBooking'), nums.booking],
    [tr_(L, 'lblRef'), nums.reference],
    [tr_(L, 'lblName'), d.customerName],
    [tr_(L, 'lblIn'), fmtDT_(d.checkIn, L)],
    [tr_(L, 'lblOut'), fmtDT_(d.checkOut, L) + '  (' + nights + ' ' + tr_(L, 'lblNights') + ')'],   // the nights count sits beside check-out
    [tr_(L, 'lblGuests'), guestsTxt + '  ·  ' + tr_(L, roomsN === 1 ? 'roomsOne' : 'roomsMany', { n: roomsN })],   // guests and rooms on one line
    [tr_(L, 'lblRoom'), d.roomType],
    [tr_(L, 'lblPickup'), pickupText_(d, L) + (d.airportPickup === 'Yes' && d.flightDetails ? '  (' + d.flightDetails + ')' : '')],
    [tr_(L, 'lblPurpose'), d.purposeOfStay],
    [tr_(L, 'lblPhone'), d.contactNumber],
    [tr_(L, 'lblEmail'), d.customerEmail]
  ] : [
    [tr_(L, 'lblBooking'), nums.booking],
    [tr_(L, 'lblRef'), nums.reference],
    [tr_(L, 'lblName'), d.customerName],
    [tr_(L, 'lblIn'), fmtDT_(d.checkIn, L)],
    [tr_(L, 'lblOut'), fmtDT_(d.checkOut, L)],
    [tr_(L, 'lblNights'), nights],
    [tr_(L, 'lblGuests'), tr_(L, 'adults', { n: d.adults || '1' }) + (Number(d.children) ? tr_(L, Number(d.children) === 1 ? 'child1' : 'children', { n: d.children }) : '')],
    [tr_(L, 'lblRooms'), d.numberOfRooms || '1'],
    [tr_(L, 'lblRoom'), d.roomType],
    [tr_(L, 'lblPickup'), pickupText_(d, L) + (d.airportPickup === 'Yes' && d.flightDetails ? '  (' + d.flightDetails + ')' : '')],
    [tr_(L, 'lblPurpose'), d.purposeOfStay],
    [tr_(L, 'lblPhone'), d.contactNumber],
    [tr_(L, 'lblEmail'), d.customerEmail]
  ];
  if (d.guestNameRoomNo) rows.push([tr_(L, 'lblVisiting'), d.guestNameRoomNo]);
  if (d.specialRequests) rows.push([tr_(L, 'lblRequests'), String(d.specialRequests).slice(0, 140) + (String(d.specialRequests).length > 140 ? '…' : '')]); // kept short so the PDF always stays on ONE page

// Hindi uses a shorter row list (see above) and shorter sentences, so it keeps comfortable spacing on ONE page.
var rp = C ? 5 : 6, fs = 13.5, stampPx = C ? 124 : 140;
var tr = rows.map(function (r) {
  return '<tr><td style="padding:' + rp + 'px 12px;border-bottom:1px solid #dbe6ee;color:#556b7b;width:38%;font-size:' + fs + 'px">' + h_(r[0]) +
    '</td><td style="padding:' + rp + 'px 12px;border-bottom:1px solid #dbe6ee;font-weight:bold;color:#10222f;font-size:' + fs + 'px">' + h_(r[1]) + '</td></tr>';
}).join('');

var logoB64 = assetData_('hhl-logo-pdf.png'), stampB64 = assetData_('hhl-stamp-ink.png');   // the hotel stamp is the same in every language
var logoCell = logoB64 ? '<td width="110" align="right" style="vertical-align:middle;padding:' + (C ? 16 : 20) + 'px 30px ' + (C ? 10 : 12) + 'px 0;border-bottom:4px solid #61ac27"><img src="data:image/png;base64,' + logoB64 + '" width="' + (C ? 72 : 80) + '" height="' + (C ? 72 : 80) + '" style="display:block"></td>' : '';
var stampCell = stampB64 ? '<td width="' + (stampPx + 25) + '" align="right" style="vertical-align:middle"><img src="data:image/png;base64,' + stampB64 + '" width="' + stampPx + '" height="' + stampPx + '" style="display:block"></td>' : '';
var issued = fmtDate_(new Date(), L);

// Everything is sized to fit one page: compact header, tight rows, and the stamp sits beside the hotel address (not in its own block below).
// Nepali and Hindi use the same layout; the font list ends with fonts that carry Devanagari.
var html = '<html><head><meta charset="utf-8"></head><body style="font-family:Arial,Helvetica,\'Noto Sans Devanagari\',\'Mangal\',sans-serif;color:#10222f;margin:0">' +
  '<table width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse"><tr><td style="vertical-align:middle;padding:' + (C ? 16 : 20) + 'px 30px ' + (C ? 10 : 12) + 'px 30px;border-bottom:4px solid #61ac27">' +
  '<div style="font-size:27px;font-weight:bold;color:#004e7a">' + h_(hotel) + '</div>' +
  '<div style="font-size:11px;' + (L === 'en' ? 'letter-spacing:2px;' : '') + 'margin-top:6px;color:#556b7b">' + h_(tr_(L, 'tagline')) + '</div></td>' + logoCell + '</tr></table>' +
  '<div style="padding:' + (C ? 14 : 16) + 'px 30px 0 30px">' +
  '<div style="font-size:23px;font-weight:bold;color:#004e7a">' + h_(tr_(L, 'pdfTitle')) + '</div>' +
  '<div style="height:4px;width:60px;background:#61ac27;margin:6px 0 12px"></div>' +
  '<p style="font-size:' + fs + 'px;line-height:1.6;margin:0 0 12px">' + h_(tr_(L, 'pdfDear', { name: d.customerName, hotel: hotel })) + '</p>' +
  '<table style="width:100%;border-collapse:collapse">' + tr + '</table>' +
  '<p style="font-size:12px;line-height:1.6;margin:' + (C ? 12 : 14) + 'px 0 0;color:#556b7b">' + h_(tr_(L, 'pdfBring')) + '</p>' +
  '<table style="width:100%;border-collapse:collapse;margin-top:' + (C ? 12 : 16) + 'px;page-break-inside:avoid"><tr>' +
  '<td bgcolor="#eaf3e0" style="vertical-align:middle;padding:' + (C ? 14 : 18) + 'px 22px;background:#eaf3e0;font-size:13px;line-height:' + (C ? 1.65 : 1.75) + '">' +
  '<b>' + h_(hotel) + '</b><br>' + h_(tr_(L, 'address')) + '<br>' + h_(HOTEL.phones) + '<br>' + h_(HOTEL.email) +
  '<br><span style="color:#556b7b">' + h_(tr_(L, 'pdfIssued', { date: issued })) + '</span></td>' + stampCell +
  '</tr></table>' +
  '<table style="width:100%;border-collapse:collapse;margin-top:12px;page-break-inside:avoid"><tr>' +
  '<td bgcolor="#fff6e0" style="padding:10px 14px;background:#fff6e0;border-left:4px solid #e0a100;font-size:12px;line-height:1.6;color:#4a3b00">' +
  tr_(L, 'pdfNote') + '</td></tr></table>' +
  '</div></body></html>';

return Utilities.newBlob(html, 'text/html', 'confirmation.html').getAs('application/pdf')
    .setName('Hera Lodge confirmation ' + nums.booking + '.pdf');
}

/* ============================ 8. EMAILS ============================ */

function sendGuestEmail_(d, nums, pdfBlob, L) {
  L = L || lang_(d);
  var hotel = tr_(L, 'hotel');
  var text = tr_(L, 'guestBody', { name: d.customerName, hotel: hotel, booking: nums.booking, ref: nums.reference, 'in': fmtDT_(d.checkIn, L), out: fmtDT_(d.checkOut, L),
    room: d.roomType, phones: HOTEL.phones, address: tr_(L, 'address') });
  MailApp.sendEmail({
    to: d.customerEmail,
    subject: tr_(L, 'guestSubj', { hotel: hotel, booking: nums.booking }),
    body: text,
    name: hotel,
    replyTo: HOTEL.email,
    attachments: [pdfBlob]
  });
}

/* " (Double Room)" when the guest used Nepali or Hindi, so the front desk can read the choice at a glance */
function en_(d, key) {
  var v = d.en && d.en[key];
  return (v && lang_(d) !== 'en' && String(v) !== String(d[key])) ? '  (' + v + ')' : '';
}

function sendHotelEmail_(d, nums, nights, photo, pdfFile) {
  var text = 'NEW RESERVATION\n\n' +
    nums.booking + '  /  ' + nums.reference + '\n\n' +
    'Language:     ' + LANG_NAMES[lang_(d)] + '\n' +
    'Guest:        ' + d.customerName + '\nEmail:        ' + d.customerEmail + '\nPhone:        ' + d.contactNumber +
    (d.whatsapp === 'Yes' ? ' (WhatsApp)' : '') + '\nEmergency:    ' + d.emergencyContactNumber +
    '\nNationality:  ' + d.nationality + '\n\n' +
    'Check-in:     ' + fmtDT_(d.checkIn) + '\nCheck-out:    ' + fmtDT_(d.checkOut) + '  (' + nights + ' night(s))' +
    '\nRoom:         ' + d.roomType + en_(d, 'roomType') + ' x ' + (d.numberOfRooms || 1) + '\nGuests:       ' + (d.adults || 1) + ' adult(s), ' + (d.children || 0) + ' child(ren)' +
    '\nAirport pickup: ' + d.airportPickup + (d.flightDetails ? '  ' + d.flightDetails : '') +
    '\nPurpose:      ' + d.purposeOfStay + en_(d, 'purposeOfStay') + (d.guestNameRoomNo ? '  (' + d.guestNameRoomNo + ')' : '') +
    (d.arrivingFrom ? '\nArriving from: ' + d.arrivingFrom : '') +
    (d.specialRequests ? '\nRequests:     ' + d.specialRequests : '') + '\n\n' +
    'ID photo:  ' + photo.url + '\nPDF copy:  ' + pdfFile.getUrl() + '\nSheet:     ' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '\n';
  MailApp.sendEmail({ to: HOTEL.email, subject: 'NEW RESERVATION · ' + nums.booking + ' · ' + d.customerName, body: text, name: HOTEL.name + ' (bookings)' });
}

/* ============================ 9. KEEPING ID PHOTOS ONLY AS LONG AS NEEDED (OPTIONAL) ============================ */

/**
 * Decide how many days you keep ID photos, put that number below, and run this once.
 * Then run installDailyCleanup() once to check every day. Folders older than that go to the Drive BIN
 * (you can still restore them from the bin for about 30 days).
 */
function setRetentionDays() {
  var days = 90;   // <-- change to the number of days you want
  PropertiesService.getScriptProperties().setProperty('RETENTION_DAYS', String(days));
  Logger.log('ID photos older than ' + days + ' days will be moved to the bin by cleanupOldIdPhotos.');
}

function installDailyCleanup() {
  ScriptApp.newTrigger('cleanupOldIdPhotos').timeBased().everyDays(1).atHour(3).create();
  Logger.log('Daily cleanup scheduled (about 3 am).');
}

function cleanupOldIdPhotos() {
  var days = Number(PropertiesService.getScriptProperties().getProperty('RETENTION_DAYS') || 0);
  if (!days) { Logger.log('RETENTION_DAYS is not set, so nothing was removed.'); return; }
  var cutoff = new Date(new Date().getTime() - days * 86400000);
  var it = folder_('ID_FOLDER_ID', ID_FOLDER_NAME).getFolders(), n = 0;
  while (it.hasNext()) {
    var f = it.next();
    if (f.getDateCreated() < cutoff) { f.setTrashed(true); n++; }
  }
  Logger.log('Moved ' + n + ' old ID folder(s) to the bin.');
}

/* ============================ 10. SMALL HELPERS ============================ */

function props_() { return PropertiesService.getScriptProperties(); }

function folder_(propKey, defaultName) {
  var id = props_().getProperty(propKey);
  if (id) { try { return DriveApp.getFolderById(id); } catch (ignore) { } }
  var f = DriveApp.createFolder(defaultName);   // created private, in your My Drive
  props_().setProperty(propKey, f.getId());
  return f;
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('This script must be opened from inside the reservations Google Sheet (Extensions > Apps Script).');
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#004e7a').setFontColor('#ffffff');
  } else {
    var have = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
    if (have.indexOf('Language') === -1) {         // an older sheet: add the new last heading once
      sh.getRange(1, have.length + 1).setValue('Language').setFontWeight('bold').setBackground('#004e7a').setFontColor('#ffffff');
    }
  }
  return sh;
}

function parseLocal_(s) {            // "2026-12-08T14:00" -> Date (script time zone), or null
  var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(s || ''));
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
}

function fmtDT_(s, L) {
  var d = parseLocal_(s);
  if (!d) return String(s || '');
  if (!L || L === 'en') return Utilities.formatDate(d, Session.getScriptTimeZone(), 'EEE, d MMM yyyy, h:mm a');
  var h = d.getHours();     // Nepali / Hindi: "शुक्रवार, 11 दिसंबर 2026, 2:00 अपराह्न" (Western digits, like the website)
  return DAYS_[L][d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS_[L][d.getMonth()] + ' ' + d.getFullYear() + ', ' + (h % 12 || 12) + ':' + pad_(d.getMinutes(), 2) + ' ' + (h < 12 ? 'पूर्वाह्न' : 'अपराह्न');
}

function fmtDate_(d, L) {           // "8 Dec 2026" / "8 दिसंबर 2026"
  if (!L || L === 'en') return Utilities.formatDate(d, Session.getScriptTimeZone(), 'd MMM yyyy');
  return d.getDate() + ' ' + MONTHS_[L][d.getMonth()] + ' ' + d.getFullYear();
}

function nightsBetween_(a, b) {
  var x = parseLocal_(a), y = parseLocal_(b);
  if (!x || !y) return '';
  var dx = new Date(x.getFullYear(), x.getMonth(), x.getDate()), dy = new Date(y.getFullYear(), y.getMonth(), y.getDate());
  return Math.max(1, Math.round((dy - dx) / 86400000));
}

function stamp_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm'); }

/* Anything a guest types that starts with = + - or @ would be treated as a formula by Sheets (phone numbers like +977... too).
   A leading apostrophe makes the sheet keep it as plain text. */
function safeRow_(cells) {
  return cells.map(function (v) {
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(v)) return "'" + v;
    return v;
  });
}

function pad_(n, w) { var s = String(n); while (s.length < w) s = '0' + s; return s; }

function safeName_(s) {
  return String(s || 'guest').replace(/[^\w\s\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40) || 'guest';
}

function h_(s) {                     // escape text for the PDF page
  return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* Logo and stamp for the PDF: the two pictures are stored in Assets.gs, so no web access or extra permission is needed. */
function assetData_(name) {
  if (name === 'hhl-logo-pdf.png') return typeof HHL_LOGO_B64 === 'string' ? HHL_LOGO_B64 : '';
  if (name === 'hhl-stamp-ink.png') return typeof HHL_STAMP_B64 === 'string' ? HHL_STAMP_B64 : '';
  return '';
}
