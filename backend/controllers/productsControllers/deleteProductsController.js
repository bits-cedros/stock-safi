
// module.exports = {deleteProduct};
// Importa el pool de conexión a la base de datos
const pool = require('../../db/db'); // Asegúrate de que el archivo ../db exporte el pool de conexión a MySQL

const deleteProduct = async (req, res) => {
  const productId = req.params.id;

  try {
    // Realiza la consulta SQL para actualizar el campo is_deleted a TRUE
    const [result] = await pool.query(
      'UPDATE producto SET is_deleted = TRUE WHERE id = ?',
      [productId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Producto no encontrado' });
    }

    res.status(200).json({ message: 'Producto eliminado (lógicamente) con éxito' });
  } catch (error) {
    console.error('Error al eliminar (lógicamente) el producto', error);
    res.status(500).json({ message: 'Error al eliminar (lógicamente) el producto' });
  }
};

module.exports = { deleteProduct };
