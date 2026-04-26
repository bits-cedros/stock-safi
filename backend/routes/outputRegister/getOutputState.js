const express = require('express');
const router = express.Router();

const { getOutputState } = require('../../controllers/outputRegisterControllers/getOutputStateController');
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// 📌 Ruta protegida para consultar ingresos según estado y filtros
router.post(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/getOutputState"]),
  getOutputState
);

module.exports = router;

