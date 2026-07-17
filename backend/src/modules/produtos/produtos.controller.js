// src/modules/produtos/produtos.controller.js
const produtosService = require('./produtos.service');
const { success } = require('../../utils/response');

/** GET /api/produtos */
const listar = async (req, res, next) => {
  try {
    const empresa = req.user.codigoParaSistema;
    const produtos = await produtosService.listar(empresa);
    return success(res, produtos);
  } catch (err) {
    next(err);
  }
};

module.exports = { listar };
