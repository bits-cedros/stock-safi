// authRoutes.js
const express = require("express");
const router = express.Router();
const { login,
        userChangePassword,
        forcedChangePassword,
        adminResetPassword,
      } = require("../../controllers/usersControllers/authController");
const { authenticateToken } = require("../../middlewares/authMiddleware");

// login
router.post("/", login);

// Cambio de contraseña forzado (NO requiere oldPassword) del usuario
router.put("/", authenticateToken, forcedChangePassword);

// Cambio de contraseña normal (Requiere oldPassword) del usuario autenticado
router.put("/", authenticateToken, userChangePassword);

// resetear contraseña de usuario (solo admin)
router.post("/:id", authenticateToken,adminResetPassword);

module.exports = router;
