require('dotenv').config();  // Charger les variables .env
const mysql = require('mysql2');

// Connexion MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST,   // au lieu de 'localhost'
  user: process.env.DB_USER,   // au lieu de 'root'
  password: process.env.DB_PASS, // vide si pas de mot de passe
  database: process.env.DB_NAME  // au lieu de 'tasks_db'
});

// Vérification connexion
db.connect((err) => {
  if (err) {
    console.error('❌ Erreur de connexion MySQL :', err.message);
    return;
  }
  console.log('✅ Connecté à la base MySQL');
});

module.exports = db;
