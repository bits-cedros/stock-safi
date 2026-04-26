
const db = require('../../db/db');

const updateCategories = async (req, res) => {
  console.log('Solicitud recibida:', req.body);
  const categories = req.body.updatedCategories;

  try {
    // Verificar si se recibieron productos para actualizar
    if (!categories || !Array.isArray(categories) || categories.length === 0) {
      return res.status(400).json({ message: 'No se han proporcionado categorias para actualizar' });
    }

    const duplicates = [];

    // Verificar duplicados
    for (const category of categories) {
      const [existing] = await db.query(
        'SELECT * FROM categoria WHERE (nombre = ?) AND id != ?',
        [category.nombre, category.id]
      );

      if (existing.length > 0) {
        const duplicateInfo = {};
        if (existing.some(item => item.nombre === product.nombre)) {
          duplicateInfo.nombre = product.nombre;
        }

        if (Object.keys(duplicateInfo).length > 0) {
          duplicates.push({ id: product.id, ...duplicateInfo });
        }
      }
    }

    // Si hay categoria duplicados, responder con error
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'Hay categorias duplicadas, no se puede actualizar', duplicates });
    }

    // Debug: Ver los categoria que se van a actualizar
    console.log('Categorias a actualizar:', categories);

    // Realiza la actualización de cada categoria
    const updatePromises = categories.map(async (category) => {
      // Verificar que todos los campos estén presentes
      const { id, nombre, descripcion } = category;
      if (!id || !nombre ) {
        return { error: 'Faltan campos obligatorios en la categoria', id };
      }

      // Verificar si la categoria existe en la base de datos
      const [existingProduct] = await db.query('SELECT * FROM categoria WHERE id = ?', [id]);
      if (!existingProduct) {
        return { error: `Categoria con ID ${id} no encontrado`, id };
      }

      // Actualización del categoria
      try {
        const result = await db.query(
          'UPDATE categoria SET nombre = ?, descripcion = ? WHERE id = ?',
          [nombre, descripcion, id]
        );
        
        // Si no se actualizó ninguna fila, devolver error
        if (result.affectedRows === 0) {
          return { error: `No se pudo actualizar la categoria con ID ${id}`, id };
        }
      } catch (error) {
        return { error: `Error al actualizar la categoria con ID ${id}: ${error.message}`, id };
      }
    });

    // Ejecutar todas las actualizaciones de categorias
    const results = await Promise.all(updatePromises);

    // Filtrar los categorias que tuvieron errores
    const errors = results.filter(result => result && result.error);

    if (errors.length > 0) {
      // Si hubo errores, devolver un mensaje con detalles
      return res.status(400).json({ message: 'Errores en la actualización de categorias', errors });
    }

    // Si todo salió bien, responder con éxito
    res.status(200).json({ message: 'Categorias actualizadas con éxito' });

  } catch (error) {
    console.error('Error al actualizar categorias:', error);
    res.status(500).json({ message: 'Error interno del servidor al intentar actualizar las categorias' });
  }
};

module.exports = { updateCategories };
