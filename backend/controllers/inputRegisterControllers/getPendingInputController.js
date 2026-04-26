


// const db = require('../../db/db');

// // 📌 Obtener registros pendientes con el nombre del usuario que los creó
// const getPendingInput = async (req, res) => {
//   try {
//     const [rows] = await db.query(
//       `SELECT 
//           ip.id,
//           p.codigo AS codigoProducto,
//           p.nombre AS nombreProducto,
//           pr.nit AS nitProveedor,
//           pr.nombre AS nombreProveedor,
//           ip.num_factura,
//           ip.cantidad,
//           ip.precio_unitario,
//           ip.observacion,
//           ip.estado,
//           ip.observacion_validacion,
//           ip.fecha,
//           ip.fecha_validacion,  -- 👈 nuevo campo
//           u1.full_name AS creado_por,
//           u2.full_name AS nombre_validador  -- 👈 nuevo campo
//        FROM ingreso_pendiente ip
//        JOIN producto p ON ip.id_producto = p.id
//        JOIN proveedor pr ON ip.id_proveedor = pr.id
//        JOIN users u1 ON ip.user_id = u1.id
//        LEFT JOIN users u2 ON ip.validado_por = u2.id
//        WHERE ip.estado = 'PENDIENTE'
//        ORDER BY ip.fecha DESC`
//     );

//     res.status(200).json(rows);
//   } catch (error) {
//     console.error("❌ Error al obtener ingresos pendientes:", error);
//     res.status(500).json({ message: "Error al obtener ingresos pendientes", error: error.message });
//   }
// };

// module.exports = { getPendingInput };

const db = require('../../db/db');

const getPendingInput = async (req, res) => {
  try {
    const { id, role } = req.user; // ✅ viene directo del token gracias a tu middleware

    let query = `
      SELECT 
        ip.id,
        p.codigo AS codigoProducto,
        p.nombre AS nombreProducto,
        pr.nit AS nitProveedor,
        pr.nombre AS nombreProveedor,
        ip.num_factura,
        ip.cantidad,
        ip.precio_unitario,
        ip.observacion,
        ip.estado,
        ip.observacion_validacion,
        ip.fecha,
        ip.fecha_validacion,
        u1.full_name AS creado_por,
        CONCAT_WS(' ', pc.nombres, pc.paterno, pc.materno) AS full_name_creado_por,

        u2.full_name AS nombre_validador
      FROM ingreso_pendiente ip
      JOIN producto p ON ip.id_producto = p.id
      JOIN proveedor pr ON ip.id_proveedor = pr.id
      JOIN users u1 ON ip.user_id = u1.id
      LEFT JOIN personal pc ON u1.personal_id = pc.id

      LEFT JOIN users u2 ON ip.validado_por = u2.id
      WHERE ip.estado = 'PENDIENTE'
    `;

    const params = [];

    // 🚧 Solo los roles normales ven sus propios registros
    if (!["superadmin", "admin", "accountant"].includes(role)) {
      query += " AND ip.user_id = ?";
      params.push(id);
    }

    query += " ORDER BY ip.fecha DESC";

    const [rows] = await db.query(query, params);

    res.status(200).json(rows);
  } catch (error) {
    console.error("❌ Error al obtener ingresos pendientes:", error);
    res.status(500).json({
      message: "Error al obtener ingresos pendientes",
      error: error.message,
    });
  }
};

module.exports = { getPendingInput };
