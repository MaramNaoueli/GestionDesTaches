require("dotenv").config(); // Charger les variables d'environnement
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db"); // Connexion à MySQL
const auth = require("./middleware/auth"); // Middleware JWT

const app = express();
const PORT = process.env.PORT || 5000;

// === MIDDLEWARES ===
app.use(cors());
app.use(bodyParser.json());

// Importer le routeur employes
const employesRoutes = require("./routes/employes");

// Utiliser le routeur pour les routes /api/employees
app.use("/api/employees", employesRoutes);

/* ========================
   AUTHENTIFICATION
======================== */

// REGISTER : Créer un utilisateur
app.post("/api/auth/register", async (req, res) => {
  const { nom, email, password, role } = req.body;

  if (!nom || !email || !password) {
    return res.status(400).json({ message: "Champs requis manquants" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql =
      "INSERT INTO employes (nom, email, password, role) VALUES (?, ?, ?, ?)";

    db.query(sql, [nom, email, hashedPassword, role || "EMPLOYE"], (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: result.insertId, message: "Utilisateur créé" });
    });
  } catch (error) {
    res.status(500).json({ message: "Erreur serveur", error });
  }
});

// LOGIN : Connexion utilisateur
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;

  db.query("SELECT * FROM employes WHERE email = ?", [email], async (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (rows.length === 0)
      return res.status(400).json({ error: "Utilisateur introuvable" });

    const user = rows[0];
    const valid = await bcrypt.compare(password, user.password);

    if (!valid) return res.status(400).json({ error: "Mot de passe incorrect" });

    // Créer un token JWT
    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.nom },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      token,
      user: { id: user.id, name: user.nom, role: user.role },
    });
  });
});



/* ========================
   TASKS CRUD
======================== */

// GET toutes les tâches (protégé)
app.get("/api/tasks", auth, (req, res) => {
  db.query("SELECT * FROM tasks", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// POST ajouter une tâche (protégé)
app.post("/api/tasks", auth, (req, res) => {
  const { titre, description, employe, date_fin, statut } = req.body;
  const sql =
    "INSERT INTO tasks (titre, description, employe, date_fin, statut) VALUES (?, ?, ?, ?, ?)";

  db.query(sql, [titre, description, employe, date_fin, statut], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({
      id: result.insertId,
      titre,
      description,
      employe,
      date_fin,
      statut,
    });
  });
});

// PUT modifier une tâche (ADMIN uniquement)
app.put("/api/tasks/:id", auth, (req, res) => {
  if (req.user.role !== "ADMIN_RH") {
    return res.status(403).json({ error: "Accès refusé" });
  }

  const { id } = req.params;
  const { titre, description, employe, date_fin, statut } = req.body;
  const sql =
    "UPDATE tasks SET titre=?, description=?, employe=?, date_fin=?, statut=? WHERE id=?";

  db.query(sql, [titre, description, employe, date_fin, statut, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Tâche mise à jour (admin)" });
  });
});

// PATCH modifier uniquement le statut (EMPLOYE)
app.patch("/api/tasks/:id/statut", auth, (req, res) => {
  if (req.user.role !== "EMPLOYE") {
    return res.status(403).json({ error: "Accès refusé" });
  }

  const { id } = req.params;
  const { statut } = req.body;
  const sql = "UPDATE tasks SET statut=? WHERE id=?";

  db.query(sql, [statut, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Statut mis à jour (employé)" });
  });
});

// DELETE supprimer une tâche (protégé)
app.delete("/api/tasks/:id", auth, (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM tasks WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Tâche supprimée" });
  });
});

/* ========================
   EMPLOYES CRUD
======================== */

// ⚡ Ces routes sont maintenant gérées dans routes/employes.js
// via app.use("/api/employees", employesRoutes)

/* ========================
   TEST API
======================== */
app.get("/", (req, res) => {
  res.send("✅ API de gestion des tâches et employés (protégée par JWT)");
});

/* ========================
   LANCEMENT SERVEUR
======================== */
app.listen(PORT, () => {
  console.log(`✅ Serveur backend démarré sur le port ${PORT}`);
});
