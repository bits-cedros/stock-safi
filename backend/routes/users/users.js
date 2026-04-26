
// users.js
const express = require("express");
const router = express.Router();
const { getUsers, createUser, updateUser, deleteUser, adminUpdatePassword } = require("../../controllers/usersControllers/usersController");
const { authenticateToken, authorizeRoles } = require("../../middlewares/authMiddleware");
const routePermissions = require("../../config/routePermissions");

// Obtener todos los usuarios
router.get("/", authenticateToken, authorizeRoles(routePermissions['/userManagement']), getUsers);

// Crear usuario
router.post("/", authenticateToken, authorizeRoles(routePermissions['/userManagement']), createUser);
// router.post("/", authenticateToken, authorizeRoles('admin','superadmin'), createUser);

// Editar usuario
router.put("/:id", authenticateToken, authorizeRoles(routePermissions['/userManagement']), updateUser);
// router.put("/:id", authenticateToken, authorizeRoles('admin','superadmin'), updateUser);

// Eliminación lógica
router.delete("/:id", authenticateToken, authorizeRoles(routePermissions['/userManagement']), deleteUser);
// router.delete("/:id", authenticateToken, authorizeRoles('admin', 'superadmin'), deleteUser);

// 🔑 Cambio de contraseña por ADMIN
// router.put("/:id/password", authenticateToken, authorizeRoles("admin"), adminUpdatePassword);
router.put("/:id/password", authenticateToken, authorizeRoles(routePermissions['/changeUserPassword']), adminUpdatePassword);

module.exports = router;

