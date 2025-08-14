"use client"

import { useState } from "react"
import { StyleSheet, Alert, KeyboardAvoidingView, Platform, ScrollView } from "react-native"
import { TextInput, Button, Title, Card, Text } from "react-native-paper"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { authService } from "../services/api"

export default function RegisterScreen({ navigation, onAuthSuccess }) {
  const [nom, setNom] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    if (!nom || !email || !password || !confirmPassword) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs")
      return
    }

    if (password !== confirmPassword) {
      Alert.alert("Erreur", "Les mots de passe ne correspondent pas")
      return
    }

    if (password.length < 6) {
      Alert.alert("Erreur", "Le mot de passe doit contenir au moins 6 caractères")
      return
    }

    setLoading(true)
    try {
      console.log("📝 Tentative d'inscription...")
      const response = await authService.register(nom, email, password)

      // Sauvegarder le token et les données utilisateur
      await AsyncStorage.setItem("userToken", response.token)
      await AsyncStorage.setItem("userData", JSON.stringify(response.user))

      console.log("✅ Inscription réussie, données sauvegardées")

      Alert.alert("Succès", "Compte créé avec succès!", [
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
      console.error("❌ Erreur d'inscription:", error)
      Alert.alert("Erreur d'inscription", error.response?.data?.error || "Une erreur est survenue")
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <Card style={styles.card}>
          <Card.Content>
            <Title style={styles.title}>Créer un compte</Title>
            <Text style={styles.subtitle}>Rejoignez Scanner de Documents</Text>

            <TextInput
              label="Nom d'utilisateur"
              value={nom}
              onChangeText={setNom}
              style={styles.input}
              mode="outlined"
              autoCapitalize="none"
            />

            <TextInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              mode="outlined"
              keyboardType="email-address"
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

            <TextInput
              label="Confirmer le mot de passe"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirmPassword}
              style={styles.input}
              mode="outlined"
              right={
                <TextInput.Icon
                  icon={showConfirmPassword ? "eye-off" : "eye"}
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                />
              }
            />

            <Button
              mode="contained"
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
              style={styles.button}
            >
              S'inscrire
            </Button>

            <Button mode="text" onPress={() => navigation.navigate("Login")} style={styles.linkButton}>
              Déjà un compte ? Se connecter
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
