import axios from "axios"
import AsyncStorage from "@react-native-async-storage/async-storage"

const API_BASE_URL = "http://192.168.0.102:3000/api"

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
})

// Intercepteur pour ajouter le token d'authentification
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem("userToken")
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      console.log("📡 Requête API:", config.method?.toUpperCase(), config.url)
    } catch (error) {
      console.error("Erreur lors de la récupération du token:", error)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

// Intercepteur pour gérer les erreurs de réponse
api.interceptors.response.use(
  (response) => {
    console.log("✅ Réponse API:", response.status, response.config.url)
    return response
  },
  async (error) => {
    console.error("❌ Erreur API:", error.response?.status, error.response?.data || error.message)

    if (error.response?.status === 401) {
      // Token expiré, déconnecter l'utilisateur
      await AsyncStorage.removeItem("userToken")
      await AsyncStorage.removeItem("userData")
    }
    return Promise.reject(error)
  },
)

// Services d'authentification
export const authService = {
  login: async (nom, password) => {
    try {
      console.log("🔑 Tentative de connexion pour:", nom)
      const response = await api.post("/users/login", { nom, password })
      console.log("✅ Connexion réussie")
      return response.data
    } catch (error) {
      console.error("❌ Erreur de connexion:", error.response?.data || error.message)
      throw error
    }
  },

  register: async (nom, email, password) => {
    try {
      console.log("📝 Tentative d'inscription pour:", nom, email)
      const response = await api.post("/users/register", { nom, email, password })
      console.log("✅ Inscription réussie")
      return response.data
    } catch (error) {
      console.error("❌ Erreur d'inscription:", error.response?.data || error.message)
      throw error
    }
  },

  logout: async () => {
    try {
      await AsyncStorage.removeItem("userToken")
      await AsyncStorage.removeItem("userData")
      console.log("✅ Déconnexion réussie")
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error)
    }
  },
}

// Services de documents
export const documentService = {
  getAllDocuments: async () => {
    try {
      console.log("📄 Récupération de tous les documents...")
      const response = await api.get("/documents")
      console.log("✅ Documents récupérés:", response.data.length)
      return response.data
    } catch (error) {
      console.error("❌ Erreur lors de la récupération des documents:", error.response?.data || error.message)
      throw error
    }
  },

  getDocumentById: async (id) => {
    try {
      console.log("📄 Récupération du document:", id)
      const response = await api.get(`/documents/${id}`)
      console.log("✅ Document récupéré")
      return response.data
    } catch (error) {
      console.error("❌ Erreur lors de la récupération du document:", error.response?.data || error.message)
      throw error
    }
  },

  createDocument: async (documentData) => {
    try {
      console.log("📄 Création d'un nouveau document...")

      // Si il y a une image, utiliser FormData avec fetch natif
      if (documentData.image) {
        console.log("📷 Upload avec image...")

        const formData = new FormData()

        // Ajouter l'image avec le bon format
        formData.append("image", {
          uri: documentData.image.uri,
          type: "image/jpeg",
          name: "document.jpg",
        })

        // Ajouter les autres données
        Object.keys(documentData).forEach((key) => {
          if (key !== "image" && documentData[key]) {
            formData.append(key, documentData[key])
          }
        })

        // Utiliser fetch natif pour l'upload
        const token = await AsyncStorage.getItem("userToken")
        const response = await fetch(`${API_BASE_URL}/documents`, {
          method: "POST",
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            "Content-Type": "multipart/form-data",
          },
          body: formData,
        })

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`)
        }

        const result = await response.json()
        console.log("✅ Document créé avec image")
        return result
      } else {
        // Sans image, envoyer en JSON avec axios
        console.log("📄 Création sans image...")
        const response = await api.post("/documents", documentData)
        console.log("✅ Document créé sans image")
        return response.data
      }
    } catch (error) {
      console.error("❌ Erreur lors de la création du document:", error)
      throw error
    }
  },

  updateDocument: async (id, documentData) => {
    try {
      console.log("📄 Mise à jour du document:", id)
      const response = await api.put(`/documents/${id}`, documentData)
      console.log("✅ Document mis à jour")
      return response.data
    } catch (error) {
      console.error("❌ Erreur lors de la mise à jour du document:", error.response?.data || error.message)
      throw error
    }
  },

  deleteDocument: async (id) => {
    try {
      console.log("📄 Suppression du document:", id)
      const response = await api.delete(`/documents/${id}`)
      console.log("✅ Document supprimé")
      return response.data
    } catch (error) {
      console.error("❌ Erreur lors de la suppression du document:", error.response?.data || error.message)
      throw error
    }
  },

  scanDocument: async (imageData) => {
    try {
      console.log("📷 Scan du document...")
      console.log("Image data:", {
        uri: imageData.uri,
        type: imageData.type,
        size: imageData.fileSize,
      })

      const formData = new FormData()
      formData.append("image", {
        uri: imageData.uri,
        type: "image/jpeg",
        name: "scan.jpg",
      })

      // Utiliser fetch natif pour l'upload
      const token = await AsyncStorage.getItem("userToken")
      const response = await fetch(`${API_BASE_URL}/documents/scan`, {
        method: "POST",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
          "Content-Type": "multipart/form-data",
        },
        body: formData,
      })

      console.log("Response status:", response.status)

      if (!response.ok) {
        const errorText = await response.text()
        console.error("Response error:", errorText)
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result = await response.json()
      console.log("✅ Document scanné et analysé")
      return result
    } catch (error) {
      console.error("❌ Erreur lors du scan du document:", error)
      throw error
    }
  },
}

// Test de connectivité
export const testConnection = async () => {
  try {
    const response = await fetch("http://192.168.0.102:3000/")
    const data = await response.json()
    console.log("✅ Test de connexion réussi:", data)
    return true
  } catch (error) {
    console.error("❌ Test de connexion échoué:", error)
    return false
  }
}

export default api
