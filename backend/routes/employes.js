const express = require("express");
const router = express.Router();
const db = require("../db");
const auth = require("../middleware/auth"); // JWT

// Vérifie que l'utilisateur est ADMIN_RH
function checkAdmin(req, res, next) {
  if (req.user.role !== "ADMIN_RH") {
    return res.status(403).json({ error: "Accès refusé : réservé aux RH Admin" });
  }
  next();
}

// GET tous les employés (ADMIN uniquement)
router.get("/", auth, checkAdmin, (req, res) => {
  db.query("SELECT id, nom, poste, email, role FROM employes", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// POST ajouter un employé (ADMIN uniquement)
router.post("/", auth, checkAdmin, (req, res) => {
  const { nom, email, poste } = req.body;

  if (!nom || !email || !poste) {
    return res.status(400).json({ error: "Tous les champs sont obligatoires" });
  }

  const sql = "INSERT INTO employes (nom, email, poste, role) VALUES (?, ?, ?, 'EMPLOYE')";
  db.query(sql, [nom, email, poste], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(201).json({ id: result.insertId, nom, email, poste, role: "EMPLOYE" });
  });
});

// PUT modifier un employé (ADMIN uniquement)
router.put("/:id", auth, checkAdmin, (req, res) => {
  const { id } = req.params;
  const { nom, email, poste } = req.body;
  const sql = "UPDATE employes SET nom = ?, email = ?, poste = ? WHERE id = ?";

  db.query(sql, [nom, email, poste, id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Employé mis à jour" });
  });
});

// DELETE supprimer un employé (ADMIN uniquement)
router.delete("/:id", auth, checkAdmin, (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM employes WHERE id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Employé supprimé" });
  });
});

module.exports = router;
