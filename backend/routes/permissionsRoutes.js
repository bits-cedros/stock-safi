
// backend/routes/permissionsRoute.js

const express = require("express");
const router = express.Router();

const routePermissions = require("../config/routePermissions"); // ✅ Solo necesitas este

// Devuelve solo permisos del backend
router.get("/", (req, res) => {
  res.json(routePermissions);
});

module.exports = router;


