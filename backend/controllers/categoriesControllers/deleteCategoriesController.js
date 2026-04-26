
// Importa el pool de conexión a la base de datos
const pool = require('../../db/db'); // Asegúrate de que el archivo ../db exporte el pool de conexión a MySQL

const deleteCategory = async (req, res) => {
  const categoryId = req.params.id;
    console.log('Id de categoria: ', categoryId);
  try {
    // Realiza la consulta SQL para eliminar el producto
    const [result] = await pool.query(
      //'DELETE FROM categoria WHERE id = ?',
      'UPDATE categoria SET is_deleted = TRUE WHERE id = ?',
      [categoryId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Categoria no encontrada' });
    }

    res.status(200).json({ message: 'Categoria eliminada con éxito' });
  } catch (error) {
    console.error('Error al eliminar la categoria', error);
    res.status(500).json({ message: 'Error al eliminar la categoria' });
  }
};

module.exports = {deleteCategory};