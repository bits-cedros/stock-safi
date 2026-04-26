const express = require("express");
const router = express.Router();

const {getRejectedInputCount } = require("../../controllers/inputRegisterControllers/getRejectedInputCountController");

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");


// Contador de rechazados (solo número)
router.get(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/getRejectedInputCount"]),
  getRejectedInputCount
);

module.exports = router;
