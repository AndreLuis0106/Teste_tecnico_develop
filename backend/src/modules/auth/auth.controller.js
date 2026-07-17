// src/modules/auth/auth.controller.js
// Recebe a requisição HTTP e orquestra o service

const authService = require('./auth.service');
const { success } = require('../../utils/response');

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, senha } = req.body;
    const resultado = await authService.login(email, senha);
    return success(res, resultado, 'Login realizado com sucesso.');
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Retorna os dados do usuário logado (extraídos do JWT pelo middleware)
 */
const me = (req, res) => {
  return success(res, req.user, 'Dados do usuário autenticado.');
};

module.exports = { login, me };
