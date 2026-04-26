const express = require("express");
const router = express.Router();
const db = require('../../db/db');

// Obtener todos los roles
router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM roles");
    res.json(rows);
  } catch (err) {
    console.error("❌ Error en getRoles:", err);
    res.status(500).json({ error: "Error al obtener roles" });
  }
});

module.exports = router;
