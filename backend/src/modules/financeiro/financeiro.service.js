// src/modules/financeiro/financeiro.service.js
const db = require('../../config/database');
const financeiroRepository = require('./financeiro.repository');
const pedidosRepository = require('../pedidos/pedidos.repository');

/**
 * Gera um título a receber a partir de um pedido finalizado
 */
const gerarTitulo = async (pedidoId, empresa) => {
  // Transação para evitar concorrência (duplo clique gerando dois títulos)
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // Bloqueia o pedido durante a verificação (para que outra chamada não leia ao mesmo tempo)
    const pedido = await pedidosRepository.findByIdForUpdate(pedidoId, empresa, conn);

    if (!pedido) {
      const err = new Error('Pedido não encontrado.');
      err.statusCode = 404;
      throw err;
    }

    if (pedido.STATUS !== 'FINALIZADO') {
      const err = new Error('Só é permitido gerar título para pedidos FINALIZADOS.');
      err.statusCode = 422;
      throw err;
    }

    // Verifica se já existe um título
    const tituloExistente = await financeiroRepository.findByPedidoId(pedidoId, empresa, conn);

    if (tituloExistente) {
      const err = new Error('Já existe um título gerado para este pedido.');
      err.statusCode = 422;
      throw err;
    }

    // Calcula o valor total do pedido
    const itens = await pedidosRepository.findItensByPedidoId(pedidoId, conn);
    const valorTotal = itens.reduce((acc, item) => acc + Number(item.TOTAL), 0);

    // Cria o título
    const tituloId = await financeiroRepository.createTitulo({
      empresa,
      pedidoId,
      valor: valorTotal,
      status: 'ABERTO'
    }, conn);

    await conn.commit();
    return { TITULOID: tituloId, PEDIDOID: pedidoId, VALOR: valorTotal, STATUS: 'ABERTO' };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

/**
 * Marca um título como pago
 */
const marcarComoPago = async (tituloId, empresa) => {
  const conn = await db.getConnection();

  try {
    await conn.beginTransaction();

    // Lock no título
    const titulo = await financeiroRepository.findByIdForUpdate(tituloId, empresa, conn);

    if (!titulo) {
      const err = new Error('Título não encontrado.');
      err.statusCode = 404;
      throw err;
    }

    if (titulo.STATUS === 'PAGO') {
      const err = new Error('Este título já foi pago.');
      err.statusCode = 422;
      throw err;
    }

    await financeiroRepository.updateStatusToPago(tituloId, conn);

    const tituloAtualizado = await financeiroRepository.findByIdForUpdate(tituloId, empresa, conn);

    await conn.commit();
    return tituloAtualizado;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

/**
 * Busca título por pedido
 */
const buscarTituloPorPedido = async (pedidoId, empresa) => {
  const titulo = await financeiroRepository.findByPedidoId(pedidoId, empresa);
  return titulo; // Pode ser null
};

/**
 * Lista todos os títulos de uma empresa
 */
const listarTitulos = async (empresa) => {
  return await financeiroRepository.findAllByEmpresa(empresa);
};

module.exports = {
  gerarTitulo,
  marcarComoPago,
  buscarTituloPorPedido,
  listarTitulos
};
