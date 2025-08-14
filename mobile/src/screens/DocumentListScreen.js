"use client"

import { useState, useCallback } from "react"
import { View, StyleSheet, FlatList, Alert, RefreshControl } from "react-native"
import { Card, Title, Text, Button, FAB, IconButton, Searchbar } from "react-native-paper"
import { useFocusEffect } from "@react-navigation/native"
import { documentService } from "../services/api"

export default function DocumentListScreen({ navigation }) {
  const [documents, setDocuments] = useState([])
  const [filteredDocuments, setFilteredDocuments] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  const formatDateForDisplay = (dateString) => {
    if (!dateString) return "Non renseignée"

    // Si c'est au format YYYY-MM-DD, convertir en jj/mm/aaaa
    if (dateString.includes("-") && dateString.length === 10) {
      const parts = dateString.split("-")
      return `${parts[2]}/${parts[1]}/${parts[0]}`
    }

    return dateString
  }

  const loadDocuments = async () => {
    setLoading(true)
    try {
      console.log("📄 Chargement des documents...")
      const response = await documentService.getAllDocuments()
      setDocuments(response)
      setFilteredDocuments(response)
      console.log("✅ Documents chargés:", response.length)
    } catch (error) {
      console.error("Erreur lors du chargement des documents:", error)
      Alert.alert("Erreur", "Impossible de charger les documents")
      // Définir des données vides en cas d'erreur
      setDocuments([])
      setFilteredDocuments([])
    } finally {
      setLoading(false)
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadDocuments()
    }, []),
  )

  const handleSearch = (query) => {
    setSearchQuery(query)
    if (query && documents.length > 0) {
      const filtered = documents.filter(
        (doc) =>
          doc.nom?.toLowerCase().includes(query.toLowerCase()) ||
          doc.prenom?.toLowerCase().includes(query.toLowerCase()) ||
          doc.numero_identite?.toLowerCase().includes(query.toLowerCase()),
      )
      setFilteredDocuments(filtered)
    } else {
      setFilteredDocuments(documents)
    }
  }

  const handleDelete = async (id) => {
    Alert.alert("Confirmer la suppression", "Êtes-vous sûr de vouloir supprimer ce document ?", [
      { text: "Annuler", style: "cancel" },
      {
        text: "Supprimer",
        style: "destructive",
        onPress: async () => {
          try {
            await documentService.deleteDocument(id)
            Alert.alert("Succès", "Document supprimé avec succès")
            loadDocuments()
          } catch (error) {
            console.error("Erreur lors de la suppression:", error)
            Alert.alert("Erreur", "Impossible de supprimer le document")
          }
        },
      },
    ])
  }

  const renderDocument = ({ item }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.cardHeader}>
          <View style={styles.cardInfo}>
            <Title>
              {item.nom || "Nom"} {item.prenom || "Prénom"}
            </Title>
            <Text style={styles.infoText}>N° Identité: {item.numero_identite || "Non renseigné"}</Text>
            <Text style={styles.infoText}>Date de naissance: {formatDateForDisplay(item.date_naissance)}</Text>
            <Text style={styles.infoText}>Sexe: {item.sexe || "Non renseigné"}</Text>
            <Text style={styles.infoText}>Nationalité: {item.nationalite || "Non renseignée"}</Text>
            <Text style={styles.dateText}>
              Scanné le: {item.date_scan ? new Date(item.date_scan).toLocaleDateString("fr-FR") : "Date inconnue"}
            </Text>
          </View>
          <View style={styles.cardActions}>
            <IconButton
              icon="pencil"
              size={20}
              onPress={() => navigation.navigate("DocumentForm", { document: item })}
            />
            <IconButton icon="delete" size={20} onPress={() => handleDelete(item.id)} />
          </View>
        </View>
      </Card.Content>
    </Card>
  )

  return (
    <View style={styles.container}>
      <Searchbar
        placeholder="Rechercher un document..."
        onChangeText={handleSearch}
        value={searchQuery}
        style={styles.searchbar}
      />

      <FlatList
        data={filteredDocuments}
        renderItem={renderDocument}
        keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={loadDocuments} />}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aucun document trouvé</Text>
            <Button mode="contained" onPress={() => navigation.navigate("Scanner")} style={styles.emptyButton}>
              Scanner votre premier document
            </Button>
          </View>
        }
      />

      <FAB style={styles.fab} icon="plus" onPress={() => navigation.navigate("Scanner")} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  searchbar: {
    margin: 16,
    elevation: 4,
  },
  listContainer: {
    padding: 16,
    paddingTop: 0,
  },
  card: {
    marginBottom: 16,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  cardInfo: {
    flex: 1,
  },
  infoText: {
    marginBottom: 4,
    fontSize: 14,
    color: "#333",
  },
  cardActions: {
    flexDirection: "row",
  },
  dateText: {
    fontSize: 12,
    color: "#666",
    marginTop: 8,
    fontStyle: "italic",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    color: "#666",
    marginBottom: 20,
  },
  emptyButton: {
    paddingHorizontal: 20,
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: "#6200ee",
  },
})
