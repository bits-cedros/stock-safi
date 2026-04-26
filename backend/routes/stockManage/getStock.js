
// routes/getStock.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { getStock } = require("../../controllers/stockManageControllers/getStockController");

// Definir la ruta con middlewares
router.get(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/getStock"]),    // luego valida los roles
  getStock                                          // finalmente ejecuta el controlador
);

module.exports = router;