// src/modules/auth/auth.service.js
// Regras de negócio para autenticação

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const authRepository = require('./auth.repository');

/**
 * Realiza o login do usuário.
 * @param {string} email
 * @param {string} senha
 * @returns {{ token: string, usuario: object }}
 * @throws {Error} se credenciais inválidas
 */
const login = async (email, senha) => {
  const usuario = await authRepository.findByEmail(email);

  if (!usuario) {
    // Mensagem genérica para não revelar se o email existe
    const err = new Error('Email ou senha inválidos.');
    err.statusCode = 401;
    throw err;
  }

  const senhaValida = await bcrypt.compare(senha, usuario.SENHA_HASH);
  if (!senhaValida) {
    const err = new Error('Email ou senha inválidos.');
    err.statusCode = 401;
    throw err;
  }

  // Gera o JWT com os dados da empresa embutidos
  const payload = {
    usuarioId:          usuario.USUARIOID,
    codigoParaSistema:  usuario.CODIGOPARASISTEMA,
    nome:               usuario.NOME,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });

  return {
    token,
    usuario: {
      id:                usuario.USUARIOID,
      nome:              usuario.NOME,
      email:             usuario.EMAIL,
      codigoParaSistema: usuario.CODIGOPARASISTEMA,
    },
  };
};

module.exports = { login };
