const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const pool = require("../config/database")
const { JWT_SECRET } = require("../middleware/auth")

class UserController {
  // Inscription
  static async register(req, res) {
    try {
      console.log("📝 Tentative d'inscription avec:", req.body)

      const { nom, email, password } = req.body

      // Validation des données
      if (!nom || !email || !password) {
        console.log("❌ Données manquantes")
        return res.status(400).json({ error: "Tous les champs sont requis" })
      }

      if (password.length < 6) {
        console.log("❌ Mot de passe trop court")
        return res.status(400).json({ error: "Le mot de passe doit contenir au moins 6 caractères" })
      }

      // Vérifier si l'utilisateur existe déjà
      console.log("🔍 Vérification de l'existence de l'utilisateur...")
      const userExists = await pool.query("SELECT * FROM users WHERE nom = $1 OR email = $2", [nom, email])

      if (userExists.rows.length > 0) {
        console.log("❌ Utilisateur déjà existant")
        return res.status(400).json({ error: "Utilisateur déjà existant" })
      }

      // Hasher le mot de passe
      console.log("🔐 Hashage du mot de passe...")
      const saltRounds = 10
      const hashedPassword = await bcrypt.hash(password, saltRounds)

      // Créer l'utilisateur
      console.log("👤 Création de l'utilisateur...")
      const newUser = await pool.query(
        "INSERT INTO users (nom, email, password) VALUES ($1, $2, $3) RETURNING id, nom, email",
        [nom, email, hashedPassword],
      )

      // Générer le token JWT
      console.log("🎫 Génération du token JWT...")
      const token = jwt.sign({ userId: newUser.rows[0].id, nom: newUser.rows[0].nom }, JWT_SECRET, { expiresIn: "24h" })

      console.log("✅ Inscription réussie pour:", nom)
      res.status(201).json({
        message: "Utilisateur créé avec succès",
        user: newUser.rows[0],
        token,
      })
    } catch (error) {
      console.error("❌ Erreur lors de l'inscription:", error)
      res.status(500).json({
        error: "Erreur serveur",
        details: error.message,
        code: error.code,
      })
    }
  }

  // Connexion
  static async login(req, res) {
    try {
      console.log("🔑 Tentative de connexion avec:", { nom: req.body.nom })

      const { nom, password } = req.body

      // Validation des données
      if (!nom || !password) {
        console.log("❌ Données de connexion manquantes")
        return res.status(400).json({ error: "Nom d'utilisateur et mot de passe requis" })
      }

      // Vérifier si l'utilisateur existe
      console.log("🔍 Recherche de l'utilisateur...")
      const user = await pool.query("SELECT * FROM users WHERE nom = $1", [nom])

      if (user.rows.length === 0) {
        console.log("❌ Utilisateur non trouvé")
        return res.status(400).json({ error: "Utilisateur non trouvé" })
      }

      // Vérifier le mot de passe
      console.log("🔐 Vérification du mot de passe...")
      const validPassword = await bcrypt.compare(password, user.rows[0].password)

      if (!validPassword) {
        console.log("❌ Mot de passe incorrect")
        return res.status(400).json({ error: "Mot de passe incorrect" })
      }

      // Générer le token JWT
      console.log("🎫 Génération du token JWT...")
      const token = jwt.sign({ userId: user.rows[0].id, nom: user.rows[0].nom }, JWT_SECRET, { expiresIn: "24h" })

      console.log("✅ Connexion réussie pour:", nom)
      res.json({
        message: "Connexion réussie",
        user: {
          id: user.rows[0].id,
          nom: user.rows[0].nom,
          email: user.rows[0].email,
        },
        token,
      })
    } catch (error) {
      console.error("❌ Erreur lors de la connexion:", error)
      res.status(500).json({
        error: "Erreur serveur",
        details: error.message,
        code: error.code,
      })
    }
  }

  // Obtenir tous les utilisateurs
  static async getAllUsers(req, res) {
    try {
      const users = await pool.query("SELECT id, nom, email FROM users ORDER BY id DESC")
      res.json(users.rows)
    } catch (error) {
      console.error("Erreur lors de la récupération des utilisateurs:", error)
      res.status(500).json({ error: "Erreur serveur" })
    }
  }

  // Mettre à jour un utilisateur
  static async updateUser(req, res) {
    try {
      const { id } = req.params
      const { nom, email } = req.body

      const updatedUser = await pool.query(
        "UPDATE users SET nom = $1, email = $2 WHERE id = $3 RETURNING id, nom, email",
        [nom, email, id],
      )

      if (updatedUser.rows.length === 0) {
        return res.status(404).json({ error: "Utilisateur non trouvé" })
      }

      res.json({
        message: "Utilisateur mis à jour avec succès",
        user: updatedUser.rows[0],
      })
    } catch (error) {
      console.error("Erreur lors de la mise à jour:", error)
      res.status(500).json({ error: "Erreur serveur" })
    }
  }

  // Supprimer un utilisateur
  static async deleteUser(req, res) {
    try {
      const { id } = req.params

      const deletedUser = await pool.query("DELETE FROM users WHERE id = $1 RETURNING *", [id])

      if (deletedUser.rows.length === 0) {
        return res.status(404).json({ error: "Utilisateur non trouvé" })
      }

      res.json({ message: "Utilisateur supprimé avec succès" })
    } catch (error) {
      console.error("Erreur lors de la suppression:", error)
      res.status(500).json({ error: "Erreur serveur" })
    }
  }
}

module.exports = UserController
