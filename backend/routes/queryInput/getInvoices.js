
// routes/getInvoices.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { getInvoices } = require("../../controllers/queryInputControllers/getInvoicesController");

// Definir la ruta con middlewares
router.get(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/getInvoices"]),    // luego valida los roles
  getInvoices                                          // finalmente ejecuta el controlador
);

module.exports = router;