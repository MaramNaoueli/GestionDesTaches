/*const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require("../middleware/auth");

// 🔍 Récupérer les tâches
router.get("/tasks", authenticateToken, async (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  try {
    let tasks;

    if (role === "admin") {
      [tasks] = await pool.query("SELECT * FROM tasks");
    } else {
      [tasks] = await pool.query("SELECT * FROM tasks WHERE employee_id = ?", [userId]);
    }

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err });
  }
});


// ➕ Ajouter une tâche (admin uniquement)
router.post('/', verifyToken, (req, res) => {
  const { role } = req.user;
  if (role !== "admin") return res.status(403).json({ message: "Accès refusé" });

  const { titre, description, employe, date_fin, statut, employe_id } = req.body;
  const sql = 'INSERT INTO tasks (titre, description, employe, date_fin, statut, employe_id) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(sql, [titre, description, employe, date_fin, statut, employe_id], (err, result) => {
    if (err) return res.status(500).send(err);
    res.json({ message: 'Tâche ajoutée', id: result.insertId });
  });
});

// 🗑 Supprimer une tâche (admin uniquement)
router.delete('/:id', verifyToken, (req, res) => {
  const { role } = req.user;
  if (role !== "admin") return res.status(403).json({ message: "Accès refusé" });

  const { id } = req.params;
  db.query('DELETE FROM tasks WHERE id = ?', [id], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: 'Tâche supprimée' });
  });
});

// ✏️ Modifier une tâche (admin uniquement)
router.put('/:id', verifyToken, (req, res) => {
  const { role } = req.user;
  if (role !== "admin") return res.status(403).json({ message: "Accès refusé" });

  const { id } = req.params;
  const { titre, description, employe, date_fin, statut, employe_id } = req.body;
  const sql = 'UPDATE tasks SET titre=?, description=?, employe=?, date_fin=?, statut=?, employe_id=? WHERE id=?';
  db.query(sql, [titre, description, employe, date_fin, statut, employe_id, id], (err) => {
    if (err) return res.status(500).send(err);
    res.json({ message: 'Tâche mise à jour' });
  });
});

module.exports = router;
*/