const TITLES = {
  success: "All set",
  error: "Something went wrong",
  warning: "Heads up",
  info: "Good to know",
};

const ICONS = {
  success:
    '<path d="m5 12.5 4.2 4.2L19 7" />',
  error:
    '<path d="M12 8v5M12 16.5v.1" /><circle cx="12" cy="12" r="9" />',
  warning:
    '<path d="M12 9v4.5M12 17v.1" /><path d="M10.3 4.8 2.9 17.6A2 2 0 0 0 4.6 20.5h14.8a2 2 0 0 0 1.7-2.9L13.7 4.8a2 2 0 0 0-3.4 0Z" />',
  info:
    '<circle cx="12" cy="12" r="9" /><path d="M12 11v5.5M12 7.5v.1" />',
};

function getRegion() {
  let region = document.querySelector(".toast-region");
  if (!region) {
    region = document.createElement("div");
    region.className = "toast-region";
    region.setAttribute("aria-live", "polite");
    region.setAttribute("aria-atomic", "false");
    document.body.appendChild(region);
  }
  return region;
}

function dismissToast(toast) {
  if (!toast || toast.classList.contains("is-leaving")) return;
  toast.classList.remove("is-entering");
  toast.classList.add("is-leaving");
  window.setTimeout(() => toast.remove(), 260);
}

/**
 * Show a toast notification.
 * showToast("Saved", { type: "success", title: "City added" })
 * or showToast({ message: "Saved", type: "success" })
 */
export function showToast(message, options = {}) {
  if (message && typeof message === "object") {
    options = message;
    message = options.message;
  }

  const {
    type = "info",
    title = TITLES[type] || TITLES.info,
    duration = type === "error" ? 5200 : 4000,
  } = options;

  const region = getRegion();

  // Keep the stack light: never more than four toasts on screen.
  while (region.children.length >= 4) {
    region.firstElementChild.remove();
  }

  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.setAttribute("role", type === "error" ? "alert" : "status");
  toast.style.setProperty("--toast-duration", `${duration}ms`);

  const icon = document.createElement("span");
  icon.className = "toast-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${ICONS[type] || ICONS.info}</svg>`;

  const body = document.createElement("div");
  body.className = "toast-body";

  const heading = document.createElement("strong");
  heading.className = "toast-title";
  heading.textContent = title;

  const copy = document.createElement("p");
  copy.className = "toast-message";
  copy.textContent = message || "";

  body.append(heading, copy);

  const close = document.createElement("button");
  close.type = "button";
  close.className = "toast-close";
  close.setAttribute("aria-label", "Dismiss notification");
  close.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  close.addEventListener("click", () => dismissToast(toast));

  const progress = document.createElement("span");
  progress.className = "toast-progress";
  progress.setAttribute("aria-hidden", "true");

  toast.append(icon, body, close, progress);
  region.appendChild(toast);

  // Restart the entry animation on every new toast.
  void toast.offsetWidth;
  toast.classList.add("is-entering");

  let remaining = duration;
  let startedAt = Date.now();
  let dismissTimer = null;

  const scheduleDismiss = () => {
    startedAt = Date.now();
    dismissTimer = window.setTimeout(() => dismissToast(toast), remaining);
  };

  scheduleDismiss();

  // Hovering pauses the countdown (and the progress line) so long messages stay readable.
  toast.addEventListener("mouseenter", () => {
    if (toast.classList.contains("is-leaving")) return;
    window.clearTimeout(dismissTimer);
    remaining = Math.max(0, remaining - (Date.now() - startedAt));
    toast.classList.add("is-paused");
  });
  toast.addEventListener("mouseleave", () => {
    if (toast.classList.contains("is-leaving")) return;
    toast.classList.remove("is-paused");
    if (remaining <= 0) dismissToast(toast);
    else scheduleDismiss();
  });

  // Keyboard users can hold focus inside the toast too.
  toast.addEventListener("focusin", () => {
    if (toast.classList.contains("is-leaving")) return;
    window.clearTimeout(dismissTimer);
    remaining = Math.max(0, remaining - (Date.now() - startedAt));
    toast.classList.add("is-paused");
  });
  toast.addEventListener("focusout", () => {
    if (toast.classList.contains("is-leaving") || toast.classList.contains("is-paused") === false) return;
    if (toast.contains(document.activeElement)) return;
    toast.classList.remove("is-paused");
    if (remaining <= 0) dismissToast(toast);
    else scheduleDismiss();
  });

  return toast;
}

showToast.success = (message, options = {}) =>
  showToast(message, { ...options, type: "success" });
showToast.error = (message, options = {}) =>
  showToast(message, { ...options, type: "error" });
showToast.warning = (message, options = {}) =>
  showToast(message, { ...options, type: "warning" });
showToast.info = (message, options = {}) =>
  showToast(message, { ...options, type: "info" });
