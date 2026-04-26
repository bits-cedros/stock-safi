const db = require('../../db/db');

// Ruta para agregar múltiples proveedores
const addSuppliers = async (req, res) => {
  const suppliers = req.body.newSuppliers;
  console.log(suppliers);

  try {
    const duplicates = [];

    // Verificar duplicados
    for (const supplier of suppliers) {
      const [existing] = await db.query(
        'SELECT * FROM proveedor WHERE nit = ? OR nombre = ?',
        [supplier.nit, supplier.nombre]
      );

      // Si el nit o el nombre ya existen, se agrega a duplicates
      if (existing.length > 0) {
        const duplicateInfo = {};

        // Verificar si es duplicado solo el nit
        if (existing.some(item => item.nit === supplier.nit)) {
          duplicateInfo.nit = supplier.nit;
        }

        // Verificar si es duplicado solo de nombre
        if (existing.some(item => item.nombre === supplier.nombre)) {
          duplicateInfo.nombre = supplier.nombre;
        }

        // Si hay duplicados, añadir a la lista
        if (Object.keys(duplicateInfo).length > 0) {
          duplicates.push(duplicateInfo);
        }
      }
    }

    // Si hay duplicados, retornar un mensaje de error con la información
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'Hay proveedores duplicados, no se puede guardar', duplicates });
    }

    // Si no hay duplicados, proceder a insertar
    const insertPromises = suppliers.map(supplier => {
      return db.query(
        'INSERT INTO proveedor (nit, nombre, contacto, tel_cel, direccion, e_mail) VALUES (?, ?, ?, ?, ?, ?)',
        [supplier.nit, supplier.nombre, supplier.contacto, supplier.tel_cel, supplier.direccion, supplier.e_mail]
      );
    });

    await Promise.all(insertPromises);
    res.status(201).json({ message: 'Proveedores guardados con éxito' });
  } catch (error) {
    console.error('Error al registrar proveedores:', error);
    res.status(500).json({ message: 'Error al registrar proveedores' });
  }
};


module.exports = {addSuppliers};