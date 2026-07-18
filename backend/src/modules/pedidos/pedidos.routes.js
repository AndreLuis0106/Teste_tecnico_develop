// src/modules/pedidos/pedidos.routes.js
const { Router } = require('express');
const pedidosController = require('./pedidos.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const Joi = require('joi');

const router = Router();

// Todas as rotas exigem autenticação
router.use(authMiddleware);

// Schemas de validação
const criarCabecalhoSchema = Joi.object({
  codCliente:  Joi.number().integer().positive().required().messages({
    'any.required': 'O campo codCliente é obrigatório.',
    'number.base':  'codCliente deve ser um número.',
  }),
  data: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).custom((value, helpers) => {
    const dataSelecionada = new Date(value);
    const dataAtual = new Date();
    dataAtual.setUTCHours(0,0,0,0);
    if (dataSelecionada > dataAtual) {
      return helpers.message('A data do pedido não pode ser no futuro.');
    }
    return value;
  }).required().messages({
    'any.required':   'O campo data é obrigatório.',
    'string.pattern.base': 'A data deve estar no formato AAAA-MM-DD.',
  }),
  observacao: Joi.string().max(500).optional().allow('', null),
});

const adicionarItemSchema = Joi.object({
  codProduto: Joi.number().integer().positive().required().messages({
    'any.required': 'O campo codProduto é obrigatório.',
  }),
  quantidade: Joi.number().integer().min(1).required().messages({
    'any.required': 'O campo quantidade é obrigatório.',
    'number.min':   'A quantidade deve ser ao menos 1.',
  }),
  // valorUnitario e total NÃO são aceitos — calculados no backend
});

// Rotas
router.get('/',                           pedidosController.listarPedidos);
router.post('/',                          validate(criarCabecalhoSchema), pedidosController.criarCabecalho);
router.get('/:id',                        pedidosController.buscarPedido);
router.post('/:id/itens',                 validate(adicionarItemSchema),  pedidosController.adicionarItem);
router.delete('/:id/itens/:itemId',       pedidosController.removerItem);
router.post('/:id/finalizar',             pedidosController.finalizarPedido);

module.exports = router;
