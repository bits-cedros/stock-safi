// const db = require('../../db/db');

// const getOutputState = async (req, res) => {
//   try {
//     const {
//       startDate,
//       endDate,
//       userSelected,
//       employeeSelected,
//       stateSelected,
//       codeOutput,
//     } = req.body;

//     // 👤 Usuario autenticado (desde el token)
//     const { id: loggedUserId, role } = req.user;

//     let query = `
//       SELECT 
//         sp.id,
//         sp.fecha,
//         u1.full_name AS creado_por,
//         p.ci AS ci_empleado,
//         CONCAT(p.nombres, ' ', p.paterno, ' ', COALESCE(p.materno, '')) AS empleado,
//         s.nombre_sucursal AS sucursal,
//         pr.codigo AS codigoProducto,
//         pr.nombre AS nombreProducto,
//         sp.cantidad,
//         sp.estado,
//         sp.observacion,
//         sp.observacion_validacion,
//         sp.fecha_validacion,
//         u2.full_name AS nombre_validador
//       FROM salida_pendiente sp
//       JOIN producto pr ON sp.id_producto = pr.id
//       JOIN personal p ON sp.id_personal = p.id
//       JOIN sucursal s ON sp.id_sucursal = s.id
//       JOIN users u1 ON sp.user_id = u1.id
//       LEFT JOIN users u2 ON sp.validado_por = u2.id
//       WHERE 1 = 1
//     `;

//     const params = [];

//     // 📅 Filtro por fechas
//     if (startDate && endDate) {
//       query += " AND DATE(sp.fecha) BETWEEN ? AND ?";
//       params.push(startDate, endDate);
//     } else if (startDate) {
//       query += " AND DATE(sp.fecha) >= ?";
//       params.push(startDate);
//     } else if (endDate) {
//       query += " AND DATE(sp.fecha) <= ?";
//       params.push(endDate);
//     }

//     // 📌 Filtro por estado
//     if (stateSelected && stateSelected !== "TODOS") {
//       query += " AND sp.estado = ?";
//       params.push(stateSelected);
//     }

//     // 👥 Filtro por usuario creador
//     if (["superadmin", "admin", "accountant"].includes(role)) {
//       if (userSelected && userSelected !== "TODOS") {
//         query += " AND sp.user_id = ?";
//         params.push(userSelected);
//       }
//     } else {
//       // Usuarios normales solo ven sus propias salidas
//       query += " AND sp.user_id = ?";
//       params.push(loggedUserId);
//     }

//     // 👤 Filtro por empleado
//     if (employeeSelected && employeeSelected !== "TODOS") {
//       query += " AND p.id = ?";
//       params.push(employeeSelected);
//     }


//     // 🔢 Filtro por código de salida o producto
// if (codeOutput && codeOutput.trim() !== "" && codeOutput !== "TODOS") {
//   const codeVal = codeOutput.trim();
//   if (/^\d+$/.test(codeVal)) {
//     query += " AND sp.id = ?";
//     params.push(parseInt(codeVal, 10));
//   } else {
//     query += " AND pr.codigo LIKE ?";
//     params.push(`%${codeVal}%`);
//   }
// }


//     // 🔽 Ordenar por fecha descendente
//     query += " ORDER BY sp.fecha DESC";

//     console.log("🧠 QUERY getOutputState:", query);
//     console.log("📦 PARAMS:", params);
//     console.log("👤 Usuario autenticado:", { loggedUserId, role });

//     const [rows] = await db.query(query, params);

//     res.status(200).json(rows);
//   } catch (error) {
//     console.error("❌ Error al obtener salidas por estado:", error);
//     res.status(500).json({
//       message: "Error al obtener salidas por estado",
//       error: error.message,
//     });
//   }
// };

// module.exports = { getOutputState };

// controllers/outputs/getOutputState.js
const db = require('../../db/db');

