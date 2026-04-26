
const db = require('../../db/db');

const updateBranches = async (req, res) => {
  console.log('Solicitud recibida:', req.body);
  const branches = req.body.updatedBranches;

  try {
    // Verificar si se recibieron productos para actualizar
    if (!branches || !Array.isArray(branches) || branches.length === 0) {
      return res.status(400).json({ message: 'No se han proporcionado sucursales para actualizar' });
    }

    const duplicates = [];

    // Verificar duplicados
    for (const branch of branches) {
      const [existing] = await db.query(
        'SELECT * FROM sucursal WHERE (nombre_sucursal = ?) AND id != ?',
        [branch.nombre_sucursal, branch.id]
      );

      if (existing.length > 0) {
        const duplicateInfo = {};
        if (existing.some(item => item.nombre_sucursal === branch.nombre_sucursal)) {
          duplicateInfo.nombre_sucursal = branch.nombre_sucursal;
        }

        if (Object.keys(duplicateInfo).length > 0) {
          duplicates.push({ id: branch.id, ...duplicateInfo });
        }
      }
    }

    // Si hay sucursal duplicados, responder con error
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'Hay sucursales duplicadas, no se puede actualizar', duplicates });
    }

    // Debug: Ver los sucursal que se van a actualizar
    console.log('sucursales a actualizar:', branches);

    // Realiza la actualización de cada sucursal
    const updatePromises = branches.map(async (branch) => {
      // Verificar que todos los campos estén presentes
      const { id, nombre_ciudad, nombre_sucursal } = branch;
      if (!id || !nombre_ciudad || !nombre_sucursal ) {
        return { error: 'Faltan campos obligatorios en la sucursal', id };
      }

      // Verificar si la sucursal existe en la base de datos
      const [existingProduct] = await db.query('SELECT * FROM sucursal WHERE id = ?', [id]);
      if (!existingProduct) {
        return { error: `sucursal con ID ${id} no encontrado`, id };
      }

      // Actualización del sucursal
      try {
        const result = await db.query(
          'UPDATE sucursal SET nombre_ciudad = ?, nombre_sucursal = ? WHERE id = ?',
          [nombre_ciudad, nombre_sucursal, id]
        );
        
        // Si no se actualizó ninguna fila, devolver error
        if (result.affectedRows === 0) {
          return { error: `No se pudo actualizar la sucursal con ID ${id}`, id };
        }
      } catch (error) {
        return { error: `Error al actualizar la sucursal con ID ${id}: ${error.message}`, id };
      }
    });

    // Ejecutar todas las actualizaciones de sucursales
    const results = await Promise.all(updatePromises);

    // Filtrar los sucursales que tuvieron errores
    const errors = results.filter(result => result && result.error);

    if (errors.length > 0) {
      // Si hubo errores, devolver un mensaje con detalles
      return res.status(400).json({ message: 'Errores en la actualización de sucursales', errors });
    }

    // Si todo salió bien, responder con éxito
    res.status(200).json({ message: 'sucursales actualizadas con éxito' });

  } catch (error) {
    console.error('Error al actualizar sucursales:', error);
    res.status(500).json({ message: 'Error interno del servidor al intentar actualizar las sucursales' });
  }
};

module.exports = { updateBranches };
