import { showToast } from "./toast.js";
import { modeIcon, weatherIcon } from "./weather-icons.js";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

// Each mode drives both the copy on the "mode" card and the animated scene behind it.
const WEATHER_MODES = {
  "clear-day": {
    index: "01",
    icon: "clear",
    kicker: "Clear mode",
    label: "Clear skies",
    note: "Bright, open and unhurried. A good day to be outside.",
  },
  "clear-night": {
    index: "02",
    icon: "night",
    kicker: "Night mode",
    label: "Clear night",
    note: "Still air and a wide-open sky. Let the evening slow down.",
  },
  "partly-day": {
    index: "03",
    icon: "partly",
    kicker: "Partly cloudy mode",
    label: "Sun & cloud",
    note: "Bright spells slipping in and out of soft, slow cloud.",
  },
  "partly-night": {
    index: "04",
    icon: "partly-night",
    kicker: "Partly cloudy mode",
    label: "Moon & cloud",
    note: "A quiet moon playing hide and seek with the clouds.",
  },
  overcast: {
    index: "05",
    icon: "overcast",
    kicker: "Overcast mode",
    label: "Soft overcast",
    note: "A blanket of cloud keeps the light even and the pace gentle.",
  },
  rain: {
    index: "06",
    icon: "rain",
    kicker: "Rain mode",
    label: "Rainfall",
    note: "Take the scenic route. The city sounds better with rain on the glass.",
  },
  drizzle: {
    index: "07",
    icon: "drizzle",
    kicker: "Drizzle mode",
    label: "Fine drizzle",
    note: "Barely-there rain. A light layer is all you should need.",
  },
  thunder: {
    index: "08",
    icon: "thunder",
    kicker: "Storm mode",
    label: "Thunderstorms",
    note: "The sky is putting on a show. Better to watch it from indoors.",
  },
  snow: {
    index: "09",
    icon: "snow",
    kicker: "Snow mode",
    label: "Snowfall",
    note: "The world goes quiet under a fresh layer of white.",
  },
  mist: {
    index: "10",
    icon: "mist",
    kicker: "Low visibility mode",
    label: "Mist & haze",
    note: "The horizon has gone soft. Give yourself a little extra time.",
  },
};

