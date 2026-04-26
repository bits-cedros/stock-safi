
// routes/addProducts.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { addProducts } = require("../../controllers/productsControllers/addProductsController");

// Definir la ruta con middlewares
router.post(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/addProducts"]),    // luego valida los roles
  addProducts                                          // finalmente ejecuta el controlador
);

module.exports = router;
