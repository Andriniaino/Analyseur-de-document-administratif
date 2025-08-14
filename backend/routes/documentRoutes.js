const express = require("express")
const DocumentController = require("../controllers/documentController")
const { authenticateToken } = require("../middleware/auth")

module.exports = (upload) => {
  const router = express.Router()

  // Routes protégées
  router.post("/", authenticateToken, upload.single("image"), DocumentController.createDocument)
  router.get("/", authenticateToken, DocumentController.getAllDocuments)
  router.get("/:id", authenticateToken, DocumentController.getDocumentById)
  router.put("/:id", authenticateToken, DocumentController.updateDocument)
  router.delete("/:id", authenticateToken, DocumentController.deleteDocument)
  router.post("/scan", authenticateToken, upload.single("image"), DocumentController.scanDocument)

  return router
}
