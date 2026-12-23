const { defineConfig, loadEnv } = require("vite");
const { cleanCity, fetchForecast, fetchGeo } = require("./lib/openweather");

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

// Serves the same routes as the Vercel functions in api/ while running `npm run dev`
// or `npm run preview`, so weather and city search work locally without the Vercel CLI.
function openWeatherApiMiddleware() {
  return async (req, res, next) => {
    if (!req.url) return next();

    let url;
    try {
      url = new URL(req.url, "http://localhost");
    } catch {
      return next();
    }

    const pathname = url.pathname.replace(/\/+$/, "");
    if (pathname !== "/api/weather" && pathname !== "/api/geo") return next();

    if (req.method && req.method !== "GET") {
      res.setHeader("Allow", "GET");
      return sendJson(res, 405, { cod: "405", message: "Method not allowed" });
    }

    const city = cleanCity(url.searchParams.get("q"));
    if (!city) {
      return sendJson(res, 400, { cod: "400", message: "Enter a valid city name." });
    }

    try {
      const result =
        pathname === "/api/weather" ? await fetchForecast(city) : await fetchGeo(city);
      return sendJson(res, result.status, result.data);
    } catch (error) {
      console.error("[api] OpenWeather request failed:", error.message);
      return sendJson(res, 502, { cod: "502", message: "Weather service is unavailable." });
    }
  };
}

function openWeatherApiPlugin() {
  const attach = (server) => {
    server.middlewares.use(openWeatherApiMiddleware());
  };

  return {
    name: "bluehour-openweather-api",
    configureServer: attach,
    configurePreviewServer: attach,
  };
}

module.exports = defineConfig(({ mode }) => {
  // Vite does not copy .env values into process.env, so load them explicitly for
  // the local API middleware. Existing shell environment variables still take priority.
  const fileEnv = loadEnv(mode, process.cwd(), "");
  if (!process.env.OPENWEATHER_API_KEY && fileEnv.OPENWEATHER_API_KEY) {
    process.env.OPENWEATHER_API_KEY = fileEnv.OPENWEATHER_API_KEY;
  }

  return {
    plugins: [openWeatherApiPlugin()],
  };
});
