const express = require("express");
const router = express.Router();

const {getPendingInputCount } = require("../../controllers/inputRegisterControllers/getPendingInputCountController");

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");


// Contador de rechazados (solo número)
router.get(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/getPendingInputCount"]),
  getPendingInputCount
);

module.exports = router;
