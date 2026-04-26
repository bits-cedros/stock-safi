const db = require('../../db/db');

// Ruta para agregar múltiples productos
const addProducts = async (req, res) => {
  const products = req.body.newProducts;

  try {
    const duplicates = [];

    // Verificar duplicados
    for (const product of products) {
      const [existing] = await db.query(
        'SELECT * FROM producto WHERE codigo = ? OR nombre = ?',
        [product.codigo, product.nombre]
      );

      // Si el código o el nombre ya existen, se agrega a duplicates
      if (existing.length > 0) {
        const duplicateInfo = {};

        // Verificar si es duplicado solo de código
        if (existing.some(item => item.codigo === product.codigo)) {
          duplicateInfo.codigo = product.codigo;
        }

        // Verificar si es duplicado solo de nombre
        if (existing.some(item => item.nombre === product.nombre)) {
          duplicateInfo.nombre = product.nombre;
        }

        // Si hay duplicados, añadir a la lista
        if (Object.keys(duplicateInfo).length > 0) {
          duplicates.push(duplicateInfo);
        }
      }
    }

    // Si hay duplicados, retornar un mensaje de error con la información
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'Hay productos duplicados, no se puede guardar', duplicates });
    }

    // Si no hay duplicados, proceder a insertar
    const insertPromises = products.map(product => {
      return db.query(
        'INSERT INTO producto (codigo, nombre, descripcion, id_categoria) VALUES (?, ?, ?, ?)',
        [product.codigo, product.nombre, product.descripcion, product.id_categoria]
      );
    });

    await Promise.all(insertPromises);
    res.status(201).json({ message: 'Productos guardados con éxito' });
  } catch (error) {
    console.error('Error al registrar ingresos:', error);
    res.status(500).json({ message: 'Error al registrar ingresos' });
  }
};

module.exports = {addProducts};