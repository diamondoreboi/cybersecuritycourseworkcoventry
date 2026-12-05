require("dotenv").config();

const fs = require("fs");
const path = require("path");
const http = require("http");
const https = require("https");
const express = require("express");
const session = require("express-session");

const db = require("./db/db");
const authRoutes = require("./routes/auth");
const messagesRoutes = require("./routes/messages");
const adminRoutes = require("./routes/admin");

for (const name of ["DB_NAME", "DB_USER", "DB_PASSWORD", "SESSION_SECRET", "MASTER_KEY"]) {
  if (!process.env[name]) {
    console.error(`Missing ${name} in .env (copy .env.example to .env and fill it in)`);
    process.exit(1);
  }
}

if (!/^[0-9a-f]{64}$/i.test(process.env.MASTER_KEY)) {
  console.error("MASTER_KEY must be exactly 64 hexadecimal characters");
  process.exit(1);
}

const certDir = path.join(__dirname, "..", "certs");
const keyFile = path.join(certDir, "key.pem");
const certFile = path.join(certDir, "cert.pem");
const useHttps = fs.existsSync(keyFile) && fs.existsSync(certFile);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "10kb" }));

// Login sessions live in memory and expire when the process restarts.
app.use(
  session({
    name: "sid",
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: "strict",
      secure: useHttps, // Local HTTP is allowed when no certificate is configured.
      maxAge: 1000 * 60 * 60
    }
  })
);

app.use(express.static(path.join(__dirname, "..", "frontend")));

app.use("/api/auth", authRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/admin", adminRoutes);

app.use("/api", (req, res) => {
  res.status(404).json({ error: "endpoint not found" });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "invalid JSON body" });
  }
  console.error(err);
  res.status(500).json({ error: "internal server error" });
});

const server = useHttps
  ? https.createServer({ key: fs.readFileSync(keyFile), cert: fs.readFileSync(certFile) }, app)
  : http.createServer(app);

server.listen(PORT, () => {
  console.log(`Server running at ${useHttps ? "https" : "http"}://localhost:${PORT}`);
  if (!useHttps) console.log("Tip: add certs/key.pem and certs/cert.pem to turn on HTTPS.");
  db.testConnection();
});
