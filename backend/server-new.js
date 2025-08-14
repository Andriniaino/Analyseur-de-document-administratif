const express = require("express")
const cors = require("cors")
const bodyParser = require("body-parser")
const multer = require("multer")
const path = require("path")
const fs = require("fs")

// Importer la configuration de base de données
const pool = require("./config/database")

// Créer le dossier uploads s'il n'existe pas
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads")
  console.log("📁 Dossier uploads créé")
}

const app = express()
const PORT = process.env.PORT || 3000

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

// Routes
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
  console.log(`🚀 Serveur démarré sur http://192.168.0.102:${PORT}`)
  console.log(`📱 Utilisez cette URL dans votre application mobile`)
})
