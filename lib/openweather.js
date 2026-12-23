// Shared OpenWeather helpers used by both the Vercel functions (api/) and the
// Vite dev/preview middleware (vite.config.js). Keeping requests here means the
// browser always talks to the app's own /api routes and never sees the API key.

const GEO_ENDPOINT = "https://api.openweathermap.org/geo/1.0/direct";
const FORECAST_ENDPOINT = "https://api.openweathermap.org/data/2.5/forecast";

function getApiKey() {
  return String(process.env.OPENWEATHER_API_KEY || "").trim();
}

/** Validate and normalise a city query. Returns null when it is unusable. */
function cleanCity(value) {
  let city = Array.isArray(value) ? value[0] : value;
  if (typeof city !== "string") return null;
  city = city.trim().replace(/\s+/g, " ");
  if (!city || city.length > 100) return null;
  return city;
}

function missingKeyResult() {
  return {
    ok: false,
    status: 500,
    data: {
      cod: "500",
      message: "OpenWeather API key is not configured. Set OPENWEATHER_API_KEY in your environment.",
    },
  };
}

async function requestOpenWeather(url) {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
  });

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = {
      cod: String(response.status),
      message: "OpenWeather returned an unexpected response.",
    };
  }

  return { ok: response.ok, status: response.status, data };
}

async function fetchForecast(city) {
  const apiKey = getApiKey();
  if (!apiKey) return missingKeyResult();

  const url = `${FORECAST_ENDPOINT}?q=${encodeURIComponent(city)}&appid=${encodeURIComponent(apiKey)}`;
  return requestOpenWeather(url);
}

async function fetchGeo(city) {
  const apiKey = getApiKey();
  if (!apiKey) return missingKeyResult();

  const url = `${GEO_ENDPOINT}?q=${encodeURIComponent(city)}&limit=5&appid=${encodeURIComponent(apiKey)}`;
  return requestOpenWeather(url);
}

module.exports = {
  cleanCity,
  fetchForecast,
  fetchGeo,
  getApiKey,
};
