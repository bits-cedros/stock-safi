const express=require('express');
const router=express.Router();

const {productWithIdController}=require('../../controllers/productsControllers/productWithIdControllers');

const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");

const routePermissions = require("../../config/routePermissions");

// Obtener los roles permitidos para esta ruta desde el archivo de configuración
const allowedRoles = routePermissions["/getProductWithId"] || [];

router.use(authenticateToken, authorizeRoles(allowedRoles));

router.get('/',productWithIdController);

module.exports=router;