const express = require("express")
const cors = require("cors")
const bodyParser = require("body-parser")
const { Pool } = require("pg")
const multer = require("multer")
const path = require("path")
const fs = require("fs")

// Créer le dossier uploads s'il n'existe pas
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads")
  console.log("📁 Dossier uploads créé")
}

const app = express()
const PORT = process.env.PORT || 3000

// Configuration PostgreSQL
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "scann",
  password: "123456789",
  port: 5432,
})

// Test de connexion à la base de données
pool.connect((err, client, release) => {
  if (err) {
    console.error("❌ Erreur de connexion à la base de données PostgreSQL:", err.stack)
    console.error("💡 Vérifiez que PostgreSQL est démarré et que la base 'scann' existe")
  } else {
    console.log("✅ Connexion réussie à la base de données PostgreSQL")
    release()
  }
})

// IMPORTANT: Exporter pool avant d'importer les routes
module.exports = { pool }

// Middleware
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
)

app.use(bodyParser.json({ limit: "50mb" }))
app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }))
app.use("/uploads", express.static("uploads"))

// Middleware de logging
app.use((req, res, next) => {
  console.log(`📡 ${req.method} ${req.path}`, req.body ? Object.keys(req.body) : "no body")
  next()
})

// Configuration multer pour upload d'images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/")
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname))
  },
})

const upload = multer({ storage: storage })

// Routes (importer après l'export de pool)
const userRoutes = require("./routes/userRoutes")
const documentRoutes = require("./routes/documentRoutes")(upload)

app.use("/api/users", userRoutes)
app.use("/api/documents", documentRoutes)

// Route de test
app.get("/", (req, res) => {
  res.json({
    message: "API Scanner de Documents - Serveur en marche!",
    timestamp: new Date().toISOString(),
    database: "Connected",
  })
})

// Middleware de gestion d'erreurs
app.use((error, req, res, next) => {
  console.error("❌ Erreur serveur:", error)
  res.status(500).json({
    error: "Erreur serveur interne",
    message: error.message,
  })
})

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`)
  console.log(`📱 Utilisez cette URL dans votre application mobile`)
})
