const express = require("express");
const router = express.Router();

const { getPendingInput } = require("../../controllers/inputRegisterControllers/getPendingInputController");

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Definir la ruta con middlewares
router.get(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/getPendingInput"]),
  getPendingInput
);

module.exports = router;
