import { auth } from "../APIs/firebase-config.js";
import { signOut } from "https://www.gstatic.com/firebasejs/10.13.2/firebase-auth.js";

function closeList() {
  document.getElementById("menuList").classList.remove("open");
  document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
}

export function showMenu() {
  document.getElementById("appMenu").classList.add("visible");
}

export function hideMenu() {
  closeList();
  document.getElementById("appMenu").classList.remove("visible");
}

// Go back to the home screen from anywhere
function goHome() {
  const homePage = document.querySelector(".home-page");
  if (!homePage) return;

  document.querySelector(".weather-page").style.display = "none";
  document.querySelector(".loading-page").style.display = "none";
  document.querySelector(".location-manager").classList.remove("show");

  homePage.style.display = "flex";
  homePage.classList.remove("fade-in");
  void homePage.offsetWidth; // restart the fade animation
  homePage.classList.add("fade-in");
}

export function initMenu(onLogout) {
  const menu = document.getElementById("appMenu");
  const toggle = document.getElementById("menuToggle");
  const list = document.getElementById("menuList");

  toggle.addEventListener("click", () => {
    const open = list.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  // click anywhere else closes the menu
  document.addEventListener("click", (e) => {
    if (!menu.contains(e.target)) closeList();
  });

  document.getElementById("menuHome").addEventListener("click", () => {
    closeList();
    goHome();
  });

  document.getElementById("menuLogout").addEventListener("click", async () => {
    closeList();
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
      alert("Could not log out, please try again");
      return;
    }
    onLogout();
  });
}
