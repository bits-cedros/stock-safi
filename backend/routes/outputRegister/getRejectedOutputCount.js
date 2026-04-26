const express = require("express");
const router = express.Router();

const { getRejectedOutputCount } = require("../../controllers/outputRegisterControllers/getRejectedOutputCountController");
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// 👉 Ruta para obtener la cantidad de salidas rechazadas
router.get(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/getRejectedOutputCount"]),
  getRejectedOutputCount
);

module.exports = router;
