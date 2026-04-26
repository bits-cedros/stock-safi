
/// routes/deleteBranches.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador
const { deleteBranch } = require("../../controllers/branchesControllers/deleteBranchesController");

// Definir la ruta con middlewares
router.delete(
  "/:id", 
  authenticateToken,                                     // 1. valida token
  authorizeRoles(routePermissions["/deleteBranches"]),   // 2. valida roles (usa la clave correcta del config)
  deleteBranch                                          // 3. ejecuta controlador
);

module.exports = router;