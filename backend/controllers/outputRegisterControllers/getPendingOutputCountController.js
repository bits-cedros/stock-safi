const db = require('../../db/db');

// 📌 Contar ingresos rechazados del usuario
const getPendingOutputCount = async (req, res) => {
  console.log("🔍 Usuario autenticado (req.user):", req.user);

  try {
    

    // const userId = req.user.id;
    const personalId = req.user.personal_id;
    
    console.log("🔍 User ID:", req.user.id);
    console.log("➡️ Consultando salidas pendientes:", 
    
    req.user.username);

    const [rows] = await db.query(
      `SELECT COUNT(*) AS total 
       FROM salida_pendiente 
       WHERE estado = 'PENDIENTE' AND id_personal = ?`,
      [personalId]
    );

    console.log("🧾 Resultado de consulta sobre pendientes salidas:", rows[0].total);

    res.status(200).json({ count: rows[0].total });
  } catch (error) {
    console.error("❌ Error al contar ingresos rechazados:", error);
    res.status(500).json({ message: "Error al contar ingresos rechazados" });
  }
};

module.exports = { getPendingOutputCount };