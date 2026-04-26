const express = require('express');
const router = express.Router();

const { outputRegisterPending } = require('../../controllers/outputRegisterControllers/outputRegisterPendingController');

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Definir la ruta con middlewares
router.post(
  "/", 
  authenticateToken, 
  authorizeRoles(routePermissions["/outputRegisterPending"]), 
  outputRegisterPending
);

module.exports = router;
