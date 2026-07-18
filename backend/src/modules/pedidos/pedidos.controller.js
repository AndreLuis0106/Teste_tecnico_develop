// src/modules/pedidos/pedidos.controller.js
// Recebe as requisições HTTP e delega ao service

const pedidosService = require('./pedidos.service');
const { success } = require('../../utils/response');

/** POST /api/pedidos */
const criarCabecalho = async (req, res, next) => {
  try {
    const empresa = req.user.codigoParaSistema;
    const { codCliente, data, observacao } = req.body;

    const pedido = await pedidosService.criarCabecalho({
      empresa,
      codCliente,
      data,
      observacao,
    });

    return success(res, pedido, 'Pedido criado com sucesso.', 201);
  } catch (err) {
    next(err);
  }
};

/** GET /api/pedidos/:id */
const buscarPedido = async (req, res, next) => {
  try {
    const empresa = req.user.codigoParaSistema;
    const pedidoId = Number(req.params.id);

    const pedido = await pedidosService.buscarPedido(pedidoId, empresa);
    return success(res, pedido);
  } catch (err) {
    next(err);
  }
};

/** POST /api/pedidos/:id/itens */
const adicionarItem = async (req, res, next) => {
  try {
    const empresa = req.user.codigoParaSistema;
    const pedidoId = Number(req.params.id);
    const { codProduto, quantidade } = req.body;

    const pedido = await pedidosService.adicionarItem({
      pedidoId,
      empresa,
      codProduto,
      quantidade,
    });

    return success(res, pedido, 'Item adicionado com sucesso.', 201);
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/pedidos/:id/itens/:itemId */
const removerItem = async (req, res, next) => {
  try {
    const empresa = req.user.codigoParaSistema;
    const pedidoId = Number(req.params.id);
    const itemId = Number(req.params.itemId);

    const pedido = await pedidosService.removerItem({ pedidoId, itemId, empresa });
    return success(res, pedido, 'Item removido com sucesso.');
  } catch (err) {
    next(err);
  }
};

/** POST /api/pedidos/:id/finalizar */
const finalizarPedido = async (req, res, next) => {
  try {
    const empresa = req.user.codigoParaSistema;
    const pedidoId = Number(req.params.id);

    const pedido = await pedidosService.finalizarPedido(pedidoId, empresa);
    return success(res, pedido, 'Pedido finalizado com sucesso.');
  } catch (err) {
    next(err);
  }
};

/** GET /api/pedidos */
const listarPedidos = async (req, res, next) => {
  try {
    const empresa = req.user.codigoParaSistema;
    const pedidos = await pedidosService.listarPedidos(empresa);
    return success(res, pedidos);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  criarCabecalho,
  buscarPedido,
  adicionarItem,
  removerItem,
  finalizarPedido,
  listarPedidos,
};
