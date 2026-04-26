
const db = require('../../db/db');

// Ruta para agregar múltiples productos
const addBranches = async (req, res) => {
  const branches = req.body.newBranches;
  console.log(branches);

  try {
    const duplicates = [];

    // Verificar duplicados
    for (const branch of branches) {
      const [existing] = await db.query(
        'SELECT * FROM sucursal WHERE nombre_sucursal = ?',
        [branch.nombre_sucursal]
      );

      // Si nombre ya existe, se agrega a duplicates
      if (existing.length > 0) {
        const duplicateInfo = {};

        // Verificar si es duplicado solo de nombre
        if (existing.some(item => item.nombre_sucursal === branch.nombre_sucursal)) {
          duplicateInfo.nombre_sucursal = branch.nombre_sucursal;
        }

        // Si hay duplicados, añadir a la lista
        if (Object.keys(duplicateInfo).length > 0) {
          duplicates.push(duplicateInfo);
        }
      }
    }

    // Si hay duplicados, retornar un mensaje de error con la información
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'Hay sucursales duplicadas, no se puede guardar', duplicates });
    }

    // Si no hay duplicados, proceder a insertar
    const insertPromises = branches.map(branch => {
      return db.query(
        'INSERT INTO sucursal (nombre_ciudad, nombre_sucursal) VALUES (?, ?)',
        [branch.nombre_ciudad, branch.nombre_sucursal]
      );
    });

    await Promise.all(insertPromises);
    res.status(201).json({ message: 'sucursales guardadas con éxito' });
  } catch (error) {
    console.error('Error al registrar ingresos:', error);
    res.status(500).json({ message: 'Error al registrar ingresos' });
  }
};

module.exports = {addBranches};