const mysql = require("mysql2/promise");

// Crear conexión a la base de datos
const pool = mysql.createPool({
  host: "localhost",
  port:3307,
  user: "root",
  password: "Bits_Mariadb",
  database: "safi_stock_bits",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit:0
});

module.exports = pool;
