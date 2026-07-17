// src/utils/response.js
// Respostas HTTP padronizadas para toda a API

/**
 * Resposta de sucesso
 * @param {import('express').Response} res
 * @param {*} data - dados a retornar
 * @param {string} [message] - mensagem opcional
 * @param {number} [statusCode=200]
 */
const success = (res, data, message = 'Operação realizada com sucesso.', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

/**
 * Resposta de erro
 * @param {import('express').Response} res
 * @param {string} message - mensagem de erro
 * @param {number} [statusCode=400]
 * @param {*} [errors] - detalhes adicionais do erro (validação, etc.)
 */
const error = (res, message, statusCode = 400, errors = null) => {
  const body = { success: false, message };
  if (errors) body.errors = errors;
  return res.status(statusCode).json(body);
};

/**
 * 404 - Recurso não encontrado
 */
const notFound = (res, message = 'Recurso não encontrado.') => {
  return error(res, message, 404);
};

/**
 * 401 - Não autorizado
 */
const unauthorized = (res, message = 'Não autorizado. Faça login para continuar.') => {
  return error(res, message, 401);
};

/**
 * 403 - Proibido
 */
const forbidden = (res, message = 'Acesso negado.') => {
  return error(res, message, 403);
};

/**
 * 409 - Conflito (ex: recurso já existe)
 */
const conflict = (res, message) => {
  return error(res, message, 409);
};

/**
 * 422 - Entidade não processável (regras de negócio violadas)
 */
const unprocessable = (res, message) => {
  return error(res, message, 422);
};

module.exports = { success, error, notFound, unauthorized, forbidden, conflict, unprocessable };
