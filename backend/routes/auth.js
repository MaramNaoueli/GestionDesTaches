const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../db"); // connexion MySQL
require("dotenv").config();

const router = express.Router();

// ✅ REGISTER (créer un utilisateur)
router.post("/register", async (req, res) => {
  const { full_name, email, password, role } = req.body;

  try {
    const hash = await bcrypt.hash(password, 10);

    await db.promise().query(
      "INSERT INTO users (full_name,email,password_hash,role) VALUES (?,?,?,?)",
      [full_name, email, hash, role || "EMPLOYE"]
    );

    res.json({ message: "Utilisateur créé avec succès !" });
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Email déjà utilisé ou erreur SQL" });
  }
});

// ✅ LOGIN (connexion + génération du token)
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await db.promise().query("SELECT * FROM users WHERE email=?", [email]);
    const user = rows[0];

    if (!user) return res.status(400).json({ error: "Utilisateur introuvable" });

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(400).json({ error: "Mot de passe incorrect" });

    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.full_name },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      token,
      user: { id: user.id, name: user.full_name, role: user.role }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

module.exports = router;
