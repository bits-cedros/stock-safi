
// // controllers/outputRegisterControllers/getRejectedOutputs.js
// const db = require("../../db/db");

// // Obtener salidas rechazadas no archivadas
// const getRejectedOutputs = async (req, res) => {
//   try {
//     const userId = req.user.id;

//     const [rows] = await db.query(
//       `SELECT 
//           sp.id,
//           p.codigo AS codigoProducto,
//           p.nombre AS nombreProducto,
//           CONCAT_WS(' ', pe.paterno, pe.materno, pe.nombres) AS nombreReceptor,
//           s.nombre_sucursal AS nombreSucursal,
//           sp.cantidad,
//           sp.observacion,
//           sp.estado,
//           sp.observacion_validacion AS motivoRechazo,
//           sp.fecha,
//           sp.fecha_validacion
//        FROM salida_pendiente sp
//        JOIN producto p ON sp.id_producto = p.id
//        JOIN personal pe ON sp.id_personal = pe.id
//        JOIN sucursal s ON sp.id_sucursal = s.id
//        WHERE sp.estado = 'RECHAZADO'
//          AND (sp.archivado IS NULL OR sp.archivado = FALSE)  -- filtro nuevo
//          AND sp.user_id = ?
//        ORDER BY sp.fecha DESC`,
//       [userId]
//     );

//     res.status(200).json(rows);
//   } catch (error) {
//     console.error("❌ Error al obtener salidas rechazadas:", error);
//     res.status(500).json({
//       message: "Error al obtener salidas rechazadas",
//       error: error.message,
//     });
//   }
// };

// module.exports = { getRejectedOutputs };


const db = require("../../db/db");

// Obtener salidas rechazadas no archivadas
const getRejectedOutputs = async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await db.query(
      `SELECT 
          sp.id,
          p.codigo AS codigoProducto,
          p.nombre AS nombreProducto,
          CONCAT_WS(' ', pe.paterno, pe.materno, pe.nombres) AS nombreReceptor,
          s.nombre_sucursal AS nombreSucursal,
          sp.cantidad,
          sp.observacion,
          sp.estado,
          sp.observacion_validacion AS motivoRechazo,
          sp.fecha,
          sp.fecha_validacion,

          -- 👇 Datos del usuario que validó/rechazó
          u.username AS validador_username,
          CONCAT_WS(' ', per.nombres, per.paterno, per.materno) AS validador_nombre_completo

       FROM salida_pendiente sp
       JOIN producto p ON sp.id_producto = p.id
       JOIN personal pe ON sp.id_personal = pe.id
       JOIN sucursal s ON sp.id_sucursal = s.id

       -- 👇 LEFT JOIN con user que validó (puede ser NULL)
       LEFT JOIN users u ON sp.validado_por = u.id
       LEFT JOIN personal per ON u.personal_id = per.id

       WHERE sp.estado = 'RECHAZADO'
         AND (sp.archivado IS NULL OR sp.archivado = FALSE)
         AND sp.user_id = ?

       ORDER BY sp.fecha DESC`,
      [userId]
    );

    res.status(200).json(rows);
  } catch (error) {
    console.error("❌ Error al obtener salidas rechazadas:", error);
    res.status(500).json({
      message: "Error al obtener salidas rechazadas",
      error: error.message,
    });
  }
};

module.exports = { getRejectedOutputs };
