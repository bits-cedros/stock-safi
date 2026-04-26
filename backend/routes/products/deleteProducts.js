
// routes/deleteProducts.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador
const { deleteProduct } = require("../../controllers/productsControllers/deleteProductsController");

// Definir la ruta con middlewares
router.delete(
  "/:id", 
  authenticateToken,                                     // 1. valida token
  authorizeRoles(routePermissions["/deleteProducts"]),   // 2. valida roles (usa la clave correcta del config)
  deleteProduct                                          // 3. ejecuta controlador
);

module.exports = router;

