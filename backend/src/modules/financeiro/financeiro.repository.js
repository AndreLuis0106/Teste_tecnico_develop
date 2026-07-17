// src/modules/financeiro/financeiro.repository.js
const db = require('../../config/database');

/**
 * Busca um título a receber pelo pedidoId
 */
const findByPedidoId = async (pedidoId, empresa, conn = db) => {
  const [rows] = await conn.execute(
    'SELECT * FROM titulo_receber WHERE PEDIDOID = ? AND CODIGOPARASISTEMA = ?',
    [pedidoId, empresa]
  );
  return rows[0] || null;
};

/**
 * Cria um título a receber
 */
const createTitulo = async ({ empresa, pedidoId, valor, status }, conn = db) => {
  const [result] = await conn.execute(
    `INSERT INTO titulo_receber (CODIGOPARASISTEMA, PEDIDOID, VALOR, STATUS, DATAGERACAO)
     VALUES (?, ?, ?, ?, NOW())`,
    [empresa, pedidoId, valor, status]
  );
  return result.insertId; // TITULOID
};

/**
 * Busca um título pelo ID (para For Update)
 */
const findByIdForUpdate = async (tituloId, empresa, conn) => {
  const [rows] = await conn.execute(
    'SELECT * FROM titulo_receber WHERE TITULOID = ? AND CODIGOPARASISTEMA = ? FOR UPDATE',
    [tituloId, empresa]
  );
  return rows[0] || null;
};

/**
 * Atualiza o status do título para pago
 */
const updateStatusToPago = async (tituloId, conn = db) => {
  await conn.execute(
    'UPDATE titulo_receber SET STATUS = ?, DATAPAGAMENTO = NOW() WHERE TITULOID = ?',
    ['PAGO', tituloId]
  );
};

module.exports = {
  findByPedidoId,
  createTitulo,
  findByIdForUpdate,
  updateStatusToPago,
};
