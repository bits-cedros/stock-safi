
// routes/updateSuppliers.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { updateSuppliers } = require("../../controllers/suppliersControllers/updateSuppliersController");

// Definir la ruta con middlewares
router.put(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/updateSuppliers"]),    // luego valida los roles
  updateSuppliers                                          // finalmente ejecuta el controlador
);

module.exports = router;
