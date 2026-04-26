const express = require("express");
const router = express.Router();

const { validateOutput } = require("../../controllers/outputRegisterControllers/validateOutputController");

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Definir la ruta con middlewares
router.post(
  "/:id",
  authenticateToken,
  authorizeRoles(routePermissions["/validateOutput"]),
  validateOutput
);

module.exports = router;
