import { showLoginForm, enabelSignUpForm, goToResetForm } from "../js/forms.js";
import {
  authErrorMessage,
  handleSignUpSubmit,
  signInUser,
  showEnterStatus,
} from "./auth.js";
import { DEMO_ACCOUNT, isDemoCredentials } from "./demo-account.js";
import { auth } from "../APIs/firebase-config.js";
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import {
  closeLocations,
  locationManagerInitialize,
  updateHomeSummary,
} from "./locationmanager.js";
import {
  getWeather,
  setWeatherPageListeners,
  showLoadingState,
  toggleCards,
} from "./weather-page.js";
import { initMenu, showMenu, hideMenu } from "./menu.js";
import { showToast } from "./toast.js";

// Show / hide password (works for login + signup forms).
document.addEventListener("click", (e) => {
  const toggleBtn = e.target.closest(".toggle-password");
  if (!toggleBtn) return;

  const input = toggleBtn.parentElement.querySelector("input");
  if (!input) return;
  const isHidden = input.type === "password";

  input.type = isHidden ? "text" : "password";
  toggleBtn.classList.toggle("is-visible", isHidden);
  toggleBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

async function loadPage(page) {
  try {
    const pageUrl = new URL(`../pages/${page}.html`, import.meta.url);
    const response = await fetch(pageUrl);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    document.getElementById("app").innerHTML = html;
    window.scrollTo({ top: 0, behavior: "auto" });

    if (page === "forms") {
      hideMenu();
      formsListenersAdded = false; // the forms are freshly injected, so they need new listeners
      setupFormsEventListeners();
    }

    if (page === "home") {
      showMenu();
      loadHomePageScripts();
    }
  } catch (error) {
    console.error("Error loading page:", error);
    hideMenu();
    document.getElementById("app").innerHTML = `
      <div class="page-error">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="15" r="6" fill="currentColor" />
            <path d="M5 22.5c4.2-3.4 8-3.4 12.2 0s8 3.4 12.8 0" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" />
          </svg>
        </span>
        <h2>We couldn't open this page.</h2>
        <p>Check your connection and refresh to try again.</p>
      </div>
    `;
  }
}

let formsListenersAdded = false;

function setButtonLabel(button, text) {
  if (!button) return;
  const label = button.querySelector("span");
  if (label) label.textContent = text;
  else button.textContent = text;
}

// The login form opens with the public recruiter demo details filled in, so a
// visitor only needs to press "Sign in". "Use my own" clears the fields.
function prefillDemoCredentials() {
  const emailInput = document.getElementById("logEmail");
  const passwordInput = document.getElementById("logPassword");
  const demoNotice = document.getElementById("demoAccess");
  if (!emailInput || !passwordInput) return;

  emailInput.value = DEMO_ACCOUNT.email;
  passwordInput.value = DEMO_ACCOUNT.password;
  if (demoNotice) demoNotice.hidden = false;
}

function setupFormsEventListeners() {
  if (formsListenersAdded) return;
  formsListenersAdded = true;

  const signUpBtn = document.getElementById("signUp");
  const forgetPassBtn = document.getElementById("resetPassLink");
  const registerForm = document.querySelector(".register-form form");
  const loginForm = document.querySelector(".login-form form");
  const resetForm = document.querySelector(".reset-form form");
  const backToSignIn = document.querySelectorAll(".backToSignIn");

  prefillDemoCredentials();

  const clearDemoBtn = document.getElementById("clearDemoBtn");
  if (clearDemoBtn) {
    clearDemoBtn.addEventListener("click", () => {
      const emailInput = document.getElementById("logEmail");
      const passwordInput = document.getElementById("logPassword");
      const demoNotice = document.getElementById("demoAccess");
      if (emailInput) emailInput.value = "";
      if (passwordInput) passwordInput.value = "";
      if (demoNotice) demoNotice.hidden = true;
      emailInput?.focus();
    });
  }

  // sign up link - switch to register form
  if (signUpBtn) {
    signUpBtn.addEventListener("click", (e) => {
      e.preventDefault();
      enabelSignUpForm();
      document.getElementById("fullName")?.focus();
    });
  }

  if (backToSignIn.length) {
    backToSignIn.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        showLoginForm();
        document.getElementById("logEmail")?.focus();
      });
    });
  }

  // Reset password form
  if (forgetPassBtn) {
    forgetPassBtn.addEventListener("click", (e) => {
      e.preventDefault();
      goToResetForm();
      const loginEmail = document.getElementById("logEmail")?.value.trim();
      const resetEmail = document.getElementById("reEnterEmail");
      if (resetEmail && loginEmail) resetEmail.value = loginEmail;
      resetEmail?.focus();
    });
  }

  if (resetForm) {
    resetForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const emailInput = document.getElementById("reEnterEmail");
      const sendLinkBtn = document.getElementById("sendLink");
      const email = emailInput?.value.trim() || "";

      if (!email) {
        showToast.warning("Enter the email address linked to your account.", {
          title: "Email missing",
        });
        emailInput?.focus();
        return;
      }

      const originalText = sendLinkBtn?.querySelector("span")?.textContent || "Send reset link";
      if (sendLinkBtn) {
        sendLinkBtn.disabled = true;
        setButtonLabel(sendLinkBtn, "Sending…");
      }

      try {
        await sendPasswordResetEmail(auth, email);
        showToast.success("Check your inbox for a link to choose a new password.", {
          title: "Reset link sent",
          duration: 5200,
        });
        const loginEmail = document.getElementById("logEmail");
        if (loginEmail) loginEmail.value = email;
        showLoginForm();
      } catch (error) {
        console.error("Password reset error:", error);
        showToast.error(authErrorMessage(error, "reset"), {
          title: "Couldn't send the email",
        });
      } finally {
        if (sendLinkBtn) {
          sendLinkBtn.disabled = false;
          setButtonLabel(sendLinkBtn, originalText);
        }
      }
    });
  }

  // create account form submission
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const success = await handleSignUpSubmit(e);
      if (success) {
        showEnterStatus("signup");
        await loadPage("home");
      }
    });
  }

  // login form submission
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await handleLogin();
    });
  }
}

