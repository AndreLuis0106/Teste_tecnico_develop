// src/modules/financeiro/financeiro.routes.js
const express = require('express');
const router = express.Router();
const financeiroController = require('./financeiro.controller');
const authMiddleware = require('../../middlewares/auth.middleware');

router.use(authMiddleware);

// POST /api/financeiro/pedidos/:id/titulo -> Gerar título a partir do pedido
router.post('/pedidos/:id/titulo', financeiroController.gerarTitulo);

// GET /api/financeiro/pedidos/:id/titulo -> Buscar título de um pedido
router.get('/pedidos/:id/titulo', financeiroController.buscarPorPedido);

// POST /api/financeiro/titulos/:id/pagar -> Marcar título como pago
router.post('/titulos/:id/pagar', financeiroController.marcarComoPago);

// GET /api/financeiro/titulos -> Listar todos os títulos
router.get('/titulos', financeiroController.listarTitulos);

module.exports = router;
