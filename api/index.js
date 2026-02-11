const { fetchContributions } = require("../src/fetcher");
const { generateSnakeSVG, PALETTES } = require("../src/snake");

module.exports = async (req, res) => {
  const {
    username,
    palette = "dark",
    cache_seconds,
  } = req.query;

  if (!username) {
    return sendError(res, "Missing ?username= parameter");
  }

  try {
    const token = process.env.GITHUB_TOKEN || process.env.PAT_1;
    if (!token) {
      throw new Error("GITHUB_TOKEN required — set it in Vercel env vars");
    }

    const data = await fetchContributions(username, token);
    const svg = generateSnakeSVG(data, { palette });

    const seconds = Math.min(Math.max(parseInt(cache_seconds) || 300, 60), 86400);
    res.setHeader("Cache-Control", `public, max-age=${seconds}, s-maxage=${seconds}, stale-while-revalidate=60`);
    res.setHeader("Content-Type", "image/svg+xml");
    return res.status(200).send(svg);
  } catch (err) {
    console.error("Error:", err);
    return sendError(res, err.message || "Something went wrong");
  }
};

function sendError(res, message) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="500" height="80" viewBox="0 0 500 80">
  <rect width="500" height="80" rx="6" fill="#0d1117" stroke="#a500fd" stroke-width="1"/>
  <text x="250" y="32" text-anchor="middle" fill="#a500fd" font-family="'Segoe UI',sans-serif" font-weight="700" font-size="14">🐍 Contribution Snake — Error</text>
  <text x="250" y="56" text-anchor="middle" fill="#c9d1d9" font-family="'Consolas',monospace" font-size="11">${escapeXml(message)}</text>
</svg>`;
  res.setHeader("Content-Type", "image/svg+xml");
  return res.status(400).send(svg);
}

function escapeXml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
