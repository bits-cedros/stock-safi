
// routes/getSuppliers.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { getSuppliers } = require("../../controllers/suppliersControllers/getSuppliersController");

// Definir la ruta con middlewares
router.get(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/getSuppliers"]),    // luego valida los roles
  getSuppliers                                          // finalmente ejecuta el controlador
);

module.exports = router;