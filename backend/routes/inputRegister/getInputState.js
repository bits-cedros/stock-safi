const express = require('express');
const router = express.Router();

const { getInputState } = require('../../controllers/inputRegisterControllers/getInputStateController');
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// 📌 Ruta protegida para consultar ingresos según estado y filtros
router.post(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/getInputState"]),
  getInputState
);

module.exports = router;
