


// routes/addEmployees.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { addEmployees } = require("../../controllers/employeesControllers/addEmployeesController");

// Definir la ruta con middlewares
router.post(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/addEmployees"]),    // luego valida los roles
  addEmployees                                          // finalmente ejecuta el controlador
);

module.exports = router;
