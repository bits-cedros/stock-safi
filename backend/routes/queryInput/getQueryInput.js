
// routes/getQueryinput.js
const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador de productos
const { getQueryInput } = require("../../controllers/queryInputControllers/getQueryInputController");

// Definir la ruta con middlewares
router.post(
  "/", 
  authenticateToken,                                   // primero valida el token
  authorizeRoles(routePermissions["/getQueryInput"]),    // luego valida los roles
  getQueryInput                                          // finalmente ejecuta el controlador
);

module.exports = router;