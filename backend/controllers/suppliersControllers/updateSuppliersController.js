const db = require('../../db/db');

const updateSuppliers = async (req, res) => {
  console.log('Solicitud recibida:', req.body);
  const suppliers = req.body.updatedSuppliers;


  try {
    // Verificar si se recibieron productos para actualizar
    if (!suppliers || !Array.isArray(suppliers) || suppliers.length === 0) {
      return res.status(400).json({ message: 'No se han proporcionado proveedores para actualizar' });
    }
    const duplicates = [];

    // Verificar duplicados
    for (const supplier of suppliers) {
      const [existing] = await db.query(
        'SELECT * FROM proveedor WHERE nombre = ? AND id != ?',
        [supplier.nombre, supplier.id]
      );

      if (existing.length > 0) {
        const duplicateInfo = {};
        if (existing.some(item => item.nombre === supplier.nombre)) {
          duplicateInfo.nombre = supplier.nombre;
        }

        if (Object.keys(duplicateInfo).length > 0) {
          duplicates.push({ nit: supplier.nit, ...duplicateInfo });
        }
      }
    }

    // Si hay proveedores duplicados, responder con error
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'Hay proveedores duplicados, no se puede actualizar', duplicates });
    }

    // Debug: Ver los productos que se van a actualizar
    console.log('Proveedores a actualizar:', suppliers);

    // Realiza la actualización de cada proveedor
    const updatePromises = suppliers.map(async (supplier) => {
      // Verificar que todos los campos estén presentes
      const { id, nit, nombre, contacto, tel_cel, direccion, e_mail } = supplier;
      if (!nit || !nombre || !tel_cel) {
        return { error: 'Faltan campos obligatorios en proveedores', id };
      }

      // Verificar si el proveedor existe en la base de datos
      const [existingSupplier] = await db.query('SELECT * FROM proveedor WHERE id = ?', [id]);
      if (!existingSupplier) {
        return { error: `Proveedor con id ${id} no encontrado`, id };
      }

      // Actualización del proveedor
      try {
        const result = await db.query(
          'UPDATE proveedor SET nit = ?, nombre = ?, contacto = ?, tel_cel = ?, direccion = ?, e_mail = ? WHERE id = ?',
          [nit, nombre, contacto, tel_cel, direccion, e_mail, id]
        );
        
        // Si no se actualizó ninguna fila, devolver error
        if (result.affectedRows === 0) {
          return { error: `No se pudo actualizar el proveedor con id ${id}`, id };
        }
      } catch (error) {
        return { error: `Error al actualizar el proveedor con id ${id}: ${error.message}`, id };
      }
    });

    // Ejecutar todas las actualizaciones de productos
    const results = await Promise.all(updatePromises);

    // Filtrar los productos que tuvieron errores
    const errors = results.filter(result => result && result.error);

    if (errors.length > 0) {
      // Si hubo errores, devolver un mensaje con detalles
      return res.status(400).json({ message: 'Errores en la actualización de proveedores', errors });
    }

    // Si todo salió bien, responder con éxito
    res.status(200).json({ message: 'Proveedores actualizados con éxito' });

  } catch (error) {
    console.error('Error al actualizar proveedores:', error);
    res.status(500).json({ message: 'Error interno del servidor al intentar actualizar los proveedores' });
  }
};

module.exports = { updateSuppliers };
