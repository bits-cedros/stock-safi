const express = require("express");
const router = express.Router();

const {getPendingOutputCount } = require("../../controllers/outputRegisterControllers/getPendingOutputCountController");

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");


// Contador de rechazados (solo número)
router.get(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/getPendingOutputCount"]),
  getPendingOutputCount
);

module.exports = router;