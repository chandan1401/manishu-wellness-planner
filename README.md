# Manishu ❤️ — Daily Health & Wellness Planner

A responsive React + Vite + TypeScript wellness planner with a premium pink/lavender theme. It includes routine tracking, hydration, meals, fitness, sleep, menstrual-cycle notes, mood journaling, skincare, medication reminders, calendar entries, analytics, data export, and PWA installation support.

## Current working mode

The project runs immediately in **local demo mode**. Entries are saved in the current browser's local storage and persist after refresh. This mode is intended for trying the interface with sample/personal entries on one device. It is not cloud-synced or a secure health-record vault.

Supabase client setup and a Row Level Security schema are included as a foundation for cloud authentication/storage. The current UI does not yet implement a complete Supabase sign-in/sync workflow. Do not enter highly sensitive health information in demo mode or deploy it as a multi-user health-record service until that integration is completed and tested.

## Requirements

- Node.js 20 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

## Production build

```bash
npm run build
npm run preview
```

## Supabase setup foundation

1. Create a Supabase project.
2. Open SQL Editor and run `database/schema.sql`.
3. Copy `.env.example` to `.env`.
4. Add the Supabase project URL and anon/public key:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

5. Restart the dev server.

The SQL schema enables RLS and restricts each user's rows to their authenticated `auth.uid()`. Never put a Supabase service-role key in a browser app. A production cloud release still needs auth screens and a tested data repository that reads/writes the `entries` table under the signed-in user.

## PWA / Android

The app includes a web manifest and service-worker generation through `vite-plugin-pwa`.

1. Deploy the production build to an HTTPS host (Vercel, Netlify, etc.).
2. Open the deployed site in Chrome on Android.
3. Use the browser menu → Install app / Add to Home screen.

For Play Store distribution, wrap the deployed PWA with Capacitor and complete Android Studio signing/release steps.

## Features implemented in this starter

- Dashboard with live totals from locally saved records
- Add, edit, delete and search entries across the wellness modules
- Mark routine tasks complete / incomplete
- Quick-add hydration presets and custom amount
- Mood quick check-in
- Weekly hydration and movement charts based on saved records
- Profile name and hydration goal settings
- Dark mode
- JSON and CSV export
- Clear local demo data with confirmation
- Responsive sidebar/mobile navigation
- PWA manifest and service worker configuration

## Health and privacy notes

Manishu is a personal organization tool, not a medical device. Cycle estimates are not medical predictions. Do not use the medication module to determine doses or treatment. Use clinician-provided instructions. The demo mode stores records in browser local storage, which can be viewed by someone with access to the same browser profile. Use a private device and configure secure cloud storage before storing sensitive health information.

## Project structure

```text
manishu/
├── public/
│   ├── icon.svg
│   └── manifest.webmanifest
├── src/
│   ├── App.tsx
│   ├── lib.ts
│   ├── main.tsx
│   └── styles.css
├── database/
│   └── schema.sql
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
