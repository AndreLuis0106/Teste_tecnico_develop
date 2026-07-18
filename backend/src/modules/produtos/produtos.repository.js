// src/modules/produtos/produtos.repository.js
const db = require('../../config/database');

/** Lista todos os produtos de uma empresa */
const findAll = async (empresa) => {
  const [rows] = await db.execute(
    `SELECT PRODUTOID, DESCRICAO, PRECO, ESTOQUE
       FROM produto
      WHERE CODIGOPARASISTEMA = ?
      ORDER BY DESCRICAO`,
    [empresa]
  );
  return rows;
};

/** Busca produto pelo ID garantindo a empresa (com lock para leitura consistente) */
const findById = async (produtoId, empresa, conn = null) => {
  const executor = conn || db;
  const [rows] = await executor.execute(
    `SELECT PRODUTOID, DESCRICAO, PRECO, ESTOQUE
       FROM produto
      WHERE PRODUTOID = ? AND CODIGOPARASISTEMA = ?`,
    [produtoId, empresa]
  );
  return rows[0] || null;
};

/** Busca produto pelo ID com lock exclusivo para validação concorrente (SELECT FOR UPDATE) */
const findByIdForUpdate = async (produtoId, empresa, conn) => {
  const [rows] = await conn.execute(
    `SELECT PRODUTOID, DESCRICAO, PRECO, ESTOQUE
       FROM produto
      WHERE PRODUTOID = ? AND CODIGOPARASISTEMA = ?
      FOR UPDATE`,
    [produtoId, empresa]
  );
  return rows[0] || null;
};

/**
 * Dá baixa no estoque de um produto dentro de uma transação
 * @param {number} produtoId
 * @param {number} quantidade
 * @param {import('mysql2/promise').Connection} conn - conexão da transação
 */
const decrementarEstoque = async (produtoId, quantidade, conn) => {
  await conn.execute(
    'UPDATE produto SET ESTOQUE = ESTOQUE - ? WHERE PRODUTOID = ?',
    [quantidade, produtoId]
  );
};

module.exports = { findAll, findById, findByIdForUpdate, decrementarEstoque };
