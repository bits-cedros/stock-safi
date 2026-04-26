require('dotenv').config(); // ✅ carga variables del archivo .env

console.log(
  process.env.DB_HOST,
  process.env.DB_PORT,
  process.env.DB_USER,
  process.env.DB_PASSWORD
);