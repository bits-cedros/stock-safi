

// // module.exports = { getInputState };
// const db = require('../../db/db');

// // 📌 Consultar ingresos según estado, fecha, usuario, código, factura, etc.
// const getInputState = async (req, res) => {
//   try {
//     const { startDate, endDate, stateSelected, userSelected, codeInput, invoiceInput } = req.body;

//     let query = `
//       SELECT 
//         ip.id,
//         ip.fecha,
//         u1.full_name AS creado_por,
//         p.codigo AS codigoProducto,
//         p.nombre AS nombreProducto,
//         pr.nit AS nitProveedor,
//         pr.nombre AS nombreProveedor,
//         ip.num_factura,
//         ip.cantidad,
//         ip.precio_unitario,
//         ip.observacion,
//         ip.estado,
//         ip.observacion_validacion,
//         ip.fecha_validacion,
//         u2.full_name AS nombre_validador
//       FROM ingreso_pendiente ip
//       JOIN producto p ON ip.id_producto = p.id
//       JOIN proveedor pr ON ip.id_proveedor = pr.id
//       JOIN users u1 ON ip.user_id = u1.id
//       LEFT JOIN users u2 ON ip.validado_por = u2.id

//       WHERE 1 = 1
//     `;

//     const params = [];

//     // 📅 Filtro por rango de fechas
//     if (startDate && endDate) {
//       query += " AND DATE(ip.fecha) BETWEEN ? AND ?";
//       params.push(startDate, endDate);
//     } else if (startDate) {
//       query += " AND DATE(ip.fecha) >= ?";
//       params.push(startDate);
//     } else if (endDate) {
//       query += " AND DATE(ip.fecha) <= ?";
//       params.push(endDate);
//     }

//     // 📌 Filtro por estado
//     if (stateSelected && stateSelected !== "TODOS") {
//       query += " AND ip.estado = ?";
//       params.push(stateSelected);
//     }

//     // 👤 Filtro por usuario
//     if (userSelected && userSelected !== "TODOS") {
//       query += " AND ip.user_id = ?";
//       params.push(userSelected);
//     }

    

//     // 🔢 Filtro por código de ingreso (ip.id) o por código de producto (p.codigo)
// if (codeInput && codeInput !== "TODOS" && codeInput.trim() !== "") {
//   const codeVal = codeInput.trim();

//   // Si es un número entero buscá por id de ingreso
//   if (/^\d+$/.test(codeVal)) {
//     query += " AND ip.id = ?";
//     params.push(parseInt(codeVal, 10));
//   } else {
//     // Si no, buscá por código de producto (LIKE)
//     query += " AND p.codigo LIKE ?";
//     params.push(`%${codeVal}%`);
//   }
// }



// // 🧾 Filtro por número de factura (ip.num_factura)
// if (invoiceInput && invoiceInput !== "TODOS" && invoiceInput.trim() !== "") {
//   const inv = invoiceInput.trim();
//   query += " AND ip.num_factura = ?";  // <-- cambio LIKE por =
//   params.push(inv);                     // <-- sin %
// }


//     // 🔽 Ordenar por fecha descendente
//     query += " ORDER BY ip.fecha DESC";

//     console.log("🧠 QUERY:", query);
//     console.log("📦 PARAMS:", params);

//     const [rows] = await db.query(query, params);

//     console.log("✅ Registros encontrados:", rows.length);

//     res.status(200).json(rows);
//   } catch (error) {
//     console.error("❌ Error al obtener ingresos por estado:", error);
//     res.status(500).json({
//       message: "Error al obtener ingresos por estado",
//       error: error.message,
//     });
//   }
// };

// module.exports = { getInputState };


const db = require('../../db/db');

const getInputState = async (req, res) => {
  try {
    const { startDate, endDate, stateSelected, userSelected, codeInput, invoiceInput } = req.body;
    const { id: loggedUserId, role } = req.user; // ✅ viene del token

    let query = `
      SELECT 
        ip.id,
        ip.fecha,
        u1.full_name AS creado_por,
        CONCAT_WS(' ', pc.nombres, pc.paterno, pc.materno) AS full_name_creado_por,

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
        ip.fecha_validacion,
        u2.full_name AS nombre_validador
      FROM ingreso_pendiente ip
      JOIN producto p ON ip.id_producto = p.id
      JOIN proveedor pr ON ip.id_proveedor = pr.id
      JOIN users u1 ON ip.user_id = u1.id
      LEFT JOIN personal pc ON u1.personal_id = pc.id

      LEFT JOIN users u2 ON ip.validado_por = u2.id
      WHERE 1 = 1
    `;

    const params = [];

    // 📅 Filtro por rango de fechas
    if (startDate && endDate) {
      query += " AND DATE(ip.fecha) BETWEEN ? AND ?";
      params.push(startDate, endDate);
    } else if (startDate) {
      query += " AND DATE(ip.fecha) >= ?";
      params.push(startDate);
    } else if (endDate) {
      query += " AND DATE(ip.fecha) <= ?";
      params.push(endDate);
    }

    // 📌 Filtro por estado
    if (stateSelected && stateSelected !== "TODOS") {
      query += " AND ip.estado = ?";
      params.push(stateSelected);
    }

    // 👤 Filtro por usuario
    if (["superadmin", "admin", "accountant"].includes(role)) {
      // 🔓 Estos roles pueden ver todo o filtrar por usuario manualmente
      if (userSelected && userSelected !== "TODOS") {
        query += " AND ip.user_id = ?";
        params.push(userSelected);
      }
    } else {
      // 🔒 Cualquier otro rol solo puede ver sus propios registros
      query += " AND ip.user_id = ?";
      params.push(loggedUserId);
    }

    // 🔢 Filtro por código de ingreso o producto
    if (codeInput && codeInput.trim() !== "" && codeInput !== "TODOS") {
      const codeVal = codeInput.trim();
      if (/^\d+$/.test(codeVal)) {
        query += " AND ip.id = ?";
        params.push(parseInt(codeVal, 10));
      } else {
        query += " AND p.codigo LIKE ?";
        params.push(`%${codeVal}%`);
      }
    }

    // 🧾 Filtro por número de factura
    if (invoiceInput && invoiceInput.trim() !== "" && invoiceInput !== "TODOS") {
      const inv = invoiceInput.trim();
      query += " AND ip.num_factura = ?";
      params.push(inv);
    }

    // 🔽 Ordenar por fecha descendente
    query += " ORDER BY ip.fecha DESC";

    console.log("🧠 QUERY:", query);
    console.log("📦 PARAMS:", params);
    console.log("👤 Usuario autenticado:", { loggedUserId, role });

    const [rows] = await db.query(query, params);

    res.status(200).json(rows);
  } catch (error) {
    console.error("❌ Error al obtener ingresos por estado:", error);
    res.status(500).json({
      message: "Error al obtener ingresos por estado",
      error: error.message,
    });
  }
};

module.exports = { getInputState };
