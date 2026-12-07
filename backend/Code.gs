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
  'Special requests', 'ID photo', 'ID folder', 'Confirmation PDF', 'Email to guest', 'Client id'];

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
function testBooking() {
  var me = Session.getEffectiveUser().getEmail() || HOTEL.email;
  var tiny = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
  var d = {
    clientId: 'test-' + new Date().getTime(), __test: true,
    customerName: 'Test Guest', customerEmail: me, contactNumber: '+977 9800000000', whatsapp: 'Yes',
    emergencyContactNumber: '+977 9811111111', idType: 'Passport', passportId: 'TEST1234', nationality: 'Germany', visaExpiry: '',
    checkIn: '2030-01-10T14:00', checkOut: '2030-01-12T11:00', adults: '2', children: '0', numberOfRooms: '1',
    roomType: 'Double Room', airportPickup: 'Yes', flightDetails: 'QR650 · 01:45 PM', purposeOfStay: 'Tourism and Leisure',
    guestNameRoomNo: '', arrivingFrom: 'Doha', specialRequests: 'Test booking, please ignore', termsAccepted: 'Yes',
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
  var locked = false;
  try {
    if (!e || !e.postData || !e.postData.contents) return json_({ success: false, message: 'Empty request.' });
    var body = JSON.parse(e.postData.contents);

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
    if (blocked) return json_({ success: false, message: blocked });

    var result = handleReservation_(d);
    if (result && result.success) markBooked_(d);
    if (key) cache.put(key, JSON.stringify(result), 21600);
    return json_(result);
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return json_({ success: false, message: 'Sorry, something went wrong on our side. Please call the hotel on ' + HOTEL.phones.split('·')[0].trim() + '. (' + err + ')' });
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
    if (!d[need[i]] || !String(d[need[i]]).trim()) return 'Missing information: ' + need[i] + '.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.customerEmail))) return 'The email address does not look right.';
  if (String(d.termsAccepted) !== 'Yes') return 'Please confirm the details are correct before submitting.';
  if (String(d.availabilityAck) !== 'Yes') return 'Please tick the box to confirm you understand that room availability is confirmed in person on arrival.';
  var a = parseLocal_(d.checkIn), b = parseLocal_(d.checkOut);
  if (!a || !b || b <= a) return 'Check-out must be after check-in.';
  if (d.airportPickup === 'Yes' && !String(d.flightDetails || '').trim()) return 'Please give your flight number and landing time.';
  var p = d.passportPhoto;
  if (!p || !p.data) return 'Please upload a photo of your ID.';
  if (ALLOWED_PHOTO_TYPES.indexOf(p.mimeType) === -1) return 'The ID photo must be a JPG, PNG or WebP picture.';
  if (String(p.data).length > MAX_PHOTO_BASE64_CHARS) return 'The ID photo is too large. Please choose a smaller one.';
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
  if (String(d.hpField || '').trim()) return { success: false, message: 'Sorry, we could not send the code. Please call the hotel.' };
  if (Number(d.elapsedMs) < MIN_FILL_MS) return { success: false, message: 'Please take a moment to check your details, then try again.' };
  var email = String(d.customerEmail || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { success: false, message: 'The email address does not look right.' };
  if (isDisposable_(email)) return { success: false, message: 'Please use your own email address. Temporary email services are not accepted.' };
  if (!verifyTurnstile_(d.turnstileToken)) return { success: false, message: 'The security check did not pass. Please wait a moment and try again.' };
  if (overLimit_('codes_e_' + hash_(email), MAX_CODES_PER_EMAIL_HOUR, 3600)) return { success: false, message: 'We have already sent several codes to this address. Please check your inbox and spam folder, or try again in an hour.' };
  if (overLimit_('codes_all_' + Utilities.formatDate(new Date(), 'UTC', 'yyyyMMddHH'), MAX_CODES_PER_HOUR, 3600)) return { success: false, message: 'We are very busy right now. Please try again later or call the hotel on ' + HOTEL.phones.split('·')[0].trim() + '.' };
  var code = ('000000' + Math.floor(Math.random() * 1000000)).slice(-6);
  CacheService.getScriptCache().put('otp_' + hash_(email), JSON.stringify({ h: hash_(code + '|' + email), n: 0 }), CODE_MINUTES * 60);
  try {
    MailApp.sendEmail({
      to: email, name: HOTEL.name, replyTo: HOTEL.email,
      subject: 'Your ' + HOTEL.name + ' verification code: ' + code,
      body: 'Your verification code is ' + code + '\n\nType it on the reservation page to finish your booking. It works for ' + CODE_MINUTES + ' minutes.\n\n' +
        'If you did not ask for this, you can ignore this email.\n\n' + HOTEL.name + '\n' + HOTEL.phones
    });
  } catch (err) {
    console.error('Code email failed: ' + err);
    return { success: false, message: 'We could not send the code to that address. Please check it, or call the hotel.' };
  }
  return { success: true, message: 'Code sent.' };
}

/* returns '' if the code is right, otherwise a message for the guest */
function verifyCode_(email, code) {
  var cache = CacheService.getScriptCache(), k = 'otp_' + hash_(String(email).trim().toLowerCase());
  var raw = cache.get(k);
  if (!raw) return 'Your code has expired. Please ask for a new one.';
  var o = JSON.parse(raw);
  if (o.n >= MAX_CODE_TRIES) { cache.remove(k); return 'Too many wrong tries. Please ask for a new code.'; }
  if (o.h !== hash_(String(code || '').trim() + '|' + String(email).trim().toLowerCase())) {
    o.n++; cache.put(k, JSON.stringify(o), CODE_MINUTES * 60);
    return 'That code is not right. Please check your email and try again.';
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
  if (String(d.hpField || '').trim()) return 'Sorry, this reservation could not be accepted. Please call the hotel.';
  if (Number(d.elapsedMs) < MIN_FILL_MS) return 'Please take a moment to check your details, then try again.';
  if (isDisposable_(d.customerEmail)) return 'Please use your own email address. Temporary email services are not accepted.';
  var cache = CacheService.getScriptCache();
  if (cache.get(dupeKey_(d))) return 'We have just received this reservation, so there is no need to send it again. If you need a change, please call the hotel on ' + HOTEL.phones.split('·')[0].trim() + '.';
  var p = PropertiesService.getScriptProperties(), day = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd');
  if (p.getProperty('GUARD_DAY') === day && Number(p.getProperty('GUARD_N') || 0) >= MAX_BOOKINGS_PER_DAY) return 'We cannot take more online reservations today. Please call the hotel on ' + HOTEL.phones.split('·')[0].trim() + '.';
  var bad = verifyCode_(d.customerEmail, d.emailCode);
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
  var nums = nextNumbers_();
  var photo = saveIdPhoto_(d, nums);
  var nights = nightsBetween_(d.checkIn, d.checkOut);
  var pdfBlob = makePdf_(d, nums, nights);
  var pdfFile = folder_('PDF_FOLDER_ID', PDF_FOLDER_NAME).createFile(pdfBlob);

  var sh = sheet_();
  sh.appendRow(safeRow_([
    stamp_(), nums.booking, nums.reference, d.customerName, d.customerEmail, d.contactNumber, d.whatsapp || 'No',
    d.emergencyContactNumber, d.idType, "'" + d.passportId, d.nationality, d.visaExpiry || '', fmtDT_(d.checkIn), fmtDT_(d.checkOut), nights,
    d.adults || '', d.children || '', d.numberOfRooms || '', d.roomType, d.airportPickup, d.flightDetails || '', d.purposeOfStay,
    d.guestNameRoomNo || '', d.arrivingFrom || '', d.specialRequests || '', photo.url, photo.folderUrl, pdfFile.getUrl(), 'sending…', d.clientId || ''
  ]));
  var row = sh.getLastRow();

  var emailed = false;
  try {
    sendGuestEmail_(d, nums, pdfBlob);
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

function makePdf_(d, nums, nights) {
  var rows = [
    ['Booking confirmation no.', nums.booking],
    ['Reservation reference no.', nums.reference],
    ['Guest name', d.customerName],
    ['Check-in', fmtDT_(d.checkIn)],
    ['Check-out', fmtDT_(d.checkOut)],
    ['Nights', nights],
    ['Guests', (d.adults || '1') + ' adult(s)' + (Number(d.children) ? ', ' + d.children + ' child(ren)' : '')],
    ['Rooms', d.numberOfRooms || '1'],
    ['Room type', d.roomType],
    ['Airport pickup', d.airportPickup + (d.airportPickup === 'Yes' && d.flightDetails ? '  (' + d.flightDetails + ')' : '')],
    ['Purpose of stay', d.purposeOfStay],
    ['Contact number', d.contactNumber],
    ['Email', d.customerEmail]
  ];
  if (d.guestNameRoomNo) rows.push(['Visiting guest / room', d.guestNameRoomNo]);
  if (d.specialRequests) rows.push(['Special requests', String(d.specialRequests).slice(0, 140) + (String(d.specialRequests).length > 140 ? '…' : '')]); // kept short so the PDF always stays on ONE page

var tr = rows.map(function (r) {
  return '<tr><td style="padding:6px 12px;border-bottom:1px solid #dbe6ee;color:#556b7b;width:38%;font-size:13.5px">' + h_(r[0]) +
    '</td><td style="padding:6px 12px;border-bottom:1px solid #dbe6ee;font-weight:bold;color:#10222f;font-size:13.5px">' + h_(r[1]) + '</td></tr>';
}).join('');

var logoB64 = assetData_('hhl-logo-pdf.png'), stampB64 = assetData_('hhl-stamp-ink.png');
var logoCell = logoB64 ? '<td width="110" align="right" style="vertical-align:middle;padding:20px 30px 12px 0;border-bottom:4px solid #61ac27"><img src="data:image/png;base64,' + logoB64 + '" width="80" height="80" style="display:block"></td>' : '';
var stampCell = stampB64 ? '<td width="165" align="right" style="vertical-align:middle"><img src="data:image/png;base64,' + stampB64 + '" width="140" height="140" style="display:block"></td>' : '';
var issued = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'd MMM yyyy');

// Everything is sized to fit one page: compact header, tight rows, and the stamp sits beside the hotel address (not in its own block below).
var html = '<html><body style="font-family:Arial,Helvetica,sans-serif;color:#10222f;margin:0">' +
  '<table width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse"><tr><td style="vertical-align:middle;padding:20px 30px 12px 30px;border-bottom:4px solid #61ac27">' +
  '<div style="font-size:27px;font-weight:bold;color:#004e7a">' + h_(HOTEL.name) + '</div>' +
  '<div style="font-size:11px;letter-spacing:2px;margin-top:6px;color:#556b7b">' + h_(HOTEL.tagline) + '</div></td>' + logoCell + '</tr></table>' +
  '<div style="padding:16px 30px 0 30px">' +
  '<div style="font-size:23px;font-weight:bold;color:#004e7a">Reservation confirmation</div>' +
  '<div style="height:4px;width:60px;background:#61ac27;margin:6px 0 12px"></div>' +
  '<p style="font-size:13.5px;line-height:1.6;margin:0 0 12px">Dear ' + h_(d.customerName) + ', thank you for choosing ' + h_(HOTEL.name) +
  '. We have received your reservation. Please keep this confirmation and show it when you arrive.</p>' +
  '<table style="width:100%;border-collapse:collapse">' + tr + '</table>' +
  '<p style="font-size:12px;line-height:1.6;margin:14px 0 0;color:#556b7b">Please bring the ID you registered with. If anything above is not right, or you need to change your booking, please contact us.</p>' +
  '<table style="width:100%;border-collapse:collapse;margin-top:16px;page-break-inside:avoid"><tr>' +
  '<td bgcolor="#eaf3e0" style="vertical-align:middle;padding:18px 22px;background:#eaf3e0;font-size:13px;line-height:1.75">' +
  '<b>' + h_(HOTEL.name) + '</b><br>' + h_(HOTEL.address) + '<br>' + h_(HOTEL.phones) + '<br>' + h_(HOTEL.email) +
  '<br><span style="color:#556b7b">Issued ' + h_(issued) + ' · valid with the hotel stamp</span></td>' + stampCell +
  '</tr></table>' +
  '<table style="width:100%;border-collapse:collapse;margin-top:12px;page-break-inside:avoid"><tr>' +
  '<td bgcolor="#fff6e0" style="padding:10px 14px;background:#fff6e0;border-left:4px solid #e0a100;font-size:12px;line-height:1.6;color:#4a3b00">' +
  '<b>Note:</b> Your reservation with us has been confirmed; however, the final availability of the room will be confirmed in person once you arrive at the Hotel.</td></tr></table>' +
  '</div></body></html>';

return Utilities.newBlob(html, 'text/html', 'confirmation.html').getAs('application/pdf')
    .setName('Hera Lodge confirmation ' + nums.booking + '.pdf');
}

/* ============================ 8. EMAILS ============================ */

function sendGuestEmail_(d, nums, pdfBlob) {
  var text = 'Dear ' + d.customerName + ',\n\nThank you for your reservation at ' + HOTEL.name + '.\n\n' +
    'Booking confirmation no.: ' + nums.booking + '\nReservation reference no.: ' + nums.reference + '\n' +
    'Check-in:  ' + fmtDT_(d.checkIn) + '\nCheck-out: ' + fmtDT_(d.checkOut) + '\nRoom: ' + d.roomType + '\n\n' +
    'Your PDF confirmation is attached.\n\nIf anything is not right, reply to this email or call ' + HOTEL.phones + '.\n\n' +
    HOTEL.name + '\n' + HOTEL.address;
  MailApp.sendEmail({
    to: d.customerEmail,
    subject: 'Your reservation at ' + HOTEL.name + ' · ' + nums.booking,
    body: text,
    name: HOTEL.name,
    replyTo: HOTEL.email,
    attachments: [pdfBlob]
  });
}

function sendHotelEmail_(d, nums, nights, photo, pdfFile) {
  var text = 'NEW RESERVATION\n\n' +
    nums.booking + '  /  ' + nums.reference + '\n\n' +
    'Guest:        ' + d.customerName + '\nEmail:        ' + d.customerEmail + '\nPhone:        ' + d.contactNumber +
    (d.whatsapp === 'Yes' ? ' (WhatsApp)' : '') + '\nEmergency:    ' + d.emergencyContactNumber +
    '\nNationality:  ' + d.nationality + '\n\n' +
    'Check-in:     ' + fmtDT_(d.checkIn) + '\nCheck-out:    ' + fmtDT_(d.checkOut) + '  (' + nights + ' night(s))' +
    '\nRoom:         ' + d.roomType + ' x ' + (d.numberOfRooms || 1) + '\nGuests:       ' + (d.adults || 1) + ' adult(s), ' + (d.children || 0) + ' child(ren)' +
    '\nAirport pickup: ' + d.airportPickup + (d.flightDetails ? '  ' + d.flightDetails : '') +
    '\nPurpose:      ' + d.purposeOfStay + (d.guestNameRoomNo ? '  (' + d.guestNameRoomNo + ')' : '') +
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
  }
  return sh;
}

function parseLocal_(s) {            // "2026-12-08T14:00" -> Date (script time zone), or null
  var m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(String(s || ''));
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
}

function fmtDT_(s) {
  var d = parseLocal_(s);
  return d ? Utilities.formatDate(d, Session.getScriptTimeZone(), 'EEE, d MMM yyyy, h:mm a') : String(s || '');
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
