import { auth } from "../APIs/firebase-config.js";
import { signOut } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";
import { showToast } from "./toast.js";

function closeList() {
  const list = document.getElementById("menuList");
  const toggle = document.getElementById("menuToggle");
  if (!list || !toggle) return;
  list.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Open menu");
}

export function showMenu() {
  document.getElementById("appMenu")?.classList.add("visible");
}

export function hideMenu() {
  closeList();
  document.getElementById("appMenu")?.classList.remove("visible");
}

// Go back to the home screen from anywhere.
function goHome() {
  const homePage = document.querySelector(".home-page");
  if (!homePage) return;

  const weatherPage = document.querySelector(".weather-page");
  const loadingPage = document.querySelector(".loading-page");
  const locationBox = document.querySelector(".location-manager");
  const backdrop = document.getElementById("locationBackdrop");

  if (weatherPage) {
    weatherPage.style.display = "none";
    weatherPage.classList.remove("fade-in");
  }
  if (loadingPage) {
    loadingPage.style.display = "none";
    loadingPage.classList.remove("fade-in");
  }
  if (locationBox) {
    locationBox.classList.remove("show");
    locationBox.setAttribute("aria-hidden", "true");
  }
  if (backdrop) backdrop.classList.remove("show");
  document.body.classList.remove("drawer-open");

  homePage.style.display = "flex";
  homePage.classList.remove("fade-in");
  void homePage.offsetWidth; // restart the fade animation
  homePage.classList.add("fade-in");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export function initMenu(onLogout) {
  const menu = document.getElementById("appMenu");
  const toggle = document.getElementById("menuToggle");
  const list = document.getElementById("menuList");
  if (!menu || !toggle || !list) return;

  toggle.addEventListener("click", () => {
    const open = list.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  // Click anywhere else closes the menu.
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) closeList();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeList();
  });

  document.getElementById("menuHome")?.addEventListener("click", () => {
    closeList();
    goHome();
  });

  document.getElementById("menuLogout")?.addEventListener("click", async () => {
    closeList();
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
      showToast.error("We couldn't log you out right now. Check your connection and try again.", {
        title: "Log out failed",
      });
      return;
    }
    showToast.info("You've been signed out. See you next time.", {
      title: "Logged out",
    });
    onLogout();
  });
}
