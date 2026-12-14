-- Schema Nexora, Etapa 11
-- Rulează automat la prima pornire a containerului de MariaDB
-- (montat în /docker-entrypoint-initdb.d prin docker-compose.yml)
-- Entitatea temei este "endpoints"; categoriile grupează endpoint-urile (ca tag-urile din OpenAPI).

-- Fără această linie, diacriticele se pot salva greșit
SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS nexora
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE nexora;

DROP TABLE IF EXISTS endpoints;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE endpoints (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  path VARCHAR(120) NOT NULL,
  method ENUM('GET', 'POST', 'PUT', 'DELETE') NOT NULL DEFAULT 'GET',
  description VARCHAR(255) NOT NULL DEFAULT '',
  documented BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_endpoints_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_endpoints_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_endpoints_user (user_id)
);

-- Categorii comune, asemănătoare tag-urilor din OpenAPI
INSERT INTO categorii (nume) VALUES ('Utilizatori'), ('Proiecte'), ('Autentificare');

-- Utilizatori demo (parola pentru amândoi: parola123; hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@nexora.local',
   '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC'),
  (2, 'Bogdan Demo', 'bogdan@nexora.local',
   '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC');

INSERT INTO endpoints (user_id, categorie_id, path, method, description, documented) VALUES
  (1, 1, '/users/{id}', 'GET', 'Returnează un utilizator după id', FALSE),
  (1, 1, '/users', 'POST', 'Creează un utilizator nou', FALSE),
  (1, 1, '/users/{id}', 'DELETE', 'Șterge un utilizator', FALSE),
  (1, 2, '/projects', 'GET', 'Listează proiectele API disponibile', TRUE),
  (1, 2, '/projects/{id}', 'PUT', 'Actualizează un proiect API', FALSE),
  (1, NULL, '/health', 'GET', 'Endpoint fără categorie', FALSE),
  (2, 3, '/auth/login', 'POST', 'Autentifică utilizatorul', FALSE),
  (2, 2, '/reports', 'GET', 'Listează rapoartele disponibile', FALSE);
