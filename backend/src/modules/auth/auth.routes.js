// src/modules/auth/auth.routes.js
// Definição das rotas de autenticação

const { Router } = require('express');
const authController = require('./auth.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const Joi = require('joi');

const router = Router();

// Schema de validação do login
const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Informe um email válido.',
    'any.required': 'O campo email é obrigatório.',
  }),
  senha: Joi.string().min(6).required().messages({
    'string.min': 'A senha deve ter ao menos 6 caracteres.',
    'any.required': 'O campo senha é obrigatório.',
  }),
});

// POST /api/auth/login — público
router.post('/login', validate(loginSchema), authController.login);

// GET /api/auth/me — protegido (requer JWT válido)
router.get('/me', authMiddleware, authController.me);

module.exports = router;
