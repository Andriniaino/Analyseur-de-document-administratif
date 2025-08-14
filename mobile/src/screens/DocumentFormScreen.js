"use client"

import { useState, useEffect } from "react"
import { StyleSheet, ScrollView, Alert, KeyboardAvoidingView, Platform, Image, View } from "react-native"
import { TextInput, Button, Title, Card, Text } from "react-native-paper"
import { documentService } from "../services/api"

export default function DocumentFormScreen({ route, navigation }) {
  const { extractedData, scannedImage, document } = route.params || {}
  const isEditing = !!document

  const [formData, setFormData] = useState({
    nom: "",
    prenom: "",
    date_naissance: "",
    numero_identite: "",
    sexe: "",
    nationalite: "",
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (extractedData) {
      setFormData({
        nom: extractedData.nom || "",
        prenom: extractedData.prenom || "",
        date_naissance: formatDateForInput(extractedData.date_naissance) || "",
        numero_identite: extractedData.numero_identite || "",
        sexe: extractedData.sexe || "",
        nationalite: extractedData.nationalite || "",
      })
    } else if (document) {
      setFormData({
        nom: document.nom || "",
        prenom: document.prenom || "",
        date_naissance: formatDateForInput(document.date_naissance) || "",
        numero_identite: document.numero_identite || "",
        sexe: document.sexe || "",
        nationalite: document.nationalite || "",
      })
    }
  }, [extractedData, document])

  const formatDateForInput = (dateString) => {
    if (!dateString) return ""

    // Si c'est au format YYYY-MM-DD, convertir en jj/mm/aaaa pour l'affichage
    if (dateString.includes("-") && dateString.length === 10) {
      const parts = dateString.split("-")
      return `${parts[2]}/${parts[1]}/${parts[0]}`
    }

    return dateString
  }

  const formatDateForDatabase = (dateString) => {
    if (!dateString) return null

    // Si c'est au format jj/mm/aaaa, convertir en YYYY-MM-DD
    if (dateString.includes("/")) {
      const parts = dateString.split("/")
      if (parts.length === 3) {
        const jour = parts[0].padStart(2, "0")
        const mois = parts[1].padStart(2, "0")
        const annee = parts[2]
        return `${annee}-${mois}-${jour}`
      }
    }

    return dateString
  }

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSave = async () => {
    if (!formData.nom || !formData.prenom || !formData.numero_identite) {
      Alert.alert("Erreur", "Veuillez remplir au moins le nom, prénom et numéro d'identité")
      return
    }

    setLoading(true)
    try {
      const documentData = {
        ...formData,
        date_naissance: formatDateForDatabase(formData.date_naissance),
      }

      if (isEditing) {
        await documentService.updateDocument(document.id, documentData)
        Alert.alert("Succès", "Document mis à jour avec succès")
      } else {
        // Inclure l'image si elle existe
        if (scannedImage) {
          documentData.image = scannedImage
        }
        await documentService.createDocument(documentData)
        Alert.alert("Succès", "Document enregistré avec succès")
      }
      navigation.goBack()
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error)
      Alert.alert("Erreur", "Impossible de sauvegarder le document")
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.scrollContainer}>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>{isEditing ? "Modifier le document" : "Nouveau document"}</Title>

            {extractedData && (
              <Text style={styles.subtitle}>
                Données extraites automatiquement - Vérifiez et corrigez si nécessaire
              </Text>
            )}

            {/* Affichage de la photo scannée */}
            {scannedImage && (
              <View style={styles.imageContainer}>
                <Text style={styles.imageLabel}>Photo du document :</Text>
                <Image source={{ uri: scannedImage.uri }} style={styles.documentImage} />
              </View>
            )}

            {/* Affichage de la photo existante pour l'édition */}
            {isEditing && document.image_url && (
              <View style={styles.imageContainer}>
                <Text style={styles.imageLabel}>Photo du document :</Text>
                <Image
                  source={{ uri: `http://192.168.0.100:3000${document.image_url}` }}
                  style={styles.documentImage}
                />
              </View>
            )}

            <TextInput
              label="Nom *"
              value={formData.nom}
              onChangeText={(value) => handleInputChange("nom", value)}
              style={styles.input}
              mode="outlined"
            />

            <TextInput
              label="Prénoms *"
              value={formData.prenom}
              onChangeText={(value) => handleInputChange("prenom", value)}
              style={styles.input}
              mode="outlined"
            />

            <TextInput
              label="Date de naissance (jj/mm/aaaa)"
              value={formData.date_naissance}
              onChangeText={(value) => handleInputChange("date_naissance", value)}
              style={styles.input}
              mode="outlined"
              placeholder="01/01/1990"
              keyboardType="numeric"
            />

            <TextInput
              label="Numéro d'identité *"
              value={formData.numero_identite}
              onChangeText={(value) => handleInputChange("numero_identite", value)}
              style={styles.input}
              mode="outlined"
            />

            <TextInput
              label="Sexe (M/F)"
              value={formData.sexe}
              onChangeText={(value) => handleInputChange("sexe", value.toUpperCase())}
              style={styles.input}
              mode="outlined"
              maxLength={1}
            />

            <TextInput
              label="Nationalité"
              value={formData.nationalite}
              onChangeText={(value) => handleInputChange("nationalite", value)}
              style={styles.input}
              mode="outlined"
            />

            <Button mode="contained" onPress={handleSave} loading={loading} disabled={loading} style={styles.button}>
              {isEditing ? "Mettre à jour" : "Enregistrer"}
            </Button>

            <Button mode="text" onPress={() => navigation.goBack()} style={styles.cancelButton}>
              Annuler
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  scrollContainer: {
    padding: 20,
  },
  card: {
    elevation: 4,
  },
  title: {
    textAlign: "center",
    marginBottom: 10,
    color: "#6200ee",
  },
  subtitle: {
    textAlign: "center",
    marginBottom: 20,
    color: "#666",
    fontStyle: "italic",
  },
  imageContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  imageLabel: {
    fontSize: 16,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  documentImage: {
    width: 280,
    height: 180,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#6200ee",
  },
  input: {
    marginBottom: 15,
  },
  button: {
    marginTop: 20,
    paddingVertical: 8,
  },
  cancelButton: {
    marginTop: 10,
  },
})
