/* The page markup. Elements marked data-i18n are translated by lib/i18n.ts: the English text written here is the source (and the key). */
export const MARKUP: string = `<!-- Icon sprite -->
<svg width="0" height="0" style="position:absolute" aria-hidden="true">
  <!-- Standard: bed + bedside table with lamp -->
  <symbol id="i-standard" viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 14v25M5 33h27v6M32 33v-8H8"/><path d="M33 39v-9h9v9M37.500 30v-4M34 26l3.500-6 3.500 6z"/></g><rect x="9" y="19" width="9" height="5" rx="2.500" fill="currentColor"/></symbol>
  <!-- Single: one narrow bed, one pillow -->
  <symbol id="i-single" viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 12v28M7 34h32v6M39 34v-9H11"/></g><rect x="12" y="19" width="10" height="6" rx="3" fill="currentColor"/></symbol>
  <!-- Double: wide bed, two pillows -->
  <symbol id="i-double" viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v28M4 34h40v6M44 34v-9H8"/></g><rect x="9" y="19" width="12" height="6" rx="3" fill="currentColor"/><rect x="24" y="19" width="12" height="6" rx="3" fill="currentColor"/></symbol>
  <!-- Deluxe: bed + private bathroom (shower and tub) -->
  <symbol id="i-deluxe" viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 18v22M4 35h21v5M25 35v-8H8"/><path d="M29 30h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM41 30V9h-6M35 9v3"/></g><rect x="8" y="22" width="9" height="5" rx="2.500" fill="currentColor"/><g fill="currentColor"><circle cx="32.500" cy="17" r="1.500"/><circle cx="36" cy="20" r="1.500"/><circle cx="33" cy="23.500" r="1.500"/></g></symbol>
  <symbol id="i-plane" viewBox="0 0 48 48"><path d="M44 8 4 24l12 5 5 12 5-8 9 6z M16 29 44 8" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-car" viewBox="0 0 48 48"><path d="M8 30v-7l4-9h24l4 9v7zM8 30v6h6v-6M34 30v6h6v-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15" cy="25" r="2" fill="currentColor"/><circle cx="33" cy="25" r="2" fill="currentColor"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
  <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
  <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.800 12 21 12 21z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="9.500" r="2.500" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  <symbol id="i-camera" viewBox="0 0 24 24"><path d="M4 8h3l1.500-2.500h7L17 8h3v11H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13" r="3.500" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
  <symbol id="i-gmail" viewBox="0 0 48 48"><path fill="#4caf50" d="M45 16.2l-5 2.75-5 4.75L35 40h7c1.657 0 3-1.343 3-3z"/><path fill="#1e88e5" d="M3 16.2l3.614 1.71L13 23.7V40H6c-1.657 0-3-1.343-3-3z"/><path fill="#e53935" d="M35 11.2 24 19.45 13 11.2 12 17l1 6.7 11 8.25 11-8.25 1-6.7z"/><path fill="#c62828" d="M3 12.298V16.2l10 7.5V11.2L9.876 8.859A4.3 4.3 0 0 0 7.298 8C4.924 8 3 9.924 3 12.298z"/><path fill="#fbc02d" d="M45 12.298V16.2l-10 7.5V11.2l3.124-2.341A4.3 4.3 0 0 1 40.702 8C43.076 8 45 9.924 45 12.298z"/></symbol>
</svg>

<div class="app">

  <!-- ============ HERO / BRAND ============ -->
  <aside class="hero" id="hero">
    <div class="cover-band">
      <img class="cover-img" src="/assets/hhl-cover.svg" alt="Hotel Hera Lodge. Hotel and Lodging Services" width="712" height="386">
      <img class="brand-logo" src="/assets/hhl-logo-english.svg" alt="Hotel Hera Lodge logo" width="84" height="88">
      <div class="lang-switch" id="langSwitch" role="group" aria-label="Language"><button type="button" data-lang="en" lang="en" aria-pressed="true">English</button><button type="button" data-lang="ne" lang="ne" aria-pressed="false">नेपाली</button><button type="button" data-lang="hi" lang="hi" aria-pressed="false">हिन्दी</button></div>
    </div>
    <img class="hero-leaves" src="/assets/hhl-leaves-unique.png" alt="" aria-hidden="true" width="520" height="286">

    <div class="hero-inner">
      <h1><span data-i18n>Online Guest</span> <span class="accent" data-i18n>Reservation</span></h1>

      <nav class="desk" aria-label="Contact the hotel">
        <p class="desk-title"><span></span><span data-i18n>Contact the hotel</span></p>
        <div class="desk-grid">
          <a class="desk-tile" href="tel:+9779851090217"><span class="ci"><svg class="ico"><use href="#i-phone"/></svg></span><small data-i18n>Call / WhatsApp</small><b>+977 985-1090217</b></a>
          <a class="desk-tile" href="tel:+9779841625002"><span class="ci"><svg class="ico"><use href="#i-phone"/></svg></span><small data-i18n>Second line</small><b>+977 984-1625002</b></a>
          <a class="desk-wide" href="mailto:hotelheralodge@gmail.com"><span class="ci gm"><svg class="ico"><use href="#i-gmail"/></svg></span><span class="dw-txt"><small data-i18n>Email us</small><b>hotelheralodge@gmail.com</b></span><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
        </div>
      </nav>

      <a class="start-cta" href="#panel" id="startBtn"><span data-i18n>Start your reservation</span> <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></a>
      <button class="install hidden" id="installBtn" type="button" data-i18n>Install this as an app</button>
      <p class="install-hint hidden" id="iosHint" data-i18n>On iPhone: tap <b>Share</b> → <b>Add to Home Screen</b>.</p>
      <p class="credit credit-side"><span data-i18n>Design by</span> <a href="https://teamredesign.com" target="_blank" rel="noopener" data-i18n>Team Redesign</a></p>
    </div>
  </aside>

  <!-- ============ FORM PANEL ============ -->
  <main class="panel" id="panel">
    <div class="mobile-step" id="mobileStep" aria-live="polite">
      <div class="ms-row"><span class="ms-l"><b id="msTitle">Step 1 of 4</b><span id="msName">Your stay</span></span><button type="button" class="ms-restart" id="restartBtn2"><span aria-hidden="true">↺</span> <span data-i18n>Start over</span></button></div>
      <div class="ms-bar"><i id="msFill"></i></div>
    </div>
    <div class="form-badge"><span aria-hidden="true">📝</span><span data-i18n><b>Reservation form</b> · takes about 2 minutes</span></div>
    <div class="offline hidden" id="offlineBar" role="status" data-i18n>You're offline. You can still fill this in. We'll send it when you're back online.</div>

    <p class="panel-intro"><svg class="ico"><use href="#i-check"/></svg><span data-i18n>Four quick steps. A PDF confirmation with your booking details is emailed to you automatically.</span></p>

    <nav class="trail" aria-label="Progress">
      <div class="trail-track" aria-hidden="true">
        <svg class="road-svg" id="roadSvg" aria-hidden="true"><path class="road-base" id="roadBase"/><path class="road-dash" id="roadDash"/><path class="road-fill" id="roadFill"/><g id="roadStops"></g></svg>
        <svg class="car" id="car" viewBox="0 0 56 28" aria-hidden="true">
          <path d="M2 21V8c0-1.7 1.3-3 3-3h29.500l9.500 7.200h6.500c1.700 0 3 1.300 3 3V21c0 .6-.4 1-1 1H3c-.6 0-1-.4-1-1z" fill="#004e7a"/>
          <path d="M36 7.600l6.500 5H36z" fill="#d6ecf8"/>
          <rect x="22" y="8" width="11" height="5" rx="1.200" fill="#d6ecf8"/>
          <rect x="7" y="8" width="11" height="5" rx="1.200" fill="#d6ecf8"/>
          <path d="M2 17h52" stroke="#61ac27" stroke-width="1.800"/>
          <text x="9" y="15.800" font-family="Montserrat,Arial,sans-serif" font-size="4.600" font-weight="800" fill="#fff" letter-spacing=".4" display="none">HHL</text>
          <rect x="51" y="14.500" width="3.500" height="2.200" rx="1.100" fill="#ffd36b"/>
          <g class="wheel" style="transform-origin:14px 22px"><circle cx="14" cy="22" r="4.600" fill="#00243a"/><circle cx="14" cy="22" r="1.800" fill="#d5dee4"/><path d="M14 18.800v6.400M10.800 22h6.400" stroke="#d5dee4" stroke-width="1"/></g>
          <g class="wheel" style="transform-origin:43px 22px"><circle cx="43" cy="22" r="4.600" fill="#00243a"/><circle cx="43" cy="22" r="1.800" fill="#d5dee4"/><path d="M43 18.800v6.400M39.800 22h6.400" stroke="#d5dee4" stroke-width="1"/></g>
        </svg>
      </div>
      <ol class="trail-labels" id="trailLabels">
        <li><button type="button" data-go="0" data-i18n><b>1</b>Stay</button></li>
        <li><button type="button" data-go="1" data-i18n><b>2</b>Arrival</button></li>
        <li><button type="button" data-go="2" data-i18n><b>3</b>You</button></li>
        <li><button type="button" data-go="3" data-i18n><b>4</b>Confirm</button></li>
      </ol>
    </nav>

    <form id="form" novalidate autocomplete="on">
      <p class="req-note" data-i18n><span class="star">*</span> required · everything else is optional</p>

      <!-- STEP 1 · STAY -->
      <section class="step" data-step="0" aria-labelledby="h0">
        <h2 id="h0" data-i18n>Your stay</h2>
        <p class="step-sub" data-i18n>When are you arriving and leaving?</p>

        <div class="when-grid">
          <div class="field when-card" data-f="checkIn">
            <input type="hidden" id="checkIn" name="checkIn">
            <div class="when-head"><b class="when-num">1</b><span data-i18n>When do you <em>arrive</em>? <span class="star">*</span></span></div>
            <div class="when-row">
              <div class="when-col"><label for="checkInDate" data-i18n>Day</label><input type="date" id="checkInDate" name="checkInDate"></div>
              <div class="when-col"><label for="checkInTime" data-i18n>Time</label><select id="checkInTime" name="checkInTime" data-times></select></div>
            </div>
            <div class="chips quick when-chips" id="chipsIn">
              <button type="button" class="pill-btn" data-day="0" data-i18n>Today</button>
              <button type="button" class="pill-btn" data-day="1" data-i18n>Tomorrow</button>
            </div>
            <div class="when-echo" id="echoIn" aria-live="polite"></div>
            <div class="err" role="alert"></div>
          </div>
          <div class="field when-card out" data-f="checkOut">
            <input type="hidden" id="checkOut" name="checkOut">
            <div class="when-head"><b class="when-num">2</b><span data-i18n>When do you <em>leave</em>? <span class="star">*</span></span></div>
            <div class="when-row">
              <div class="when-col"><label for="checkOutDate" data-i18n>Day</label><input type="date" id="checkOutDate" name="checkOutDate"></div>
              <div class="when-col"><label for="checkOutTime" data-i18n>Time</label><select id="checkOutTime" name="checkOutTime" data-times></select></div>
            </div>
            <div class="chips quick when-chips" id="chipsOut">
              <button type="button" class="pill-btn" data-nights="1" data-i18n>1 night</button>
              <button type="button" class="pill-btn" data-nights="2" data-i18n>2 nights</button>
              <button type="button" class="pill-btn" data-nights="3" data-i18n>3 nights</button>
              <button type="button" class="pill-btn" data-nights="7" data-i18n>1 week</button>
            </div>
            <div class="when-echo" id="echoOut" aria-live="polite"></div>
            <div class="err" role="alert"></div>
          </div>
        </div>
        <div class="nights" id="nights" aria-live="polite"></div>

        <div class="steppers">
          <div class="stepper-box">
            <span class="st-label" data-i18n>Adults <span class="star">*</span></span>
            <div class="stepper" data-name="adults" data-min="1" data-max="5">
              <button type="button" class="st-minus" aria-label="Fewer adults">−</button>
              <output class="st-val">1</output>
              <button type="button" class="st-plus" aria-label="More adults">+</button>
              <input type="hidden" name="adults" value="1">
            </div>
          </div>
          <div class="stepper-box">
            <span class="st-label" data-i18n>Children <small>(under 12)</small></span>
            <div class="stepper" data-name="children" data-min="0" data-max="4">
              <button type="button" class="st-minus" aria-label="Fewer children">−</button>
              <output class="st-val">0</output>
              <button type="button" class="st-plus" aria-label="More children">+</button>
              <input type="hidden" name="children" value="0">
            </div>
          </div>
          <div class="stepper-box">
            <span class="st-label" data-i18n>Rooms <span class="star">*</span></span>
            <div class="stepper" data-name="rooms" data-min="1" data-max="4">
              <button type="button" class="st-minus" aria-label="Fewer rooms">−</button>
              <output class="st-val">1</output>
              <button type="button" class="st-plus" aria-label="More rooms">+</button>
              <input type="hidden" name="rooms" value="1">
            </div>
          </div>
        </div>
        <p class="helper" id="groupHelper"></p>

        <fieldset class="field" data-f="roomType">
          <legend data-i18n>Room type <span class="star">*</span></legend>
          <div class="cards">
            <label class="card-opt"><input type="radio" name="roomType" value="Standard Room" required>
              <span class="card-body"><svg class="card-ico"><use href="#i-standard"/></svg><b data-i18n>Standard Room</b><small data-i18n>Comfortable, great value</small></span></label>
            <label class="card-opt"><input type="radio" name="roomType" value="Single Room" required>
              <span class="card-body"><svg class="card-ico"><use href="#i-single"/></svg><b data-i18n>Single Room</b><small data-i18n>Ideal for solo travellers</small></span></label>
            <label class="card-opt"><input type="radio" name="roomType" value="Double Room" required>
              <span class="card-body"><svg class="card-ico"><use href="#i-double"/></svg><b data-i18n>Double Room</b><small data-i18n>Ideal for couples or two guests</small></span></label>
            <label class="card-opt"><input type="radio" name="roomType" value="Deluxe Room with Private Bathroom" required>
              <span class="card-body"><svg class="card-ico"><use href="#i-deluxe"/></svg><b data-i18n>Deluxe Room</b><small data-i18n>With private attached bathroom</small></span></label>
          </div>
          <div class="err" role="alert"></div>
        </fieldset>
      </section>

      <!-- STEP 2 · ARRIVAL -->
      <section class="step" data-step="1" aria-labelledby="h1" hidden>
        <h2 id="h1" data-i18n>Your arrival</h2>
        <p class="step-sub" data-i18n>Help us welcome you the right way.</p>

        <div class="cols2">
<div class="col">
<fieldset class="field" data-f="airportPickup">
          <legend data-i18n>Airport pickup <span class="star">*</span></legend>
          <div class="toggle2">
            <label class="card-opt wide"><input type="radio" name="airportPickup" value="Yes" required>
              <span class="card-body row"><svg class="card-ico sm"><use href="#i-car"/></svg><span><b data-i18n>Yes, please</b><small data-i18n>Tribhuvan Int'l Airport</small></span></span></label>
            <label class="card-opt wide"><input type="radio" name="airportPickup" value="No" required>
              <span class="card-body row"><svg class="card-ico sm"><use href="#i-pin"/></svg><span><b data-i18n>No thanks</b><small data-i18n>I'll arrange my own way</small></span></span></label>
          </div>
          <div class="err" role="alert"></div>
        </fieldset>

        <div class="reveal" id="flightWrap">
          <div class="reveal-in">
            <input type="hidden" id="flightDetails" name="flightDetails">
            <input type="hidden" id="flightNo" name="flightNo">
            <div class="field" data-f="flightAirline">
              <label for="flightAirline" data-i18n>Which airline? <span class="star">*</span></label>
              <select id="flightAirline" name="flightAirline">
                <option value="" data-i18n>Choose your airline</option>
                <optgroup label="Nepal">
                  <option value="RA" data-i18n>Nepal Airlines (RA)</option><option value="U4" data-i18n>Buddha Air (U4)</option><option value="YT" data-i18n>Yeti Airlines (YT)</option><option value="H9" data-i18n>Himalaya Airlines (H9)</option><option value="N9" data-i18n>Shree Airlines (N9)</option>
                </optgroup>
                <optgroup label="Other airlines">
                  <option value="QR" data-i18n>Qatar Airways (QR)</option><option value="EK" data-i18n>Emirates (EK)</option><option value="FZ" data-i18n>flydubai (FZ)</option><option value="G9" data-i18n>Air Arabia (G9)</option><option value="EY" data-i18n>Etihad Airways (EY)</option><option value="TK" data-i18n>Turkish Airlines (TK)</option><option value="AI" data-i18n>Air India (AI)</option><option value="6E" data-i18n>IndiGo (6E)</option><option value="SG" data-i18n>SpiceJet (SG)</option><option value="TG" data-i18n>Thai Airways (TG)</option><option value="MH" data-i18n>Malaysia Airlines (MH)</option><option value="SQ" data-i18n>Singapore Airlines (SQ)</option><option value="CX" data-i18n>Cathay Pacific (CX)</option><option value="KE" data-i18n>Korean Air (KE)</option><option value="CZ" data-i18n>China Southern (CZ)</option><option value="CA" data-i18n>Air China (CA)</option><option value="BG" data-i18n>Biman Bangladesh (BG)</option>
                </optgroup>
                <option value="OTHER" data-i18n>My airline is not listed</option>
              </select>
              <input type="text" id="flightCode" name="flightCode" class="hidden other-code" placeholder="Airline's 2 letters, e.g. QR" maxlength="3" autocapitalize="characters" autocomplete="off">
              <div class="err" role="alert"></div>
            </div>
            <div class="flight-row">
              <div class="field" data-f="flightNo">
                <label for="flightDigits" data-i18n>Flight number <span class="star">*</span></label>
                <div class="fn-box"><span class="fn-prefix" id="fnPrefix" aria-hidden="true">– –</span><input type="text" id="flightDigits" name="flightDigits" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="4" enterkeyhint="next" aria-label="Flight number digits"></div>
                <div class="err" role="alert"></div>
              </div>
              <div class="field" data-f="flightTime">
                <label for="flightTime" data-i18n>Landing time <span class="star">*</span></label>
                <select id="flightTime" name="flightTime"></select>
                <div class="err" role="alert"></div>
              </div>
            </div>
            <div class="helper flight-help" data-i18n>All of this is on your ticket. Not sure of the exact minute? Pick the nearest time.</div>
          </div>
        </div>

        <div class="field" data-f="arrivingFrom">
          <label for="arrivingFrom" data-i18n>Arriving from <small>(optional)</small></label>
          <input type="text" id="arrivingFrom" name="arrivingFrom" placeholder="City / country" autocomplete="off">
        </div>

        </div>
<div class="col">
<fieldset class="field" data-f="purposeOfStay">
          <legend data-i18n>Purpose of stay <span class="star">*</span></legend>
          <div class="chips">
            <label class="pill"><input type="radio" name="purposeOfStay" value="Visa and Immigration" required><span data-i18n>Visa &amp; Immigration</span></label>
            <label class="pill"><input type="radio" name="purposeOfStay" value="Tourism and Leisure" required><span data-i18n>Tourism &amp; Leisure</span></label>
            <label class="pill"><input type="radio" name="purposeOfStay" value="Departing Flight (Transit Stay)" required><span data-i18n>Departing flight / Transit</span></label>
            <label class="pill"><input type="radio" name="purposeOfStay" value="General Stay (Locals)" required><span data-i18n>General stay (Locals)</span></label>
            <label class="pill"><input type="radio" name="purposeOfStay" value="Visiting Family Members or Guest" required><span data-i18n>Visiting family or a guest</span></label>
          </div>
          <div class="err" role="alert"></div>
        </fieldset>

        <div class="reveal" id="visitWrap">
          <div class="reveal-in">
            <input type="hidden" id="guestNameRoomNo" name="guestNameRoomNo">
            <div class="flight-row visit-row">
              <div class="field" data-f="visitGuestName">
                <label for="visitGuestName" data-i18n>Guest's name <span class="star">*</span></label>
                <input type="text" id="visitGuestName" name="visitGuestName" placeholder="e.g. Ram Shah" autocomplete="off" enterkeyhint="next">
                <div class="err" role="alert"></div>
              </div>
              <div class="field" data-f="visitRoomNo">
                <label for="visitRoomNo" data-i18n>Room no. <span class="star">*</span></label>
                <input type="text" id="visitRoomNo" name="visitRoomNo" placeholder="e.g. 203" inputmode="numeric" autocomplete="off" maxlength="6" enterkeyhint="next">
                <div class="err" role="alert"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="field" data-f="specialRequests">
          <label for="specialRequests" data-i18n>Special requests <small>(optional)</small></label>
          <div class="chips quick" id="quickReq">
            <button type="button" class="pill-btn" data-add="Early check-in" data-i18n>Early check-in</button>
            <button type="button" class="pill-btn" data-add="Late check-out" data-i18n>Late check-out</button>
            <button type="button" class="pill-btn" data-add="Quiet room" data-i18n>Quiet room</button>
            <button type="button" class="pill-btn" data-add="Extra bed / bedding" data-i18n>Extra bed</button>
            <button type="button" class="pill-btn" data-add="Dietary needs" data-i18n>Dietary needs</button>
          </div>
          <textarea id="specialRequests" name="specialRequests" rows="3" maxlength="500" placeholder="Anything else we should know?"></textarea>
        </div>
      </div>
</div>
      </section>

      <!-- STEP 3 · GUEST -->
      <section class="step" data-step="2" aria-labelledby="h2" hidden>
        <h2 id="h2" data-i18n>About you</h2>
        <p class="step-sub" data-i18n>Used for your official reservation confirmation and guest registration.</p>

        <div class="grid2">
<div class="field" data-f="customerName">
          <label for="customerName" data-i18n>Full name as on ID <span class="star">*</span></label>
          <input type="text" id="customerName" name="customerName" autocomplete="name" required enterkeyhint="next">
          <div class="err" role="alert"></div>
        </div>

        <div class="field" data-f="customerEmail">
          <label for="customerEmail" data-i18n>Email address <span class="star">*</span></label>
          <input type="email" id="customerEmail" name="customerEmail" autocomplete="email" inputmode="email" required placeholder="you@example.com">
          <div class="helper" data-i18n>Your confirmation PDF is sent here.</div>
          <div class="err" role="alert"></div>
        </div>

        </div>

        <div class="grid2">
          <div class="field" data-f="contactNumber">
            <label for="contactNumber" data-i18n>Primary contact number <span class="star">*</span></label>
            <input type="tel" id="contactNumber" name="contactNumber" autocomplete="tel" inputmode="tel" required placeholder="+977 98…">
            <label class="mini-check"><input type="checkbox" id="whatsapp" name="whatsapp" value="Yes"><span data-i18n>This number is on WhatsApp</span></label>
            <div class="err" role="alert"></div>
          </div>
          <div class="field" data-f="emergencyContactNumber">
            <label for="emergencyContactNumber" data-i18n>Emergency contact number <span class="star">*</span></label>
            <input type="tel" id="emergencyContactNumber" name="emergencyContactNumber" inputmode="tel" required placeholder="+…">
            <div class="err" role="alert"></div>
          </div>
        </div>

        <div class="grid2">
          <div class="field" data-f="idType">
            <label for="idType" data-i18n>ID type <span class="star">*</span></label>
            <select id="idType" name="idType" required>
              <option value="" data-i18n>Select…</option>
              <option data-i18n value="Passport">Passport</option>
              <option data-i18n value="National ID / Citizenship Card">National ID / Citizenship Card</option>
              <option data-i18n value="Driving Licence">Driving Licence</option>
              <option data-i18n value="Other Government ID">Other Government ID</option>
            </select>
            <div class="err" role="alert"></div>
          </div>
          <div class="field" data-f="passportId">
            <label for="passportId" data-i18n>Passport or national ID number <span class="star">*</span></label>
            <input type="text" id="passportId" name="passportId" autocomplete="off" autocapitalize="characters" required>
            <div class="err" role="alert"></div>
          </div>
        </div>

        <div class="grid2">
<div class="field" data-f="nationality">
          <label for="nationality" data-i18n>Nationality / country <span class="star">*</span></label>
          <input type="text" id="nationality" name="nationality" autocomplete="off">
          <div class="err" role="alert"></div>
        </div>

        <div class="reveal" id="visaWrap">
          <div class="reveal-in">
            <div class="field" data-f="visaExpiry">
              <label for="visaExpiry" data-i18n>Nepal visa expiry date <small>(optional, for foreign guests)</small></label>
              <input type="date" id="visaExpiry" name="visaExpiry">
            </div>
          </div>
        </div>

        </div>

        <div class="field" data-f="passportPhoto">
          <label id="photoLbl" for="passportPhoto" data-i18n>Passport or national ID photo <span class="star">*</span></label>
          <div class="drop" id="drop">
            <input type="file" id="passportPhoto" name="passportPhoto" accept="image/*">
            <div class="drop-empty" id="dropEmpty">
              <svg class="card-ico sm"><use href="#i-camera"/></svg>
              <b data-i18n>Tap to take or choose a photo</b>
              <small data-i18n>Clear photo of the photo page · JPG / PNG / HEIC</small>
            </div>
            <div class="drop-filled hidden" id="dropFilled">
              <img id="photoPrev" alt="Preview of uploaded ID">
              <div class="pf-meta"><b id="photoName"></b><small id="photoSize"></small></div>
              <button type="button" id="photoRemove" class="link-btn" data-i18n>Replace</button>
            </div>
          </div>
          <div class="helper" data-i18n>🔒 Used only to verify your identity for registration. Large photos are shrunk automatically.</div>
          <div class="err" role="alert"></div>
        </div>
      </section>

      <!-- STEP 4 · CONFIRM -->
      <section class="step" data-step="3" aria-labelledby="h3" hidden>
        <h2 id="h3" data-i18n>Review &amp; confirm</h2>
        <p class="step-sub" data-i18n>Please check everything. Tap <b>Edit</b> to change anything.</p>
        <div id="summary" class="summary"></div>

        <div class="field" data-f="termsAccepted">
          <label class="terms">
            <input type="checkbox" id="termsAccepted" name="termsAccepted" required>
            <span data-i18n>I confirm that all information provided is correct. I understand that Hotel Hera Lodge will use these details to generate and email my official reservation confirmation PDF, and will store my ID photo securely for guest registration.</span>
          </label>
          <div class="err" role="alert"></div>
        </div>
        <div class="avail-note" role="note" data-i18n><b>Note:</b> Your reservation with us has been confirmed; however, the final availability of the room will be confirmed in person once you arrive at the Hotel.</div>
        <div class="field" data-f="availabilityAck">
          <label class="terms">
            <input type="checkbox" id="availabilityAck" name="availabilityAck" required>
            <span data-i18n>I understand that the final availability of the room will be confirmed in person when I arrive at Hotel Hera Lodge.</span>
          </label>
          <div class="err" role="alert"></div>
        </div>
        <div class="msg" id="msg" role="status" aria-live="polite"></div>
      </section>
    </form>

    <div class="bar" id="bar">
      <button type="button" class="btn ghost" id="backBtn" data-i18n>Back</button>
      <button type="button" class="restart" id="restartBtn"><span aria-hidden="true">↺</span> <span data-i18n>Start over</span></button>
      <button type="button" class="btn primary" id="nextBtn"><span id="nextTxt">Continue</span><span class="spin" aria-hidden="true"></span></button>
    </div>
    <p class="credit credit-form"><span data-i18n>Design by</span> <a href="https://teamredesign.com" target="_blank" rel="noopener" data-i18n>Team Redesign</a></p>
  </main>

  <!-- ============ SUCCESS ============ -->
  <section class="success hidden" id="success" aria-live="polite">
    <div class="success-card">
      <svg class="summit" viewBox="0 0 220 120" aria-hidden="true">
        <path d="M10 112 80 34l30 34 24-24 76 68z" fill="#004e7b"/>
        <path d="m80 34 14 16-9-3-8 8-8-8z" fill="#fff"/>
        <path d="M80 34V6" stroke="#004e7a" stroke-width="3" stroke-linecap="round"/>
        <path class="flagwave" d="M80 6l28 9-28 9z" fill="#61ac27"/>
      </svg>
      <h2 id="okTitle">Reservation received!</h2>
      <p id="okText" class="muted"></p>
      <div class="refs" id="okRefs"></div>
      <div class="ok-actions">
        <button class="btn primary" id="icsBtn" type="button" data-i18n>Add to calendar</button>
        <a class="btn ghost" href="tel:+9779851090217" data-i18n>Call the hotel</a>
        <button class="btn ghost" id="againBtn" type="button" data-i18n>New reservation</button>
      </div>
    </div>
  </section>
</div>

<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
