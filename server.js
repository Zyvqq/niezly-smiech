const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, "data");
const LOG_FILE = path.join(DATA_DIR, "visits.jsonl");

fs.mkdirSync(DATA_DIR, { recursive: true });

app.set("trust proxy", 1);
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function getClientIP(req) {
  return req.ip || req.socket.remoteAddress || "unknown";
}

async function getApproxLocation(ip) {
  if (!ip || ip === "unknown" || ip === "::1" || ip === "127.0.0.1") {
    return { city: "Nieznane", region: "Nieznany", country: "Nieznany" };
  }

  try {
    const response = await fetch(
      `https://ipapi.co/${encodeURIComponent(ip)}/json/`
    );

    if (!response.ok) throw new Error("Location lookup failed");

    const data = await response.json();

    if (data.error) throw new Error("Invalid IP lookup");

    return {
      city: data.city || "Nieznane",
      region: data.region || "Nieznany",
      country: data.country_name || "Nieznany"
    };
  } catch {
    return { city: "Nieznane", region: "Nieznany", country: "Nieznany" };
  }
}

function requireAdmin(req, res, next) {
  const expected = process.env.ADMIN_PASSWORD;

  if (!expected) {
    return res.status(503).send("Brak ustawionego ADMIN_PASSWORD");
  }

  const header = req.headers.authorization || "";
  const [scheme, encoded] = header.split(" ");

  if (scheme !== "Basic" || !encoded) {
    res.set("WWW-Authenticate", 'Basic realm="Admin"');
    return res.status(401).send("Logowanie wymagane");
  }

  let credentials;
  try {
    credentials = Buffer.from(encoded, "base64").toString();
  } catch {
    return res.status(401).send("Nieprawidłowe logowanie");
  }

  const password = credentials.slice(credentials.indexOf(":") + 1);

  if (password !== expected) {
    res.set("WWW-Authenticate", 'Basic realm="Admin"');
    return res.status(401).send("Nieprawidłowe hasło");
  }

  next();
}

// Rejestrowanie wizyty dopiero po akceptacji informacji o prywatności
app.post("/api/consent", async (req, res) => {
  if (req.body?.accepted !== true) {
    return res.status(400).json({ error: "Wymagana akceptacja" });
  }

  const ip = getClientIP(req);
  const location = await getApproxLocation(ip);

  const visit = {
    timestamp: new Date().toISOString(),
    ip,
    ...location
  };

  try {
    fs.appendFileSync(LOG_FILE, JSON.stringify(visit) + "\n");
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Nie udało się zapisać wizyty" });
  }
});

// Panel administratora
app.get("/admin", requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.get("/api/admin/visits", requireAdmin, (req, res) => {
  try {
    if (!fs.existsSync(LOG_FILE)) return res.json([]);

    const cutoff = Date.now() - 30 * 24 * 60 * 60 * 1000;

    const visits = fs.readFileSync(LOG_FILE, "utf8")
      .split("\n")
      .filter(Boolean)
      .map(line => {
        try { return JSON.parse(line); } catch { return null; }
      })
      .filter(v => v && Date.parse(v.timestamp) >= cutoff);

    res.json(visits.reverse());
  } catch {
    res.status(500).json({ error: "Błąd odczytu danych" });
  }
});

app.listen(PORT, () => {
  console.log(`Serwer działa na porcie ${PORT}`);
});
