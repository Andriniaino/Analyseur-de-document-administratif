"use client"

import { useState, useEffect } from "react"
import { NavigationContainer } from "@react-navigation/native"
import { createStackNavigator } from "@react-navigation/stack"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { Provider as PaperProvider } from "react-native-paper"
import { Ionicons } from "@expo/vector-icons"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Text, View, StyleSheet } from "react-native"
import { StatusBar } from "expo-status-bar"
import { ActivityIndicator } from "react-native"

// Screens
import LoginScreen from "./src/screens/LoginScreen"
import RegisterScreen from "./src/screens/RegisterScreen"
import HomeScreen from "./src/screens/HomeScreen"
import ScannerScreen from "./src/screens/ScannerScreen"
import DocumentListScreen from "./src/screens/DocumentListScreen"
import DocumentFormScreen from "./src/screens/DocumentFormScreen"
import ProfileScreen from "./src/screens/ProfileScreen"

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName

          if (route.name === "Accueil") {
            iconName = focused ? "home" : "home-outline"
          } else if (route.name === "Scanner") {
            iconName = focused ? "camera" : "camera-outline"
          } else if (route.name === "Documents") {
            iconName = focused ? "document-text" : "document-text-outline"
          } else if (route.name === "Profil") {
            iconName = focused ? "person" : "person-outline"
          }

          return <Ionicons name={iconName} size={size} color={color} />
        },
        tabBarActiveTintColor: "#6200ee",
        tabBarInactiveTintColor: "gray",
        headerShown: false,
      })}
    >
      <Tab.Screen name="Accueil" component={HomeScreen} />
      <Tab.Screen name="Scanner" component={ScannerScreen} />
      <Tab.Screen name="Documents" component={DocumentListScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  )
}

// Composant de chargement
function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#6200ee" />
      <Text style={styles.loadingText}>Chargement...</Text>
    </View>
  )
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      console.log("🔍 Vérification du statut d'authentification...")
      const token = await AsyncStorage.getItem("userToken")
      const userData = await AsyncStorage.getItem("userData")

      console.log("Token trouvé:", !!token)
      console.log("Données utilisateur:", !!userData)

      setIsAuthenticated(!!token)
    } catch (error) {
      console.error("Erreur lors de la vérification du token:", error)
      setIsAuthenticated(false)
    } finally {
      setIsLoading(false)
    }
  }

  // Fonction pour forcer la mise à jour du statut d'authentification
  const refreshAuthStatus = () => {
    console.log("🔄 Actualisation du statut d'authentification...")
    checkAuthStatus()
  }

  if (isLoading) {
    return (
      <PaperProvider>
        <LoadingScreen />
      </PaperProvider>
    )
  }

  console.log("🎯 Statut d'authentification:", isAuthenticated)

  return (
    <PaperProvider>
      <StatusBar style="auto" />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {isAuthenticated ? (
            <>
              <Stack.Screen name="Main" component={TabNavigator} />
              <Stack.Screen
                name="DocumentForm"
                component={DocumentFormScreen}
                options={{ headerShown: true, title: "Document" }}
              />
            </>
          ) : (
            <>
              <Stack.Screen name="Login">
                {(props) => <LoginScreen {...props} onAuthSuccess={refreshAuthStatus} />}
              </Stack.Screen>
              <Stack.Screen name="Register">
                {(props) => <RegisterScreen {...props} onAuthSuccess={refreshAuthStatus} />}
              </Stack.Screen>
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  )
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
})
