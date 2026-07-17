// src/modules/produtos/produtos.service.js
const produtosRepository = require('./produtos.repository');

const listar = async (empresa) => {
  return produtosRepository.findAll(empresa);
};

module.exports = { listar };
