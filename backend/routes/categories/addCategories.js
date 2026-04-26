
// routes/addCategories.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { addCategories } = require("../../controllers/categoriesControllers/addCategoriesController");

// Definir la ruta con middlewares
router.post(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/addCategories"]),    // luego valida los roles
  addCategories                                          // finalmente ejecuta el controlador
);

module.exports = router;
