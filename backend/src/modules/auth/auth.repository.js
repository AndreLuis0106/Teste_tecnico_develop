// src/modules/auth/auth.repository.js
// Acesso ao banco para operações de autenticação

const db = require('../../config/database');

/**
 * Busca um usuário pelo email
 * @param {string} email
 */
const findByEmail = async (email) => {
  const [rows] = await db.execute(
    'SELECT USUARIOID, CODIGOPARASISTEMA, NOME, EMAIL, SENHA_HASH FROM usuario WHERE EMAIL = ?',
    [email]
  );
  return rows[0] || null;
};

module.exports = { findByEmail };
