const db=require('../../db/db');


const deleteSupplier = async (req, res) => {
  const supplierId = req.params.id;
  try {
    // Realiza la consulta SQL para eliminar el prooveedor
    const [result] = await db.query(
      //'DELETE FROM proveedor WHERE id = ?', 
      'UPDATE proveedor SET is_deleted = TRUE WHERE id = ?',
      [supplierId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Proveedor no encontrado' });
    }

    res.status(200).json({ message: 'Proveedor eliminado con éxito' });
  } catch (error) {
    console.error('Error al eliminar el proveedor', error);
    res.status(500).json({ message: 'Error al eliminar el proveedor' });
  }
};

module.exports = {deleteSupplier};