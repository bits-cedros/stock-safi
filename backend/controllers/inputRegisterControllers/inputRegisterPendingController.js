const db = require('../../db/db');

// Ruta para registrar ingresos pendientes
const inputRegisterPending = async (req, res) => {
  console.log(req.body);
  const { products } = req.body;
  const user_id = req.user.id; // Usuario logeado que registra el ingreso
  console.log('ID de usuario logeado (pendiente): ', user_id);

  try {
    const insertPromises = products.map(async (producto) => {
      const { codigo, nit_proveedor, num_factura, cantidad, precio_unitario, fecha, observacion } = producto;

      // Buscar el id del producto
      const [rows] = await db.query('SELECT id FROM producto WHERE codigo = ?', [codigo]);
      if (rows.length === 0) {
        throw new Error(`Producto con código ${codigo} no encontrado`);
      }
      const id_producto = rows[0].id;

      // Buscar el id del proveedor
      const [rowsProv] = await db.query('SELECT id FROM proveedor WHERE nit = ?', [nit_proveedor]);
      if (rowsProv.length === 0) {
        throw new Error(`Proveedor con NIT ${nit_proveedor} no encontrado`);
      }
      const id_proveedor = rowsProv[0].id;

      // Inserción en la tabla ingreso_pendiente
      const result = await db.query(
        `INSERT INTO ingreso_pendiente 
          (id_producto, id_proveedor, num_factura, cantidad, precio_unitario, fecha, observacion, user_id, estado) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDIENTE')`,
        [id_producto, id_proveedor, num_factura, cantidad, precio_unitario, fecha, observacion, user_id]
      );

      return result;
    });

    await Promise.all(insertPromises);
    res.status(201).json({ message: 'Ingresos pendientes registrados con éxito' });
  } catch (error) {
    console.error('Error al registrar ingresos pendientes:', error);
    res.status(500).json({ message: 'Error al registrar ingresos pendientes', error: error.message });
  }
};

module.exports = { inputRegisterPending };
