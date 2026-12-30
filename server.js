const express = require("express");
const path = require("path");
const crypto = require("crypto");
const { DatabaseSync } = require("node:sqlite");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------------- Database (SQLite) ----------------
const db = new DatabaseSync(path.join(__dirname, "shortener.db"));
db.exec(`
  CREATE TABLE IF NOT EXISTS urls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    clicks INTEGER DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

const stmts = {
  getByCode: db.prepare("SELECT * FROM urls WHERE code = ?"),
  insert: db.prepare("INSERT INTO urls (code, original_url) VALUES (?, ?)"),
  bumpClicks: db.prepare("UPDATE urls SET clicks = clicks + 1 WHERE code = ?"),
  list: db.prepare("SELECT * FROM urls ORDER BY id DESC"),
};

// ---------------- Middleware ----------------
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---------------- Helpers ----------------
function generateCode(len = 6) {
  return crypto
    .randomBytes(len)
    .toString("base64")
    .replace(/[^a-zA-Z0-9]/g, "")
    .slice(0, len) || "a1b2c3";
}

function uniqueCode() {
  for (let i = 0; i < 50; i++) {
    const code = generateCode(6);
    if (!stmts.getByCode.get(code)) return code;
  }
  return generateCode(12); // extremely unlikely collision path
}

function normalizeUrl(url) {
  let full = url.trim();
  if (!/^https?:\/\//i.test(full)) full = "https://" + full;
  return full;
}

// ---------------- API Routes ----------------
// Create a short URL
app.post("/api/shorten", (req, res) => {
  const { url } = req.body || {};
  if (!url) return res.status(400).json({ error: "Field 'url' is required" });
  try {
    const full = normalizeUrl(url);
    const code = uniqueCode();
    stmts.insert.run(code, full);
    res.status(201).json({
      code,
      original: full,
      shortUrl: `${req.protocol}://${req.get("host")}/${code}`,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to create short URL", detail: String(err) });
  }
});

// List all shortened URLs
app.get("/api/urls", (req, res) => {
  res.json(stmts.list.all());
});

// Stats for one short URL
app.get("/api/stats/:code", (req, res) => {
  const row = stmts.getByCode.get(req.params.code);
  if (!row) return res.status(404).json({ error: "Short URL not found" });
  res.json(row);
});

// Redirect: /:code -> original URL
app.get("/:code", (req, res) => {
  const row = stmts.getByCode.get(req.params.code);
  if (!row) return res.status(404).send("Short URL not found");
  stmts.bumpClicks.run(req.params.code);
  res.redirect(row.original_url);
});

app.listen(PORT, () => {
  console.log(`[Task 1] URL Shortener running at http://localhost:${PORT}`);
});
