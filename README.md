# 🏠 Balay Isabel — Villa Booking Website

A beautiful booking website for Balay Isabel villa in San Juan, La Union.

## Features

- 🏖️ Stunning tropical landing page
- 📸 Photo gallery
- 📦 5 booking packages (Couple, Trio, Squad, Dabarkads, Family Dabarkads)
- 📅 Interactive calendar with availability display
- 💳 4-step booking: Details → Payment → Upload Proof → Confirmation
- 💰 Dynamic pricing (base rate + extra guests × ₱300 × nights)
- 📱 GCash & Maya QR code payment
- 📤 Payment screenshot upload
- ⚙️ Admin panel with:
  - Booking management (confirm/decline)
  - Editable package pricing
  - Date blocking
  - House rules editor
  - Cancellation policy editor
  - Contact info & check-in/out times
- 📱 Mobile responsive with hamburger menu
- 🗄️ Supabase database for persistent storage

---

## 🚀 Deployment Guide (Step by Step)

### Step 1: Set up Supabase (Free Database)

1. Go to [https://supabase.com](https://supabase.com) and create a free account
2. Click **"New Project"** → name it `balay-isabel`
3. Wait for the project to be created
4. Go to **SQL Editor** (left sidebar)
5. Copy-paste the entire contents of `supabase-setup.sql` and click **Run**
6. Go to **Settings → API** and copy:
   - `Project URL` (looks like `https://xxxxx.supabase.co`)
   - `anon public` key (long string starting with `eyJ...`)

### Step 2: Deploy to Vercel

1. Go to [https://vercel.com](https://vercel.com) and sign up (free)
2. Push this project to a GitHub repository:
   ```bash
   cd balay-isabel
   git init
   git add .
   git commit -m "Initial commit"
   # Create a repo on GitHub, then:
   git remote add origin https://github.com/YOUR_USERNAME/balay-isabel.git
   git push -u origin main
   ```
3. In Vercel, click **"Add New Project"** → import your GitHub repo
4. Before deploying, add **Environment Variables**:
   - `VITE_SUPABASE_URL` → paste your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` → paste your Supabase anon key
5. Click **Deploy** ✅

Your site will be live at `https://balay-isabel.vercel.app` (or your custom domain)!

### Step 3: Customize

1. Visit your live site
2. Click ⚙️ → enter password `balayisabel2024`
3. Update your:
   - Contact number
   - Facebook page link
   - Package prices
   - House rules
   - Cancellation policy
   - Admin password (change it!)

---

## 🖼️ Replace Stock Photos

Replace the image URLs in `src/defaults.js` → `GALLERY_IMAGES` array with your actual villa photos.

**Option A:** Upload photos to [ImgBB](https://imgbb.com) or [Cloudinary](https://cloudinary.com) and use their URLs.

**Option B:** Place photos in the `public/` folder and reference them as `/photo1.jpg`.

---

## 💰 Add GCash & Maya QR Codes

Place your QR code images in the `public/` folder, then update `src/BookingModal.jsx` — replace the "QR Here" placeholder divs with `<img>` tags.

---

## 🛠️ Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:5173`

---

## 📁 Project Structure

```
balay-isabel/
├── index.html
├── package.json
├── vite.config.js
├── supabase-setup.sql    ← Run this in Supabase SQL Editor
├── .env.example           ← Copy to .env and add your keys
├── public/                ← Put villa photos & QR codes here
└── src/
    ├── main.jsx
    ├── index.css
    ├── App.jsx            ← Main app with all sections
    ├── defaults.js        ← Settings, amenities, reviews, colors
    ├── utils.js           ← Helper functions
    ├── supabase.js        ← Database connection
    ├── MiniCalendar.jsx   ← Calendar component
    ├── BookingModal.jsx   ← 4-step booking flow
    └── AdminPanel.jsx     ← Admin dashboard
```
