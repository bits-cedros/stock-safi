const express = require('express');
const router = express.Router();

const { validateInput } = require('../../controllers/inputRegisterControllers/validateInputController');

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Definir la ruta con middlewares
router.post(
  "/:id", 
  authenticateToken, 
  authorizeRoles(routePermissions["/validateInput"]), 
  validateInput
);

module.exports = router;
