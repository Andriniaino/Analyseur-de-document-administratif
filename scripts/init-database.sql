-- Création de la base de données (à exécuter en tant que superutilisateur)
-- CREATE DATABASE scann;

-- Se connecter à la base de données scann
\c scann;

-- Création de la table users
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(50) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    email VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Création de la table documents
CREATE TABLE IF NOT EXISTS documents (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    date_naissance DATE,
    numero_identite VARCHAR(30) UNIQUE NOT NULL,
    sexe CHAR(1) CHECK (sexe IN ('M', 'F')),
    nationalite VARCHAR(50),
    date_scan TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    image_url TEXT,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id);
CREATE INDEX IF NOT EXISTS idx_documents_numero_identite ON documents(numero_identite);
CREATE INDEX IF NOT EXISTS idx_users_nom ON users(nom);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- Insertion de données de test (optionnel)
INSERT INTO users (nom, email, password) VALUES 
('admin', 'admin@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi')
ON CONFLICT (nom) DO NOTHING;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;
