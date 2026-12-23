import { showToast } from "./toast.js";

let pendingDeleteCard = null;

function readSavedCities() {
  try {
    const parsed = JSON.parse(localStorage.getItem("savedCities")) || [];
    return Array.isArray(parsed) ? parsed.filter((city) => typeof city === "string" && city.trim()) : [];
  } catch {
    return [];
  }
}

function writeSavedCities(cities) {
  localStorage.setItem("savedCities", JSON.stringify(cities));
}

function getDefaultCity() {
  const saved = readSavedCities();
  const defaultCity = (localStorage.getItem("defaultCity") || "").trim();
  if (!defaultCity) return "";
  return saved.includes(defaultCity) ? defaultCity : "";
}

export function closeLocations() {
  const manager = document.querySelector(".location-manager");
  const backdrop = document.getElementById("locationBackdrop");
  closeDeleteConfirm();
  if (manager) {
    manager.classList.remove("show");
    manager.setAttribute("aria-hidden", "true");
  }
  if (backdrop) backdrop.classList.remove("show");
  document.body.classList.remove("drawer-open");
}

/** Keep the home hero's default-city summary in sync with saved places. */
export function updateHomeSummary() {
  const ctaLabel = document.getElementById("homeCtaLabel");
  const defaultCityEl = document.getElementById("homeDefaultCity");
  const metaEl = document.getElementById("homeDefaultMeta");
  if (!defaultCityEl) return;

  const saved = readSavedCities();
  const defaultCity = getDefaultCity();

  if (ctaLabel) ctaLabel.textContent = saved.length ? "Manage locations" : "Add your location";

  defaultCityEl.textContent = defaultCity || "Not chosen yet";

  if (metaEl) {
    if (!saved.length) {
      metaEl.textContent = "Add a city to get started";
    } else if (defaultCity) {
      metaEl.textContent = `${saved.length} saved place${saved.length === 1 ? "" : "s"} · ready to open`;
    } else {
      metaEl.textContent = `${saved.length} saved place${saved.length === 1 ? "" : "s"} · pick a default`;
    }
  }
}

export function locationManagerInitialize() {
  const manager = document.querySelector(".location-manager");
  if (!manager) return;

  // Re-render every time the panel opens.
  renderCities();
  closeDeleteConfirm();
  updateHomeSummary();

  const backdrop = document.getElementById("locationBackdrop");
  manager.classList.add("show");
  manager.setAttribute("aria-hidden", "false");
  if (backdrop) backdrop.classList.add("show");
  document.body.classList.add("drawer-open");

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    window.setTimeout(() => searchInput.focus(), 320);
  }

  // Attach listeners only once.
  if (manager.dataset.ready === "true") return;
  manager.dataset.ready = "true";

  const crossBtn = document.getElementById("crossBtn");
  if (crossBtn) crossBtn.addEventListener("click", closeLocations);
  if (backdrop) backdrop.addEventListener("click", closeLocations);

  const searchBtn = document.getElementById("searchBtn");
  if (searchBtn) {
    searchBtn.addEventListener("click", () => {
      const city = document.getElementById("searchInput").value.trim();
      if (!city) {
        showToast.warning("Type a city name first, then press add.", {
          title: "Nothing to search yet",
        });
        return;
      }
      getLocation(city);
    });
  }

  if (searchInput) {
    searchInput.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      const city = searchInput.value.trim();
      if (city) getLocation(city);
    });
  }

  const savedContainer = document.querySelector(".saved-cities");
  if (savedContainer) {
    savedContainer.addEventListener("click", (event) => {
      if (event.target.closest(".delete-city")) {
        openDeleteConfirm(event);
      } else if (event.target.closest(".choose-city")) {
        chooseDefaultCity(event);
      }
    });
  }

  // Confirm dialog buttons
  const confirmCancel = document.getElementById("confirmCancel");
  const confirmDelete = document.getElementById("confirmDelete");
  const confirmOverlay = document.getElementById("confirmOverlay");
  if (confirmCancel) confirmCancel.addEventListener("click", closeDeleteConfirm);
  if (confirmDelete) confirmDelete.addEventListener("click", confirmDeleteCity);
  if (confirmOverlay) {
    confirmOverlay.addEventListener("click", (event) => {
      if (event.target.id === "confirmOverlay") closeDeleteConfirm();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const overlay = document.getElementById("confirmOverlay");
    if (overlay && overlay.classList.contains("show")) {
      closeDeleteConfirm();
      return;
    }
    if (manager.classList.contains("show")) closeLocations();
  });
}

