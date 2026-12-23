// api/geo.js
const { cleanCity, fetchGeo } = require("../lib/openweather");

module.exports = async (req, res) => {
  if (req.method && req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ cod: "405", message: "Method not allowed" });
  }

  const city = cleanCity(req.query?.q);
  if (!city) {
    return res.status(400).json({ cod: "400", message: "Enter a valid city name." });
  }

  try {
    const result = await fetchGeo(city);
    res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate=604800");
    return res.status(result.status).json(result.data);
  } catch (error) {
    console.error("Geo API error:", error.message);
    return res.status(502).json({ cod: "502", message: "City search is unavailable." });
  }
};
