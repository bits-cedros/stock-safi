

const db = require('../../db/db');

const validateInput = async (req, res) => {
  const { id } = req.params; // id del ingreso_pendiente
  const { accion, observacion } = req.body;
  const validador_id = req.user.id; // usuario que valida

  try {
    // 1️⃣ Buscar el ingreso pendiente
    const [rows] = await db.query('SELECT * FROM ingreso_pendiente WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: "Ingreso pendiente no encontrado" });
    }

    const ingresoPendiente = rows[0];
    console.log("ID a insertar en ingreso:", ingresoPendiente.id);

    // 2️⃣ Verificar si ya fue validado antes
    const [exists] = await db.query('SELECT id FROM ingreso WHERE id = ?', [id]);
    if (exists.length > 0) {
      return res.status(400).json({ message: "Este ingreso ya fue validado anteriormente." });
    }

    if (accion === "VALIDAR") {
      // 3️⃣ Insertar en tabla ingreso (usando el mismo ID del pendiente)
      await db.query(
        `INSERT INTO ingreso 
          (id, id_producto, id_proveedor, num_factura, cantidad, precio_unitario, fecha, observacion, user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ingresoPendiente.id, // 👈 importante: el mismo id
          ingresoPendiente.id_producto,
          ingresoPendiente.id_proveedor,
          ingresoPendiente.num_factura,
          ingresoPendiente.cantidad,
          ingresoPendiente.precio_unitario,
          ingresoPendiente.fecha,
          ingresoPendiente.observacion,
          ingresoPendiente.user_id
        ]
      );

      // 4️⃣ Actualizar el estado en ingreso_pendiente
      await db.query(
        `UPDATE ingreso_pendiente 
         SET estado = 'VALIDADO', validado_por = ?, fecha_validacion = NOW(), observacion_validacion = NULL 
         WHERE id = ?`,
        [validador_id, id]
      );

      return res.json({ message: "Ingreso validado con éxito" });
    } 
    else if (accion === "RECHAZAR") {
      // 5️⃣ Marcar como rechazado
      await db.query(
        `UPDATE ingreso_pendiente 
         SET estado = 'RECHAZADO', validado_por = ?, fecha_validacion = NOW(), observacion_validacion = ? 
         WHERE id = ?`,
        [validador_id, observacion || "Sin observación", id]
      );

      return res.json({ message: "Ingreso rechazado con éxito" });
    } 
    else {
      return res.status(400).json({ message: "Acción no válida. Use VALIDAR o RECHAZAR." });
    }
  } catch (error) {
    console.error("Error en validación/rechazo:", error);
    res.status(500).json({ message: "Error en validación/rechazo", error: error.message });
  }
};

module.exports = { validateInput };

