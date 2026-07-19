// src/modules/financeiro/financeiro.repository.js
const db = require('../../config/database');

/**
 * Busca um título a receber pelo pedidoId
 */
const findByPedidoId = async (pedidoId, empresa, conn = db) => {
  const [rows] = await conn.execute(
    `SELECT TITULOID, CODIGOPARASISTEMA, PEDIDOID, VALOR, STATUS, DATAGERACAO, DATAPAGAMENTO
     FROM titulo_receber
     WHERE PEDIDOID = ? AND CODIGOPARASISTEMA = ?`,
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
    `SELECT TITULOID, CODIGOPARASISTEMA, PEDIDOID, VALOR, STATUS, DATAGERACAO, DATAPAGAMENTO
     FROM titulo_receber
     WHERE TITULOID = ? AND CODIGOPARASISTEMA = ? FOR UPDATE`,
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

/**
 * Busca títulos pagos de uma empresa
 */
const findAllByEmpresa = async (empresa, conn = db) => {
  const [rows] = await conn.execute(
    `SELECT t.*, p.CODCLIENTE, c.NOME as CLIENTE_NOME 
     FROM titulo_receber t
     JOIN pedido p ON t.PEDIDOID = p.PEDIDOID
     JOIN cliente c ON p.CODCLIENTE = c.CLIENTEID
     WHERE t.CODIGOPARASISTEMA = ?
     ORDER BY t.DATAGERACAO DESC`,
    [empresa]
  );
  return rows;
};

module.exports = {
  findByPedidoId,
  createTitulo,
  findByIdForUpdate,
  updateStatusToPago,
  findAllByEmpresa,
};
