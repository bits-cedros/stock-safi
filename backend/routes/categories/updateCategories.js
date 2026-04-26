
// routes/updateCategories.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { updateCategories } = require("../../controllers/categoriesControllers/updateCategoriesController");

// Definir la ruta con middlewares
router.put(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/updateCategories"]),    // luego valida los roles
  updateCategories                                          // finalmente ejecuta el controlador
);

module.exports = router;
