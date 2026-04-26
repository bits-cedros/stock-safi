const express = require("express");
const router = express.Router();
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Importar el controlador
const { uploadProductsExcel } = require("../../controllers/productsControllers/uploadProductsExcelController");

// Definir la ruta
router.post(
  "/",
  authenticateToken,
  authorizeRoles(routePermissions["/uploadProductsExcel"]), // permisos para esta ruta
  uploadProductsExcel
);

module.exports = router;
