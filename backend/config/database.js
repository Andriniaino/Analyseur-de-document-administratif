const { Pool } = require("pg")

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

module.exports = pool
