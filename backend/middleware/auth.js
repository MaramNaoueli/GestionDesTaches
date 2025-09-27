const jwt = require("jsonwebtoken");
require("dotenv").config();

// Middleware pour vérifier le token
function auth(req, res, next) {
  // récupérer le token dans les headers
  const token = req.headers["authorization"]?.split(" ")[1]; // "Bearer <token>"

  if (!token) {
    return res.status(401).json({ error: "Token manquant" });
  }

  try {
    // vérifier et décoder le token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // on attache les infos utilisateur à la requête
    next(); // on continue vers la route suivante
  } catch (err) {
    return res.status(403).json({ error: "Token invalide" });
  }
}

module.exports = auth;
