const express = require("express");
const router = express.Router();

const { getPendingOutput } = require("../../controllers/outputRegisterControllers/getPendingOutputController");

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Definir la ruta con middlewares
router.get(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/getPendingOutput"]),
  getPendingOutput
);

module.exports = router;
