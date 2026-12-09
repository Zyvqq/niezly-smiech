const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const DATA_DIR = path.join(__dirname, "data");
const LOG_FILE = path.join(DATA_DIR, "visits.jsonl");
const RETENTION_DAYS = 30;

fs.mkdirSync(DATA_DIR, { recursive: true });
app.disable("x-powered-by");

// Render and many hosting providers sit behind one trusted proxy.
// Do not manually trust arbitrary X-Forwarded-For values.
if (process.env.RENDER || process.env.TRUST_PROXY === "1") {
  app.set("trust proxy", 1);
}

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

function getClientIp(req) {
  return req.ip || req.socket.remoteAddress || "unknown";
}

function pruneOldEntries() {
  if (!fs.existsSync(LOG_FILE)) return;
  const cutoff = Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000;
  const kept = fs.readFileSync(LOG_FILE, "utf8")
    .split("\n")
    .filter(Boolean)
    .filter(line => {
      try { return new Date(JSON.parse(line).timestamp).getTime() >= cutoff; }
      catch { return false; }
    });
  fs.writeFileSync(LOG_FILE, kept.length ? kept.join("\n") + "\n" : "", { mode: 0o600 });
}

function safeEqual(a, b) {
  const aa = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}

function requireAdmin(req, res, next) {
  if (!ADMIN_PASSWORD) {
    return res.status(503).send("Panel administratora nie jest skonfigurowany. Ustaw zmienną ADMIN_PASSWORD w hostingu.");
  }
  const header = req.headers.authorization || "";
  const match = header.match(/^Basic\s+(.+)$/i);
  if (!match) {
    res.set("WWW-Authenticate", 'Basic realm="NiezlySmiech Admin"');
    return res.status(401).send("Wymagane logowanie administratora.");
  }
  let decoded = "";
  try { decoded = Buffer.from(match[1], "base64").toString("utf8"); } catch {}
  const password = decoded.includes(":") ? decoded.slice(decoded.indexOf(":") + 1) : "";
  if (!safeEqual(password, ADMIN_PASSWORD)) {
    res.set("WWW-Authenticate", 'Basic realm="NiezlySmiech Admin"');
    return res.status(401).send("Nieprawidłowe hasło.");
  }
  next();
}

// IP aplikacja zapisuje dopiero po kliknięciu "Akceptuj i kontynuuj".
app.post("/api/consent", (req, res) => {
  if (req.body?.accepted !== true) {
    return res.status(400).json({ error: "Brak akceptacji." });
  }
  pruneOldEntries();
  const entry = {
    timestamp: new Date().toISOString(),
    ip: getClientIp(req)
  };
  fs.appendFileSync(LOG_FILE, JSON.stringify(entry) + "\n", { mode: 0o600 });
  res.json({ ok: true });
});

app.get("/admin", requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.get("/api/admin/visits", requireAdmin, (req, res) => {
  pruneOldEntries();
  if (!fs.existsSync(LOG_FILE)) return res.json([]);
  const rows = fs.readFileSync(LOG_FILE, "utf8").split("\n").filter(Boolean);
  const visits = rows.map(line => {
    try { return JSON.parse(line); } catch { return null; }
  }).filter(Boolean).reverse();
  res.json(visits);
});

app.listen(PORT, () => {
  console.log(`NiezlySmiech działa na porcie ${PORT}`);
});
