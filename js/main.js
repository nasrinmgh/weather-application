import { showLoginForm, enabelSignUpForm, goToResetForm } from "../js/forms.js";
import { handleSignUpSubmit, showEnterStatus } from "./auth.js";
import { auth } from "../APIs/firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import { locationManagerInitialize } from "./locationmanager.js";
import {
  getWeather,
  setWeatherPageListeners,
  showLoadingState,
  toggleCards,
} from "./weather-page.js";
import { initMenu, showMenu, hideMenu } from "./menu.js";

// Show / hide password (works for login + signup forms)
document.addEventListener("click", (e) => {
  const toggleBtn = e.target.closest(".toggle-password");
  if (!toggleBtn) return;

  const input = toggleBtn.parentElement.querySelector("input");
  const isHidden = input.type === "password";

  input.type = isHidden ? "text" : "password";
  toggleBtn.classList.toggle("is-visible", isHidden);
  toggleBtn.setAttribute(
    "aria-label",
    isHidden ? "Hide password" : "Show password",
  );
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
    document.getElementById("app").innerHTML = `
      <div style="color: white; text-align: center; margin-top: 2rem;">
        <h2>Error loading page</h2>
        <p>Could not load ${page}.html</p>
      </div>
    `;
  }
}

let formsListenersAdded = false;

function setupFormsEventListeners() {
  if (formsListenersAdded) return;
  formsListenersAdded = true;
  const signUpBtn = document.getElementById("signUp");
  // const signInBtn = document.getElementById("signIn");
  const forgetPassBtn = document.getElementById("resetPassLink");
  const registerForm = document.querySelector(".register-form form");
  const loginForm = document.querySelector(".login-form form");
  const backToSignIn = document.querySelectorAll(".backToSignIn");

  // sign up link- switch to register form
  if (signUpBtn) {
    signUpBtn.addEventListener("click", (e) => {
      e.preventDefault();
      enabelSignUpForm();
    });
  }

  if (backToSignIn.length) {
    backToSignIn.forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        showLoginForm();
      });
    });
  }

  /* sign in btn- go to home page
  if (signInBtn) {
    signInBtn.addEventListener("click", (e) => {
      e.preventDefault();
      handleLogin();
    });
  }
*/
  // Reset pass form
  if (forgetPassBtn) {
    forgetPassBtn.addEventListener("click", (e) => {
      e.preventDefault();
      goToResetForm();
    });
  }

  // create account form submission
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const success = await handleSignUpSubmit(e);
      if (success) {
        showEnterStatus("signup");
        showLoginForm();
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

/*
async function handleCreateAccount() {
  const email = document.getElementById("signEmail").value;
  const password = document.getElementById("signPassword").value;
  const passConfirm = document.getElementById("passConfirm").value;
  const fullName = document.getElementById("fullName").value;
  const agreeCheck = document.getElementById("agreeCheck");

  // Validation
  if (password !== passConfirm) {
    alert("Passwords don't match");
    return;
  }

  if (!agreeCheck.checked) {
    alert("Please agree to terms");
    return;
  }

  if (!fullName.trim()) {
    alert("Please enter your name");
    return;
  }

  if (password.length < 6) {
    alert("Password must be at least 6 characters");
    return;
  }

  try {
    let userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    );
    if (userCredential) {
      showEnterStatus("signup");
    }
    showLoginForm();
  } catch (error) {
    console.error("Error creating account:", error);

    if (error.code === "auth/weak-password") {
      alert("Password is too weak");
    } else if (error.code === "auth/email-already-in-use") {
      alert("Email already in use");
    } else if (error.code === "auth/invalid-email") {
      alert("Invalid email address");
    } else {
      alert("Error creating account: " + error.message);
    }
  }
}
*/
async function handleLogin() {
  const loginEmail = document.getElementById("logEmail")?.value.trim();
  const loginPassword = document.getElementById("logPassword")?.value;

  if (!loginEmail || !loginPassword) {
    alert("Please enter your email and password");
    return;
  }

  const loginBtn = document.getElementById("signIn");
  const originalText = loginBtn.textContent;
  loginBtn.disabled = true;
  loginBtn.textContent = "Logging you in...";

  try {
    let userCredential = await signInWithEmailAndPassword(
      auth,
      loginEmail,
      loginPassword,
    );
    if (userCredential) {
      showEnterStatus("login");
    }
    loadPage("home");
  } catch (error) {
    console.error("Error signing in:", error);

    if (error.code === "auth/invalid-email") {
      alert("Enter a valid email");
    } else if (error.code === "auth/user-not-found") {
      alert("No user exists with this email");
    } else if (error.code === "auth/wrong-password") {
      alert("Incorrect password");
    } else if (error.code === "auth/invalid-credential") {
      alert("Invalid email or password");
    } else {
      alert("Login failed: " + error.message);
    }
  } finally {
    // On success the form is replaced by the home page, so this only matters for failures
    loginBtn.disabled = false;
    loginBtn.textContent = originalText;
  }
}

function showWeatherData() {
  const weatherPage = document.querySelector(".weather-page");
  weatherPage.style.display = "flex";
  weatherPage.classList.add("fade-in");
}

function loadHomePageScripts() {
  const addLocationBtn = document.querySelector(".footer-btn");
  const searchDoneBtn = document.getElementById("search-done-btn");
  const locationBox = document.querySelector(".location-manager");
  // locationBox.classList.remove("show");
  addLocationBtn.addEventListener("click", () => {
    locationBox.classList.add("show");
    locationManagerInitialize();
  });

  searchDoneBtn.addEventListener("click", async () => {
    locationBox.classList.remove("show");
    showLoadingState();
    await getWeather();
    setWeatherPageListeners();
    showWeatherData();
    toggleCards();
  });
}

initMenu(() => loadPage("forms"));

// On refresh, check for an existing session before choosing a page
const unsubscribe = onAuthStateChanged(auth, (user) => {
  unsubscribe(); // only use the first result, so later logins and signups don't trigger it
  loadPage(user ? "home" : "forms");
});
