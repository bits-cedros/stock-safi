
// const db = require('../../db/db');

// const getQueryInput= async (req, res) => {
//   const { startDate, endDate, selectedProductCode, selectedSupplierNit, selectedInvoice} = req.body;

//   if (!startDate || !endDate) {
//     return res.status(400).json({ message: 'Se requieren ambas fechas.' });
//   }

//   console.log('Fecha inicio: ', startDate), 
//   console.log('Fecha fin: ', endDate);
//   console.log('Codigo de producto: ',selectedProductCode);
//   console.log('Codigo de proveedor: ', selectedSupplierNit);
//   console.log('Factura: ',selectedInvoice);

//   try {

// let query = `
//   SELECT 
//     i.id AS codigo_ingreso, 
//     i.fecha AS fecha_ingreso,
//     i.cantidad AS cantidad_ingreso,
//     i.precio_unitario AS precio_unitario,
//     FORMAT(i.cantidad * i.precio_unitario, 2) AS total_ingreso,
//     pr.nit AS nit_proveedor, 
//     i.num_factura AS num_factura,
//     pr.nombre AS nombre_proveedor,
//     p.nombre AS nombre_producto,
//     s.id AS codigo_salida,
//     s.fecha AS fecha_salida,
//     sd.cantidad AS cantidad_detalle,
//     FORMAT(sd.cantidad * i.precio_unitario, 2) AS total,
//     u.username AS nombre_usuario,
//     CONCAT(
//       COALESCE(per.paterno, ''),
//       ' ',
//       COALESCE(per.materno, ''),
//       ' ',
//       COALESCE(per.nombres, '')
//     ) AS receptor_producto
//   FROM ingreso i
//   LEFT JOIN producto p ON i.id_producto = p.id
//   LEFT JOIN proveedor pr ON i.id_proveedor = pr.id
//   LEFT JOIN salida_detalle sd ON i.id = sd.id_ingreso
//   LEFT JOIN salida s ON sd.id_salida = s.id
//   LEFT JOIN personal per ON s.id_personal = per.id
//   LEFT JOIN users u ON i.user_id = u.id
//   WHERE i.fecha BETWEEN ? AND ?
// `;


//     const params = [startDate, new Date(new Date(endDate).getTime() + 86400000).toISOString()];
    
//     if (selectedProductCode && selectedProductCode !== 'TODOS') {
//         query += ' AND p.id = ?';
//         params.push(selectedProductCode);
//     }


//     if (selectedSupplierNit && selectedSupplierNit !== 'TODOS') {
//       query += ' AND pr.id = ?';
//       params.push(selectedSupplierNit);
//     }

//     if (selectedInvoice && selectedInvoice !== 'TODOS') {
//       query += ' AND i.num_factura = ?';
//       params.push(selectedInvoice);
//     }

//     // Finalmente, agregar la cláusula ORDER BY
//     query += ' ORDER BY i.id;';

//     const [resultados] = await db.query(query, params);
//     // console.log('Resultados crudos de la consulta:', resultados);
//     res.status(200).json(resultados);

//   } catch (error) {
//     console.error('Error al realizar la consulta de ingresos:', error);
//     res.status(500).json({ message: 'Error al realizar la consulta de ingresos.' });
//   }
// };

// module.exports = {getQueryInput};

// // controllers/queryController.js
// const db = require('../../db/db');

// const getQueryInput = async (req, res) => {
//   const { startDate, endDate, selectedProductCode, selectedSupplierNit, selectedInvoice } = req.body;

//   if (!startDate || !endDate) {
//     return res.status(400).json({ message: 'Se requieren ambas fechas.' });
//   }

//   try {
//     const query = `
//       SELECT 
//         i.id AS codigo_ingreso,
//         i.fecha AS fecha_ingreso,
//         i.cantidad AS cantidad_ingreso,
//         i.precio_unitario AS precio_unitario,
//         FORMAT(i.cantidad * i.precio_unitario, 2) AS total_ingreso,
//         pr.nit AS nit_proveedor,
//         i.num_factura AS num_factura,
//         pr.nombre AS nombre_proveedor,
//         s.id AS codigo_salida,
//         s.fecha AS fecha_salida,
//         sd.cantidad AS cantidad_detalle,
//         FORMAT(sd.cantidad * i.precio_unitario, 2) AS total,
//         u.username AS nombre_usuario,
//         CONCAT(
//           COALESCE(per.paterno, ''),
//           ' ',
//           COALESCE(per.materno, ''),
//           ' ',
//           COALESCE(per.nombres, '')
//         ) AS receptor_producto,
//         CONCAT(su.nombre_ciudad, ' - ', su.nombre_sucursal) AS sucursal,
//         -- suma acumulada de salidas por ingreso hasta la fila actual
//         ROUND(
//           i.cantidad - COALESCE(
//             SUM(sd.cantidad) OVER (
//               PARTITION BY i.id
//               ORDER BY s.fecha, s.id, sd.id
//               ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
//             ), 0
//           ), 2
//         ) AS saldo
//       FROM ingreso i
//       LEFT JOIN producto p ON i.id_producto = p.id
//       LEFT JOIN proveedor pr ON i.id_proveedor = pr.id
//       LEFT JOIN salida_detalle sd ON i.id = sd.id_ingreso
//       LEFT JOIN salida s ON sd.id_salida = s.id
//       LEFT JOIN personal per ON s.id_personal = per.id
//       LEFT JOIN users u ON i.user_id = u.id
//       LEFT JOIN sucursal su ON s.id_sucursal = su.id
//       WHERE i.fecha BETWEEN ? AND ?
//     `;

