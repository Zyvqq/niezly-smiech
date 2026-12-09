const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (!ADMIN_PASSWORD) {
  console.error("Ustaw zmienną środowiskową ADMIN_PASSWORD przed uruchomieniem.");
  process.exit(1);
}

app.set("trust proxy", 1);
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname, "public")));

const DATA_DIR = path.join(__dirname, "data");
const LOG_FILE = path.join(DATA_DIR, "visits.json");
fs.mkdirSync(DATA_DIR, { recursive: true });

function readVisits() {
  try { return JSON.parse(fs.readFileSync(LOG_FILE, "utf8")); }
  catch { return []; }
}
function saveVisits(visits) {
  fs.writeFileSync(LOG_FILE, JSON.stringify(visits, null, 2));
}
function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, encoded] = header.split(" ");
  if (scheme !== "Basic" || !encoded) {
    res.set("WWW-Authenticate", 'Basic realm="NiezłyŚmiech admin"');
    return res.status(401).send("Logowanie wymagane");
  }
  let decoded = "";
  try { decoded = Buffer.from(encoded, "base64").toString("utf8"); } catch {}
  const separator = decoded.indexOf(":");
  const password = separator >= 0 ? decoded.slice(separator + 1) : "";
  if (password !== ADMIN_PASSWORD) {
    res.set("WWW-Authenticate", 'Basic realm="NiezłyŚmiech admin"');
    return res.status(401).send("Nieprawidłowe hasło");
  }
  next();
}

// Adres IP jest zapisywany wyłącznie po świadomym kliknięciu zgody na stronie.
app.post("/api/visit", (req, res) => {
  if (req.body?.consent !== true) return res.status(400).json({ error: "Brak zgody." });

  const ip = req.ip || req.socket.remoteAddress || "nieznany";
  const visits = readVisits();
  visits.unshift({
    ip,
    visitedAt: new Date().toISOString(),
    userAgent: String(req.headers["user-agent"] || "").slice(0, 250)
  });
  // Ograniczenie przechowywania do 500 ostatnich wpisów.
  saveVisits(visits.slice(0, 500));
  res.json({ ok: true });
});

app.get("/api/admin/visits", requireAdmin, (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json(readVisits());
});

app.delete("/api/admin/visits", requireAdmin, (req, res) => {
  saveVisits([]);
  res.json({ ok: true });
});

app.listen(PORT, () => console.log(`NiezłyŚmiech działa na porcie ${PORT}`));