// Step 1: X clicked, ask first.
function openDeleteConfirm(event) {
  pendingDeleteCard = event.target.closest(".city-card");
  if (!pendingDeleteCard) return;

  const cityName = pendingDeleteCard.querySelector(".city-card-name").textContent;
  const cityNameEl = document.getElementById("confirmCityName");
  if (cityNameEl) cityNameEl.textContent = cityName;

  const overlay = document.getElementById("confirmOverlay");
  if (overlay) {
    overlay.classList.add("show");
    const cancelBtn = document.getElementById("confirmCancel");
    if (cancelBtn) window.setTimeout(() => cancelBtn.focus(), 30);
  }
}

function closeDeleteConfirm() {
  pendingDeleteCard = null;
  const overlay = document.getElementById("confirmOverlay");
  if (overlay) overlay.classList.remove("show");
}

// Step 2: user pressed Remove, now actually remove.
function confirmDeleteCity() {
  if (!pendingDeleteCard) return;

  const deletedCity = pendingDeleteCard.querySelector(".city-card-name").textContent;
  let savedCities = readSavedCities().filter((city) => city !== deletedCity);
  writeSavedCities(savedCities);

  let newDefault = "";
  if (localStorage.getItem("defaultCity") === deletedCity) {
    localStorage.removeItem("defaultCity");
    // Promote the next saved place so "Open weather" keeps working.
    if (savedCities.length) {
      newDefault = savedCities[0];
      localStorage.setItem("defaultCity", newDefault);
    }
  }

  closeDeleteConfirm();
  renderCities();

  const message = newDefault
    ? `${deletedCity} was removed. ${newDefault} is now your default place.`
    : `${deletedCity} was removed from your saved places.`;
  showToast.success(message, { title: "Place removed" });
}

function chooseDefaultCity(event) {
  const card = event.target.closest(".city-card");
  if (!card) return;

  const cityName = card.querySelector(".city-card-name").textContent;
  if (localStorage.getItem("defaultCity") === cityName) return;

  localStorage.setItem("defaultCity", cityName);
  renderCities();
  showToast.success(`${cityName} will open first when you go to the forecast.`, {
    title: "Default place updated",
  });
}

function createCityCard(cityName) {
  if (!cityName || typeof cityName !== "string") return null;

  const isDefault = getDefaultCity() === cityName;

  const card = document.createElement("article");
  card.className = `city-card${isDefault ? " is-default" : ""}`;
  card.innerHTML = `
    <div class="left-side">
      <span class="city-pin" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" />
          <circle cx="12" cy="9" r="2.6" />
        </svg>
      </span>
      <div class="city-copy">
        <h5 class="city-card-name"></h5>
        <span class="city-state">${isDefault ? "Opens first" : "Saved place"}</span>
      </div>
    </div>
    <div class="right-side">
      ${
        isDefault
          ? '<span class="default-sign">Default</span>'
          : `<button type="button" class="choose-city" title="Set as default">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m5 12.5 4.2 4.2L19 7" />
              </svg>
            </button>`
      }
      <button type="button" class="delete-city" title="Remove place">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 7h16M9 7V4.5h6V7M7 7l.8 12h8.4L17 7M10 11v4.5M14 11v4.5" />
        </svg>
      </button>
    </div>
  `;

  const nameEl = card.querySelector(".city-card-name");
  if (nameEl) nameEl.textContent = cityName;

  const chooseBtn = card.querySelector(".choose-city");
  if (chooseBtn) chooseBtn.setAttribute("aria-label", `Set ${cityName} as default place`);

  const deleteBtn = card.querySelector(".delete-city");
  if (deleteBtn) deleteBtn.setAttribute("aria-label", `Remove ${cityName}`);

  return card;
}

