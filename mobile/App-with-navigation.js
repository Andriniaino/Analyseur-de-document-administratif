"use client"

import { useState } from "react"
import { NavigationContainer } from "@react-navigation/native"
import { createStackNavigator } from "@react-navigation/stack"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { Provider as PaperProvider } from "react-native-paper"
import { Ionicons } from "@expo/vector-icons"
import { StatusBar } from "expo-status-bar"
import { View, Text, StyleSheet } from "react-native"
import { Button } from "react-native-paper"

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

// Écrans temporaires pour tester
function HomeScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.screenTitle}>Accueil</Text>
      <Text>Scanner de Documents</Text>
    </View>
  )
}

function ScannerScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.screenTitle}>Scanner</Text>
      <Text>Fonctionnalité de scan à venir</Text>
    </View>
  )
}

function DocumentsScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.screenTitle}>Documents</Text>
      <Text>Liste des documents</Text>
    </View>
  )
}

function ProfileScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.screenTitle}>Profil</Text>
      <Button mode="contained" onPress={() => console.log("Profil")}>
        Mon Profil
      </Button>
    </View>
  )
}

function LoginScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.screenTitle}>Connexion</Text>
      <Button mode="contained" onPress={() => console.log("Login")}>
        Se connecter
      </Button>
    </View>
  )
}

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
      <Tab.Screen name="Documents" component={DocumentsScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  )
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(true) // Temporairement true pour tester

  return (
    <PaperProvider>
      <StatusBar style="auto" />
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {isAuthenticated ? (
            <Stack.Screen name="Main" component={TabNavigator} />
          ) : (
            <Stack.Screen name="Login" component={LoginScreen} />
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  screenTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#6200ee",
    marginBottom: 20,
  },
})
