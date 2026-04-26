
// routes/updateEmployees.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { updateEmployee } = require("../../controllers/employeesControllers/updateEmployeesController");

// Definir la ruta con middlewares
router.put(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/updateEmployees"]),    // luego valida los roles
  updateEmployee                                          // finalmente ejecuta el controlador
);

module.exports = router;
