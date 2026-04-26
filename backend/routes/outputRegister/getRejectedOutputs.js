const express = require("express");
const router = express.Router();

const { getRejectedOutputs } = require("../../controllers/outputRegisterControllers/getRejectedOutputsController");

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Solo el usuario que registró puede ver sus salidas rechazadas
router.get(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/getRejectedOutputs"]),
  getRejectedOutputs
);

module.exports = router;
