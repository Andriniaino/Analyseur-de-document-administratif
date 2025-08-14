const pool = require("../config/database")
const Tesseract = require("tesseract.js")
const fs = require("fs")

class DocumentController {
  // Analyser un document scanné avec OCR
  static async analyzeDocument(imageBuffer) {
    try {
      console.log("🔍 Début de l'analyse OCR...")
      const {
        data: { text },
      } = await Tesseract.recognize(imageBuffer, "fra")

      console.log("📝 Texte extrait:", text.substring(0, 500) + "...")

      // Extraction des informations du document d'identité
      const extractedData = {
        nom: "",
        prenom: "",
        date_naissance: null,
        numero_identite: "",
        sexe: "",
        nationalite: "",
      }

      // Patterns de reconnaissance améliorés pour documents français
      const patterns = {
        nom: /(?:NOM|SURNAME|Nom)[:\s]*([A-Z\s]+)/i,
        prenom: /(?:PRÉNOMS?|PRENOMS?|GIVEN NAMES?|Prénoms?)[:\s]*([A-Z\s]+)/i,
        dateNaissance: /(?:NÉ|NE|BORN|Né|né)[:\s]*(\d{2}[/\-.]\d{2}[/\-.]\d{4})/i,
        numeroIdentite: /(?:N°|NO|NUMBER|Numéro)[:\s]*([A-Z0-9]+)/i,
        sexe: /(?:SEXE|SEX|Sexe)[:\s]*([MF])/i,
        nationalite: /(?:NATIONALITÉ|NATIONALITY|Nationalité)[:\s]*([A-Z]+)/i,
      }

      // Extraction avec regex
      Object.keys(patterns).forEach((key) => {
        const match = text.match(patterns[key])
        if (match) {
          if (key === "dateNaissance") {
            // Convertir la date du format jj/mm/aaaa vers YYYY-MM-DD
            const dateStr = match[1].replace(/[/\-.]/g, "/")
            const parts = dateStr.split("/")
            if (parts.length === 3) {
              // Format jj/mm/aaaa -> YYYY-MM-DD
              const jour = parts[0].padStart(2, "0")
              const mois = parts[1].padStart(2, "0")
              const annee = parts[2]
              extractedData.date_naissance = `${annee}-${mois}-${jour}`
            }
          } else if (key === "numeroIdentite") {
            extractedData.numero_identite = match[1].trim()
          } else {
            extractedData[key === "dateNaissance" ? "date_naissance" : key] = match[1].trim()
          }
        }
      })

      // Patterns alternatifs pour une meilleure détection
      if (!extractedData.date_naissance) {
        // Chercher d'autres formats de date
        const datePatterns = [/(\d{2}[/\-.]\d{2}[/\-.]\d{4})/g, /(\d{1,2}[/\-.]\d{1,2}[/\-.]\d{4})/g]

        for (const pattern of datePatterns) {
          const matches = text.match(pattern)
          if (matches && matches.length > 0) {
            const dateStr = matches[0].replace(/[/\-.]/g, "/")
            const parts = dateStr.split("/")
            if (parts.length === 3 && parts[2].length === 4) {
              const jour = parts[0].padStart(2, "0")
              const mois = parts[1].padStart(2, "0")
              const annee = parts[2]
              extractedData.date_naissance = `${annee}-${mois}-${jour}`
              break
            }
          }
        }
      }

      console.log("✅ Données extraites:", extractedData)
      return extractedData
    } catch (error) {
      console.error("❌ Erreur lors de l'analyse OCR:", error)
      throw error
    }
  }

