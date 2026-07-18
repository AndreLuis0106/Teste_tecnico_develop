// src/modules/pedidos/pedidos.repository.js
// Todas as queries SQL do módulo de pedidos

const db = require('../../config/database');

/**
 * Cria o cabeçalho do pedido
 */
const create = async ({ empresa, codCliente, data, observacao }) => {
  const [result] = await db.execute(
    `INSERT INTO pedido (CODIGOPARASISTEMA, CODCLIENTE, DATA, STATUS, OBSERVACAO)
     VALUES (?, ?, ?, 'ABERTO', ?)`,
    [empresa, codCliente, data, observacao || null]
  );
  return result.insertId;
};

/**
 * Busca pedido pelo ID com seus itens, garantindo que pertence à empresa
 */
const findById = async (pedidoId, empresa) => {
  const [pedidos] = await db.execute(
    `SELECT p.PEDIDOID, p.CODIGOPARASISTEMA, p.CODCLIENTE, p.DATA, p.STATUS,
            p.OBSERVACAO, p.CRIADOEM,
            c.NOME AS CLIENTE_NOME, c.BLOQUEADO AS CLIENTE_BLOQUEADO
       FROM pedido p
       JOIN cliente c ON c.CLIENTEID = p.CODCLIENTE
      WHERE p.PEDIDOID = ? AND p.CODIGOPARASISTEMA = ?`,
    [pedidoId, empresa]
  );

  if (!pedidos[0]) return null;

  const [itens] = await db.execute(
    `SELECT pi.ITEMID, pi.CODPRODUTO, pi.QUANTIDADE, pi.VALORUNITARIO, pi.TOTAL,
            pr.DESCRICAO AS PRODUTO_DESCRICAO
       FROM pedido_item pi
       JOIN produto pr ON pr.PRODUTOID = pi.CODPRODUTO
      WHERE pi.PEDIDOID = ?`,
    [pedidoId]
  );

  return { ...pedidos[0], itens };
};

/**
 * Busca apenas o pedido (sem itens) — usado para validações rápidas
 * Usa SELECT FOR UPDATE dentro de uma transação para evitar race conditions
 */
const findByIdForUpdate = async (pedidoId, empresa, conn) => {
  const [rows] = await conn.execute(
    `SELECT PEDIDOID, STATUS, CODIGOPARASISTEMA
       FROM pedido
      WHERE PEDIDOID = ? AND CODIGOPARASISTEMA = ?
        FOR UPDATE`,
    [pedidoId, empresa]
  );
  return rows[0] || null;
};

/**
 * Adiciona um item ao pedido
 */
const addItem = async ({ pedidoId, codProduto, quantidade, valorUnitario, total }, conn = db) => {
  const [result] = await conn.execute(
    `INSERT INTO pedido_item (PEDIDOID, CODPRODUTO, QUANTIDADE, VALORUNITARIO, TOTAL)
     VALUES (?, ?, ?, ?, ?)`,
    [pedidoId, codProduto, quantidade, valorUnitario, total]
  );
  return result.insertId;
};

/**
 * Remove um item do pedido
 */
const removeItem = async (itemId, pedidoId, conn = db) => {
  const [result] = await conn.execute(
    'DELETE FROM pedido_item WHERE ITEMID = ? AND PEDIDOID = ?',
    [itemId, pedidoId]
  );
  return result.affectedRows > 0;
};

/**
 * Conta quantos itens um pedido possui
 */
const countItens = async (pedidoId, conn) => {
  const executor = conn || db;
  const [rows] = await executor.execute(
    'SELECT COUNT(*) AS total FROM pedido_item WHERE PEDIDOID = ?',
    [pedidoId]
  );
  return rows[0].total;
};

/**
 * Busca todos os itens de um pedido (com lock) dentro de uma transação
 */
const findItensByPedidoId = async (pedidoId, conn) => {
  const [rows] = await conn.execute(
    'SELECT ITEMID, CODPRODUTO, QUANTIDADE, TOTAL FROM pedido_item WHERE PEDIDOID = ? FOR UPDATE',
    [pedidoId]
  );
  return rows;
};

/**
 * Atualiza o status do pedido
 */
const updateStatus = async (pedidoId, status, conn) => {
  await conn.execute(
    'UPDATE pedido SET STATUS = ? WHERE PEDIDOID = ?',
    [status, pedidoId]
  );
};

/**
 * Busca todos os pedidos de uma empresa
 */
const findAll = async (empresa) => {
  const [rows] = await db.execute(
    `SELECT p.PEDIDOID, p.CODIGOPARASISTEMA, p.CODCLIENTE, p.DATA, p.STATUS,
            p.OBSERVACAO, p.CRIADOEM,
            c.NOME AS CLIENTE_NOME,
            (SELECT IFNULL(SUM(TOTAL), 0) FROM pedido_item WHERE PEDIDOID = p.PEDIDOID) as VALOR_TOTAL
       FROM pedido p
       JOIN cliente c ON c.CLIENTEID = p.CODCLIENTE
      WHERE p.CODIGOPARASISTEMA = ?
      ORDER BY p.CRIADOEM DESC`,
    [empresa]
  );
  return rows;
};

module.exports = {
  create,
  findById,
  findByIdForUpdate,
  addItem,
  removeItem,
  countItens,
  findItensByPedidoId,
  updateStatus,
  findAll,
};
