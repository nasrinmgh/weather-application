// Hand-drawn line icons shared by the hero "mode" panel and forecast cards.

const CLOUD =
  "M17 45h29a10 10 0 0 0 1.8-19.8A14 14 0 0 0 21.6 22 11.5 11.5 0 0 0 17 45Z";

const RAY_LINES = `
  <line x1="32" y1="7" x2="32" y2="13" />
  <line x1="32" y1="51" x2="32" y2="57" />
  <line x1="7" y1="32" x2="13" y2="32" />
  <line x1="51" y1="32" x2="57" y2="32" />
  <line x1="14.3" y1="14.3" x2="18.6" y2="18.6" />
  <line x1="45.4" y1="45.4" x2="49.7" y2="49.7" />
  <line x1="49.7" y1="14.3" x2="45.4" y2="18.6" />
  <line x1="18.6" y1="45.4" x2="14.3" y2="49.7" />`;

const SPARK =
  '<path class="wi-spark" d="M50 10l1.5 3.5L55 15l-3.5 1.5L50 20l-1.5-3.5L45 15l3.5-1.5L50 10Z" />';

function cloud(extra = "", extraClass = "") {
  return `<path class="wi-cloud ${extraClass}" d="${CLOUD}" ${extra} />`;
}

function sun(cx = 32, cy = 32, r = 10.5) {
  const rays = [
    [0, -1, 1, 0],
    [0, 1, 1, 0],
    [-1, 0, 0, 1],
    [1, 0, 0, 1],
    [-0.72, -0.72, 1.2, 1.2],
    [0.72, 0.72, 1.2, 1.2],
    [0.72, -0.72, 1.2, 1.2],
    [-0.72, 0.72, 1.2, 1.2],
  ];
  const lines = rays
    .map(
      ([dx, dy, lx, ly]) =>
        `<line x1="${(cx + dx * (r + 4.5)).toFixed(1)}" y1="${(cy + dy * (r + 4.5)).toFixed(1)}" x2="${(cx + dx * (r + 9.5)).toFixed(1)}" y2="${(cy + dy * (r + 9.5)).toFixed(1)}" />`,
    )
    .join("");
  return `
    <g class="wi-sun">
      <g class="wi-rays">${lines}</g>
      <circle class="wi-sun-core" cx="${cx}" cy="${cy}" r="${r}" />
    </g>`;
}

function shapeFor(type) {
  switch (type) {
    case "night":
      return `
        ${SPARK}
        <path class="wi-spark wi-spark--small" d="M17 13l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1 1-2.4Z" />
        <path class="wi-moon" d="M40 10.5a21.5 21.5 0 1 0 13.2 34.1A19 19 0 0 1 40 10.5Z" />
        <circle class="wi-moon-crater" cx="45" cy="37" r="2.4" />
        <circle class="wi-moon-crater" cx="38" cy="47" r="1.5" />`;
    case "partly-night":
      return `
        ${SPARK}
        <g transform="translate(-15 -10) scale(.8)">
          <path class="wi-moon" d="M40 10.5a21.5 21.5 0 1 0 13.2 34.1A19 19 0 0 1 40 10.5Z" />
        </g>
        ${cloud('transform="translate(7 8)"')}`;
    case "partly":
      return `
        <g class="wi-sun wi-sun--small" transform="translate(-8 -9) scale(.72)">${sun(32, 32, 10.5)}</g>
        ${cloud('transform="translate(8 9)"')}`;
    case "overcast":
      return `
        ${cloud('transform="translate(11 -9) scale(.78)"', "wi-cloud--back")}
        ${cloud('transform="translate(1 6)"')}`;
    case "rain":
      return `
        ${cloud('transform="translate(0 -5)"')}
        <g class="wi-drops">
          <line x1="23" y1="48" x2="20" y2="56" />
          <line x1="34" y1="48" x2="31" y2="56" />
          <line x1="45" y1="48" x2="42" y2="56" />
        </g>`;
    case "drizzle":
      return `
        ${cloud('transform="translate(0 -5)"')}
        <g class="wi-drops wi-drops--soft">
          <line x1="22" y1="50" x2="21" y2="54" />
          <line x1="32" y1="49" x2="31" y2="53" />
          <line x1="42" y1="50" x2="41" y2="54" />
          <line x1="27" y1="55" x2="26.3" y2="57.5" />
          <line x1="37" y1="55" x2="36.3" y2="57.5" />
        </g>`;
    case "thunder":
      return `
        ${cloud('transform="translate(0 -6)"')}
        <path class="wi-bolt" d="M34 44 26.5 55h6.7l-2.5 8.5L40.5 50h-6.8l3-6Z" />`;
    case "snow":
      return `
        ${cloud('transform="translate(0 -6)"')}
        <g class="wi-flakes">
          <g transform="translate(22 53)"><path d="M0-4V4M-3.5-2 3.5 2M3.5-2-3.5 2" /></g>
          <g transform="translate(33 55)"><path d="M0-4V4M-3.5-2 3.5 2M3.5-2-3.5 2" /></g>
          <g transform="translate(44 52)"><path d="M0-4V4M-3.5-2 3.5 2M3.5-2-3.5 2" /></g>
        </g>`;
    case "mist":
      return `
        ${cloud('transform="translate(0 -10) scale(.92)"')}
        <g class="wi-mist">
          <line x1="10" y1="44" x2="54" y2="44" />
          <line x1="17" y1="51" x2="47" y2="51" />
          <line x1="12" y1="58" x2="40" y2="58" />
        </g>`;
    case "clear":
    default:
      return sun();
  }
}

const TYPE_BY_ICON_PREFIX = {
  1: "clear",
  2: "partly",
  3: "overcast",
  4: "overcast",
  9: "drizzle",
  10: "rain",
  11: "thunder",
  13: "snow",
  50: "mist",
};

/** Resolve an OpenWeather icon code (e.g. "10d", "02n") to an icon family. */
export function iconType(code = "01d") {
  const value = String(code);
  const prefix = parseInt(value.slice(0, 2), 10) || 1;
  const isNight = value.endsWith("n");
  const type = TYPE_BY_ICON_PREFIX[prefix];

  if (!type) return isNight ? "night" : "clear";
  if (type === "clear") return isNight ? "night" : "clear";
  if (type === "partly") return isNight ? "partly-night" : "partly";
  return type;
}

/** Return an inline SVG string for an OpenWeather icon code. */
export function weatherIcon(code = "01d", className = "") {
  const type = iconType(code);
  return `
    <svg class="wi wi--${type} ${className}" viewBox="0 0 64 64" fill="none" stroke="currentColor"
      stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      ${shapeFor(type)}
    </svg>`;
}

/** Icon for a named mode used by the weather hero card. */
export function modeIcon(iconFamily = "clear") {
  return weatherIconByType(iconFamily, "wi--hero");
}

export function weatherIconByType(type = "clear", className = "") {
  return `
    <svg class="wi wi--${type} ${className}" viewBox="0 0 64 64" fill="none" stroke="currentColor"
      stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      ${shapeFor(type)}
    </svg>`;
}
