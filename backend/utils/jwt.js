// Manejo de JWT para autenticación
const jwt = require('jsonwebtoken');
const secretKey = 'your-secret-key';

exports.generateToken = (user) => {
  return jwt.sign({ username: user.username, role: user.role }, secretKey, { expiresIn: '1h' });
};

exports.verifyToken = (token) => {
  return jwt.verify(token, secretKey);
};

