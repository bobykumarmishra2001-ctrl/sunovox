# SUNOVOX — Music Learning Platform

A responsive, PWA-ready music coaching platform built with **React + Vite + Tailwind CSS**, structured for **Supabase Free Tier** (Auth, PostgreSQL, Realtime Chat) and **Google Meet** live classes.

## Roles & Modules

- **Student Portal (`My Learning Dashboard`)**
  - Clear class quota ring: **Total 36 · Completed 12 · Remaining 24**
  - Prominent **Join Live Class** button (Google Meet link)
  - Assigned mentor profile card (`Pt. Aarav Kulkarni`)
  - Next payment date & UPI details
  - Daily Riyaz / Practice Plan checklist
  - Direct Teacher Chat
- **Teacher Studio**
  - Live teaching queue with **Go Live** & **Mark Completed** (auto-updates Student's Completed/Remaining count!)
  - Group batches & student progress tracker
  - Direct Student Chat
- **Admin Console**
  - Overview with KPIs & monthly fee revenue chart
  - **Student CRM** (search, filter, add students, assign mentors & class packs)
  - **Class Schedule & Google Meet links**
  - **Group Classes / Batches**
  - **Manual Payments Ledger** (UPI / Bank Transfer / Cash — auto-extends renewal date by 30 days)
  - **Renewals Tracker** (one-click WhatsApp reminder copy & mark renewed)
  - **Free Demo Leads** (convert demo requests straight into the Student CRM)

## Run Locally

```bash
npm install
npm run dev
```

By default, SUNOVOX runs in **Demo Mode** with full `localStorage` persistence so every feature works immediately without setup.

## Connect Free Supabase Backend (Optional)

1. Create a free project on [Supabase](https://supabase.com).
2. Run [`supabase/schema.sql`](./supabase/schema.sql) inside the Supabase SQL Editor.
3. Copy `.env.example` to `.env` and add:
   ```env
   VITE_SUPABASE_URL=your_project_url
   VITE_SUPABASE_ANON_KEY=your_anon_key
   ```
4. Restart the dev server.

## Install as Mobile App (PWA)

Open the deployed URL on Android (Chrome → **Add to Home Screen**) or iPhone (Safari → **Share → Add to Home Screen**). Includes `manifest.json`, vector icon, and `sw.js` service worker.
