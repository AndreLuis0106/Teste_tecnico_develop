// src/modules/financeiro/financeiro.controller.js
const financeiroService = require('./financeiro.service');
const { successResponse } = require('../../utils/response');

const gerarTitulo = async (req, res, next) => {
  try {
    const { id } = req.params; // pedidoId
    const { codigoParaSistema } = req.usuario; // Vem do JWT
    
    const titulo = await financeiroService.gerarTitulo(id, codigoParaSistema);
    return successResponse(res, 201, 'Título gerado com sucesso', titulo);
  } catch (error) {
    next(error);
  }
};

const marcarComoPago = async (req, res, next) => {
  try {
    const { id } = req.params; // tituloId
    const { codigoParaSistema } = req.usuario;
    
    const tituloAtualizado = await financeiroService.marcarComoPago(id, codigoParaSistema);
    return successResponse(res, 200, 'Título marcado como pago', tituloAtualizado);
  } catch (error) {
    next(error);
  }
};

const buscarPorPedido = async (req, res, next) => {
  try {
    const { id } = req.params; // pedidoId
    const { codigoParaSistema } = req.usuario;

    const titulo = await financeiroService.buscarTituloPorPedido(id, codigoParaSistema);
    
    if (!titulo) {
      return successResponse(res, 200, 'Nenhum título encontrado para o pedido', null);
    }
    
    return successResponse(res, 200, 'Título encontrado', titulo);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  gerarTitulo,
  marcarComoPago,
  buscarPorPedido
};