  // Créer un nouveau document
  static async createDocument(req, res) {
    try {
      console.log("📄 Création d'un nouveau document...")
      console.log("Body:", req.body)
      console.log("File:", req.file ? "Présent" : "Absent")

      let extractedData = {}

      if (req.file) {
        try {
          // Analyser l'image avec OCR
          const imageBuffer = fs.readFileSync(req.file.path)
          extractedData = await DocumentController.analyzeDocument(imageBuffer)
        } catch (ocrError) {
          console.error("⚠️ Erreur OCR (non bloquante):", ocrError.message)
          // Continuer sans les données OCR
        }
      }

      // Utiliser les données extraites ou celles fournies manuellement
      const {
        nom = extractedData.nom || "",
        prenom = extractedData.prenom || "",
        date_naissance = extractedData.date_naissance || null,
        numero_identite = extractedData.numero_identite || "",
        sexe = extractedData.sexe || "",
        nationalite = extractedData.nationalite || "",
      } = req.body

      // Validation des données obligatoires
      if (!nom || !prenom || !numero_identite) {
        return res.status(400).json({
          error: "Les champs nom, prénom et numéro d'identité sont obligatoires",
        })
      }

      const image_url = req.file ? `/uploads/${req.file.filename}` : null

      const newDocument = await pool.query(
        `INSERT INTO documents (nom, prenom, date_naissance, numero_identite, sexe, nationalite, image_url) 
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [nom, prenom, date_naissance, numero_identite, sexe, nationalite, image_url],
      )

      console.log("✅ Document créé avec succès")
      res.status(201).json({
        message: "Document créé avec succès",
        document: newDocument.rows[0],
        extractedData: extractedData,
      })
    } catch (error) {
      console.error("❌ Erreur lors de la création du document:", error)
      res.status(500).json({
        error: "Erreur serveur",
        details: error.message,
      })
    }
  }

  // Obtenir tous les documents
  static async getAllDocuments(req, res) {
    try {
      console.log("📄 Récupération de tous les documents...")
      const documents = await pool.query("SELECT * FROM documents ORDER BY date_scan DESC")
      console.log(`✅ ${documents.rows.length} documents récupérés`)
      res.json(documents.rows)
    } catch (error) {
      console.error("❌ Erreur lors de la récupération des documents:", error)
      res.status(500).json({ error: "Erreur serveur" })
    }
  }

  // Obtenir un document par ID
  static async getDocumentById(req, res) {
    try {
      const { id } = req.params
      const document = await pool.query("SELECT * FROM documents WHERE id = $1", [id])

      if (document.rows.length === 0) {
        return res.status(404).json({ error: "Document non trouvé" })
      }

      res.json(document.rows[0])
    } catch (error) {
      console.error("Erreur lors de la récupération du document:", error)
      res.status(500).json({ error: "Erreur serveur" })
    }
  }

  // Mettre à jour un document
  static async updateDocument(req, res) {
    try {
      const { id } = req.params
      const { nom, prenom, date_naissance, numero_identite, sexe, nationalite } = req.body

      const updatedDocument = await pool.query(
        `UPDATE documents SET nom = $1, prenom = $2, date_naissance = $3, 
         numero_identite = $4, sexe = $5, nationalite = $6 
         WHERE id = $7 RETURNING *`,
        [nom, prenom, date_naissance, numero_identite, sexe, nationalite, id],
      )

      if (updatedDocument.rows.length === 0) {
        return res.status(404).json({ error: "Document non trouvé" })
      }

      res.json({
        message: "Document mis à jour avec succès",
        document: updatedDocument.rows[0],
      })
    } catch (error) {
      console.error("Erreur lors de la mise à jour du document:", error)
      res.status(500).json({ error: "Erreur serveur" })
    }
  }

  // Supprimer un document
  static async deleteDocument(req, res) {
    try {
      const { id } = req.params

      const deletedDocument = await pool.query("DELETE FROM documents WHERE id = $1 RETURNING *", [id])

      if (deletedDocument.rows.length === 0) {
        return res.status(404).json({ error: "Document non trouvé" })
      }

      // Supprimer le fichier image s'il existe
      if (deletedDocument.rows[0].image_url) {
        const imagePath = `uploads/${deletedDocument.rows[0].image_url.split("/").pop()}`
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath)
        }
      }

      res.json({ message: "Document supprimé avec succès" })
    } catch (error) {
      console.error("Erreur lors de la suppression du document:", error)
      res.status(500).json({ error: "Erreur serveur" })
    }
  }

  // Scanner et analyser un document
  static async scanDocument(req, res) {
    try {
      console.log("📷 Début du scan de document...")
      console.log("File reçu:", req.file ? "Oui" : "Non")

      if (!req.file) {
        return res.status(400).json({ error: "Aucune image fournie" })
      }

      console.log("📁 Fichier:", {
        filename: req.file.filename,
        size: req.file.size,
        mimetype: req.file.mimetype,
      })

      let extractedData = {
        nom: "",
        prenom: "",
        date_naissance: "",
        numero_identite: "",
        sexe: "",
        nationalite: "",
      }

      try {
        const imageBuffer = fs.readFileSync(req.file.path)
        console.log("📖 Lecture du fichier réussie, taille:", imageBuffer.length)

        extractedData = await DocumentController.analyzeDocument(imageBuffer)
      } catch (ocrError) {
        console.error("⚠️ Erreur OCR (non bloquante):", ocrError.message)
        // Continuer avec des données vides
      }

      console.log("✅ Scan terminé")
      res.json({
        message: "Document analysé avec succès",
        extractedData: extractedData,
        imageUrl: `/uploads/${req.file.filename}`,
      })
    } catch (error) {
      console.error("❌ Erreur lors du scan du document:", error)
      res.status(500).json({
        error: "Erreur lors de l'analyse du document",
        details: error.message,
      })
    }
  }
}

module.exports = DocumentController
