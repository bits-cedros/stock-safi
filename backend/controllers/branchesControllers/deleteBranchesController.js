
// Importa el pool de conexión a la base de datos
const pool = require('../../db/db'); // Asegúrate de que el archivo ../db exporte el pool de conexión a MySQL

const deleteBranch = async (req, res) => {
  const branchId = req.params.id;
    console.log('Id de sucursal: ', branchId);
  try {
    // Realiza la consulta SQL para eliminar la sucursal
    const [result] = await pool.query(
      //'DELETE FROM sucursal WHERE id = ?',
      'UPDATE sucursal SET is_deleted = TRUE WHERE id = ?',
      [branchId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'sucursal no encontrada' });
    }

    res.status(200).json({ message: 'sucursal eliminada con éxito' });
  } catch (error) {
    console.error('Error al eliminar la sucursal', error);
    res.status(500).json({ message: 'Error al eliminar la sucursal' });
  }
};

module.exports = {deleteBranch};