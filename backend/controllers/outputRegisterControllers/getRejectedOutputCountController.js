// const db = require("../../db/db");

// // Obtener la cantidad de salidas rechazadas del usuario logueado
// const getRejectedOutputCount = async (req, res) => {
//   try {
//     const userId = req.user.id;

//     const [rows] = await db.query(
//       `SELECT COUNT(*) AS count
//        FROM salida_pendiente
//        WHERE estado = 'RECHAZADO'
//          AND user_id = ?`,
//       [userId]
//     );

//     res.status(200).json({ count: rows[0].count });
//   } catch (error) {
//     console.error("Error al obtener cantidad de salidas rechazadas:", error);
//     res.status(500).json({ message: "Error en el servidor", error: error.message });
//   }
// };

// module.exports = { getRejectedOutputCount };


const db = require('../../db/db');

// Contar salidas rechazadas no archivadas del usuario
const getRejectedOutputCount = async (req, res) => {
  try {

    const personalId = req.user.id;

    console.log("🔍 User ID:", req.user.id);
    console.log("➡️ Consultando salidas rechazadas para usuario:", req.user.username);

    const [rows] = await db.query(
      `SELECT COUNT(*) AS total 
       FROM salida_pendiente 
       WHERE estado = 'RECHAZADO' 
       AND (archivado IS NULL OR archivado = 0)
       AND user_id = ?`,
      [personalId]
    );   

    console.log("🧾 Resultado de consulta rechazadas en salidas:", rows[0].total);

    res.status(200).json({ count: rows[0].total });
  } catch (error) {
    console.error("❌ Error al contar salidas rechazadas:", error);
    res.status(500).json({ message: "Error al contar salidas rechazadas" });
  }
};

module.exports = { getRejectedOutputCount };

