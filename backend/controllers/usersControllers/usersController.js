//usersController
const db = require("../../db/db");
const bcrypt = require("bcryptjs");


exports.getUsers = async (req, res) => {
  try {
    let query = `
      SELECT u.id, u.username, u.full_name, u.email, u.status, u.is_deleted, r.id as role_id, r.name as role, u.created_at, u.personal_id
      FROM users u
      JOIN roles r ON u.role_id = r.id
    `;

    // Si el logeado no es superadmin, filtrar los eliminados
    if (req.user.role !== "superadmin") {
      query += ` WHERE u.is_deleted = 0`;
    }

    const [rows] = await db.query(query);
    res.json(rows);
  } catch (err) {
    console.error("❌ Error en getUsers:", err);
    res.status(500).json({ error: "Error al obtener usuarios" });
  }
};

exports.createUser = async (req, res) => {
  const SUPERADMIN_ROLE_ID = 0;
  const ADMIN_ROLE_ID = 1;
  
try {
    const { username, role_id, password, full_name, email, status } = req.body;

  const roleIdNum = Number(role_id);
// Bloquear creación de superadmin por interfaz
if (roleIdNum === SUPERADMIN_ROLE_ID) {
  return res.status(403).json({ message: "No se permite crear superadmin desde la interfaz" });
}

// Validar creación de admin
if (roleIdNum === ADMIN_ROLE_ID && req.user.role !== "superadmin") {
  return res.status(403).json({ message: "Solo el superadmin puede crear administradores" });
}

    const tempPassword = password || "Temp1234";
    const hashedPassword = await bcrypt.hash(tempPassword, 10);

    await db.query(
      "INSERT INTO users (username, password, role_id, full_name, email, status, must_change_password) VALUES (?, ?, ?, ?, ?, ?, 1)",
      [username, hashedPassword, role_id, full_name, email, status || 'active']
    );

    res.json({
      message: "Usuario creado correctamente.",
      tempPassword
    });

  } catch (err) {
    console.error("❌ Error en createUser:", err);
    res.status(500).json({ error: "Error al crear usuario" });
  }
};


exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    // const { role, ...rest } = req.body;
    // Extraer is_deleted de req.body si viene
const { role, is_deleted, ...rest } = req.body;

    // Obtener usuario destino con su rol
    const [rows] = await db.query(
      `SELECT u.*, r.name as role_name
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [id]
    );

    if (rows.length === 0) return res.status(404).json({ message: "Usuario no encontrado" });

    const targetRole = rows[0].role_name;

    // ❌ Admin no puede modificar a otro admin ni al superadmin
    if (req.user.role === "admin" && (targetRole === "admin" || targetRole === "superadmin")) {
      return res.status(403).json({ message: "No tienes permisos para modificar a este usuario" });
    }

    // ❌ Nadie puede modificar al superadmin (solo él mismo)
    if (targetRole === "superadmin" && req.user.role !== "superadmin") {
      return res.status(403).json({ message: "No puedes modificar al superadmin" });
    }

    // ❌ Admin no puede asignar rol "admin"
    if (role === "admin" && req.user.role !== "superadmin") {
      return res.status(403).json({ message: "Solo el superadmin puede asignar el rol administrador" });
    }

    // ❌ Nadie puede convertir a alguien en superadmin
    if (role === "superadmin") {
      return res.status(403).json({ message: "No puedes asignar el rol superadmin" });
    }

    // ❌ Solo superadmin puede usar 'suspended'
    if (rest.status === 'suspended' && req.user.role !== 'superadmin') {
      return res.status(403).json({ message: "Solo superadmin puede suspender usuarios" });
    }

    // ❌ Admin no puede modificar usuarios deshabilitados
    if (req.user.role === 'admin' && rows[0].status === 'suspended') {
      return res.status(403).json({ message: "No puedes modificar usuarios deshabilitados" });
    }

    // Actualizar datos
await db.query(
  "UPDATE users SET username=?, role_id=?, full_name=?, email=?, status=?, is_deleted=? WHERE id=?",
  [
    rest.username,
    rest.role_id,
    rest.full_name,
    rest.email,
    rest.status,
    is_deleted !== undefined ? is_deleted : rows[0].is_deleted, // mantiene valor si no viene
    id
  ]
);

    res.json({ message: "Usuario actualizado correctamente" });
  } catch (err) {
    console.error("❌ Error en updateUser:", err);
    res.status(500).json({ error: "Error al actualizar usuario" });
  }
};


exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Obtener usuario destino con su rol
    const [rows] = await db.query(
      `SELECT u.id, r.name as role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [id]
    );
    if (rows.length === 0) return res.status(404).json({ message: "Usuario no encontrado" });

    const targetRole = rows[0].role;

    // ❌ Admin no puede eliminar a otro admin ni al superadmin
    if (req.user.role === "admin" && (targetRole === "admin" || targetRole === "superadmin")) {
      return res.status(403).json({ message: "No tienes permisos para eliminar a este usuario" });
    }

    // ❌ Nadie puede eliminar al superadmin
    if (targetRole === "superadmin") {
      return res.status(403).json({ message: "No puedes eliminar al superadmin" });
    }

    // Eliminación lógica: marcar is_deleted y pasar estado a 'suspended'
await db.query(
  "UPDATE users SET is_deleted = 1, status = 'suspended' WHERE id = ?",
  [id]
);

    res.json({ message: "Usuario eliminado correctamente" });
  } catch (err) {
    console.error("❌ Error en deleteUser:", err);
    res.status(500).json({ error: "Error al eliminar usuario" });
  }
};


// Cambiar contraseña (ADMIN)
exports.adminUpdatePassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ error: "La contraseña debe tener al menos 8 caracteres" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.query(
      "UPDATE users SET password=?, must_change_password=1 WHERE id=?",
      [hashedPassword, id]
    );

    res.json({ message: "Contraseña reseteada, el usuario deberá cambiarla en el próximo login" });
  } catch (err) {
    console.error("❌ Error en adminUpdatePassword:", err);
    res.status(500).json({ error: "Error al cambiar contraseña" });
  }
};
