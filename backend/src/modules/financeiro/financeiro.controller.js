// src/modules/financeiro/financeiro.controller.js
const financeiroService = require('./financeiro.service');
const { success } = require('../../utils/response');

const gerarTitulo = async (req, res, next) => {
  try {
    const { id } = req.params; // pedidoId
    const { codigoParaSistema } = req.user; // Vem do JWT
    
    const titulo = await financeiroService.gerarTitulo(id, codigoParaSistema);
    return success(res, titulo, 'Título gerado com sucesso', 201);
  } catch (error) {
    next(error);
  }
};

const marcarComoPago = async (req, res, next) => {
  try {
    const { id } = req.params; // tituloId
    const { codigoParaSistema } = req.user;
    
    const tituloAtualizado = await financeiroService.marcarComoPago(id, codigoParaSistema);
    return success(res, tituloAtualizado, 'Título marcado como pago', 200);
  } catch (error) {
    next(error);
  }
};

const buscarPorPedido = async (req, res, next) => {
  try {
    const { id } = req.params; // pedidoId
    const { codigoParaSistema } = req.user;

    const titulo = await financeiroService.buscarTituloPorPedido(id, codigoParaSistema);
    
    if (!titulo) {
      return success(res, null, 'Nenhum título encontrado para o pedido', 200);
    }
    
    return success(res, titulo, 'Título encontrado', 200);
  } catch (error) {
    next(error);
  }
};

const listarTitulos = async (req, res, next) => {
  try {
    const { codigoParaSistema } = req.user;
    const titulos = await financeiroService.listarTitulos(codigoParaSistema);

    return res.status(200).json({
      success: true,
      data: titulos
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  gerarTitulo,
  buscarPorPedido,
  marcarComoPago,
  listarTitulos
};
