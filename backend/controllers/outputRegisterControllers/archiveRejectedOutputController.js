// const db = require('../../db/db');

// // Archivar salida rechazada
// const archiveRejectedOutput = async (req, res) => {
//   const { id } = req.params;
//   const userId = req.user.id; // usuario que archiva

//   try {
//     // Solo se puede archivar si está RECHAZADO
//     const [rows] = await db.query(
//       'SELECT * FROM salida_pendiente WHERE id = ? AND estado = "RECHAZADO"',
//       [id]
//     );

//     if (rows.length === 0) {
//       return res.status(404).json({ message: "Registro no encontrado o no está en estado RECHAZADO" });
//     }

//     await db.query(
//       `UPDATE salida_pendiente 
//        SET estado = 'ARCHIVADO', validado_por = ?, fecha_validacion = NOW() 
//        WHERE id = ?`,
//       [userId, id]
//     );

//     return res.json({ message: "Salida archivada con éxito" });
//   } catch (error) {
//     console.error("Error al archivar salida:", error);
//     res.status(500).json({ message: "Error en el servidor", error: error.message });
//   }
// };

// module.exports = { archiveRejectedOutput };

// controllers/outputRegisterControllers/archiveRejectedOutput.js
const db = require("../../db/db");

const archiveRejectedOutput = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    // Verificar que la salida esté en estado RECHAZADO
    const [rows] = await db.query(
      'SELECT * FROM salida_pendiente WHERE id = ? AND estado = "RECHAZADO"',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "Registro no encontrado o no está en estado RECHAZADO" });
    }

    // Actualizar solo el campo archivado
    await db.query(
      `UPDATE salida_pendiente 
       SET archivado = TRUE, validado_por = ?, fecha_validacion = NOW() 
       WHERE id = ?`,
      [userId, id]
    );

    return res.json({ message: "Salida archivada con éxito" });
  } catch (error) {
    console.error("Error al archivar salida:", error);
    res.status(500).json({ message: "Error en el servidor", error: error.message });
  }
};

module.exports = { archiveRejectedOutput };
