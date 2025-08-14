import { Text, View, StyleSheet } from "react-native"

export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Hello Scanner!</Text>
      <Text style={styles.subtext}>Si vous voyez ceci, Expo fonctionne</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 20,
    fontWeight: "bold",
  },
  subtext: {
    fontSize: 14,
    marginTop: 10,
    color: "#666",
  },
})
