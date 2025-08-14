"use client"

import { useState } from "react"
import { StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from "react-native"
import { TextInput, Button, Title, Card, Text } from "react-native-paper"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { authService } from "../services/api"

export default function LoginScreen({ navigation, onAuthSuccess }) {
  const [nom, setNom] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!nom || !password) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs")
      return
    }

    setLoading(true)
    try {
      console.log("🔑 Tentative de connexion...")
      const response = await authService.login(nom, password)

      // Sauvegarder le token et les données utilisateur
      await AsyncStorage.setItem("userToken", response.token)
      await AsyncStorage.setItem("userData", JSON.stringify(response.user))

      console.log("✅ Connexion réussie, données sauvegardées")

      Alert.alert("Succès", "Connexion réussie!", [
        {
          text: "OK",
          onPress: () => {
            // Déclencher la mise à jour du statut d'authentification
            if (onAuthSuccess) {
              onAuthSuccess()
            }
          },
        },
      ])
    } catch (error) {
      console.error("❌ Erreur de connexion:", error)
      Alert.alert("Erreur de connexion", error.response?.data?.error || "Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>Scanner de Documents</Title>
            <Text style={styles.subtitle}>Connectez-vous à votre compte</Text>

            <TextInput
              label="Nom d'utilisateur"
              value={nom}
              onChangeText={setNom}
              style={styles.input}
              mode="outlined"
              autoCapitalize="none"
            />

            <TextInput
              label="Mot de passe"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              style={styles.input}
              mode="outlined"
              right={
                <TextInput.Icon
                  icon={showPassword ? "eye-off" : "eye"}
                  onPress={() => setShowPassword(!showPassword)}
                />
              }
            />

            <Button mode="contained" onPress={handleLogin} loading={loading} disabled={loading} style={styles.button}>
              Se connecter
            </Button>

            <Button mode="text" onPress={() => navigation.navigate("Register")} style={styles.linkButton}>
              Pas de compte ? S'inscrire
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
    flexGrow: 1,
    justifyContent: "center",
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
    marginBottom: 30,
    color: "#666",
  },
  input: {
    marginBottom: 15,
  },
  button: {
    marginTop: 20,
    paddingVertical: 8,
  },
  linkButton: {
    marginTop: 10,
  },
})
