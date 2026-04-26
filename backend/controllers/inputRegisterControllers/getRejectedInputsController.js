// const db = require('../../db/db');

// // 📌 Obtener ingresos rechazados del usuario logueado
// const getRejectedInputs = async (req, res) => {
//   try {
//     const userId = req.user.id; // viene del middleware de autenticación

//     const [rows] = await db.query(
//       `SELECT 
//           ip.id,
//           ip.fecha,
//           p.codigo AS codigoProducto,
//           p.nombre AS nombreProducto,
//           pr.nit AS nitProveedor,
//           pr.nombre AS nombreProveedor,
//           ip.num_factura,
//           ip.cantidad,
//           ip.precio_unitario,
//           ip.observacion,
//           ip.estado,
//           ip.fecha_validacion,
//           ip.observacion_validacion,
//           ip.fecha,
//           ip.validado_por
//        FROM ingreso_pendiente ip
//        JOIN producto p ON ip.id_producto = p.id
//        JOIN proveedor pr ON ip.id_proveedor = pr.id
//        AND (ip.archivado IS NULL OR ip.archivado = FALSE)
//        WHERE ip.estado = 'RECHAZADO'
//         AND (ip.archivado IS NULL OR ip.archivado = FALSE)
//         AND ip.user_id = ?


//        ORDER BY ip.fecha DESC`,
//       [userId]
//     );

//     res.status(200).json(rows);
//   } catch (error) {
//     console.error("❌ Error al obtener ingresos rechazados:", error);
//     res.status(500).json({ message: "Error al obtener ingresos rechazados", error: error.message });
//   }
// };

// module.exports = { getRejectedInputs };


const db = require('../../db/db');

// 📌 Obtener ingresos rechazados del usuario logueado
const getRejectedInputs = async (req, res) => {
  try {
    const userId = req.user.id; // viene del middleware de autenticación

    const [rows] = await db.query(
      `SELECT 
          ip.id,
          ip.fecha,
          p.codigo AS codigoProducto,
          p.nombre AS nombreProducto,
          pr.nit AS nitProveedor,
          pr.nombre AS nombreProveedor,
          ip.num_factura,
          ip.cantidad,
          ip.precio_unitario,
          ip.observacion,
          ip.estado,
          ip.fecha_validacion,
          ip.observacion_validacion,
          ip.validado_por,

          -- 🧑 Datos del usuario que validó
          u.username AS validador_username,
          
          -- 🧾 Nombre completo del personal (concatenado)
          CONCAT(per.nombres, ' ', per.paterno, ' ', per.materno) AS validador_nombre_completo

       FROM ingreso_pendiente ip
       JOIN producto p ON ip.id_producto = p.id
       JOIN proveedor pr ON ip.id_proveedor = pr.id
       
       -- 🧑 JOIN con usuario que validó
       LEFT JOIN users u ON ip.validado_por = u.id
       LEFT JOIN personal per ON u.personal_id = per.id

       WHERE ip.estado = 'RECHAZADO'
         AND (ip.archivado IS NULL OR ip.archivado = FALSE)
         AND ip.user_id = ?

       ORDER BY ip.fecha DESC`,
      [userId]
    );

    res.status(200).json(rows);
  } catch (error) {
    console.error("❌ Error al obtener ingresos rechazados:", error);
    res.status(500).json({ message: "Error al obtener ingresos rechazados", error: error.message });
  }
};

module.exports = { getRejectedInputs };
