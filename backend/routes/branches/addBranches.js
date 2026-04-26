
// routes/addBranches.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { addBranches } = require("../../controllers/branchesControllers/addBranchesController");

// Definir la ruta con middlewares
router.post(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/addBranches"]),    // luego valida los roles
  addBranches                                          // finalmente ejecuta el controlador
);

module.exports = router;
