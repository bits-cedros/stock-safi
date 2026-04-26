const db = require('../../db/db');

const updateProducts = async (req, res) => {
  console.log('Solicitud recibida:', req.body);
  const products = req.body.updatedProducts;

  try {
    // Verificar si se recibieron productos para actualizar
    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: 'No se han proporcionado productos para actualizar' });
    }

    const duplicates = [];

    // Verificar duplicados
    for (const product of products) {
      const [existing] = await db.query(
        'SELECT * FROM producto WHERE (codigo = ? OR nombre = ?) AND id != ?',
        [product.codigo, product.nombre, product.id]
      );

      if (existing.length > 0) {
        const duplicateInfo = {};
        if (existing.some(item => item.codigo === product.codigo)) {
          duplicateInfo.codigo = product.codigo;
        }
        if (existing.some(item => item.nombre === product.nombre)) {
          duplicateInfo.nombre = product.nombre;
        }

        if (Object.keys(duplicateInfo).length > 0) {
          duplicates.push({ id: product.id, ...duplicateInfo });
        }
      }
    }

    // Si hay productos duplicados, responder con error
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'Hay productos duplicados, no se puede actualizar', duplicates });
    }

    // Debug: Ver los productos que se van a actualizar
    console.log('Productos a actualizar:', products);

    // Realiza la actualización de cada producto
    const updatePromises = products.map(async (product) => {
      // Verificar que todos los campos estén presentes
      const { id, codigo, nombre, descripcion, id_categoria } = product;
      if (!id || !codigo || !nombre || !id_categoria) {
        return { error: 'Faltan campos obligatorios en el producto', id };
      }

      // Verificar si el producto existe en la base de datos
      const [existingProduct] = await db.query('SELECT * FROM producto WHERE id = ?', [id]);
      if (!existingProduct) {
        return { error: `Producto con ID ${id} no encontrado`, id };
      }

      // Actualización del producto
      try {
        const result = await db.query(
          'UPDATE producto SET codigo = ?, nombre = ?, descripcion = ?, id_categoria = ? WHERE id = ?',
          [codigo, nombre, descripcion, id_categoria, id]
        );
        
        // Si no se actualizó ninguna fila, devolver error
        if (result.affectedRows === 0) {
          return { error: `No se pudo actualizar el producto con ID ${id}`, id };
        }
      } catch (error) {
        return { error: `Error al actualizar el producto con ID ${id}: ${error.message}`, id };
      }
    });

    // Ejecutar todas las actualizaciones de productos
    const results = await Promise.all(updatePromises);

    // Filtrar los productos que tuvieron errores
    const errors = results.filter(result => result && result.error);

    if (errors.length > 0) {
      // Si hubo errores, devolver un mensaje con detalles
      return res.status(400).json({ message: 'Errores en la actualización de productos', errors });
    }

    // Si todo salió bien, responder con éxito
    res.status(200).json({ message: 'Productos actualizados con éxito' });

  } catch (error) {
    console.error('Error al actualizar productos:', error);
    res.status(500).json({ message: 'Error interno del servidor al intentar actualizar los productos' });
  }
};

module.exports = { updateProducts };
