// src/modules/clientes/clientes.controller.js
const clientesService = require('./clientes.service');
const { success } = require('../../utils/response');

/** GET /api/clientes */
const listar = async (req, res, next) => {
  try {
    const empresa = req.user.codigoParaSistema;
    const clientes = await clientesService.listar(empresa);
    return success(res, clientes);
  } catch (err) {
    next(err);
  }
};

module.exports = { listar };
