
// routes/getCategories.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { getCategories } = require("../../controllers/categoriesControllers/getCategoriesController");

// Definir la ruta con middlewares
router.get(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/getCategories"]),    // luego valida los roles
  getCategories                                          // finalmente ejecuta el controlador
);

module.exports = router;
