// routes/inputRegisterRoutes/archiveRejectedRoute.js
const express = require('express');
const router = express.Router();

const { archiveRejected } = require('../../controllers/inputRegisterControllers/archiveRejectedController');

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// 👉 Ruta para archivar un ingreso rechazado
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles(routePermissions["/archiveRejected"]), 
  archiveRejected
);

module.exports = router;
