
// routes/updateBranches.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { updateBranches } = require("../../controllers/branchesControllers/updateBranchesController");

// Definir la ruta con middlewares
router.put(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/updateBranches"]),    // luego valida los roles
  updateBranches                                          // finalmente ejecuta el controlador
);

module.exports = router;