const sceneState = { ready: false };

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function capitalize(text = "") {
  const value = String(text);
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function kelvinToCelsius(value) {
  return Number(value) - 273.15;
}

function getCityDate(entry, tzOffsetSeconds) {
  return new Date((entry.dt + tzOffsetSeconds) * 1000);
}

function getTimezoneOffset(data) {
  const tz = data?.city?.timezone;
  if (Number.isFinite(tz)) return tz;
  return -(new Date().getTimezoneOffset() * 60);
}

function formatLongDate(dateObj) {
  return `${WEEKDAYS[dateObj.getUTCDay()]}, ${dateObj.getUTCDate()} ${MONTHS[dateObj.getUTCMonth()]}`;
}

function formatClock(dateObj) {
  const hours = String(dateObj.getUTCHours()).padStart(2, "0");
  const minutes = String(dateObj.getUTCMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function formatHour12(dateObj) {
  const hour = dateObj.getUTCHours();
  const hour12 = hour % 12 || 12;
  return `${hour12} ${hour >= 12 ? "PM" : "AM"}`;
}

function formatCoord(value, positive, negative) {
  if (!Number.isFinite(value)) return "";
  const direction = value >= 0 ? positive : negative;
  return `${Math.abs(value).toFixed(2)}° ${direction}`;
}

export function resolveWeatherMode(main = "", id = 800, iconCode = "01d") {
  const condition = String(main).toLowerCase();
  const isNight = String(iconCode).endsWith("n");
  const numericId = Number(id) || 800;

  if (condition.includes("thunder")) return "thunder";
  if (condition.includes("drizzle")) return "drizzle";
  if (condition.includes("rain")) return "rain";
  if (condition.includes("snow")) return "snow";
  if (
    [
      "mist",
      "smoke",
      "haze",
      "dust",
      "fog",
      "sand",
      "ash",
      "squall",
      "tornado",
    ].includes(condition)
  ) {
    return "mist";
  }
  if (condition.includes("cloud")) {
    if (numericId >= 801 && numericId <= 802) {
      return isNight ? "partly-night" : "partly-day";
    }
    return "overcast";
  }
  return isNight ? "clear-night" : "clear-day";
}

// Keep the back button listener from stacking up when the weather page is reopened.
export function setWeatherPageListeners() {
  const backHomeBtn = document.querySelector(".back-home");
  if (!backHomeBtn || backHomeBtn.dataset.bound === "true") return;

  backHomeBtn.dataset.bound = "true";
  backHomeBtn.addEventListener("click", () => {
    const weatherPage = document.querySelector(".weather-page");
    const homePage = document.querySelector(".home-page");
    if (!weatherPage || !homePage) return;

    weatherPage.style.display = "none";
    weatherPage.classList.remove("fade-in");
    homePage.style.display = "flex";
    homePage.classList.remove("fade-in");
    void homePage.offsetWidth;
    homePage.classList.add("fade-in");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// Show the loading state for users.
export function showLoadingState(cityName = "") {
  const loadingPage = document.querySelector(".loading-page");
  const homePage = document.querySelector(".home-page");
  const weatherPage = document.querySelector(".weather-page");
  if (!loadingPage || !homePage || !weatherPage) return;

  const loadingCity = document.getElementById("loadingCity");
  if (loadingCity) loadingCity.textContent = cityName || "your place";

  homePage.style.display = "none";
  weatherPage.style.display = "none";
  loadingPage.style.display = "flex";
  loadingPage.classList.remove("fade-in");
  void loadingPage.offsetWidth;
  loadingPage.classList.add("fade-in");
}

// Build rain and snow particles once. CSS animates them only in the matching mode.
function prepareWeatherScene() {
  if (sceneState.ready) return;
  const rain = document.querySelector(".scene-rain");
  const snow = document.querySelector(".scene-snow");

  if (rain) {
    for (let i = 0; i < 48; i += 1) {
      const drop = document.createElement("span");
      drop.className = "rain-drop";
      drop.style.setProperty("--x", `${(Math.random() * 104 - 2).toFixed(1)}%`);
      drop.style.setProperty("--delay", `${(-Math.random() * 1.4).toFixed(2)}s`);
      drop.style.setProperty(
        "--duration",
        `${(0.62 + Math.random() * 0.55).toFixed(2)}s`,
      );
      drop.style.setProperty("--length", `${(54 + Math.random() * 60).toFixed(0)}px`);
      drop.style.setProperty("--drift", `${(-26 - Math.random() * 30).toFixed(0)}px`);
      drop.style.setProperty("--alpha", `${(0.25 + Math.random() * 0.45).toFixed(2)}`);
      rain.appendChild(drop);
    }
  }

  if (snow) {
    for (let i = 0; i < 44; i += 1) {
      const flake = document.createElement("span");
      flake.className = "snow-flake";
      const size = (2.5 + Math.random() * 5).toFixed(1);
      flake.style.setProperty("--x", `${(Math.random() * 104 - 2).toFixed(1)}%`);
      flake.style.setProperty("--size", `${size}px`);
      flake.style.setProperty("--delay", `${(-Math.random() * 14).toFixed(2)}s`);
      flake.style.setProperty(
        "--duration",
        `${(7 + Math.random() * 9).toFixed(2)}s`,
      );
      flake.style.setProperty("--drift", `${(-60 + Math.random() * 120).toFixed(0)}px`);
      flake.style.setProperty("--alpha", `${(0.35 + Math.random() * 0.55).toFixed(2)}`);
      snow.appendChild(flake);
    }
  }

  sceneState.ready = true;
}

/**
 * Fetch the forecast for the saved default city.
 * Returns true when the weather page is ready to be shown.
 */
export async function getWeather() {
  const loadingPage = document.querySelector(".loading-page");
  const cityName = (localStorage.getItem("defaultCity") || "").trim();

  if (!cityName) {
    showToast.warning("Add a city to your saved places, then choose it as your default.", {
      title: "No default place yet",
    });
    return false;
  }

  try {
    showLoadingState(cityName);

    const response = await fetch(`/api/weather?q=${encodeURIComponent(cityName)}`);
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok || !data || !Array.isArray(data.list) || !data.list.length) {
      const apiMessage = typeof data?.message === "string" ? data.message : "";
      const notFound = response.status === 404 || String(data?.cod || "") === "404";
      let message;

      if (/not configured/i.test(apiMessage)) {
        message =
          "The forecast service isn't configured yet. Add OPENWEATHER_API_KEY to your environment (or .env.local) and restart the app.";
      } else if (notFound) {
        message = `We couldn't find a forecast for “${cityName}”. Check the spelling or choose another saved place.`;
      } else if (response.status === 401 || response.status === 429) {
        message = "The forecast service is busy or unavailable right now. Please try again in a moment.";
      } else if (response.ok && !data) {
        message =
          "The weather service returned an unexpected response. If you're running locally, make sure the /api routes are running through Vite (npm run dev).";
      } else {
        message = `We couldn't load the forecast for ${cityName} right now. Please try again in a moment.`;
      }

      throw new Error(message);
    }

    prepareWeatherScene();
    renderWeather(data, cityName);
    return true;
  } catch (error) {
    console.error("Error fetching weather data", error);
    const message =
      error instanceof TypeError
        ? "We couldn't reach the weather service. Check your connection and try again."
        : error.message || "The forecast couldn't be loaded right now. Please try again.";
    showToast.error(message, { title: "Forecast unavailable" });
    return false;
  } finally {
    if (loadingPage) {
      loadingPage.style.display = "none";
      loadingPage.classList.remove("fade-in");
    }
  }
}

function renderWeather(data, fallbackCityName) {
  const current = data.list[0];
  const cityInfo = data.city || {};
  const tzOffset = getTimezoneOffset(data);
  const currentDate = getCityDate(current, tzOffset);

  const condition = current.weather?.[0] || {};
  const modeId = resolveWeatherMode(condition.main, condition.id, condition.icon);
  const mode = WEATHER_MODES[modeId] || WEATHER_MODES["clear-day"];

  const weatherPage = document.querySelector(".weather-page");
  if (weatherPage) {
    weatherPage.dataset.mode = modeId;
    weatherPage.dataset.day = modeId.includes("night") ? "night" : "day";
  }

  // Place & date
  const cityDisplay = document.getElementById("cityDisplay");
  if (cityDisplay) cityDisplay.textContent = cityInfo.name || fallbackCityName;

  const countryCode = document.getElementById("countryCode");
  if (countryCode) {
    countryCode.textContent = cityInfo.country || "";
    countryCode.hidden = !cityInfo.country;
  }

  const weatherDate = document.getElementById("weatherDate");
  if (weatherDate) weatherDate.textContent = formatLongDate(currentDate);

  const weatherLocalTime = document.getElementById("weatherLocalTime");
  if (weatherLocalTime) {
    weatherLocalTime.textContent = `${formatClock(currentDate)} local time`;
  }

  // Temperature & condition
  const degree = document.getElementById("degree");
  if (degree) degree.textContent = `${Math.round(kelvinToCelsius(current.main.temp))}°`;

  const airCondition = document.getElementById("airCondition");
  if (airCondition) airCondition.textContent = capitalize(condition.description || "—");

  const feelsLikeTemp = Math.round(kelvinToCelsius(current.main.feels_like ?? current.main.temp));
  const feelsLike = document.getElementById("feelsLike");
  if (feelsLike) feelsLike.textContent = `Feels like ${feelsLikeTemp}°C`;

  // Today's high and low, in the city's local day.
  const todayKey = `${currentDate.getUTCFullYear()}-${currentDate.getUTCMonth()}-${currentDate.getUTCDate()}`;
  const todayEntries = data.list.filter((entry) => {
    const date = getCityDate(entry, tzOffset);
    return `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}` === todayKey;
  });
  const highTemp = Math.round(
    Math.max(...todayEntries.map((entry) => kelvinToCelsius(entry.main.temp_max ?? entry.main.temp))),
  );
  const lowTemp = Math.round(
    Math.min(...todayEntries.map((entry) => kelvinToCelsius(entry.main.temp_min ?? entry.main.temp))),
  );

  const highTempEl = document.getElementById("highTemp");
  const lowTempEl = document.getElementById("lowTemp");
  if (highTempEl) highTempEl.textContent = `${highTemp}°`;
  if (lowTempEl) lowTempEl.textContent = `${lowTemp}°`;

  // Metrics
  const humidity = document.getElementById("humidity");
  if (humidity) humidity.textContent = `${current.main.humidity}%`;

  const visibility = document.getElementById("visibility");
  if (visibility) {
    const visibilityKm = (current.visibility ?? 10000) / 1000;
    visibility.textContent = `${Number(visibilityKm.toFixed(1))} km`;
  }

  const windSpeed = document.getElementById("windSpeed");
  if (windSpeed) {
    const speedKmh = Math.round((current.wind?.speed ?? 0) * 3.6);
    windSpeed.textContent = speedKmh > 0 ? `${speedKmh} km/h` : "Calm";
    if (Number.isFinite(current.wind?.deg)) {
      windSpeed.title = `Wind direction ${Math.round(current.wind.deg)}°`;
    }
  }

  const feelsLikeMetric = document.getElementById("feelsLikeMetric");
  if (feelsLikeMetric) feelsLikeMetric.textContent = `${feelsLikeTemp}°C`;

  // Current mode card
  const weatherMode = document.getElementById("weatherMode");
  if (weatherMode) weatherMode.textContent = mode.label;

  const weatherModeKicker = document.getElementById("weatherModeKicker");
  if (weatherModeKicker) weatherModeKicker.textContent = mode.kicker;

  const weatherModeNote = document.getElementById("weatherModeNote");
  if (weatherModeNote) weatherModeNote.textContent = mode.note;

  const modeIndex = document.getElementById("modeIndex");
  if (modeIndex) modeIndex.textContent = `${mode.index} / 10`;

  const weatherModeIcon = document.getElementById("weatherModeIcon");
  if (weatherModeIcon) weatherModeIcon.innerHTML = modeIcon(mode.icon);

  const modeCoord = document.getElementById("modeCoord");
  if (modeCoord) {
    const lat = formatCoord(cityInfo.coord?.lat, "N", "S");
    const lon = formatCoord(cityInfo.coord?.lon, "E", "W");
    modeCoord.textContent = lat && lon ? `${lat} · ${lon}` : "Local sky report";
  }

  const forecastNote = document.getElementById("daylightNote");
  if (forecastNote) {
    forecastNote.textContent = "3-hourly updates";
  }

  displayHourlyCards(data, tzOffset);
  displayDailyCards(data, tzOffset);
}

// Hourly (3-hour step) forecast strip
function displayHourlyCards(data, tzOffset) {
  const hourlyContainer = document.querySelector(".hourly-forecast");
  if (!hourlyContainer) return;
  hourlyContainer.innerHTML = "";

  data.list.slice(0, 10).forEach((entry, index) => {
    const dateObj = getCityDate(entry, tzOffset);
    const condition = entry.weather?.[0] || {};
    const temp = Math.round(kelvinToCelsius(entry.main.temp));
    const pop = Math.round((entry.pop || 0) * 100);

    const card = document.createElement("article");
    card.className = `hourly-card${index === 0 ? " is-now" : ""}`;
    card.innerHTML = `
      <div class="hourly-time">${index === 0 ? "Now" : formatHour12(dateObj)}</div>
      <div class="hourly-icon" title="${escapeHtml(capitalize(condition.description || ""))}">
        ${weatherIcon(condition.icon || "01d")}
      </div>
      <div class="hourly-temp">${temp}°</div>
      <div class="hourly-meta">
        <span><small>Humidity</small>${entry.main.humidity}%</span>
        <span><small>Rain</small>${pop}%</span>
      </div>
    `;
    hourlyContainer.appendChild(card);
  });
}

// Group the 3-hourly entries into local calendar days.
function processDailyData(data, tzOffset) {
  const dailyForecasts = {};

  data.list.forEach((entry) => {
    const dateObj = getCityDate(entry, tzOffset);
    const key = `${dateObj.getUTCFullYear()}-${dateObj.getUTCMonth()}-${dateObj.getUTCDate()}`;
    if (!dailyForecasts[key]) {
      dailyForecasts[key] = {
        dateObj,
        minTemps: [],
        maxTemps: [],
        descriptions: [],
        humidities: [],
        icons: [],
      };
    }

    const day = dailyForecasts[key];
    day.minTemps.push(kelvinToCelsius(entry.main.temp_min ?? entry.main.temp));
    day.maxTemps.push(kelvinToCelsius(entry.main.temp_max ?? entry.main.temp));
    day.descriptions.push(entry.weather?.[0]?.description || "");
    day.icons.push(entry.weather?.[0]?.icon || "01d");
    day.humidities.push(entry.main.humidity);
  });

  return Object.values(dailyForecasts).map((day) => {
    const descriptionCounts = day.descriptions.reduce((counts, description) => {
      counts[description] = (counts[description] || 0) + 1;
      return counts;
    }, {});
    const mostFrequentDescription = Object.keys(descriptionCounts).reduce(
      (a, b) => (descriptionCounts[a] >= descriptionCounts[b] ? a : b),
      "",
    );

    const iconCounts = day.icons.reduce((counts, icon) => {
      counts[icon] = (counts[icon] || 0) + 1;
      return counts;
    }, {});
    const mostFrequentIcon = Object.keys(iconCounts).reduce(
      (a, b) => (iconCounts[a] >= iconCounts[b] ? a : b),
      "01d",
    );

    const averageHumidity =
      day.humidities.reduce((sum, value) => sum + value, 0) / day.humidities.length;

    return {
      weekdayIndex: day.dateObj.getUTCDay(),
      weekday: WEEKDAYS[day.dateObj.getUTCDay()],
      date: day.dateObj.getUTCDate(),
      month: MONTHS[day.dateObj.getUTCMonth()].slice(0, 3),
      high: Math.round(Math.max(...day.maxTemps)),
      low: Math.round(Math.min(...day.minTemps)),
      hum: Math.round(averageHumidity),
      condition: mostFrequentDescription || "—",
      // Daytime icon reads better in a daily summary.
      icon: mostFrequentIcon.replace("n", "d"),
    };
  });
}

function displayDailyCards(data, tzOffset) {
  const dailyContainer = document.querySelector(".daily-forecast");
  if (!dailyContainer) return;
  dailyContainer.innerHTML = "";

  // The API returns 40 three-hourly steps. Keep the daily summary to exactly five rows.
  const dailyData = processDailyData(data, tzOffset).slice(0, 5);
  if (!dailyData.length) return;

  const overallLow = Math.min(...dailyData.map((day) => day.low));
  const overallHigh = Math.max(...dailyData.map((day) => day.high));
  const spread = Math.max(overallHigh - overallLow, 1);

  dailyData.forEach((day, index) => {
    let lowPct = ((day.low - overallLow) / spread) * 100;
    let highPct = ((day.high - overallLow) / spread) * 100;
    // Give the bar a visible minimum width on flat-temperature days.
    if (highPct - lowPct < 12) {
      const middle = (lowPct + highPct) / 2;
      lowPct = Math.max(0, middle - 6);
      highPct = Math.min(100, lowPct + 12);
      if (highPct - lowPct < 12) lowPct = Math.max(0, highPct - 12);
    }

    let dayLabel = day.weekday;
    if (index === 0) dayLabel = "Today";
    else if (index === 1) dayLabel = "Tomorrow";

    const card = document.createElement("article");
    card.className = "daily-card";
    card.innerHTML = `
      <div class="daily-date">
        <strong class="weekday">${escapeHtml(dayLabel)}</strong>
        <span class="date">${day.date} ${escapeHtml(day.month)}</span>
      </div>
      <div class="daily-icon" title="${escapeHtml(capitalize(day.condition))}">
        ${weatherIcon(day.icon)}
      </div>
      <div class="daily-desc">
        <strong>${escapeHtml(capitalize(day.condition))}</strong>
        <span>Humidity ${day.hum}%</span>
      </div>
      <div class="daily-range" aria-hidden="true">
        <span class="min-temp">${day.low}°</span>
        <span class="range-track">
          <span class="range-fill" style="--low:${lowPct.toFixed(1)}%;--high:${highPct.toFixed(1)}%"></span>
        </span>
        <span class="max-temp">${day.high}°</span>
      </div>
      <div class="daily-temps">
        <span class="min-temp">${day.low}°</span>
        <span class="max-temp">${day.high}°</span>
      </div>
    `;
    dailyContainer.appendChild(card);
  });
}

// Switch between the hourly and 5-day forecast panels.
export function toggleCards() {
  const tabs = Array.from(document.querySelectorAll(".forecast-tab"));
  const hourlyContainer = document.querySelector(".hourly-forecast");
  const dailyContainer = document.querySelector(".daily-forecast");
  if (!tabs.length || !hourlyContainer || !dailyContainer) return;

  function showView(view, moveFocus = false) {
    const showDaily = view === "daily";
    hourlyContainer.hidden = showDaily;
    dailyContainer.hidden = !showDaily;

    tabs.forEach((tab) => {
      const isActive = tab.dataset.view === view;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", String(isActive));
      tab.tabIndex = isActive ? 0 : -1;
      if (isActive && moveFocus) tab.focus();
    });

    const panel = showDaily ? dailyContainer : hourlyContainer;
    panel.classList.remove("panel-enter");
    void panel.offsetWidth;
    panel.classList.add("panel-enter");
  }

  if (hourlyContainer.dataset.tabsBound !== "true") {
    hourlyContainer.dataset.tabsBound = "true";

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => showView(tab.dataset.view));
      tab.addEventListener("keydown", (event) => {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        const nextTab = tabs[(index + direction + tabs.length) % tabs.length];
        showView(nextTab.dataset.view, true);
      });
    });
  }

  const initialTab = tabs.find((tab) => tab.classList.contains("is-active")) || tabs[0];
  showView(initialTab.dataset.view || "hourly");
}
