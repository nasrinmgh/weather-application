# Weather Application

A modern weather app with Firebase authentication and OpenWeather API integration. Users can create an account, log in securely, save favorite cities, pick a default city, and view hourly and daily forecasts.

**Live demo:** [Weather Appliation](https://weather-application-202.vercel.app/)

## Features

- **Authentication:** sign up, log in, reset-password form, and log out with Firebase Authentication
- **Persistent session:** refreshing the page keeps you logged in
- **Show/hide password** toggle on every password field
- **Saved locations:** add and delete cities, with a confirmation dialog before deleting
- **Default city:** choose which saved city loads when you press "Go to Weather"
- **Current conditions:** temperature (°C), description, humidity and visibility (km)
- **Forecasts:** switch between a 3-hour step forecast and a daily summary (5 days)
- **Hamburger menu** on every page after login, with Home and Log out
- **Responsive layout** with a glass-style UI and loading screen

## Screenshots

|                             Login                              |                              Sign up                              |                             Home                             |
| :------------------------------------------------------------: | :---------------------------------------------------------------: | :----------------------------------------------------------: |
| <img src="screenshots/login.png" width="220" alt="Login page"> | <img src="screenshots/signup.png" width="220" alt="Sign up page"> | <img src="screenshots/home.png" width="220" alt="Home page"> |

|                                Saved locations                                |                           Hourly forecast                            |                           Daily forecast                           |
| :---------------------------------------------------------------------------: | :------------------------------------------------------------------: | :----------------------------------------------------------------: |
| <img src="screenshots/locations.png" width="220" alt="Saved locations panel"> | <img src="screenshots/hourly.png" width="220" alt="Hourly forecast"> | <img src="screenshots/daily.png" width="220" alt="Daily forecast"> |

## Tech Stack

- HTML, CSS, vanilla JavaScript (ES modules, no framework)
- [Firebase Authentication](https://firebase.google.com/docs/auth) (loaded from the Firebase CDN)
- [OpenWeather API](https://openweathermap.org/api) (5-day / 3-hour forecast and geocoding)
- [Vite](https://vitejs.dev/) for the local dev server only

## Project Structure

```
weather-application/
├── index.html              # App shell, hamburger menu
├── vercel.json             # Vercel static-site configuration
├── package.json
├── APIs/
│   └── firebase-config.js  # Firebase initialization (exports `auth`)
├── screenshots/            # Images used in this README
├── css/
│   ├── style.css           # Base styles, forms, menu, dialogs
│   ├── home.css            # Home page and saved-locations panel
│   ├── loading.css         # Loading screen
│   └── weather-page.css    # Weather page and forecast cards
├── js/
│   ├── main.js             # Page loader, auth state, event wiring
│   ├── auth.js             # Sign up and login logic
│   ├── forms.js            # Switching between login / sign up / reset forms
│   ├── menu.js             # Hamburger menu (Home, Log out)
│   ├── locationmanager.js  # Saved cities, default city, delete confirmation
│   └── weather-page.js     # Weather fetching and forecast rendering
└── pages/
    ├── forms.html          # Login, sign up and reset-password forms
    └── home.html           # Home, saved locations, loading and weather page
```

Pages are loaded at runtime with `fetch`, so `pages/` and the CSS files it references must be served as-is. The project must **not** go through a bundler build.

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

Create `APIs/firebase-config.js`:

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

Set your key in the two places that call the API:

- `js/weather-page.js` (forecast request)
- `js/locationmanager.js` (city lookup)

### Run locally

```bash
npm run dev
```

Then open `http://localhost:5173`.

## Deployment

The app is a static site, so it deploys without a build step.

### GitHub Pages

Serve the repository root from the `main` branch. Use relative paths (`css/style.css`, not `/weather-application/css/style.css`) so the same code works on every host.

### Vercel

`vercel.json` tells Vercel to skip the build and serve the files as they are:

```json
{
  "framework": null,
  "installCommand": "echo skip install",
  "buildCommand": "echo static site, no build",
  "outputDirectory": "."
}
```

After the first deploy, add your Vercel domain in **Firebase Console → Authentication → Settings → Authorized domains**. Without it, login and sign-up fail with `auth/unauthorized-domain`.

Deploy tips:

- Paths are case-sensitive on Vercel (Linux). Make sure file and folder names match exactly, for example `APIs/`.
- Use forward slashes in all paths (`../css/home.css`).

## How It Works

1. On load, `onAuthStateChanged` checks for an existing session and opens either the home page or the login form.
2. Saved cities and the default city are stored in `localStorage`.
3. "Go to Weather" requests the forecast for the default city and builds the hourly and daily cards.
4. OpenWeather returns temperatures in Kelvin, so the app converts them to °C.

## Known Limitations

- **The OpenWeather API key is visible in the browser.** Restrict or regenerate the key, or move API calls behind a small backend.
- **Saved cities are stored per browser, not per account.** Another user logging in on the same browser sees the same list. Key them by the Firebase `uid` to fix this.
- A page refresh returns to the home page, not the weather page.
- After sign-up, Firebase signs the user in automatically even though the login form is shown.

## Roadmap Ideas

- Store saved cities per user in Firestore
- Toggle between °C and °F
- Search suggestions for city names
- Move API calls to a serverless function

## Author

[@nasrinmgh](https://github.com/nasrinmgh)