//     // params: endDate + 1 day as in tu implementación previa
//     const params = [
//       startDate,
//       new Date(new Date(endDate).getTime() + 86400000).toISOString()
//     ];

//     let finalQuery = query;

//     if (selectedProductCode && selectedProductCode !== 'TODOS') {
//       finalQuery += ' AND p.id = ?';
//       params.push(selectedProductCode);
//     }

//     if (selectedSupplierNit && selectedSupplierNit !== 'TODOS') {
//       finalQuery += ' AND pr.id = ?';
//       params.push(selectedSupplierNit);
//     }

//     if (selectedInvoice && selectedInvoice !== 'TODOS') {
//       finalQuery += ' AND i.num_factura = ?';
//       params.push(selectedInvoice);
//     }

//     // ordenar de forma que las filas detallen las salidas en orden temporal por ingreso
//     finalQuery += ' ORDER BY i.id, s.fecha, s.id, sd.id;';

//     const [resultados] = await db.query(finalQuery, params);
//     return res.status(200).json(resultados);

//   } catch (error) {
//     console.error('Error al realizar la consulta de ingresos:', error);
//     return res.status(500).json({ message: 'Error al realizar la consulta de ingresos.' });
//   }
// };

// module.exports = { getQueryInput };

// controllers/queryController.js
const db = require('../../db/db');

const getQueryInput = async (req, res) => {
  const { startDate, endDate, selectedProductCode, selectedSupplierNit, selectedInvoice } = req.body;

  if (!startDate || !endDate) {
    return res.status(400).json({ message: 'Se requieren ambas fechas.' });
  }

  try {
    let query = `
      SELECT 
        i.id AS codigo_ingreso,
        i.fecha AS fecha_ingreso,
        i.cantidad AS cantidad_ingreso,
        i.precio_unitario AS precio_unitario,
        FORMAT(i.cantidad * i.precio_unitario, 2) AS total_ingreso,
        COALESCE(i.observacion, '') AS observacion,            -- <-- ADICIONADO
        pr.nit AS nit_proveedor,
        i.num_factura AS num_factura,
        pr.nombre AS nombre_proveedor,
        p.nombre AS nombre_producto,   -- 👈 nombre del producto
        s.id AS codigo_salida,
        s.fecha AS fecha_salida,
        sd.cantidad AS cantidad_detalle,
        FORMAT(sd.cantidad * i.precio_unitario, 2) AS total,
        u.username AS nombre_usuario,
        CONCAT(
          COALESCE(per.paterno, ''),
          ' ',
          COALESCE(per.materno, ''),
          ' ',
          COALESCE(per.nombres, '')
        ) AS receptor_producto,
        CONCAT(su.nombre_ciudad, ' - ', su.nombre_sucursal) AS sucursal,
        ROUND(
          i.cantidad - COALESCE(
            SUM(sd.cantidad) OVER (
              PARTITION BY i.id
              ORDER BY s.fecha, s.id, sd.id
              ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
            ), 0
          ), 2
        ) AS saldo
      FROM ingreso i
      LEFT JOIN producto p ON i.id_producto = p.id
      LEFT JOIN proveedor pr ON i.id_proveedor = pr.id
      LEFT JOIN salida_detalle sd ON i.id = sd.id_ingreso
      LEFT JOIN salida s ON sd.id_salida = s.id
      LEFT JOIN personal per ON s.id_personal = per.id
      LEFT JOIN users u ON i.user_id = u.id
      LEFT JOIN sucursal su ON s.id_sucursal = su.id
      WHERE i.fecha BETWEEN ? AND ?
    `;

    const params = [
      startDate,
      new Date(new Date(endDate).getTime() + 86400000).toISOString()
    ];

    if (selectedProductCode && selectedProductCode !== 'TODOS') {
      query += ' AND p.id = ?';
      params.push(selectedProductCode);
    }

    if (selectedSupplierNit && selectedSupplierNit !== 'TODOS') {
      query += ' AND pr.id = ?';
      params.push(selectedSupplierNit);
    }

    if (selectedInvoice && selectedInvoice !== 'TODOS') {
      query += ' AND i.num_factura = ?';
      params.push(selectedInvoice);
    }

    query += ' ORDER BY i.id, s.fecha, s.id, sd.id;';

    const [resultados] = await db.query(query, params);

    // 👇 Debug opcional para confirmar producto
    // console.log(resultados.map(r => r.nombre_producto));

    res.status(200).json(resultados);

  } catch (error) {
    console.error('Error al realizar la consulta de ingresos:', error);
    res.status(500).json({ message: 'Error al realizar la consulta de ingresos.' });
  }
};

module.exports = { getQueryInput };
