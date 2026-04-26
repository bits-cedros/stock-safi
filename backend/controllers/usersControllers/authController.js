// authController.js
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../../db/db");
require("dotenv").config();
const SECRET = process.env.JWT_SECRET;

// LOGIN

exports.login = async (req, res) => {
  const { username, password } = req.body;

  try {
    const [rows] = await db.query(
      `SELECT 
        u.id,
        u.username,
        u.password,
        u.must_change_password,
        u.status, 
        u.personal_id,          -- 👈 añadimos esta columna
        r.name as role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.username = ? AND u.is_deleted = 0`,
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: "Usuario no encontrado" });
    }

    const user = rows[0];

    // 🚫 Verificar si el usuario está suspendido o inactivo
    if (user.status === "suspended") {
      return res.status(403).json({ message: "Cuenta suspendida. Contacte al administrador." });
    }

    if (user.status === "inactive") {
      return res.status(403).json({ message: "Cuenta inactiva. Contacte al administrador." });
    }

    // ✅ Validar contraseña
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({ message: "Contraseña incorrecta" });
    }

    // ✅ Crear token
    const token = jwt.sign(
      { 
        id: user.id,
        role: user.role, 
        username: user.username,              // ✅ AÑADE ESTO
        personal_id: user.personal_id || null  // 👈 agregado

      },
      SECRET, 
      { expiresIn: "1h" }
    );

    res.json({
      user: {
        id: user.id,
        username: user.username,
        role: user.role, 
        personal_id: user.personal_id || null  // 👈 agregado
      },
      token,
      mustChangePassword: user.must_change_password === 1
    });

  } catch (err) {
    console.error("❌ Error en login:", err);
    res.status(500).json({ message: "Error en el login" });
  }
};


// CAMBIO DE CONTRASEÑA (usuario autenticado)
exports.userChangePassword = async (req, res) => {
  try {
    const { id } = req.user; // viene del token
    const { oldPassword, newPassword } = req.body;

    if (
      !newPassword ||
      newPassword.length < 8 ||
      !/\d/.test(newPassword) ||
      !/[A-Z]/.test(newPassword)
    ) {
      return res.status(400).json({
        error: "La contraseña debe tener al menos 8 caracteres, un número y una mayúscula"
      });
    }

    const [rows] = await db.query("SELECT * FROM users WHERE id=?", [id]);
    const user = rows[0];

    const validPassword = await bcrypt.compare(oldPassword, user.password);
    if (!validPassword) return res.status(401).json({ error: "Contraseña actual incorrecta" });

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.query("UPDATE users SET password=?, must_change_password=0 WHERE id=?", [
      hashedPassword,
      id
    ]);

    res.json({ message: "Contraseña actualizada correctamente" });
  } catch (err) {
    console.error("❌ Error en userChangePassword:", err);
    res.status(500).json({ error: "Error al actualizar contraseña" });
  }
};


exports.adminResetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const newPassword = "Temp1234"; // contraseña por defecto

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    // console.log(hashedPassword);

    await db.query(
      "UPDATE users SET password=?, must_change_password=1 WHERE id=?",
      [hashedPassword, id]
    );

    res.json({ message: `Contraseña reseteada. La nueva temporal es ${newPassword}` });
  } catch (err) {
    console.error("❌ Error en adminResetPassword:", err);
    res.status(500).json({ error: "Error al resetear contraseña" });
  }
};


// CAMBIO DE CONTRASEÑA (forzado después de un reset o primer login)
exports.forcedChangePassword = async (req, res) => {
  try {
    const { id } = req.user; // viene del token
    const { newPassword } = req.body;

    if (
      !newPassword ||
      newPassword.length < 8 ||
      !/\d/.test(newPassword) ||
      !/[A-Z]/.test(newPassword)
    ) {
      return res.status(400).json({
        error: "La contraseña debe tener al menos 8 caracteres, un número y una mayúscula"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.query("UPDATE users SET password=?, must_change_password=0 WHERE id=?", [
      hashedPassword,
      id
    ]);

    res.json({ message: "Contraseña actualizada correctamente (cambio forzado)" });
  } catch (err) {
    console.error("❌ Error en forcedChangePassword:", err);
    res.status(500).json({ error: "Error al actualizar contraseña" });
  }
};
