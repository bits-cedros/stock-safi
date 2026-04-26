
// Importa el pool de conexión a la base de datos
const pool = require('../../db/db'); // Asegúrate de que el archivo ../db exporte el pool de conexión a MySQL

const deleteEmployee = async (req, res) => {
  const employeeId = req.params.id;
    console.log('Id de sucursal: ', employeeId);
  try {
    // Realiza la consulta SQL para eliminar la sucursal
    const [result] = await pool.query(
     // 'DELETE FROM personal WHERE id = ?',
      'UPDATE personal SET is_deleted = TRUE WHERE id = ?',
      [employeeId]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Empleado no encontrada' });
    }

    res.status(200).json({ message: 'Empleado eliminada con éxito' });
  } catch (error) {
    console.error('Error al eliminar la empleado', error);
    res.status(500).json({ message: 'Error al eliminar la empleado' });
  }
};

module.exports = {deleteEmployee};