"use client"

import { useState, useEffect } from "react"
import { StyleSheet, ScrollView, Alert } from "react-native"
import { Card, Title, Text, Button, Avatar, List } from "react-native-paper"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { authService } from "../services/api"

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState(null)

  useEffect(() => {
    loadUserData()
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

  const handleLogout = () => {
    Alert.alert("Déconnexion", "Êtes-vous sûr de vouloir vous déconnecter ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Déconnexion",
        style: "destructive",
        onPress: async () => {
          try {
            await authService.logout()
            // Forcer le rechargement de l'application
            // L'App.js détectera automatiquement la déconnexion
            console.log("✅ Déconnexion effectuée")
          } catch (error) {
            console.error("Erreur lors de la déconnexion:", error)
          }
        },
      },
    ])
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.profileCard}>
        <Card.Content style={styles.profileContent}>
          <Avatar.Icon size={80} icon="account" style={styles.avatar} />
          <Title style={styles.userName}>{userData?.nom || "Utilisateur"}</Title>
          <Text style={styles.userEmail}>{userData?.email || "Email non disponible"}</Text>
        </Card.Content>
      </Card>

      <Card style={styles.menuCard}>
        <Card.Content>
          <List.Section>
            <List.Subheader>Paramètres du compte</List.Subheader>

            <List.Item
              title="Informations personnelles"
              description="Modifier vos informations"
              left={(props) => <List.Icon {...props} icon="account-edit" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => Alert.alert("Info", "Fonctionnalité à venir")}
            />

            <List.Item
              title="Sécurité"
              description="Changer votre mot de passe"
              left={(props) => <List.Icon {...props} icon="shield-account" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => Alert.alert("Info", "Fonctionnalité à venir")}
            />

            <List.Item
              title="Notifications"
              description="Gérer les notifications"
              left={(props) => <List.Icon {...props} icon="bell" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => Alert.alert("Info", "Fonctionnalité à venir")}
            />
          </List.Section>

          <List.Section>
            <List.Subheader>Application</List.Subheader>

            <List.Item
              title="À propos"
              description="Version 1.0.0"
              left={(props) => <List.Icon {...props} icon="information" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() =>
                Alert.alert("À propos", "Scanner de Documents v1.0.0\nAnalyseur de documents administratifs")
              }
            />

            <List.Item
              title="Aide et support"
              description="Obtenir de l'aide"
              left={(props) => <List.Icon {...props} icon="help-circle" />}
              right={(props) => <List.Icon {...props} icon="chevron-right" />}
              onPress={() => Alert.alert("Aide", "Pour obtenir de l'aide, contactez le support technique.")}
            />
          </List.Section>
        </Card.Content>
      </Card>

      <Card style={styles.logoutCard}>
        <Card.Content>
          <Button
            mode="contained"
            onPress={handleLogout}
            style={styles.logoutButton}
            buttonColor="#d32f2f"
            icon="logout"
          >
            Se déconnecter
          </Button>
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
  profileCard: {
    marginBottom: 20,
    elevation: 4,
  },
  profileContent: {
    alignItems: "center",
    paddingVertical: 20,
  },
  avatar: {
    backgroundColor: "#6200ee",
    marginBottom: 15,
  },
  userName: {
    marginBottom: 5,
  },
  userEmail: {
    color: "#666",
  },
  menuCard: {
    marginBottom: 20,
    elevation: 4,
  },
  logoutCard: {
    marginBottom: 20,
    elevation: 4,
  },
  logoutButton: {
    paddingVertical: 8,
  },
})
