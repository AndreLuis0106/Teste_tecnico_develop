// src/middlewares/auth.middleware.js
// Verifica o JWT em rotas protegidas e injeta req.user

const jwt = require('jsonwebtoken');
const { unauthorized } = require('../utils/response');

/**
 * Middleware de autenticação JWT.
 * Extrai o token do header Authorization: Bearer <token>
 * Injeta o payload decodificado em req.user
 */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return unauthorized(res, 'Token de autenticação não fornecido.');
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // decoded contém: { usuarioId, codigoParaSistema, nome, iat, exp }
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return unauthorized(res, 'Sessão expirada. Faça login novamente.');
    }
    return unauthorized(res, 'Token inválido.');
  }
};

module.exports = authMiddleware;
