const db = require("../../db/db");

// Registrar salidas en tabla salida_pendiente
const outputRegisterPending = async (req, res) => {
  console.log(req.body);
  const { products } = req.body;
  const user_id = req.user.id; // Usuario logeado

  if (!products || products.length === 0) {
    return res.status(400).json({ message: "No hay productos a registrar" });
  }

  try {
    const insertPromises = products.map(async (product) => {
      const { codigo, ci_receptor, id_sucursal, cantidadRetirar, fecha, observacion } = product;

      // 1. Buscar id del producto
      const [rowsProd] = await db.query("SELECT id FROM producto WHERE codigo = ?", [codigo]);
      if (rowsProd.length === 0) {
        throw new Error(`Producto con código ${codigo} no encontrado`);
      }
      const id_producto = rowsProd[0].id;

      // 2. Buscar id del personal receptor
      const [rowsPers] = await db.query("SELECT id FROM personal WHERE ci = ?", [ci_receptor]);
      if (rowsPers.length === 0) {
        throw new Error(`Receptor con CI ${ci_receptor} no encontrado`);
      }
      const id_personal = rowsPers[0].id;

      // 3. Insertar en salida_pendiente
      return db.query(
        `INSERT INTO salida_pendiente 
          (id_producto, id_personal, id_sucursal, cantidad, fecha, observacion, user_id, estado)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDIENTE')`,
        [id_producto, id_personal, id_sucursal, cantidadRetirar, fecha, observacion, user_id]
      );
    });

    await Promise.all(insertPromises);
    res.status(201).json({ message: "Salidas pendientes registradas con éxito" });
  } catch (error) {
    console.error("Error al registrar salidas pendientes:", error);
    res.status(500).json({ message: "Error al registrar salidas pendientes", error: error.message });
  }
};

module.exports = { outputRegisterPending };

