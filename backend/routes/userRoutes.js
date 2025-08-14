const express = require("express")
const router = express.Router()
const UserController = require("../controllers/userController")
const { authenticateToken } = require("../middleware/auth")

// Routes publiques
router.post("/register", UserController.register)
router.post("/login", UserController.login)

// Routes protégées
router.get("/", authenticateToken, UserController.getAllUsers)
router.put("/:id", authenticateToken, UserController.updateUser)
router.delete("/:id", authenticateToken, UserController.deleteUser)

module.exports = router
