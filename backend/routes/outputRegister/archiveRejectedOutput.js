const express = require('express');
const router = express.Router();

const { archiveRejectedOutput } = require('../../controllers/outputRegisterControllers/archiveRejectedOutputController');

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// 👉 Ruta para archivar una salida rechazada
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles(routePermissions["/archiveRejectedOutput"]), 
  archiveRejectedOutput
);

module.exports = router;
