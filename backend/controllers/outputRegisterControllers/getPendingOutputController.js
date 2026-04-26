
// const db = require('../../db/db');

// const getPendingOutput = async (req, res) => {
//   try {
//     const [rows] = await db.query(
//       `SELECT 
//           sp.id,
//           p.codigo AS codigoProducto,
//           p.nombre AS nombreProducto,
//           sp.cantidad,
//           sp.observacion,
//           sp.estado,
//           sp.observacion_validacion AS motivo_rechazo,
//           sp.fecha,
//           sp.fecha_validacion,
//           per.ci AS ci_receptor,
//           CONCAT_WS(' ', per.paterno, per.materno, per.nombres) AS nombreReceptor,
//           s.nombre_sucursal AS nombreSucursal,
//           u.full_name AS creado_por
//        FROM salida_pendiente sp
//        JOIN producto p ON sp.id_producto = p.id
//        JOIN personal per ON sp.id_personal = per.id
//        JOIN sucursal s ON sp.id_sucursal = s.id
//        JOIN users u ON sp.user_id = u.id
//        WHERE sp.estado = 'PENDIENTE'
//        ORDER BY sp.fecha DESC`
//     );

//     res.status(200).json(rows);
//   } catch (error) {
//     console.error("❌ Error al obtener salidas pendientes:", error);
//     res.status(500).json({ message: "Error al obtener salidas pendientes", error: error.message });
//   }
// };

// module.exports = { getPendingOutput };


const db = require('../../db/db');

const getPendingOutput = async (req, res) => {
  try {
    const { id, role } = req.user; // ✅ del token

    let query = `
      SELECT 
          sp.id AS id_salida,    
          p.codigo AS codigoProducto,
          p.nombre AS nombreProducto,
          sp.cantidad,
          sp.observacion,
          sp.estado,
          sp.observacion_validacion AS motivo_rechazo,
          sp.fecha,
          sp.fecha_validacion,
          per.ci AS ci_receptor,
          per.id AS id_personal, 
          CONCAT_WS(' ', pc.nombres, pc.paterno, pc.materno) AS full_name_creado_por,

          CONCAT_WS(' ', per.nombres, per.paterno, per.materno) AS nombreReceptor,
          s.nombre_sucursal AS nombreSucursal,
          u.full_name AS creado_por
      FROM salida_pendiente sp
      JOIN producto p ON sp.id_producto = p.id
      JOIN personal per ON sp.id_personal = per.id
      JOIN sucursal s ON sp.id_sucursal = s.id
      JOIN users u ON sp.user_id = u.id
      LEFT JOIN personal pc ON u.personal_id = pc.id  -- 👈 datos del creador

      WHERE sp.estado = 'PENDIENTE'
    `;

    const params = [];

    // 🔒 Solo roles normales ven sus propias salidas
    if (!["superadmin", "admin"].includes(role)) {
      query += `
        AND sp.id_personal = (
          SELECT personal_id FROM users WHERE id = ?
        )
      `;
      params.push(id);
    }

    query += " ORDER BY sp.fecha DESC";

    const [rows] = await db.query(query, params);

    res.status(200).json(rows);
  } catch (error) {
    console.error("❌ Error al obtener salidas pendientes:", error);
    res.status(500).json({
      message: "Error al obtener salidas pendientes",
      error: error.message,
    });
  }
};

module.exports = { getPendingOutput };

