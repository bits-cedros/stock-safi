const express = require('express');
const router = express.Router();

const { inputRegisterPending } = require('../../controllers/inputRegisterControllers/inputRegisterPendingController');

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Definir la ruta con middlewares
router.post(
  "/", 
  authenticateToken, 
  authorizeRoles(routePermissions["/inputRegisterPending"]), 
  inputRegisterPending
);

module.exports = router;
