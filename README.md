# Hotel Hera Lodge · Online Guest Reservation

Live site: **https://hhl-reservations.vercel.app**

A Next.js (App Router, TypeScript) version of the reservation form. It is an installable PWA
(works offline, can be added to the home screen) and sends each reservation to a Google Apps Script web app.

## What is where

| Path | What it is |
|---|---|
| `app/layout.tsx` | Page title, description, theme colour, icons, font preload |
| `app/page.tsx` | The page. Renders the form markup on the server, then starts the logic |
| `app/markup.ts` | The form's HTML (header, 4 steps, pop-ups, success screen) |
| `app/ReservationApp.tsx` | Small client component that starts the form logic in the browser |
| `app/globals.css` | All styling (laptop, tablet and phone layouts) |
| `lib/reservation.ts` | The form logic: steps, validation, pickers, draft saving, Start over, offline queue, submit |
| `public/sw.js` | Service worker (offline shell + queued reservations) |
| `public/manifest.webmanifest` | PWA settings (name, icons, colours) |
| `public/assets`, `public/icons`, `public/fonts` | Logo, cover image, leaves, app icons, Montserrat font |
| `backend/Code.gs` | The complete Google Apps Script backend: receives bookings, saves ID photos to Drive, makes the PDF, writes the sheet, sends the emails |
| `backend/README.md` | Setup guide for the Apps Script and Drive folder |
| `next.config.ts` | Security and cache headers |

## Run it on your computer

```bash
npm install
npm run dev        # http://localhost:3000   (the service worker is switched off in dev)
npm run build      # production build
npm start          # run the production build (try the offline/PWA behaviour here)
```

Needs Node 20.9 or newer.

## Settings

Copy `.env.example` to `.env.local` and set your Apps Script address:

```
NEXT_PUBLIC_RESERVATION_ENDPOINT=https://script.google.com/macros/s/XXXX/exec
```

If it is left out, the form shows a "could not reach the booking service" message instead of sending.

## IMPORTANT: Google Apps Script backend (and Google Drive for ID photos)

The form posts to your Apps Script web app, and the script saves each guest's ID photo into a private Google Drive folder.
The whole backend is `backend/Code.gs`: paste it into the Apps Script attached to the reservations Google Sheet, run `setup`, and deploy it as a Web app.
**Step-by-step guide: `backend/README.md`.** Until this is done, real submissions fail with
"Script function not found: doPost" (the script is not deployed yet).

## Put it on GitHub

```bash
git init
git add .
git commit -m "Hotel Hera Lodge reservation (Next.js)"
git branch -M main
git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
git push -u origin main
```

(No Git on the computer? Create an empty repository on github.com, then use
**Add file > Upload files** and drag in everything in this folder except `node_modules` and `.next`.)

## Host it on Vercel

1. Go to vercel.com, **Add New > Project**, and import the GitHub repository.
2. Vercel detects Next.js by itself. Leave the build settings as they are.
3. Name the project **hhl-reservations** (this gives the address `hhl-reservations.vercel.app`).
4. Under **Environment Variables**, add `NEXT_PUBLIC_RESERVATION_ENDPOINT` = your Apps Script `/exec` link. **Required**: without it the form cannot send reservations.
5. Click **Deploy**. Every later push to `main` redeploys automatically.

After the first deploy, open the site on a phone and choose **Add to Home Screen** to check the app install.

## Notes

- `lib/reservation.ts` is the original page logic moved across as-is (it has `// @ts-nocheck` at the top).
  The layout, page, config and starter component are fully typed.
- When you change the service worker or the files it caches, bump `VERSION` in `public/sw.js`
  so returning visitors get the update.
