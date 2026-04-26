// const db = require('../../db/db');

// // 📌 Contar ingresos rechazados del usuario
// const getRejectedInputCount = async (req, res) => {
//   try {
//     const userId = req.user.id;

//     const [rows] = await db.query(
//       `SELECT COUNT(*) AS total 
//        FROM ingreso_pendiente 
//        WHERE estado = 'RECHAZADO' AND user_id = ?`,
//       [userId]
//     );

//     res.status(200).json({ count: rows[0].total });
//   } catch (error) {
//     console.error("❌ Error al contar ingresos rechazados:", error);
//     res.status(500).json({ message: "Error al contar ingresos rechazados" });
//   }
// };

// module.exports = { getRejectedInputCount };

const db = require('../../db/db');

// Contar ingresos rechazados no archivados del usuario
const getRejectedInputCount = async (req, res) => {
  try {
    // const userId = req.user.id;
    const userId = req.user.id;
    
    console.log("🔍 User ID:", req.user.id);
    console.log("➡️ Consultando ingresos rechazados para usuario:",   req.user.username);

    const [rows] = await db.query(
      `SELECT COUNT(*) AS total 
       FROM ingreso_pendiente 
       WHERE estado = 'RECHAZADO' 
         AND (archivado IS NULL OR archivado = 0)  -- filtro agregado
         AND user_id = ?`,
      [userId]
    );

    console.log("🧾 Resultado de consulta sobre ingresos rechazados:", rows[0].total);

    res.status(200).json({ count: rows[0].total });
  } catch (error) {
    console.error("❌ Error al contar ingresos rechazados:", error);
    res.status(500).json({ message: "Error al contar ingresos rechazados" });
  }
};

module.exports = { getRejectedInputCount };