async function handleLogin() {
  const loginEmailInput = document.getElementById("logEmail");
  const loginPasswordInput = document.getElementById("logPassword");
  const loginEmail = loginEmailInput?.value.trim();
  const loginPassword = loginPasswordInput?.value;

  if (!loginEmail) {
    showToast.warning("Enter your email address to sign in.", {
      title: "Email missing",
    });
    loginEmailInput?.focus();
    return;
  }
  if (!loginPassword) {
    showToast.warning("Enter your password to sign in.", {
      title: "Password missing",
    });
    loginPasswordInput?.focus();
    return;
  }

  const loginBtn = document.getElementById("signIn");
  const originalText = loginBtn?.querySelector("span")?.textContent || "Sign in";
  if (loginBtn) {
    loginBtn.disabled = true;
    setButtonLabel(loginBtn, "Signing you in…");
  }

  try {
    const { credential, error } = await signInUser(loginEmail, loginPassword, {
      allowDemoProvisioning: isDemoCredentials(loginEmail, loginPassword),
    });

    if (credential) {
      showEnterStatus("login");
      await loadPage("home");
    } else {
      console.error("Login error:", error);
      showToast.error(authErrorMessage(error, "login"), {
        title: "Couldn't sign in",
      });
    }
  } finally {
    // On success the form is replaced by the home page, so this only matters for failures.
    if (loginBtn) {
      loginBtn.disabled = false;
      setButtonLabel(loginBtn, originalText);
    }
  }
}

function showHomePage() {
  const homePage = document.querySelector(".home-page");
  const weatherPage = document.querySelector(".weather-page");
  const loadingPage = document.querySelector(".loading-page");
  if (loadingPage) {
    loadingPage.style.display = "none";
    loadingPage.classList.remove("fade-in");
  }
  if (weatherPage) {
    weatherPage.style.display = "none";
    weatherPage.classList.remove("fade-in");
  }
  if (!homePage) return;
  homePage.style.display = "flex";
  homePage.classList.remove("fade-in");
  void homePage.offsetWidth;
  homePage.classList.add("fade-in");
}

function showWeatherData() {
  const weatherPage = document.querySelector(".weather-page");
  if (!weatherPage) return;
  weatherPage.style.display = "flex";
  weatherPage.classList.remove("fade-in");
  void weatherPage.offsetWidth;
  weatherPage.classList.add("fade-in");
}

function readSavedCities() {
  try {
    const parsed = JSON.parse(localStorage.getItem("savedCities")) || [];
    return Array.isArray(parsed) ? parsed.filter((city) => typeof city === "string" && city.trim()) : [];
  } catch {
    return [];
  }
}

function loadHomePageScripts() {
  const addLocationBtn = document.querySelector(".footer-btn");
  const searchDoneBtn = document.getElementById("search-done-btn");
  if (!addLocationBtn || !searchDoneBtn) return;

  updateHomeSummary();

  addLocationBtn.addEventListener("click", () => {
    locationManagerInitialize();
  });

  searchDoneBtn.addEventListener("click", async () => {
    const savedCities = readSavedCities();
    let selectedCity = (localStorage.getItem("defaultCity") || "").trim();

    // Be forgiving with older saved data that has no default selected yet.
    if ((!selectedCity || !savedCities.includes(selectedCity)) && savedCities.length) {
      selectedCity = savedCities[0];
      localStorage.setItem("defaultCity", selectedCity);
    }

    if (!selectedCity) {
      showToast.warning("Search for a city above and add it to your saved places first.", {
        title: "Add a place first",
      });
      document.getElementById("searchInput")?.focus();
      return;
    }

    closeLocations();
    showLoadingState(selectedCity);
    const success = await getWeather();

    if (success) {
      setWeatherPageListeners();
      showWeatherData();
      toggleCards();
      window.scrollTo({ top: 0, behavior: "auto" });
    } else {
      showHomePage();
    }
  });
}

initMenu(() => loadPage("forms"));

// On refresh, check for an existing session before choosing a page.
const unsubscribe = onAuthStateChanged(auth, (user) => {
  unsubscribe(); // only use the first result, so later logins and signups don't trigger it
  loadPage(user ? "home" : "forms");
});
