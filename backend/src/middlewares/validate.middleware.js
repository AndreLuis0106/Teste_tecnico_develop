// src/middlewares/validate.middleware.js
// Fábrica de middlewares de validação usando Joi

const { error: errorResponse } = require('../utils/response');

/**
 * Retorna um middleware Express que valida req.body com o schema Joi fornecido.
 * @param {import('joi').ObjectSchema} schema - schema Joi
 */
const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, {
    abortEarly: false,   // retorna todos os erros, não apenas o primeiro
    stripUnknown: true,  // remove campos não declarados no schema
  });

  if (error) {
    const messages = error.details.map(d => d.message);
    return errorResponse(res, 'Dados inválidos.', 400, messages);
  }

  next();
};

module.exports = validate;
