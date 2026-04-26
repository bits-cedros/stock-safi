

// routes/getQueryOutput.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { getQueryOutput } = require("../../controllers/queryOutputControllers/getQueryOutputController");

// Definir la ruta con middlewares
router.post(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/getQueryOutput"]),    // luego valida los roles
  getQueryOutput                                          // finalmente ejecuta el controlador
);

module.exports = router;