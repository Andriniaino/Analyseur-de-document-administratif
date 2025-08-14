-- Vérifier si la base de données existe
SELECT datname FROM pg_database WHERE datname = 'scann';

-- Si elle n'existe pas, la créer
-- CREATE DATABASE scann;

-- Se connecter à la base scann
\c scann;

-- Vérifier si les tables existent
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- Créer les tables si elles n'existent pas
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(50) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    email VARCHAR(100) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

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

-- Vérifier les tables créées
\dt

-- Tester une insertion
INSERT INTO users (nom, email, password) VALUES 
('test', 'test@example.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi')
ON CONFLICT (nom) DO NOTHING;

SELECT * FROM users;
