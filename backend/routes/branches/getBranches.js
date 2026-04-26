
// routes/getBranches.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { getBranches } = require("../../controllers/branchesControllers/getBranchesController");

// Definir la ruta con middlewares
router.get(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/getBranches"]),    // luego valida los roles
  getBranches                                          // finalmente ejecuta el controlador
);

module.exports = router;
