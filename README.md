# 🌍 Wanderlust — Advanced Travel Planning App

A full-featured, production-grade travel planning web app built with **React + Vite + Firebase**.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🔐 **Auth** | Email/password + Google Sign-In via Firebase Auth |
| 🗺️ **Trip Planner** | 6-step wizard: destination → dates → group → vibe → budget → review |
| 🏨 **Hotels** | Live hotel search via Google Places API with ratings, photos, reviews, price levels |
| 🗺️ **Interactive Map** | Dark-themed Google Maps with hotel/restaurant/attraction layers |
| 📅 **Itinerary Builder** | Day-by-day planner with drag-edit activities, saved to Firestore |
| 💰 **Budget Tracker** | Track expenses by category with pie charts (Recharts) |
| 🧳 **Packing Lists** | Smart packing templates per trip type, checkboxes, saved to Firestore |
| ⛅ **Weather** | Live weather + 5-day forecast via OpenWeatherMap |
| 🌍 **Explore Page** | Browse 12+ curated destinations with filters |
| 👤 **Profile** | User preferences, currency, unit system |
| 💾 **Firebase** | All trip data, itineraries, hotels, packing lists saved per user |

---

## 🚀 Setup in 10 Minutes

### Step 1 — Clone & Install

```bash
# Unzip the project
cd wanderlust
npm install
```

### Step 2 — Get Your Free API Keys

#### A) Firebase (Required — stores all user data)
1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project → Add Web App
3. Go to **Authentication** → Sign-in methods → Enable **Email/Password** + **Google**
4. Go to **Firestore Database** → Create database → Start in **test mode**
5. Go to **Project Settings** → copy your config values

#### B) Google Maps + Places (For live hotels & maps)
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create project → Enable these APIs:
   - **Maps JavaScript API**
   - **Places API**
   - **Geocoding API**
3. Create an API Key → copy it
4. **Free:** $200/month credit = ~100,000 map loads free

#### C) OpenWeatherMap (For live weather)
1. Go to [openweathermap.org](https://openweathermap.org/api)
2. Sign up free → Get API Key
3. **Free tier:** 1,000 calls/day

#### D) Unsplash (For destination photos)
1. Go to [unsplash.com/developers](https://unsplash.com/developers)
2. New Application → copy Access Key
3. **Free tier:** 50 requests/hour

### Step 3 — Configure Environment

```bash
cp .env.example .env.local
```

Then edit `.env.local` and fill in all your keys:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-app.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-app-id
VITE_FIREBASE_STORAGE_BUCKET=your-app.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123

VITE_GOOGLE_MAPS_API_KEY=AIzaSy...
VITE_OPENWEATHER_API_KEY=abc123...
VITE_UNSPLASH_ACCESS_KEY=abc123...
```

### Step 4 — Run

```bash
npm run dev
# Opens at http://localhost:5173
```

### Step 5 — Build for Production

```bash
npm run build
# Output in /dist — deploy to Vercel, Netlify, or Firebase Hosting
```

---

## 🔥 Firebase Security Rules

For production, update your Firestore rules:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }
    match /trips/{tripId} {
      allow read, write: if request.auth != null && 
        (resource == null || resource.data.userId == request.auth.uid);
    }
    match /itineraries/{tripId} {
      allow read, write: if request.auth != null;
    }
    match /budgets/{tripId} {
      allow read, write: if request.auth != null;
    }
    match /packingLists/{tripId} {
      allow read, write: if request.auth != null;
    }
    match /savedHotels/{docId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

---

## 📁 Project Structure

```
src/
├── components/
│   ├── dashboard/     # BudgetTab, PackingTab
│   ├── hotels/        # HotelsTab (Google Places)
│   ├── maps/          # MapTab (Google Maps)
│   ├── planner/       # ItineraryTab
│   ├── weather/       # WeatherTab (OpenWeather)
│   └── ui/            # Navbar
├── context/
│   └── AuthContext.jsx
├── lib/
│   ├── firebase.js    # Firebase init
│   ├── firestore.js   # All DB helpers
│   ├── api.js         # External API calls
│   └── store.js       # Zustand global state
├── pages/
│   ├── LandingPage.jsx
│   ├── AuthPage.jsx
│   ├── DashboardPage.jsx
│   ├── PlannerPage.jsx
│   ├── TripDetailPage.jsx
│   ├── ExplorePage.jsx
│   └── ProfilePage.jsx
└── index.css
```

---

## 🌐 Deploy to Vercel (Free)

```bash
npm install -g vercel
vercel
# Follow prompts — add environment variables in Vercel dashboard
```

---

## 💡 Demo Mode

The app works **without any API keys** — it shows demo hotels, a placeholder map, and sample weather data. Add API keys progressively as needed.

---

## 🛠️ Tech Stack

- **React 18** + **Vite**
- **Firebase** (Auth + Firestore + Storage)
- **Framer Motion** (animations)
- **Tailwind CSS** (styling)
- **Zustand** (state management)
- **Recharts** (budget charts)
- **React Router v6** (routing)
- **Google Maps/Places API**
- **OpenWeatherMap API**
- **Unsplash API**
