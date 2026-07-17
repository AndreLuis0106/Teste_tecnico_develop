// src/modules/clientes/clientes.service.js
const clientesRepository = require('./clientes.repository');

const listar = async (empresa) => {
  return clientesRepository.findAll(empresa);
};

module.exports = { listar };
