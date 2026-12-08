# Backend (Google Apps Script + Google Sheet + Google Drive)

`Code.gs` is the complete backend. The website cannot save files or send email by itself, so it sends each
reservation to this script. The script runs as the hotel's Google account and, for every reservation:

1. checks the data, and ignores a repeated send of the same reservation (no double bookings)
2. saves the guest's **ID photo** in a **private** Drive folder (one sub-folder per booking)
3. gives the booking its numbers (`BCN-yymmdd-001` and `HHL-00001`)
4. makes a **PDF confirmation** and keeps a copy in a private Drive folder
5. adds one row to the **Reservations** sheet
6. emails the guest the PDF, and emails the hotel a new-booking notice
7. replies to the website with the two numbers

Guests never need a Google account.

## What is already set up (hotelheralodge@gmail.com)

| Piece | Where |
|---|---|
| Bookings sheet | Google Sheet **HHL Reservations**, tab **Reservations** |
| Script | Bound to that sheet (Extensions > Apps Script), project **HHL Reservation Backend** |
| ID photos | Drive folder **HHL-reservation-responses-ids** (private) |
| PDF copies | Drive folder **Hotel Hera Lodge - Confirmation PDFs (PRIVATE)** |
| Web address | The `/exec` link, saved in `.env.local` as `NEXT_PUBLIC_RESERVATION_ENDPOINT` |
| Time zone | Asia/Kathmandu (script and sheet) |

The script's own copy has your Drive folder ID inside `useMyOwnIdFolder()`. This file keeps a placeholder instead,
so nothing private goes to GitHub.

## Setting it up from scratch (new Google account or a fresh copy)

1. Create a new Google Sheet (sheets.new). **Extensions > Apps Script**.
2. Delete the sample code, paste all of `Code.gs`, **Save**.
3. *(Optional)* To keep ID photos in a folder you already have, put its ID (the part after `/folders/`) in
   `useMyOwnIdFolder()` and run it once. Otherwise the script creates its own private folder.
4. In the function list choose **setup** and press **Run**. Allow access to Drive, Sheets and Gmail
   (Google shows "hasn't verified this app": **Advanced > Go to project (unsafe)** is expected for your own script).
5. **Project Settings (gear) > Time zone > Nepal Time - Kathmandu.**
6. **Deploy > New deployment > Web app.** *Execute as:* **Me**. *Who has access:* **Anyone**. Deploy and copy the `/exec` link.
7. Put the link in `.env.local` (and in Vercel) as `NEXT_PUBLIC_RESERVATION_ENDPOINT`.
8. *(Optional)* Choose **testBooking** and Run: it sends a made-up booking through everything, with the email going to you only.
   Delete the test row and the test Drive items afterwards, then run **resetNumbering** so the first real guest is number 1.

## Automatic deploy from GitHub

Changing `backend/Code.gs` on GitHub updates the live Google script by itself. A GitHub Action
(`.github/workflows/deploy-backend.yml`) uses Google's `clasp` tool to push the code to Apps Script and publish it as a
**new version of the existing web app deployment**, so the `/exec` address never changes.

It runs on every push to `main` that touches `backend/Code.gs`, `backend/Assets.gs` (the PDF logo and stamp) or `backend/appsscript.json`, and can also be started by hand
(**Actions > Deploy backend to Google Apps Script > Run workflow**).

### One-time setup (already done for this project except the secret)

1. Google account > Apps Script **Settings** > **Google Apps Script API: On** (done).
2. On a computer: `npx @google/clasp login` and approve with the hotel's Google account. This writes `~/.clasprc.json`.
3. GitHub repository > **Settings > Secrets and variables > Actions > New repository secret**
   - Name: `CLASPRC_JSON`
   - Value: the full contents of `~/.clasprc.json` (Windows: `C:\Users\<you>\.clasprc.json`)
4. **Actions** tab > the latest "Deploy backend" run > **Re-run all jobs**. A green tick means the live script now matches GitHub.

Until the secret exists the workflow finishes with a yellow notice ("Backend not deployed"), and nothing else is affected.

### Good to know

- **GitHub is now the source of truth.** Every automatic deploy overwrites the code in the Apps Script editor. Make backend
  changes in this repository, not in the Apps Script editor (or copy your editor changes back into `backend/Code.gs` first).
- `backend/appsscript.json` holds the script's settings (time zone Asia/Kathmandu, web app runs as the hotel account, open to
  anyone). Keep it in step with the project.
- The script's private settings (the Drive folder ID, the booking counters) live in Apps Script **Script properties**, so they
  survive every deploy. The `useMyOwnIdFolder` function in this file keeps a placeholder; it is only needed on a brand-new project.
- If the Google sign-in ever expires or is revoked, repeat steps 2 and 3.
- The sign-in token can edit your Apps Script projects. Treat the secret like a password.

### Turning the automatic deploy off (or cutting its access)

Do both, so nothing can change the script any more:

1. **Remove Google's permission:** open <https://myaccount.google.com/connections> (the *Linked apps* page; the old
   `myaccount.google.com/permissions` address forwards there), choose **clasp – The Apps Script CLI**, then **Remove all access**.
   This stops the saved sign-in from working even if someone still has a copy.
2. **Delete the GitHub secret:** repository **Settings > Secrets and variables > Actions >** `CLASPRC_JSON` **> Remove**.
3. *(Optional)* Turn off the Apps Script API: <https://script.google.com/home/usersettings> > **Google Apps Script API: Off**.

After that, the backend can still be updated by hand: paste `backend/Code.gs` into the Apps Script editor and deploy a new
version of the existing web app deployment. The website keeps working either way.
## Changing the script later

With automatic deploy set up, just commit the change to `backend/Code.gs` on `main`.
Manually (without automatic deploy): paste it into Apps Script, then **Deploy > Manage deployments > pencil > Version: New version > Deploy**.
Edit the existing deployment, do not create a new one, so the `/exec` link stays the same.

## Checking that it is live

```powershell
Invoke-RestMethod -Method Post -ContentType 'text/plain;charset=utf-8' `
  -Uri 'YOUR-EXEC-URL' -Body '{"action":"ping"}'
```

Expected: `success : True` and `message : Hotel Hera Lodge reservation backend is live.`
(An HTML page or "Script function not found: doPost" means the deployment is out of date.)

## Spam and fake-booking protection

Four layers run on every reservation:

1. **Trap field and speed check.** A hidden box that people never see, and a minimum time to fill the form (25 seconds). Robots fail one or both.
2. **Cloudflare Turnstile.** A free, mostly invisible "are you human" check, verified here on the server.
3. **Server rules.** Throw-away email services are refused (list `DISPOSABLE_DOMAINS` in `Code.gs`), the same guest (same email, check-in date and name) cannot be sent twice within 30 minutes, which stops accidental double sends but still lets agents and families book several different guests with one email or phone, one address gets at most 3 codes per hour, and at most 80 bookings are taken per day. All limits are the `MAX_...` and `MIN_...` values at the top of that section.
4. **Email code.** Before a booking is accepted, the guest types a 6-digit code emailed to them. This proves the address is real and stops the form being used to send mail to strangers. The booking PDF is sent only after this.

### One-time setup for Turnstile (layers 1, 3 and 4 work without it)

1. Create a free Cloudflare account, open **Turnstile**, choose **Add widget**, add your site's domain (for example `hhl-reservations.vercel.app`) and pick **Managed**.
2. Copy the **Site key** into Vercel: Project, Settings, Environment Variables, name `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. Redeploy.
3. Copy the **Secret key** into Apps Script: Project Settings, Script properties, add `TURNSTILE_SECRET`.
4. The backend now makes one outside web request, so Google asks for one new permission. In the Apps Script editor, open `Code.gs`, choose `setup` in the function list, press Run, and allow it. Then Deploy, Manage deployments, edit the existing deployment, New version, Deploy (the address stays the same).

### Good to know

- Each code email counts toward Gmail's daily sending limit (about 100 a day for a normal Gmail account), so keep `MAX_CODES_PER_HOUR` modest.
- A guest must be online to send a reservation, because the code has to be checked.
- To allow an email domain that is on the blocklist, delete it from `DISPOSABLE_DOMAINS`.

## Languages (English, Nepali, Hindi)

The website sends the guest's language with every request. The PDF, the guest email, the verification-code email and the messages shown on the site are written in that language (tables in section 1b of `Code.gs`). The sheet row keeps the guest's own words as filled, and a **Language** column is added at the far right (the script adds the heading by itself on an existing sheet). Booking and reference numbers come from the same counter whatever the language. The hotel stamp on the PDF is the same in every language.

To check it after a deploy, run **testBookingNepali** and **testBookingHindi** once in the Apps Script editor: each sends a test booking to your own email and adds a row (delete the test rows afterwards, and run **resetNumbering** before going live).

## Keeping guests' documents safe

- Keep the Drive folders **private**. Share them only with staff who must see IDs. Never "Anyone with the link".
- ID numbers are also written in the sheet, so keep the sheet private too.
- Decide how long ID photos are kept. `setRetentionDays()` then `installDailyCleanup()` moves folders older than that
  to the Drive bin every night (restorable for about 30 days). Nothing is deleted until you run them.
- Anything a guest types that starts with `=`, `+`, `-` or `@` is stored as plain text, so it can never run as a formula.
- The `/exec` address is public by design (the website must reach it), but the script only accepts reservations with
  every required field, a valid email, sensible dates and a JPG/PNG/WebP photo under about 6 MB.

## Limits to know about

- Email goes out through the hotel's Gmail account: about 100 emails a day on a free Gmail account
  (a booking uses 2). A Google Workspace account allows far more.
- If the guest email fails, the booking is still saved; the sheet's **Email to guest** column says `FAILED - contact the guest`
  and the guest is told the hotel will contact them.