// Fetch city and save it.
async function getLocation(city) {
  const input = document.getElementById("searchInput");
  const searchBtn = document.getElementById("searchBtn");
  if (!input) return;

  city = city.trim();
  if (!city) {
    showToast.warning("Please enter a city name to search.", {
      title: "City name needed",
    });
    input.focus();
    return;
  }

  let savedCities = readSavedCities();
  if (savedCities.some((saved) => saved.toLowerCase() === city.toLowerCase())) {
    showToast.info(`You already have ${city} in your saved places.`, {
      title: "Already saved",
    });
    input.select();
    return;
  }

  if (searchBtn) searchBtn.disabled = true;

  try {
    const GEO_URL = `/api/geo?q=${encodeURIComponent(city)}`;
    const response = await fetch(GEO_URL);
    let geoData = null;
    try {
      geoData = await response.json();
    } catch {
      geoData = null;
    }

    const apiMessage = typeof geoData?.message === "string" ? geoData.message : "";
    const isInvalidQuery = String(geoData?.cod || "") === "400";
    const isValidEmptyResult = response.ok && Array.isArray(geoData) && geoData.length === 0;

    if (isInvalidQuery || isValidEmptyResult) {
      showToast.error(`We couldn't find “${city}”. Check the spelling or try a nearby larger city.`, {
        title: "City not found",
      });
      input.select();
      return;
    }

    if (!response.ok || !Array.isArray(geoData)) {
      const message = /not configured/i.test(apiMessage)
        ? "City search isn't configured yet. Add OPENWEATHER_API_KEY to your environment (or .env.local) and restart the app."
        : "The city search service isn't available right now. Please try again in a moment.";
      showToast.error(message, { title: "Search unavailable" });
      input.select();
      return;
    }

    const cityName = geoData[0]?.name;
    if (!cityName) {
      showToast.error(`We couldn't find “${city}”. Try a different spelling.`, {
        title: "City not found",
      });
      return;
    }

    savedCities = readSavedCities();
    if (savedCities.some((saved) => saved.toLowerCase() === cityName.toLowerCase())) {
      showToast.info(`${cityName} is already in your saved places.`, {
        title: "Already saved",
      });
      input.value = "";
      return;
    }

    savedCities.unshift(cityName);
    writeSavedCities(savedCities);

    let madeDefault = false;
    if (!getDefaultCity()) {
      localStorage.setItem("defaultCity", cityName);
      madeDefault = true;
    }

    input.value = "";
    renderCities();

    showToast.success(
      madeDefault
        ? `${cityName} was added and set as your default place.`
        : `${cityName} was added to your saved places.`,
      { title: "City saved" },
    );
  } catch (error) {
    console.error("Failed to fetch city:", error);
    showToast.error("We couldn't reach the location service. Check your connection and try again.", {
      title: "Search unavailable",
    });
  } finally {
    if (searchBtn) searchBtn.disabled = false;
  }
}

export function renderCities() {
  const savedCities = readSavedCities();
  const cardsContainer = document.querySelector(".saved-cities");
  if (!cardsContainer) return;

  cardsContainer.innerHTML = "";

  if (!savedCities.length) {
    const empty = document.createElement("div");
    empty.className = "empty-locations";
    empty.innerHTML = `
      <span class="empty-locations-icon" aria-hidden="true">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="32" cy="32" r="21" />
          <path d="m39 25-4.2 9.8L25 39l4.2-9.8L39 25Z" />
          <path d="M32 6v5M32 53v5M6 32h5M53 32h5" />
        </svg>
      </span>
      <h4>No saved places yet</h4>
      <p>Search for a city above to keep its forecast close at hand.</p>
    `;
    cardsContainer.appendChild(empty);
  } else {
    // Keep the default city at the top so it is easy to find.
    const defaultCity = getDefaultCity();
    const ordered = defaultCity
      ? [defaultCity, ...savedCities.filter((city) => city !== defaultCity)]
      : savedCities;

    ordered.forEach((cityName) => {
      const card = createCityCard(cityName);
      if (card) cardsContainer.appendChild(card);
    });
  }

  const input = document.getElementById("searchInput");
  if (input) input.value = "";

  updateHomeSummary();
}
