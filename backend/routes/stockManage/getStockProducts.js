
// routes/getStockProducts.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { getStockProducts } = require("../../controllers/stockManageControllers/getStockProductsController");

// Definir la ruta con middlewares
router.get(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/getStockProducts"]),    // luego valida los roles
  getStockProducts                                          // finalmente ejecuta el controlador
);

module.exports = router;
