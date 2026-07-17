// src/modules/clientes/clientes.repository.js
// Queries SQL para a tabela cliente

const db = require('../../config/database');

/**
 * Lista todos os clientes de uma empresa
 * @param {string} empresa - CODIGOPARASISTEMA extraído do JWT
 */
const findAll = async (empresa) => {
  const [rows] = await db.execute(
    `SELECT CLIENTEID, NOME, BLOQUEADO
       FROM cliente
      WHERE CODIGOPARASISTEMA = ?
      ORDER BY NOME`,
    [empresa]
  );
  return rows;
};

/**
 * Busca um cliente pelo ID, garantindo que pertence à empresa
 * @param {number} clienteId
 * @param {string} empresa
 */
const findById = async (clienteId, empresa) => {
  const [rows] = await db.execute(
    `SELECT CLIENTEID, NOME, BLOQUEADO
       FROM cliente
      WHERE CLIENTEID = ? AND CODIGOPARASISTEMA = ?`,
    [clienteId, empresa]
  );
  return rows[0] || null;
};

module.exports = { findAll, findById };
