
// routes/addSuppliers.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { addSuppliers } = require("../../controllers/suppliersControllers/addSuppliersController");

// Definir la ruta con middlewares
router.post(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/addSuppliers"]),    // luego valida los roles
  addSuppliers                                          // finalmente ejecuta el controlador
);

module.exports = router;
