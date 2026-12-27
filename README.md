# KrishiMitra

Smart agriculture web application for crop recommendations, yield forecasting, fertilizer planning, live weather updates, and agronomy guidance.

## Features

- **Crop Recommendation** — Ranks the five most suitable crops using deterministic crop-specific NPK, pH, temperature, humidity, and rainfall ranges.
- **Account Security** — Supabase email/password sign-up and sign-in, password reset, persisted sessions, protected app pages, and per-account local data.
- **Yield Prediction** — Estimates expected harvest output (`kg/ha`) with trend tracking on the dashboard.
- **Fertilizer Plan** — Recommends targeted NPK dosages and pH corrections.
- **Prediction Results & History** — Interactive NPK balance chart, field health checks, search, filters, export, and print support.
- **Weather Updates & Radar Map** — Live weather and 7-day forecasts powered by [Open-Meteo](https://open-meteo.com/) plus interactive radar layers via [Windy](https://www.windy.com/).
- **AI Farming Assistant** — Built-in agronomy chat linked to your saved soil predictions and farm location.
- **Smart Tips & Multilingual UI** — Searchable farming tips and support for 22 languages with light/dark theme toggle.

## Tech Stack

- React, TypeScript, Vite
- Tailwind CSS, shadcn/ui, Recharts
- i18next, React Router
- Supabase Authentication
- Open-Meteo API & Windy Embed

## Getting Started

Configure the existing Supabase project before starting the app. If you do not already have a `.env`, copy the example and set its public project URL and publishable key:

```powershell
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

In the Supabase dashboard, enable email/password authentication and add the local and deployed app URLs to **Authentication → URL Configuration → Redirect URLs**. Include `http://localhost:5173/dashboard` and `http://localhost:5173/reset-password` for local development so confirmation and password-reset links can return to the app.

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## Build

```bash
npm run typecheck
npm run build
npm run preview
```

## Notes

- Supabase Authentication manages sign-up, sign-in, email confirmation, password reset, and persistent sessions.
- Prediction history, farm details, and uploaded avatars remain in this browser's `localStorage`, partitioned by Supabase user ID; they are not synchronized between devices.
- Existing anonymous browser records are assigned to the first account that opens the app after sign-in is added.
- Recommendation percentages are deterministic suitability estimates from broad crop-specific nutrient and growing-condition ranges (NPK 35%, pH 15%, temperature 20%, humidity 10%, rainfall 20%), not model confidence or yield guarantees. Rainfall is treated as monthly mm. Adapt the ranges to local varieties, soil tests, and extension guidance before field use.
- Never place a Supabase service-role key in a `VITE_` variable or browser code.
