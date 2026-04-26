
const db = require('../../db/db');

const getQueryOutput= async (req, res) => {
  const { startDate, endDate, selectedProductCode, selectedReceiverCode, selectedBrancheCode /*, selectedCityBranche*/} = req.body;

  if (!startDate || !endDate) {
    return res.status(400).json({ message: 'Se requieren ambas fechas.' });
  }

  console.log(selectedProductCode,selectedReceiverCode,selectedBrancheCode);

  try {

// let query = `
//     SELECT 
//     s.id AS codigo_salida,
//     s.fecha AS fecha_salida,
//     i.id AS codigo_ingreso,
//     i.fecha AS fecha_ingreso,
//     i.num_factura AS num_factura,
//     p.codigo AS codigo_producto,
//     p.nombre AS nombre_producto,
//     CONCAT(per.paterno, ' ', per.materno, ' ', per.nombres) AS receptor_producto,
//     CONCAT(sc.nombre_ciudad, ' ', sc.nombre_sucursal) AS sucursal,
//     sd.cantidad AS cantidad_detalle,
//     i.precio_unitario,
//     FORMAT(sd.cantidad * i.precio_unitario, 2) AS total,
//     u.username AS usuario_salida,                 -- 👈 usuario que hizo la salida
//     u2.username AS usuario_ingreso                -- 👈 usuario que hizo el ingreso
// FROM salida s
// JOIN producto p ON s.id_producto = p.id
// JOIN sucursal sc ON s.id_sucursal = sc.id
// JOIN salida_detalle sd ON s.id = sd.id_salida
// JOIN ingreso i ON sd.id_ingreso = i.id
// LEFT JOIN personal per ON s.id_personal = per.id
// LEFT JOIN users u ON s.user_id = u.id             -- 👈 salida
// LEFT JOIN users u2 ON i.user_id = u2.id           -- 👈 ingreso
// WHERE DATE(s.fecha) BETWEEN ? AND ?

// `;


let query = `
    SELECT 
        s.id AS codigo_salida,
        s.fecha AS fecha_salida,
        i.id AS codigo_ingreso,
        i.fecha AS fecha_ingreso,
        i.num_factura AS num_factura,
        p.codigo AS codigo_producto,
        p.nombre AS nombre_producto,
        CONCAT(
            COALESCE(per.paterno, ''),
            ' ',
            COALESCE(per.materno, ''),
            ' ',
            COALESCE(per.nombres, '')
        ) AS receptor_producto,
        CONCAT(sc.nombre_ciudad, ' ', sc.nombre_sucursal) AS sucursal,
        sd.cantidad AS cantidad_detalle,
        i.precio_unitario,
        FORMAT(sd.cantidad * i.precio_unitario, 2) AS total,
        COALESCE(s.observacion, '') AS observacion,            -- <-- ADICIONADO
        u.username AS usuario_salida,                -- 👈 usuario que hizo la salida
        u2.username AS usuario_ingreso               -- 👈 usuario que hizo el ingreso
    FROM salida s
    JOIN producto p ON s.id_producto = p.id
    JOIN sucursal sc ON s.id_sucursal = sc.id
    JOIN salida_detalle sd ON s.id = sd.id_salida
    JOIN ingreso i ON sd.id_ingreso = i.id
    LEFT JOIN personal per ON s.id_personal = per.id
    LEFT JOIN users u ON s.user_id = u.id           -- 👈 salida
    LEFT JOIN users u2 ON i.user_id = u2.id         -- 👈 ingreso
    WHERE DATE(s.fecha) BETWEEN ? AND ?
`;


// ORDER BY s.id;

    const params = [startDate, endDate];
    
    if (selectedProductCode && selectedProductCode !== 'TODOS') {
        query += ' AND p.id = ?';
        params.push(selectedProductCode);
    }


    if (selectedReceiverCode && selectedReceiverCode !== 'TODOS' && selectedReceiverCode !== 'NINGUNO') {
      query += ' AND per.id = ?';
      params.push(selectedReceiverCode);
    }

    if (selectedBrancheCode && selectedBrancheCode !== 'TODOS' && selectedBrancheCode !== 'NINGUNO') {
      query += ' AND sc.id = ?';
      params.push(selectedBrancheCode);
    }

    // Finalmente, agregar la cláusula ORDER BY
    query += ' ORDER BY s.id;';

    const [resultados] = await db.query(query, params);
    // console.log('Resultados crudos de la consulta:', resultados);
    res.status(200).json(resultados);

  } catch (error) {
    console.error('Error al realizar la consulta de salidas:', error);
    res.status(500).json({ message: 'Error al realizar la consulta de salidas.' });
  }
};

module.exports = {getQueryOutput};


