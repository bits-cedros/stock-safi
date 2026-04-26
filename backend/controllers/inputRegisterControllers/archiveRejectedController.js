

// controllers/inputRegisterControllers/archiveRejectedController.js
const db = require('../../db/db');

// Archivar ingreso rechazado sin cambiar el estado
const archiveRejected = async (req, res) => {
  console.log("🟢 Entró a archiveRejected con usuario:", req.user);
  const { id } = req.params;
  const userId = req.user.id;

  try {
    // Asegúrate de que el ingreso esté en estado RECHAZADO
    const [rows] = await db.query(
      'SELECT * FROM ingreso_pendiente WHERE id = ? AND estado = "RECHAZADO"',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Registro no encontrado o no está en estado RECHAZADO" });
    }

    // Solo se marca como archivado, sin cambiar el estado RECHAZADO
    await db.query(
      `UPDATE ingreso_pendiente 
       SET archivado = TRUE, validado_por = ?, fecha_validacion = NOW() 
       WHERE id = ?`,
      [userId, id]
    );

    return res.json({ message: "Registro archivado con éxito" });
  } catch (error) {
    console.error("❌ Error al archivar:", error);
    res.status(500).json({ message: "Error en el servidor", error: error.message });
  }
};

module.exports = { archiveRejected };
