# Scanner de Documents - Application Mobile

Application mobile React Native avec backend Express.js pour scanner et analyser des documents d'identité avec extraction automatique des données.

## Fonctionnalités

- 📱 Application mobile React Native avec Expo
- 🔐 Authentification sécurisée avec JWT
- 📷 Scanner de documents avec caméra ou galerie
- 🤖 Extraction automatique des données avec OCR (Tesseract.js)
- 💾 Base de données PostgreSQL
- 🔄 CRUD complet pour les documents et utilisateurs
- 🏗️ Architecture MVC

## Prérequis

- Node.js (v16 ou supérieur)
- PostgreSQL
- Expo CLI
- Application Expo Go sur votre téléphone

## Installation

### 1. Backend

\`\`\`bash
cd backend
npm install

# Créer le dossier uploads
mkdir uploads

# Démarrer le serveur
npm start
\`\`\`

### 2. Base de données

1. Créer la base de données PostgreSQL :
\`\`\`sql
CREATE DATABASE scann;
\`\`\`

2. Exécuter le script d'initialisation :
\`\`\`bash
psql -U postgres -d scann -f scripts/init-database.sql
\`\`\`

### 3. Frontend Mobile

\`\`\`bash
cd mobile
npm install

# Démarrer Expo
npm start
\`\`\`

## Configuration

### Backend
- IP du serveur : 192.168.0.100
- Port : 3000
- Base de données : scann
- Mot de passe DB : 123456789

### Mobile
- Scanner le QR code avec l'application Expo Go
- Ou utiliser l'URL affichée dans le terminal

## Utilisation

1. **Inscription/Connexion** : Créez un compte ou connectez-vous
2. **Scanner un document** : Utilisez l'onglet Scanner pour prendre une photo
3. **Extraction automatique** : L'application extrait les données du document
4. **Vérification** : Vérifiez et corrigez les données extraites
5. **Sauvegarde** : Enregistrez le document dans votre liste
6. **Gestion** : Consultez, modifiez ou supprimez vos documents

## API Endpoints

### Authentification
- POST `/api/users/register` - Inscription
- POST `/api/users/login` - Connexion

### Documents
- GET `/api/documents` - Liste des documents
- POST `/api/documents` - Créer un document
- GET `/api/documents/:id` - Détails d'un document
- PUT `/api/documents/:id` - Modifier un document
- DELETE `/api/documents/:id` - Supprimer un document
- POST `/api/documents/scan` - Scanner un document

## Technologies utilisées

### Backend
- Express.js
- PostgreSQL
- Tesseract.js (OCR)
- JWT pour l'authentification
- Multer pour l'upload de fichiers

### Frontend
- React Native
- Expo v49
- React Navigation
- React Native Paper
- Axios pour les requêtes API

## Structure du projet

\`\`\`
project/
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── uploads/
│   └── server.js
├── mobile/
│   ├── src/
│   │   ├── screens/
│   │   └── services/
│   ├── App.js
│   └── package.json
└── scripts/
    └── init-database.sql
\`\`\`

## Sécurité

- Mots de passe hashés avec bcrypt
- Authentification JWT
- Validation des données côté serveur
- Permissions caméra et stockage

## Support

Pour toute question ou problème, consultez la documentation ou contactez le support technique.
