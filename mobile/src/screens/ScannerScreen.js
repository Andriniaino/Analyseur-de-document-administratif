"use client"

import { useState, useEffect } from "react"
import { View, StyleSheet, Alert, Image, ScrollView } from "react-native"
import { Button, Card, Title, Text, ActivityIndicator } from "react-native-paper"
import * as ImagePicker from "expo-image-picker"
import { Camera } from "expo-camera"
import { documentService } from "../services/api"

export default function ScannerScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null)
  const [scannedImage, setScannedImage] = useState(null)
  const [extractedData, setExtractedData] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    ;(async () => {
      const { status } = await Camera.requestCameraPermissionsAsync()
      setHasPermission(status === "granted")
    })()
  }, [])

  const formatDateForDisplay = (dateString) => {
    if (!dateString) return "Non détectée"

    // Si c'est au format YYYY-MM-DD, convertir en jj/mm/aaaa
    if (dateString.includes("-") && dateString.length === 10) {
      const parts = dateString.split("-")
      return `${parts[2]}/${parts[1]}/${parts[0]}`
    }

    return dateString
  }

  const pickImageFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled) {
        console.log("Image sélectionnée:", result.assets[0])
        setScannedImage(result.assets[0])
        await analyzeDocument(result.assets[0])
      }
    } catch (error) {
      console.error("Erreur lors de la sélection d'image:", error)
      Alert.alert("Erreur", "Impossible de sélectionner l'image")
    }
  }

  const takePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      })

      if (!result.canceled) {
        console.log("Photo prise:", result.assets[0])
        setScannedImage(result.assets[0])
        await analyzeDocument(result.assets[0])
      }
    } catch (error) {
      console.error("Erreur lors de la prise de photo:", error)
      Alert.alert("Erreur", "Impossible de prendre la photo")
    }
  }

  const analyzeDocument = async (imageData) => {
    setLoading(true)
    try {
      console.log("🔍 Analyse du document...")
      const response = await documentService.scanDocument(imageData)

      if (response && response.extractedData) {
        setExtractedData(response.extractedData)
        Alert.alert("Succès", "Document analysé avec succès!")
      } else {
        // Données par défaut si l'analyse échoue
        console.log("⚠️ Analyse échouée, utilisation de données par défaut")
        setExtractedData({
          nom: "",
          prenom: "",
          date_naissance: "",
          numero_identite: "",
          sexe: "",
          nationalite: "",
        })
        Alert.alert(
          "Information",
          "Document scanné mais l'analyse automatique a échoué. Vous pouvez saisir les données manuellement.",
        )
      }
    } catch (error) {
      console.error("Erreur lors de l'analyse:", error)

      // Données par défaut en cas d'erreur
      setExtractedData({
        nom: "",
        prenom: "",
        date_naissance: "",
        numero_identite: "",
        sexe: "",
        nationalite: "",
      })

      Alert.alert(
        "Analyse impossible",
        "L'analyse automatique a échoué, mais vous pouvez saisir les données manuellement.",
        [{ text: "OK" }],
      )
    } finally {
      setLoading(false)
    }
  }

  const saveDocument = () => {
    if (extractedData || scannedImage) {
      navigation.navigate("DocumentForm", {
        extractedData: extractedData || {
          nom: "",
          prenom: "",
          date_naissance: "",
          numero_identite: "",
          sexe: "",
          nationalite: "",
        },
        scannedImage,
      })
    } else {
      Alert.alert("Erreur", "Aucune donnée à sauvegarder")
    }
  }

  if (hasPermission === null) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#6200ee" />
        <Text>Demande de permission caméra...</Text>
      </View>
    )
  }

  if (hasPermission === false) {
    return (
      <View style={styles.container}>
        <Text>Accès à la caméra refusé</Text>
        <Button mode="contained" onPress={pickImageFromGallery} style={styles.button}>
          Choisir depuis la galerie
        </Button>
      </View>
    )
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>Scanner un Document</Title>
          <Text style={styles.subtitle}>Prenez une photo ou sélectionnez une image de votre document d'identité</Text>

          <View style={styles.buttonContainer}>
            <Button mode="contained" onPress={takePhoto} style={styles.button} icon="camera">
              Prendre une photo
            </Button>

            <Button mode="outlined" onPress={pickImageFromGallery} style={styles.button} icon="image">
              Choisir depuis la galerie
            </Button>
          </View>

          {scannedImage && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: scannedImage.uri }} style={styles.image} />
            </View>
          )}

          {loading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#6200ee" />
              <Text style={styles.loadingText}>Analyse du document en cours...</Text>
            </View>
          )}

          {extractedData && (
            <Card style={styles.resultCard}>
              <Card.Content>
                <Title>Données extraites</Title>
                <Text style={styles.dataText}>Nom: {extractedData.nom || "Non détecté"}</Text>
                <Text style={styles.dataText}>Prénoms: {extractedData.prenom || "Non détecté"}</Text>
                <Text style={styles.dataText}>
                  Date de naissance: {formatDateForDisplay(extractedData.date_naissance)}
                </Text>
                <Text style={styles.dataText}>Numéro d'identité: {extractedData.numero_identite || "Non détecté"}</Text>
                <Text style={styles.dataText}>Sexe: {extractedData.sexe || "Non détecté"}</Text>
                <Text style={styles.dataText}>Nationalité: {extractedData.nationalite || "Non détectée"}</Text>

                <Button mode="contained" onPress={saveDocument} style={styles.saveButton} icon="content-save">
                  Continuer vers le formulaire
                </Button>
              </Card.Content>
            </Card>
          )}

          {scannedImage && !extractedData && !loading && (
            <View style={styles.manualContainer}>
              <Text style={styles.manualText}>Image capturée avec succès!</Text>
              <Button mode="contained" onPress={saveDocument} style={styles.saveButton} icon="pencil">
                Saisir les données manuellement
              </Button>
            </View>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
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
  },
  buttonContainer: {
    marginBottom: 20,
  },
  button: {
    marginBottom: 10,
    paddingVertical: 8,
  },
  imageContainer: {
    alignItems: "center",
    marginBottom: 20,
  },
  image: {
    width: 300,
    height: 200,
    borderRadius: 10,
  },
  loadingContainer: {
    alignItems: "center",
    marginVertical: 20,
  },
  loadingText: {
    marginTop: 10,
    color: "#666",
  },
  resultCard: {
    marginTop: 20,
    backgroundColor: "#e8f5e8",
  },
  dataText: {
    marginBottom: 8,
    fontSize: 16,
  },
  manualContainer: {
    alignItems: "center",
    marginTop: 20,
    padding: 20,
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
  },
  manualText: {
    marginBottom: 15,
    color: "#666",
    textAlign: "center",
  },
  saveButton: {
    marginTop: 15,
  },
})
