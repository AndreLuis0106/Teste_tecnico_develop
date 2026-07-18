// src/middlewares/error.middleware.js
// Handler centralizado de erros — captura qualquer erro não tratado

/**
 * Middleware de tratamento de erros global.
 * Deve ser registrado DEPOIS de todas as rotas no app.js.
 * Erros são passados via next(err) nos controllers/services.
 */
const errorMiddleware = (err, req, res, next) => {
  // Log do erro (em produção usar um logger como Winston/Pino)
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);
  
  try {
    const fs = require('fs');
    const path = require('path');
    const logMsg = `[${new Date().toISOString()}] [ERROR] ${req.method} ${req.path}: ${err.message}\n${err.stack}\n\n`;
    fs.appendFileSync(path.join(__dirname, '../../error.log'), logMsg);
  } catch(e) {}

  if (process.env.NODE_ENV === 'development') {
    console.error(err.stack);
  }

  // Erros de validação do Joi
  if (err.isJoi) {
    return res.status(400).json({
      success: false,
      message: 'Dados inválidos.',
      errors: err.details.map(d => d.message),
    });
  }

  // Erros do MySQL
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'Registro duplicado.',
    });
  }

  // Erro genérico (500)
  const statusCode = err.statusCode || 500;
  const message = statusCode === 500
    ? 'Erro interno do servidor. Tente novamente mais tarde.'
    : err.message;

  return res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorMiddleware;
