module.exports = async (req, res) => {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>🐍 Contribution Snake — Preview</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Ubuntu, sans-serif;
      background: #0d1117;
      color: #c9d1d9;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px 20px;
    }
    h1 { font-size: 2rem; color: #a500fd; margin-bottom: 8px; }
    .subtitle { color: #8b949e; font-size: 0.9rem; margin-bottom: 32px; }
    .controls {
      display: flex; gap: 12px; margin-bottom: 28px;
      flex-wrap: wrap; justify-content: center;
    }
    input, select, button {
      font-family: inherit; font-size: 0.9rem;
      padding: 10px 16px; border-radius: 8px;
      border: 1px solid #30363d; background: #161b22;
      color: #c9d1d9; outline: none;
    }
    input:focus, select:focus { border-color: #a500fd; }
    button {
      background: #a500fd; color: white; border: none;
      cursor: pointer; font-weight: 600;
    }
    button:hover { background: #8b00d4; }
    .card-wrapper {
      background: #161b22; border-radius: 12px; padding: 24px;
      border: 1px solid #30363d; max-width: 900px; width: 100%;
      overflow-x: auto;
    }
    .card-wrapper img { width: 100%; min-width: 800px; }
    .url-box {
      margin-top: 16px; background: #0d1117; border: 1px solid #30363d;
      border-radius: 8px; padding: 12px;
      font-family: 'Consolas', monospace; font-size: 0.78rem;
      color: #a500fd; word-break: break-all; cursor: pointer;
    }
    .url-box:hover { border-color: #a500fd; }
    .copied { color: #3fb950; font-size: 0.8rem; margin-top: 6px; opacity: 0; transition: opacity 0.3s; }
    .copied.show { opacity: 1; }
  </style>
</head>
<body>
  <h1>🐍 Contribution Snake</h1>
  <p class="subtitle">Your GitHub contributions as an animated snake game</p>
  <div class="controls">
    <input id="username" type="text" placeholder="GitHub username" />
    <select id="palette">
      <option value="dark">Dark</option>
      <option value="light">Light</option>
      <option value="purple">Purple</option>
    </select>
    <button onclick="generate()">Generate</button>
  </div>
  <div class="card-wrapper">
    <img id="card" src="" alt="Contribution Snake" />
    <div class="url-box" id="url" onclick="copyUrl()"></div>
    <div class="copied" id="copied">✓ Copied!</div>
  </div>
  <script>
    function generate() {
      const u = document.getElementById('username').value.trim();
      if (!u) return;
      const p = document.getElementById('palette').value;
      const url = '/api?username=' + encodeURIComponent(u) + '&palette=' + p;
      document.getElementById('card').src = url + '&_t=' + Date.now();
      document.getElementById('url').textContent = location.origin + url;
    }
    function copyUrl() {
      const t = document.getElementById('url').textContent;
      if (!t) return;
      navigator.clipboard.writeText(t);
      const el = document.getElementById('copied');
      el.classList.add('show');
      setTimeout(() => el.classList.remove('show'), 2000);
    }
    document.getElementById('username').addEventListener('keydown', e => {
      if (e.key === 'Enter') generate();
    });
  </script>
</body>
</html>`;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.status(200).send(html);
};
