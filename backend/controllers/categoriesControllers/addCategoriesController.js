
const db = require('../../db/db');

// Ruta para agregar múltiples productos
const addCategories = async (req, res) => {
  const categories = req.body.newCategories;
  console.log(categories);

  try {
    const duplicates = [];

    // Verificar duplicados
    for (const category of categories) {
      const [existing] = await db.query(
        'SELECT * FROM categoria WHERE nombre = ?',
        [category.nombre]
      );

      // Si nombre ya existe, se agrega a duplicates
      if (existing.length > 0) {
        const duplicateInfo = {};

        // Verificar si es duplicado solo de nombre
        if (existing.some(item => item.nombre === category.nombre)) {
          duplicateInfo.nombre = category.nombre;
        }

        // Si hay duplicados, añadir a la lista
        if (Object.keys(duplicateInfo).length > 0) {
          duplicates.push(duplicateInfo);
        }
      }
    }

    // Si hay duplicados, retornar un mensaje de error con la información
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'Hay categorias duplicadas, no se puede guardar', duplicates });
    }

    // Si no hay duplicados, proceder a insertar
    const insertPromises = categories.map(category => {
      return db.query(
        'INSERT INTO categoria (nombre, descripcion) VALUES (?, ?)',
        [category.nombre, category.descripcion]
      );
    });

    await Promise.all(insertPromises);
    res.status(201).json({ message: 'Categorias guardadas con éxito' });
  } catch (error) {
    console.error('Error al registrar ingresos:', error);
    res.status(500).json({ message: 'Error al registrar ingresos' });
  }
};

module.exports = {addCategories};