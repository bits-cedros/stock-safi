// const db = require('../../db/db');

// // 📌 Contar ingresos rechazados del usuario
// const getPendingInputCount = async (req, res) => {
//   try {
//     const userId = req.user.personal_id;

//     console.log("🔍 User ID:", req.user.personal_id);
//     console.log("➡️ Consultando ingresos pendientes:",   req.user.username);

//     const [rows] = await db.query(
//       `SELECT COUNT(*) AS total 
//        FROM ingreso_pendiente 
//        WHERE estado = 'PENDIENTE'`,
//       // [userId]
//     );
    
//     console.log("🧾 Resultado de consulta sobre pendientes ingresos:", rows[0].total);

//     res.status(200).json({ count: rows[0].total });
//   } catch (error) {
//     console.error("❌ Error al contar ingresos rechazados:", error);
//     res.status(500).json({ message: "Error al contar ingresos rechazados" });
//   }
// };

// module.exports = { getPendingInputCount };

const db = require('../../db/db');

const getPendingInputCount = async (req, res) => {
  try {
    const role = req.user.role; // ← ya lo tienes en el objeto del usuario

    // Solo permitir si el rol es 'contador'
    if (role !== 'accountant') {
      return res.status(403).json({ message: "No autorizado: solo contadores pueden ver esto." });
    }

    console.log("✅ Usuario autorizado como CONTADOR:", req.user.username);

    const [rows] = await db.query(
      `SELECT COUNT(*) AS total 
       FROM ingreso_pendiente 
       WHERE estado = 'PENDIENTE'`
    );

    console.log("🧾 Resultado de consulta sobre pendientes ingresos:", rows[0].total);

    res.status(200).json({ count: rows[0].total });
  } catch (error) {
    console.error("❌ Error al contar ingresos pendientes:", error);
    res.status(500).json({ message: "Error al contar ingresos pendientes" });
  }
};
module.exports = { getPendingInputCount };
