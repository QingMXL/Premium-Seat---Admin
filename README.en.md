<h1 align="center">🛠 Premium Seat · Platform Console</h1>

<p align="center"><b>全局纵览，运营有数 · The whole platform, at a glance</b></p>
<p align="center"><i>The operations console of the Premium Seat restaurant-reservation platform — where the platform team manages restaurants, merchants, orders, users and curated content</i></p>

<p align="center">
  <a href="./README.md"><img src="https://img.shields.io/badge/lang-简体中文-B8923F?style=for-the-badge" alt="简体中文"></a>
  <a href="./README.en.md"><img src="https://img.shields.io/badge/lang-English-0E3D33?style=for-the-badge" alt="English"></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=fff&labelColor=20232A" />
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=fff" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=fff" />
  <img src="https://img.shields.io/badge/License-MIT-green" />
</p>

---

## 🖥 Screenshots

<p align="center">
  <img src="screenshots/admin-dashboard.png" width="100%" alt="Platform overview dashboard" />
</p>
<p align="center">
  <img src="screenshots/admin-restaurants.png" width="49.5%" alt="Restaurant management" />
  <img src="screenshots/admin-login.png" width="49.5%" alt="Admin login" />
</p>
<p align="center"><sub>Overview dashboard · Restaurant management · Admin login (live data from Supabase)</sub></p>

## 🌟 About

This is the **platform console** of the three-sided **Premium Seat** platform. While diners book through the consumer app and restaurants fulfil through the merchant console, the whole business converges here — operators sign in to track onboarded restaurants, registered users, order volume and cumulative revenue on the overview dashboard, manage restaurant listings (create / edit / availability), merchant-account bindings, platform-wide orders and consumer profiles, and curate the discover-page themes and rankings. All three sides share one Supabase database, with the platform console holding the widest data scope as the operational nerve centre.

## ✨ Features

| Area | Page | Highlights |
|------|------|-----------|
| Overview | Dashboard | Restaurants / users / orders / revenue cards + latest bookings |
| Business | Restaurants | List, search, create / edit, availability toggle |
| Business | Merchants | Merchant ↔ restaurant account bindings |
| Business | Orders | Platform-wide order browsing & filtering |
| Business | Users | Consumer profiles & points |
| Content | Content | Discover-page themes & rankings |
| Content | Analytics | Platform-level business analytics |

## 🚀 Quick start

```bash
npm install
cp .env.example .env      # fill in your Supabase URL & key
npm run dev               # → http://localhost:5175
```

Admin accounts are provisioned via `create_admin.mjs` (written to the `platform_admins` table), e.g. `admin@platform.com`.

## 🔒 Authorization model

- Admin accounts live in the `platform_admins` table (linked to Supabase Auth)
- On the database side, the `is_platform_admin()` function + RLS policies grant full-table visibility
- The data client uses service_role in development; production should switch to the anon key + admin session via RLS

## 🛠 Tech stack

React 18 · Vite 5 · React Router v6 · Supabase (PostgreSQL + PostgREST + Auth) · pure-CSS admin styling (no UI framework)

## 🔗 Sibling repositories

| Repo | Role |
|------|------|
| [premium-seat-booking-app](https://github.com/QingMXL/premium-seat-booking-app) | Consumer app (C-side): discover, floor-plan seat picking, deposit lock |
| [premium-seat-merchant-app](https://github.com/QingMXL/premium-seat-merchant-app) | Merchant console (B-side): confirm bookings, check-in, tables & dishes |
| **this repo** | Platform console: platform-wide operations |

## 📄 License

MIT © 2026
