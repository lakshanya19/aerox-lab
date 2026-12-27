<div align="center">

<img src="./public/images/shoes/hero-showroom.jpg" alt="AEROX LAB — Futuristic 3D Sneaker Showroom" width="100%" />

# AEROX LAB

### Futuristic 3D Interactive Sneaker Showroom & Bespoke Customisation Studio

*Not just sneakers. A statement.*

[![Live Demo](https://img.shields.io/badge/LIVE_DEMO-aerox--lab.vercel.app-FF5500?style=for-the-badge&logo=vercel&logoColor=white)](https://aerox-lab.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/GITHUB-lakshanya19%2Faerox--lab-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/lakshanya19/aerox-lab)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?style=flat-square&logo=three.js&logoColor=white)](https://threejs.org)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Auth_&_DB-3FCF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com)
[![Asset License](https://img.shields.io/badge/3D_Asset-CC_BY_4.0-B6FF00?style=flat-square&labelColor=111115)](https://creativecommons.org/licenses/by/4.0/)

<br />

**[Live Demo](https://aerox-lab.vercel.app)** · **[Features](#-features)** · **[Architecture](#-architecture)** · **[Performance](#-performance-optimizations)** · **[Quick Start](#-quick-start)** · **[Supabase & Razorpay](#-supabase--razorpay-setup)** · **[Demo Access](#-interactive-demo-access)**

</div>

---

## ⚡ Overview

**AEROX LAB** is a full-stack luxury 3D sneaker e-commerce storefront and real-time bespoke customisation studio built with **React + Vite**, **Three.js / React Three Fiber**, **Tailwind CSS**, **Zustand**, **Supabase**, and **Razorpay** server-verified payment architecture.

It runs **out-of-the-box in local demo mode** (persistent cart, wishlist, saved designs, order management, and Admin Lab dashboard) and seamlessly connects to **live Supabase Auth, Postgres, Storage, and Razorpay Edge Functions** once environment variables are added.

---

## ✨ Features

| Area | Capabilities |
| :--- | :--- |
| **Seamless 3D Editorial Hero** | Full-screen color-reactive stage with a floating 360° PBR sneaker over an elliptical turntable ring, giant subtle `AEROX` watermark, `PREV` / `NEXT` model switcher, UK 3–12 size selector, INR price, and instant `ADD TO CART`. |
| **Unified Real-Time 3D PBR Engine** | Powered by a **1.04 MB** optimized scanned `.glb` sneaker (`aerox-shoe.glb`) with procedural local softbox HDRI lighting, `ACESFilmicToneMapping`, `ContactShadows`, smooth `OrbitControls`, zoom, auto-spin toggle, and camera angle presets (`3/4`, `SIDE`, `FRONT`, `HEEL`, `TOP`, `SOLE`). |
| **Live UV-Island Customisation Studio** | Customise **Upper**, **Sole**, **Laces**, **Logo**, **Heel**, and **Side Panel** colors plus materials (**Carbon Mesh**, **Matte Leather**, **Engineered Knit**, **Ballistic Nylon**) directly on the 3D UV texture with interactive callout tags, live angle thumbnail previews, Reset, Save Design to Lab Locker, and Add to Cart. |
| **Consistent Card & Cart Renders** | Single-context offscreen WebGL snapshot renderer (`src/lib/glbSnapshotter.ts`) generates lazy, cached WebP renders matching each SKU and bespoke custom design across product cards, cart drawer, wishlist, and search — zero WebGL context bloat. |
| **Full E-Commerce Flow** | Instant search modal, category filters, price slider, sorting (popularity, newest, price), in-stock filter, UK 3–12 size validation & size guide modal, promo codes (`AEROX10`, `FUTURE20`), free-shipping progress bar (≥ ₹15,000), wishlist drawer, and checkout flow. |
| **Protected Admin Lab Dashboard** | Sales KPIs & inventory health bars, add/edit/delete shoes, upload fallback images & `.glb`/`.gltf` files, manage UK 3–12 stock per size, toggle featured homepage products, manage categories, update order statuses, inspect customers, and manage discount codes. |

---

## 🎨 Concept Studio Gallery

> *Early studio photography concepts archived in `public/images/shoes/` alongside the live unified 3D PBR sneaker showcase.*

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./public/images/shoes/nx-700.jpg" alt="AEROX NX-700" width="100%" />
      <br /><strong>AEROX NX-700</strong><br /><sub>Futuristic Running · ₹18,999</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/shoes/vx-9.jpg" alt="AEROX VX-9 Monolith" width="100%" />
      <br /><strong>AEROX VX-9 MONOLITH</strong><br /><sub>Streetwear · ₹16,499</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/shoes/kinetix-hi.jpg" alt="KINETIX APEX HI" width="100%" />
      <br /><strong>KINETIX APEX HI</strong><br /><sub>Basketball · ₹21,499</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="./public/images/shoes/zero-g.jpg" alt="AEROX ZERO-G KNIT" width="100%" />
      <br /><strong>AEROX ZERO-G KNIT</strong><br /><sub>Minimal Everyday · ₹12,999</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/shoes/obsidian-x.jpg" alt="OBSIDIAN-X // FOUNDRY" width="100%" />
      <br /><strong>OBSIDIAN-X // FOUNDRY</strong><br /><sub>Limited Collab · ₹29,999</sub>
    </td>
    <td align="center" width="33%">
      <img src="./public/images/shoes/stratos-gt.jpg" alt="STRATOS GT" width="100%" />
      <br /><strong>STRATOS GT</strong><br /><sub>Long-Distance Runner · ₹15,499</sub>
    </td>
  </tr>
</table>

---

## 🏗 Architecture

```mermaid
flowchart LR
    U[Browser / Mobile] --> APP[React + Vite SPA]
    APP --> LAZY[Lazy-Loaded Routes]
    LAZY --> HERO[Seamless 3D Hero]
    LAZY --> SHOW[Showroom & PDP]
    LAZY --> CUST[3D Customizer Studio]
    LAZY --> ADMIN[Admin Lab Dashboard]

    HERO --> GLB[RealGLBSneakerCanvas]
    SHOW --> GLB
    CUST --> GLB
    GLB --> TEX[glbTexture.ts<br/>UV-Island PBR Shader]
    SNAP[glbSnapshotter.ts<br/>Shared Offscreen WebGL] --> TEX

    APP --> STORE[Zustand Store<br/>Persist + Sync]
    STORE -. optional .-> SB[(Supabase Postgres<br/>+ Auth + Storage)]
    APP --> EDGE[Supabase Edge Functions<br/>create & verify Razorpay]
    EDGE --> RZP[Razorpay API]
```

<details>
<summary><b>💳 Razorpay Payment Verification Flow (Click to Expand)</b></summary>

<br />

```mermaid
sequenceDiagram
    actor User
    participant UI as CheckoutPage
    participant FnCreate as Edge Fn: create-razorpay-order
    participant RZP as Razorpay Checkout
    participant FnVerify as Edge Fn: verify-razorpay-payment
    participant DB as Supabase Postgres

    User->>UI: Submit Indian shipping address & choose Razorpay
    UI->>FnCreate: Invoke { amountInr, receipt }
    FnCreate->>RZP: Create server-side order (paise)
    RZP-->>FnCreate: razorpay_order_id
    FnCreate-->>UI: Return order payload
    UI->>DB: Insert order (payment_status = awaiting_verification)
    UI->>RZP: Open Razorpay modal
    RZP-->>UI: { order_id, payment_id, signature }
    UI->>FnVerify: Send IDs + signature
    FnVerify->>FnVerify: Verify HMAC-SHA256 with RAZORPAY_KEY_SECRET
    FnVerify->>DB: Update payment_status = paid
    FnVerify-->>UI: { verified: true }
```

> **Security:** Card numbers are never handled or stored by the frontend or database. Orders are never marked `paid` client-side without server HMAC-SHA256 verification.

</details>

<details>
<summary><b>🗂 Project Structure (Click to Expand)</b></summary>

<br />

```text
aerox-lab/
├── public/
│   ├── images/shoes/             # Concept studio renders
│   └── models/aerox-shoe.glb     # Optimized 1.04 MB scanned PBR sneaker
├── src/
│   ├── components/
│   │   ├── 3d/
│   │   │   ├── RealGLBSneakerCanvas.tsx  # Live 360° R3F PBR viewer
│   │   │   ├── RealisticShoeStage.tsx    # Unified stage wrapper
│   │   │   ├── PhotoRecolorCanvas.tsx    # Flood-fill photo recolor canvas
│   │   │   ├── RealisticOrbitViewer.tsx  # 360° photo turntable viewer
│   │   │   ├── SneakerCanvas.tsx         # Fallback procedural canvas
│   │   │   ├── SneakerModel.tsx          # Procedural mesh geometry
│   │   │   └── materials.ts              # Procedural bump textures
│   │   ├── admin/AdminDashboard.tsx      # Protected operations dashboard
│   │   ├── cart/                         # Cart drawer, wishlist & search
│   │   ├── checkout/CheckoutPage.tsx     # Razorpay & COD checkout
│   │   ├── common/                       # ProductCard, ShoeThumbnail3D, Toasts
│   │   ├── customizer/CustomizerStudio.tsx
│   │   ├── home/LandingPage.tsx          # Seamless editorial hero & sections
│   │   ├── layout/                       # Navbar & Footer
│   │   ├── product/ProductDetailPage.tsx
│   │   └── showroom/ShowroomPage.tsx
│   ├── data/seedCatalog.ts       # 6 seeded silhouettes, discounts & orders
│   ├── lib/
│   │   ├── glbTexture.ts         # Shared UV-island PBR recolor shader
│   │   ├── glbSnapshotter.ts     # Single-context offscreen snapshot cache
│   │   └── supabase.ts           # Supabase client & storage upload helper
│   ├── store/useStore.ts         # Zustand persisted state + Supabase sync
│   ├── types/index.ts
│   └── utils/format.ts
├── supabase/
│   ├── migrations/001_initial_schema.sql
│   └── functions/
│       ├── create-razorpay-order/index.ts
│       └── verify-razorpay-payment/index.ts
├── vercel.json                   # Immutable CDN caching & SPA rewrites
└── vite.config.ts
```

</details>

---

## 🚀 Performance Optimizations

| Optimization | Before | After | Impact |
| :--- | ---: | ---: | :--- |
| **`aerox-shoe.glb` payload** | `7.47 MB` | **`1.04 MB`** | **86% smaller** (removed 2 unused diffuse maps, resized active maps to 1024px) |
| **Main JS entry chunk** | `245.09 kB` | **`140.30 kB`** *(41.5 kB gzip)* | **43% smaller** initial bundle |
| **Motion chunk** | `193.37 kB` | **`122.18 kB`** *(40.3 kB gzip)* | **37% smaller** (dropped GSAP from homepage) |
| **Route bundles** | Eager | **Lazy (`React.lazy`)** | Showroom `5 kB`, PDP `11 kB`, Checkout `12 kB`, Customizer `13 kB`, Admin `23 kB` |
| **UV recolor & snapshot buffer** | `1024 × 1024` | **`512 × 512` (WebP)** | **4× fewer pixels** processed per colour switch |
| **Product card rendering** | Eager | **`IntersectionObserver`** | Off-screen cards never block Hero paint |
| **CDN delivery** | Default | **Preload + immutable** | `<link rel="preload">` + 1-year `Cache-Control` in `vercel.json` |

---

## 🎮 Interactive Demo Access

Try every feature live at **[https://aerox-lab.vercel.app](https://aerox-lab.vercel.app)**:

| Feature | Demo Input |
| :--- | :--- |
| **Admin Lab Dashboard** | Click **ADMIN LAB** → `admin@aeroxlab.in` / `aerox2026` *(local demo mode)* |
| **10% Off Promo Code** | `AEROX10` *(orders ≥ ₹10,000)* |
| **20% Off Promo Code** | `FUTURE20` *(orders ≥ ₹25,000)* |
| **Free Express Shipping** | Automatically unlocked on orders **≥ ₹15,000** |

---

## 🛠 Quick Start

```bash
git clone https://github.com/lakshanya19/aerox-lab.git
cd aerox-lab
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## 🔐 Supabase & Razorpay Setup

<details>
<summary><b>1. Environment Variables (Click to Expand)</b></summary>

<br />

Copy `.env.example` to `.env`:

```env
# Optional — app uses persistent local demo mode if omitted
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key

# Public Razorpay Key ID (secret MUST only stay in Supabase Secrets)
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

</details>

<details>
<summary><b>2. Database Schema & RLS (Click to Expand)</b></summary>

<br />

Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor. It provisions:
- `categories`, `products`, `discount_codes`, `orders`, `newsletter_subscribers`
- Public `aerox-assets` Storage bucket for images and `.glb`/`.gltf` uploads
- Row-Level Security using `app_metadata.role = 'admin'` (never `user_metadata`)

To grant admin privileges to a Supabase Auth user, set:

```json
{ "role": "admin" }
```

in that user's **`app_metadata`**.

</details>

<details>
<summary><b>3. Deploy Razorpay Edge Functions (Click to Expand)</b></summary>

<br />

```bash
supabase secrets set RAZORPAY_KEY_ID=rzp_test_xxx RAZORPAY_KEY_SECRET=xxx
supabase functions deploy create-razorpay-order
supabase functions deploy verify-razorpay-payment
```

</details>

---

## 📄 Attribution & License

- **3D Sneaker Scan (`public/models/aerox-shoe.glb`):** *MaterialsVariantsShoe* © 2021 **Shopify**, licensed under **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**, sourced from [KhronosGroup/glTF-Sample-Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/MaterialsVariantsShoe) and optimized for web delivery (unused textures stripped and active textures resized to 1024px).
- Built & deployed with **Vercel** — live at **[aerox-lab.vercel.app](https://aerox-lab.vercel.app)**.

<div align="center">

<sub><b>AEROX LAB</b> — Crafted for the future of interactive footwear commerce.</sub>

</div>