const getOutputState = async (req, res) => {
  try {
    const {
      startDate,
      endDate,
      userSelected,
      employeeSelected,
      stateSelected,
      codeOutput,
    } = req.body;

    // 👤 Datos del usuario autenticado
    const { id: loggedUserId, role, personal_id } = req.user;

    let query = `
      SELECT 
        sp.id AS id_salida,    
        sp.fecha,
        u1.full_name AS creado_por,
        CONCAT_WS(' ', pc.nombres, pc.paterno, pc.materno) AS full_name_creado_por,
        p.id AS id_personal,
        CONCAT_WS(' ', p.nombres, p.paterno, p.materno) AS nombreReceptor,
        s.nombre_sucursal AS nombreSucursal,
        pr.codigo AS codigoProducto,
        pr.nombre AS nombreProducto,
        sp.cantidad,
        sp.estado,
        sp.observacion,
        sp.observacion_validacion,
        sp.fecha_validacion,
        CONCAT_WS(' ', pv.nombres, ' ', pv.paterno, ' ', pv.materno) AS nombre_validador
      FROM salida_pendiente sp
      JOIN producto pr ON sp.id_producto = pr.id
      JOIN personal p ON sp.id_personal = p.id
      JOIN sucursal s ON sp.id_sucursal = s.id
      JOIN users u1 ON sp.user_id = u1.id
      LEFT JOIN personal pc ON u1.personal_id = pc.id  -- 👈 personal del creador

      LEFT JOIN users u2 ON sp.validado_por = u2.id
      LEFT JOIN personal pv ON u2.personal_id = pv.id  -- 👈 unión con personal del validador
      WHERE 1 = 1
    `;

    const params = [];

    // 📅 Filtro por fechas
    if (startDate && endDate) {
      query += " AND DATE(sp.fecha) BETWEEN ? AND ?";
      params.push(startDate, endDate);
    } else if (startDate) {
      query += " AND DATE(sp.fecha) >= ?";
      params.push(startDate);
    } else if (endDate) {
      query += " AND DATE(sp.fecha) <= ?";
      params.push(endDate);
    }

    // 📌 Filtro por estado
    if (stateSelected && stateSelected !== "TODOS") {
      query += " AND sp.estado = ?";
      params.push(stateSelected);
    }

    // 👥 Filtro por usuario creador (solo roles altos)
    if (["superadmin", "admin",'supervisor'].includes(role)) {
      if (userSelected && userSelected !== "TODOS") {
        query += " AND sp.user_id = ?";
        params.push(userSelected);
      }
    } else {
      // 🚫 Usuarios normales ya no ven por quien creó, sino por quién recibe (id_personal)
      if (personal_id) {
        query += " AND sp.id_personal = ?";
        params.push(personal_id);
      } else {
        // Si por alguna razón el usuario no tiene personal_id vinculado
        // no se le devuelven registros (seguridad)
        query += " AND 1 = 0";
      }
    }

    // 👤 Filtro adicional por empleado (si el admin quiere ver por receptor específico)
    if (employeeSelected && employeeSelected !== "TODOS") {
      query += " AND p.id = ?";
      params.push(employeeSelected);
    }

    // 🔢 Filtro por código de salida o producto
    if (codeOutput && codeOutput.trim() !== "" && codeOutput !== "TODOS") {
      const codeVal = codeOutput.trim();
      if (/^\d+$/.test(codeVal)) {
        query += " AND sp.id = ?";
        params.push(parseInt(codeVal, 10));
      } else {
        query += " AND pr.codigo LIKE ?";
        params.push(`%${codeVal}%`);
      }
    }

    // 🔽 Ordenar por fecha descendente
    query += " ORDER BY sp.fecha DESC";

    console.log("🧠 QUERY getOutputState:", query);
    console.log("📦 PARAMS:", params);
    console.log("👤 Usuario autenticado:", { loggedUserId, role, personal_id });

    const [rows] = await db.query(query, params);
    res.status(200).json(rows);
  } catch (error) {
    console.error("❌ Error al obtener salidas por estado:", error);
    res.status(500).json({
      message: "Error al obtener salidas por estado",
      error: error.message,
    });
  }
};

module.exports = { getOutputState };
