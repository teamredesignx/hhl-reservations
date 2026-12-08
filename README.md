# Hotel Hera Lodge · Online Guest Reservation

**Live site: [hhl-reservations.vercel.app](https://hhl-reservations.vercel.app)**

A fast, friendly, installable web app that lets guests of **Hotel Hera Lodge** (Tilganga, Kathmandu, near Tribhuvan International Airport) reserve a room in four short steps, on any phone, tablet or computer. Each reservation is saved securely, the guest receives a PDF confirmation by email, and the hotel is notified instantly.

It was designed for guests of all reading and technology levels: large touch targets, plain-language questions, one-tap shortcuts, and clear, calm screens.

---

## What it does

**For the guest**

- A four-step reservation form: **Stay**, **Arrival**, **About you**, **Confirm**, with a progress road and a van that drives you through the steps.
- Plain-language date and time pickers with one-tap shortcuts (Today, Tomorrow, 1 night, 2 nights, 1 week).
- Easy pickers for airline, flight number and landing time, for country (with search) and for ID type. No tiny native menus.
- Optional airport pickup, with the flight details collected in a ticket-style layout.
- Photo upload for the guest's ID, shrunk automatically on the device before sending.
- A review screen with **Edit** buttons, a **Start over** button, and a draft that is saved automatically if the page is closed.
- **Three languages**: English, Nepali (नेपाली) and Hindi (हिन्दी). The switch sits at the top of the left panel; the logo and the big cover change with the language, and so do the confirmation PDF and the emails. The language is locked once the guest starts filling the form; **Start over** unlocks it.
- Works **offline**: a reservation completed without internet is kept safely and sent when the connection returns.
- Installable on a phone's home screen like an app (PWA).
- A **PDF confirmation** emailed automatically, with booking confirmation and reference numbers.

**For the hotel**

- Every booking becomes one row in a Google Sheet, with links to the ID photo and the PDF.
- Each guest's ID photo is stored in its own **private** Google Drive folder.
- A new-booking email arrives at the hotel's inbox with the key details.
- Repeated sends of the same reservation never create duplicate bookings.

---

## How it works

```
 Guest's phone / computer
        |
        |   Next.js web app  (hosted on Vercel, rebuilt automatically from GitHub)
        v
 Google Apps Script web app   (runs as the hotel's Google account)
        |
        +--> Google Sheet   : one row per reservation
        +--> Google Drive   : private folder for ID photos, private folder for PDFs
        +--> Gmail          : PDF to the guest, notice to the hotel
```

The website itself stores no guest data. Reservations and documents live only in the hotel's own Google account.

---

## Technology

| Area | Choice |
|---|---|
| Framework | Next.js (App Router) with React and TypeScript |
| Styling | Hand-written CSS, responsive for laptop, tablet and phone |
| App features | Progressive Web App: web manifest and service worker (offline shell and queued reservations) |
| Backend | Google Apps Script web app with Google Sheets, Google Drive and Gmail |
| Hosting | Vercel (automatic deploys from GitHub) |

---

## Project structure

| Path | What it is |
|---|---|
| `app/layout.tsx` | Page title, description, theme colour, icons, font preload |
| `app/page.tsx` | The page. Renders the form markup on the server, then starts the logic |
| `app/markup.ts` | The form's HTML (header, four steps, pop-ups, success screen) |
| `app/ReservationApp.tsx` | Small client component that starts the form logic in the browser |
| `app/globals.css` | All styling (laptop, tablet and phone layouts) |
| `lib/i18n.ts` | All Nepali and Hindi wording (English text is the key), date formats, and the code that switches the page language |
| `lib/reservation.ts` | Form logic: steps, checks, pickers, draft saving, Start over, offline queue, submit |
| `public/sw.js` | Service worker (offline shell and queued reservations) |
| `public/manifest.webmanifest` | App install settings (name, icons, colours) |
| `public/assets`, `public/icons`, `public/fonts` | Logos and covers (`hhl-logo-<language>.svg`, `hhl-cover-<language>.svg`), leaves, app icons, Montserrat and Noto Sans Devanagari fonts |
| `backend/Code.gs` | The complete Google Apps Script backend |
| `backend/appsscript.json` | Apps Script settings (time zone, web app access) |
| `backend/README.md` | Backend setup, safety and maintenance guide |
| `.github/workflows/deploy-backend.yml` | GitHub Action that deploys the backend to Google when `backend/Code.gs` changes |
| `.clasp.json` | Tells `clasp` which Apps Script project to update |
| `next.config.ts` | Security and caching headers |

---

## Getting started

Requires **Node.js 20.9 or newer**.

```bash
npm install
npm run dev        # http://localhost:3000  (the service worker is off in development)
npm run build      # production build
npm start          # run the production build locally (test the offline / install behaviour here)
```

### Configuration

Create `.env.local` (see `.env.example`) with the address of the Google Apps Script web app:

```
NEXT_PUBLIC_RESERVATION_ENDPOINT=https://script.google.com/macros/s/XXXXXXXX/exec
```

This setting is **required**. Without it the form cannot send reservations and shows a friendly "could not reach the booking service" message.

### Backend

The whole backend is `backend/Code.gs`. It is pasted into an Apps Script project attached to the reservations Google Sheet, set up once with the `setup` function, and deployed as a web app. The step-by-step guide, including privacy notes, limits and how to update it, is in [`backend/README.md`](backend/README.md).

> The backend runs inside Google, but it is kept in step with this repository: a push to `main` that changes `backend/Code.gs` is deployed to Apps Script automatically by GitHub Actions (see [ackend/README.md](backend/README.md#automatic-deploy-from-github)). The `/exec` address never changes.

---

## Deployment

The site is deployed on **Vercel** from the `main` branch of this repository.

1. Push to `main`. Vercel builds and publishes the website automatically, and GitHub Actions deploys `backend/Code.gs` to Google when it changed.
2. Environment variable on Vercel: `NEXT_PUBLIC_RESERVATION_ENDPOINT` (Production and Preview).
3. After changing `public/sw.js` or the files it caches, increase `VERSION` in `public/sw.js` so returning visitors receive the update.

---

## Privacy and security

- Guests' ID photos and details are written only to the hotel's private Google Drive and Sheet. Keep those folders private and share them only with the staff who need them.
- The Drive folder IDs and all private settings stay inside the Apps Script project. They are not in this repository.
- The backend validates every request: required fields, email format, dates, and photo type and size (JPG, PNG or WebP).
- Anything a guest types that starts with `=`, `+`, `-` or `@` is stored as plain text, so it can never run as a spreadsheet formula.
- Each reservation carries a unique id, so a repeated send is recognised and never booked twice.
- The consent tick-box tells guests their ID photo is stored securely for guest registration.

---

## About the hotel

**Hotel Hera Lodge** · Road No. 5, Tilganga, Kathmandu 44600, Nepal
Phone / WhatsApp: +977 985-1090217 · +977 984-1625002
Email: hotelheralodge@gmail.com

---

## Built by Team Redesign

This project was designed and built by **Team Redesign**, a website redesign studio. We redesign and architect websites.

| | |
|---|---|
| **Website** | [teamredesign.com](https://teamredesign.com/) |
| **Email** | [contact@teamredesign.com](mailto:contact@teamredesign.com) |
| **GitHub** | [github.com/teamredesignx](https://github.com/teamredesignx) |
| **Instagram** | [instagram.com/teamredesignx](https://www.instagram.com/teamredesignx/) |
| **X** | [x.com/teamredesignx](https://x.com/teamredesignx) |
| **YouTube** | [youtube.com/@teamredesignx](https://www.youtube.com/@teamredesignx) |
| **LinkedIn** | [linkedin.com/company/teamredesignx](https://www.linkedin.com/company/teamredesignx) |

&copy; 2026 Team Redesign. All rights reserved. Built for Hotel Hera Lodge.

## Languages

- Wording lives in `lib/i18n.ts` (English text → Nepali, Hindi). To change or add a sentence, edit that table; the English text in `app/markup.ts` / `lib/reservation.ts` is the key.
- Replace `public/assets/hhl-logo-nepali.svg` (currently a copy of the Hindi logo, as the Devanagari title is the same) if the hotel has a dedicated Nepali logo.
- What the guest picks or types is saved in their language, exactly as filled: Nepali stays Nepali and Hindi stays Hindi in the Google Sheet (a **Language** column is added at the end). Booking numbers come from one shared counter, so they never depend on the language.
- The backend (`backend/Code.gs`) writes the PDF, the guest email, the code email and its replies to the website in the guest's language. The hotel notice email stays in English.
