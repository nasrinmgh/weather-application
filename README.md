# Weather Application — Bluehour

A calm, blue-toned weather studio with Firebase authentication and OpenWeather forecasts. Users can create an account, sign in, save favourite cities, pick a default city, and explore an animated weather page whose sky changes with the current conditions.

**Live demo:** [Weather Application](https://weather-application-202.vercel.app/)

## Features

- **Recruiter demo access:** the login form opens with a dedicated demo email and password already filled in, so a visitor only has to press **Sign in** (the account is created automatically on the first demo login)
- **Bluehour redesign:** a cohesive blue palette, editorial typography, line-art weather icons and a custom SVG favicon
- **Animated weather backgrounds:** ten sky modes (clear day/night, partly cloudy day/night, overcast, rain, drizzle, thunderstorm, snow, mist) with moving sun rays, stars, drifting clouds, rain, lightning, snow and fog
- **Current weather mode card:** a dedicated "current mode" panel with its own animated icon and a short reading of what the sky feels like
- **Current conditions:** temperature, description, feels-like temperature, today's high/low, humidity, visibility and wind
- **Toast notifications:** accessible, dismissible toasts for sign-in feedback, validation, saved places, search results and forecast errors
- **Saved locations drawer:** add cities by search, remove them with a confirmation dialog, and choose which city opens first
- **Forecasts:** switch between the 3-hourly forecast strip and a five-day daily summary, with keyboard support on the tabs
- **Authentication:** sign up, log in, password reset email, show/hide password and log out with Firebase Authentication
- **Persistent session:** refreshing the page keeps you logged in
- **Responsive layout:** designed for desktop, tablet and mobile, including a bottom-sheet location manager on phones

## Recruiter Demo Access

When a signed-out visitor opens the app, the login form is pre-filled with:

```text
Email:    recruiter@bluehour.app
Password: Bluehour2026!
```

A “Recruiter preview” notice explains that the demo details are filled in and that they only need to press **Sign in**. The **Use my own** button clears the fields for normal users.

- If the demo account does not exist in Firebase yet, the first demo sign-in creates it with `createUserWithEmailAndPassword` and signs in; later visits use the normal sign-in path.
- After logging out, the form reloads with the demo details filled in again.
- To use a different demo account, edit `js/demo-account.js`. The first login with the new details creates that account automatically.
- The demo credentials are public by design. They only unlock the app UI for the preview; saved cities stay in the visitor's own `localStorage`. Do not put private user data in this demo account in Firebase.

Email/Password sign-in must be enabled in Firebase, and your deployed domain must be listed under **Authentication → Settings → Authorized domains**.

## Screenshots

|                                Login                                |                                Sign up                                |                               Home                               |
| :-----------------------------------------------------------------: | :-------------------------------------------------------------------: | :--------------------------------------------------------------: |
| <img src="screenshots/login.png" width="220" alt="Login page"> | <img src="screenshots/signup.png" width="220" alt="Sign up page"> | <img src="screenshots/home.png" width="220" alt="Home page"> |

|                                  Saved locations                                  |                                    Hourly forecast                                    |                                   Daily forecast                                   |
| :-------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------: | :--------------------------------------------------------------------------------: |
| <img src="screenshots/locations.png" width="220" alt="Saved locations drawer"> | <img src="screenshots/hourly.png" width="220" alt="Rain mode with hourly forecast"> | <img src="screenshots/daily.png" width="220" alt="Partly cloudy mode with daily forecast"> |

## Tech Stack

- HTML, CSS, vanilla JavaScript (ES modules, no framework)
- [Firebase Authentication](https://firebase.google.com/docs/auth) (loaded from the Firebase CDN)
- [OpenWeather API](https://openweathermap.org/api) (5-day / 3-hour forecast and geocoding), called through serverless functions in `api/` (and served locally by Vite middleware)
- [Vite](https://vitejs.dev/) for the local dev server only

## Project Structure

```
weather-application/
├── index.html              # App shell, account menu, favicon and styles
├── favicon.svg             # Bluehour brand favicon
├── vite.config.js          # Vite dev/preview server + local /api middleware
├── vercel.json             # Vercel static-site configuration
├── package.json
├── .env.example            # Template for the OpenWeather API key
├── api/
│   ├── weather.js          # Serverless route for the OpenWeather forecast endpoint
│   └── geo.js              # Serverless route for OpenWeather city search
├── lib/
│   └── openweather.js      # Shared OpenWeather request helpers (server-side)
├── APIs/
│   └── firebase-config.js  # Firebase initialization (exports `auth`)
├── screenshots/            # Images used in this README
├── css/
│   ├── style.css           # Design tokens, auth, account menu and toasts
│   ├── home.css            # Home hero, sky dial, feature bento and locations drawer
│   ├── loading.css         # Loading screen
│   └── weather-page.css    # Weather modes, animated scenes, mode card and forecasts
├── js/
│   ├── main.js             # Page loader, auth state, demo prefill, weather flow
│   ├── auth.js             # Sign up, login and demo-account provisioning logic
│   ├── demo-account.js     # Public recruiter demo email and password
│   ├── forms.js            # Switching between login / sign up / reset forms
│   ├── menu.js             # Account menu (Home, Log out)
│   ├── toast.js            # Global toast notification system
│   ├── weather-icons.js    # Animated inline SVG weather icons
│   ├── locationmanager.js  # Saved cities, default city, delete confirmation
│   └── weather-page.js     # Weather fetching, mode selection and forecast rendering
└── pages/
    ├── forms.html          # Login, sign up and reset-password forms
    └── home.html           # Home, saved locations, loading and weather page
```

Pages are loaded at runtime with `fetch`, so `pages/` and the CSS files they rely on are served as-is. The project must **not** go through a bundler build.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (only needed for the local dev server)
- A [Firebase](https://console.firebase.google.com/) project with **Email/Password** sign-in enabled
- An [OpenWeather](https://openweathermap.org/api) API key

### Installation

```bash
git clone https://github.com/nasrinmgh/weather-application.git
cd weather-application
npm install
```

### Configure Firebase

Create or update `APIs/firebase-config.js`:

```js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
```

Use the CDN URLs shown above. Bare imports such as `"firebase/app"` don't work, because the app runs without a bundler.

### Configure OpenWeather

The browser calls the app's own API routes (`/api/weather?q=...` and `/api/geo?q=...`). The key is read from `OPENWEATHER_API_KEY` on the server and is never sent to the browser.

For local development, copy `.env.example` to `.env.local` and add your key:

```bash
OPENWEATHER_API_KEY=your_openweather_api_key
```

`.env.local` is gitignored. For production, add the same `OPENWEATHER_API_KEY` variable in your hosting project.

### Run locally

```bash
npm run dev
```

Then open `http://localhost:5173`. The Vite dev server in `vite.config.js` serves the same `/api/weather` and `/api/geo` routes as the Vercel functions, so city search and forecasts work locally without the Vercel CLI. Restart the dev server after changing `.env.local`.

If city search or the forecast reports a configuration error, make sure `.env.local` exists and contains a valid `OPENWEATHER_API_KEY`, then restart `npm run dev`.

## Deployment

The app deploys as a static site plus two serverless functions.

### Vercel

`vercel.json` serves the repository root as-is:

```json
{
  "framework": null,
  "buildCommand": "",
  "installCommand": "",
  "outputDirectory": "."
}
```

Add `OPENWEATHER_API_KEY` in **Vercel → Project Settings → Environment Variables**, then redeploy. After the first deploy, add your Vercel domain in **Firebase Console → Authentication → Settings → Authorized domains**. Without it, login and sign-up fail with `auth/unauthorized-domain`.

Deploy tips:

- Paths are case-sensitive on Vercel (Linux). Make sure file and folder names match exactly, for example `APIs/`.
- Use forward slashes in all paths (`../css/home.css`).

### GitHub Pages

GitHub Pages cannot run the `api/` functions on its own, so the weather requests need another host or a static fallback if you deploy there.

## How It Works

1. On load, `onAuthStateChanged` checks for an existing session and opens either the home page or the login form. The login form is pre-filled with the public demo account.
2. Saved cities and the default city are stored in `localStorage`. The first city you add becomes the default automatically; removing the default promotes the next saved city.
3. "Open weather" requests the forecast for the default city, shows the loading screen, and then reveals the weather page.
4. The current weather icon and condition select one of ten sky modes. The mode sets the animated background, the icon in the mode card, and its short reading.
5. OpenWeather returns temperatures in Kelvin, so the app converts them to °C. Hourly labels and daily groupings use the city's local timezone.
6. Toasts are rendered through a small shared focus- and screen-reader-friendly region; hovering or focusing a toast pauses its dismiss timer.

## Known Limitations

- **Saved cities are stored per browser, not per account.** Another user logging in on the same browser sees the same list. Key them by the Firebase `uid` to fix this.
- A page refresh returns to the home page, not the weather page.
- The five-day summary uses the first five local calendar days returned by OpenWeather; the last day may be partial depending on the time of day.

## Roadmap Ideas

- Store saved cities per user in Firestore
- Toggle between °C and °F
- Search suggestions for city names
- Per-user default city and saved preferences

## Author

[@nasrinmgh](https://github.com/nasrinmgh)
