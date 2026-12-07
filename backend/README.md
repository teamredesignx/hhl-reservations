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

## Changing the script later

After any edit: **Deploy > Manage deployments > pencil > Version: New version > Deploy.**
Edit the existing deployment, do not create a new one, so the `/exec` link stays the same.

## Checking that it is live

```powershell
Invoke-RestMethod -Method Post -ContentType 'text/plain;charset=utf-8' `
  -Uri 'YOUR-EXEC-URL' -Body '{"action":"ping"}'
```

Expected: `success : True` and `message : Hotel Hera Lodge reservation backend is live.`
(An HTML page or "Script function not found: doPost" means the deployment is out of date.)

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
