
const db = require('../../db/db');

const getStockProducts = async (req, res) => {
  try {
    const [stock] = await db.query(`
      SELECT 
        i.id AS id_ingreso,
        i.fecha AS fecha_ingreso,
        p.id AS id_producto,
        p.nombre AS nombre_producto,
        c.nombre AS nombre_categoria,
        COALESCE(s.cantidad, 0) AS cantidad,
        COALESCE(s.precio_unitario, 0) AS precio_unitario,
        u.username AS nombre_usuario   -- 👈 nuevo campo
      FROM producto p
      LEFT JOIN stock s ON p.id = s.id_producto
      LEFT JOIN ingreso i ON s.id_ingreso = i.id
      LEFT JOIN categoria c ON c.id = p.id_categoria
      LEFT JOIN users u ON i.user_id = u.id   -- 👈 join con users
      ORDER BY c.nombre, p.nombre; -- Ordena por categoría y luego por nombre de producto
    `);

    res.status(200).json(stock);
  } catch (error) {
    console.error('Error al obtener el stock:', error);
    res.status(500).json({ Message: 'Error al obtener stock' });
  }
};

module.exports = { getStockProducts };
