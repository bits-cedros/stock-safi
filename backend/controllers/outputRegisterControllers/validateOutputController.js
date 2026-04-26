// const db = require("../../db/db");

// // 📌 Validar o rechazar salida pendiente
// const validateOutput = async (req, res) => {
//   const { id } = req.params; // ID de salida_pendiente
//   const { accion, observacion } = req.body; // accion = "VALIDAR" o "RECHAZAR"
//   const validador_id = req.user.id; // Usuario que valida

//   try {
//     // 1. Buscar salida pendiente
//     const [rows] = await db.query("SELECT * FROM salida_pendiente WHERE id = ?", [id]);
//     if (rows.length === 0) {
//       return res.status(404).json({ message: "Salida pendiente no encontrada" });
//     }
//     const salidaPendiente = rows[0];

//     if (accion === "VALIDAR") {
//       // 2. Insertar en tabla salida definitiva
//       await db.query(
//         `INSERT INTO salida 
//           (id_producto, id_personal, id_sucursal, cantidad, fecha, observacion, user_id) 
//          VALUES (?, ?, ?, ?, ?, ?, ?)`,
//         [
//           salidaPendiente.id_producto,
//           salidaPendiente.id_personal,
//           salidaPendiente.id_sucursal,
//           salidaPendiente.cantidad,
//           salidaPendiente.fecha,
//           salidaPendiente.observacion,
//           salidaPendiente.user_id
//         ]
//       );

//       // 3. Actualizar estado en salida_pendiente
//       await db.query(
//         `UPDATE salida_pendiente 
//          SET estado = 'VALIDADO', validado_por = ?, fecha_validacion = NOW(), observacion_validacion = NULL 
//          WHERE id = ?`,
//         [validador_id, id]
//       );

//       return res.json({ message: "Salida validada con éxito" });
//     } 
//     else if (accion === "RECHAZAR") {
//       // 2. Marcar como rechazada
//       await db.query(
//         `UPDATE salida_pendiente 
//          SET estado = 'RECHAZADO', validado_por = ?, fecha_validacion = NOW(), observacion_validacion = ? 
//          WHERE id = ?`,
//         [validador_id, observacion || "Sin observación", id]
//       );

//       return res.json({ message: "Salida rechazada con éxito" });
//     } 
//     else {
//       return res.status(400).json({ message: "Acción no válida. Use VALIDAR o RECHAZAR." });
//     }

//   } catch (error) {
//     console.error("❌ Error en validación/rechazo de salida:", error);
//     res.status(500).json({ message: "Error en validación/rechazo de salida", error: error.message });
//   }
// };

// module.exports = { validateOutput };


const db = require("../../db/db");

// 📌 Validar o rechazar salida pendiente
const validateOutput = async (req, res) => {
  const { id } = req.params; // ID de salida_pendiente
  const { accion, observacion } = req.body;
  const validador_id = req.user.id;

  try {
    // 1️⃣ Buscar salida pendiente
    const [rows] = await db.query("SELECT * FROM salida_pendiente WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Salida pendiente no encontrada" });
    }

    const salidaPendiente = rows[0];

    if (accion === "VALIDAR") {
      // 🧩 Verificar si ya existe salida con ese id (evita duplicados)
      const [exists] = await db.query("SELECT id FROM salida WHERE id = ?", [id]);
      if (exists.length > 0) {
        return res.status(400).json({ message: "Esta salida ya fue validada anteriormente." });
      }

      // 2️⃣ Insertar en tabla salida con el mismo ID del pendiente
      await db.query(
        `INSERT INTO salida 
          (id, id_producto, id_personal, id_sucursal, cantidad, fecha, observacion, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          salidaPendiente.id,              // 👈 mismo id
          salidaPendiente.id_producto,
          salidaPendiente.id_personal,
          salidaPendiente.id_sucursal,
          salidaPendiente.cantidad,
          salidaPendiente.fecha,
          salidaPendiente.observacion,
          salidaPendiente.user_id
        ]
      );

      // 3️⃣ Actualizar estado en salida_pendiente
      await db.query(
        `UPDATE salida_pendiente 
         SET estado = 'VALIDADO', validado_por = ?, fecha_validacion = NOW(), observacion_validacion = NULL 
         WHERE id = ?`,
        [validador_id, id]
      );

      return res.json({ message: "Salida validada con éxito" });
    } 
    else if (accion === "RECHAZAR") {
      // 4️⃣ Marcar como rechazada
      await db.query(
        `UPDATE salida_pendiente 
         SET estado = 'RECHAZADO', validado_por = ?, fecha_validacion = NOW(), observacion_validacion = ? 
         WHERE id = ?`,
        [validador_id, observacion || "Sin observación", id]
      );

      return res.json({ message: "Salida rechazada con éxito" });
    } 
    else {
      return res.status(400).json({ message: "Acción no válida. Use VALIDAR o RECHAZAR." });
    }

  } catch (error) {
    console.error("❌ Error en validación/rechazo de salida:", error);
    res.status(500).json({ message: "Error en validación/rechazo de salida", error: error.message });
  }
};

module.exports = { validateOutput };
