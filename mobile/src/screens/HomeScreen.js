"use client"

import { useState, useEffect } from "react"
import { View, StyleSheet, ScrollView } from "react-native"
import { Card, Title, Text, Button, Avatar } from "react-native-paper"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { documentService } from "../services/api"

export default function HomeScreen({ navigation }) {
  const [userData, setUserData] = useState(null)
  const [documentCount, setDocumentCount] = useState(0)

  useEffect(() => {
    loadUserData()
    loadDocumentCount()
  }, [])

  const loadUserData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem("userData")
      if (userDataString) {
        setUserData(JSON.parse(userDataString))
      }
    } catch (error) {
      console.error("Erreur lors du chargement des données utilisateur:", error)
    }
  }

  const loadDocumentCount = async () => {
    try {
      const documents = await documentService.getAllDocuments()
      setDocumentCount(documents.length)
    } catch (error) {
      console.error("Erreur lors du chargement du nombre de documents:", error)
      setDocumentCount(0)
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.welcomeCard}>
        <Card.Content style={styles.welcomeContent}>
          <Avatar.Icon size={64} icon="account" style={styles.avatar} />
          <Title style={styles.welcomeTitle}>Bienvenue, {userData?.nom || "Utilisateur"}!</Title>
          <Text style={styles.welcomeText}>Gérez vos documents d'identité facilement</Text>
        </Card.Content>
      </Card>

      <Card style={styles.statsCard}>
        <Card.Content>
          <Title>Statistiques</Title>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{documentCount}</Text>
            <Text style={styles.statLabel}>Documents scannés</Text>
          </View>
        </Card.Content>
      </Card>

      <Card style={styles.actionsCard}>
        <Card.Content>
          <Title style={styles.actionsTitle}>Actions rapides</Title>

          <Button
            mode="contained"
            onPress={() => navigation.navigate("Scanner")}
            style={styles.actionButton}
            icon="camera"
          >
            Scanner un nouveau document
          </Button>

          <Button
            mode="outlined"
            onPress={() => navigation.navigate("Documents")}
            style={styles.actionButton}
            icon="file-document-multiple"
          >
            Voir mes documents
          </Button>

          <Button
            mode="text"
            onPress={() => navigation.navigate("Profil")}
            style={styles.actionButton}
            icon="account-settings"
          >
            Gérer mon profil
          </Button>
        </Card.Content>
      </Card>

      <Card style={styles.infoCard}>
        <Card.Content>
          <Title>Comment ça marche ?</Title>
          <Text style={styles.infoText}>1. Scannez votre document d'identité avec l'appareil photo</Text>
          <Text style={styles.infoText}>2. L'application extrait automatiquement les informations</Text>
          <Text style={styles.infoText}>3. Vérifiez et corrigez les données si nécessaire</Text>
          <Text style={styles.infoText}>4. Enregistrez votre document pour un accès rapide</Text>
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
  welcomeCard: {
    marginBottom: 20,
    elevation: 4,
    backgroundColor: "#6200ee",
  },
  welcomeContent: {
    alignItems: "center",
    paddingVertical: 20,
  },
  avatar: {
    backgroundColor: "white",
    marginBottom: 15,
  },
  welcomeTitle: {
    color: "white",
    marginBottom: 5,
  },
  welcomeText: {
    color: "white",
    opacity: 0.9,
  },
  statsCard: {
    marginBottom: 20,
    elevation: 4,
  },
  statItem: {
    alignItems: "center",
    marginTop: 10,
  },
  statNumber: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#6200ee",
  },
  statLabel: {
    fontSize: 16,
    color: "#666",
  },
  actionsCard: {
    marginBottom: 20,
    elevation: 4,
  },
  actionsTitle: {
    marginBottom: 15,
  },
  actionButton: {
    marginBottom: 10,
    paddingVertical: 5,
  },
  infoCard: {
    marginBottom: 20,
    elevation: 4,
  },
  infoText: {
    marginBottom: 8,
    color: "#666",
  },
})
