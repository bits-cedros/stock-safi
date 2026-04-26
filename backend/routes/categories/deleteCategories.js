
/// routes/deleteCategories.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador
const { deleteCategory } = require("../../controllers/categoriesControllers/deleteCategoriesController");

// Definir la ruta con middlewares
router.delete(
  "/:id", 
  authenticateToken,                                     // 1. valida token
  authorizeRoles(routePermissions["/deleteCategories"]),   // 2. valida roles (usa la clave correcta del config)
  deleteCategory                                          // 3. ejecuta controlador
);

module.exports = router;