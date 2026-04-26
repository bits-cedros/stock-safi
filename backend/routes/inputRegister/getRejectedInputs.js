const express = require("express");
const router = express.Router();

const { getRejectedInputs } = require("../../controllers/inputRegisterControllers/getRejectedInputsController");

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Solo el usuario que registró puede ver sus rechazados
router.get(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/getRejectedInputs"]),
  getRejectedInputs
);

module.exports = router;
