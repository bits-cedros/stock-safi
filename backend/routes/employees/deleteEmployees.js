
// routes/deleteEmployees.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador
const { deleteEmployee } = require("../../controllers/employeesControllers/deleteEmployeesController");

// Definir la ruta con middlewares
router.delete(
  "/:id", 
  authenticateToken,                                     // 1. valida token
  authorizeRoles(routePermissions["/deleteEmployees"]),   // 2. valida roles (usa la clave correcta del config)
  deleteEmployee                                          // 3. ejecuta controlador
);

module.exports = router;