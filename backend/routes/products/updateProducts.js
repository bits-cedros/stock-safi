
// routes/updateProducts.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { updateProducts } = require("../../controllers/productsControllers/updateProductsController");

// Definir la ruta con middlewares
router.put(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/updateProducts"]),    // luego valida los roles
  updateProducts                                          // finalmente ejecuta el controlador
);

module.exports = router;
