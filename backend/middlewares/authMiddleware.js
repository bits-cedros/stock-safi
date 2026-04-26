// middleware/authMiddleware.js
const jwt = require("jsonwebtoken");

require("dotenv").config();
// const SECRET = process.env.JWT_SECRET;

// const SECRET = "mi_clave_super_secreta"; // misma que en authRoutes

// Verifica si el token es válido
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  // console.log("📌 Authorization Header:", authHeader);
  const token = authHeader && authHeader.split(" ")[1];

  if (!token){
     console.log("⛔ No se envió token");
     return res.sendStatus(401);
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err){
      console.log("⛔ Error al verificar token:", err.message);
       return res.sendStatus(403);
    }   
    // console.log("✅ Token decodificado:", user);
    req.user = user; // { id, role }
    next();
  });
}

// Verifica si el usuario tiene uno de los roles permitidos
function authorizeRoles(roles = []) {
   return (req, res, next) => {
    // console.log("Ruta de la solicitud:", req.path);  // 👈 aquí
    // console.log("🔑 Rol en token:", req.user.role);  // 👈 aquí
    // console.log("✅ Roles permitidos:", roles);      // 👈 aquí
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "No tienes permisos suficientes" });
    }
    next();
  };
}

module.exports = { authenticateToken, authorizeRoles };
