
// routes/getEmployees.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { getEmployees } = require("../../controllers/employeesControllers/getEmployeesController");

// Definir la ruta con middlewares
router.get(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/getEmployees"]),    // luego valida los roles
  getEmployees                                          // finalmente ejecuta el controlador
);

module.exports = router;

