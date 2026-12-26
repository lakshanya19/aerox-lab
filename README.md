# AEROX LAB — Futuristic 3D Interactive Sneaker Showroom

A full-stack, luxury 3D sneaker e-commerce experience built with **React + Vite**, **Three.js / React Three Fiber / Drei**, **GSAP**, **Framer Motion**, **Tailwind CSS**, **Supabase**, and **Razorpay** architecture.

## Quick Start (Local Development)

```bash
npm install
npm run dev
```

The app runs out-of-the-box with a full seeded catalog, persistent local cart/wishlist/orders/customizer locker, and demo Admin Lab (`admin@aeroxlab.in` / `aerox2026`).

## Connect Live Supabase & Razorpay

1. Copy `.env.example` to `.env` and fill in:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_RAZORPAY_KEY_ID`
2. Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor.
3. Deploy Razorpay Edge Functions (`supabase/functions/create-razorpay-order` and `verify-razorpay-payment`) and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in Supabase Secrets.
4. For Admin access in Supabase Auth, set `"app_metadata": { "role": "admin" }` on your admin user.

## Build & Deploy

```bash
npm run build
```
Deploy the `dist/` output to Vercel, Netlify, or Cloudflare Pages.

## 3D Asset Attribution

- `public/models/aerox-shoe.glb`: **MaterialsVariantsShoe** © 2021 Shopify, licensed under **CC BY 4.0**, sourced from [KhronosGroup/glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe).
