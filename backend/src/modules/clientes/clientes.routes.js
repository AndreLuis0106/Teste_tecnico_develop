// src/modules/clientes/clientes.routes.js
const { Router } = require('express');
const clientesController = require('./clientes.controller');
const authMiddleware = require('../../middlewares/auth.middleware');

const router = Router();

// Todas as rotas de clientes exigem autenticação
router.use(authMiddleware);

router.get('/', clientesController.listar);

module.exports = router;
