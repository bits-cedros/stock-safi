// routes/getProducts.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { getProducts } = require("../../controllers/productsControllers/getProductsController");

// Definir la ruta con middlewares
router.get(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/getProducts"]),    // luego valida los roles
  getProducts                                          // finalmente ejecuta el controlador
);

module.exports = router;
