// src/modules/produtos/produtos.routes.js
const { Router } = require('express');
const produtosController = require('./produtos.controller');
const authMiddleware = require('../../middlewares/auth.middleware');

const router = Router();

router.use(authMiddleware);
router.get('/', produtosController.listar);

module.exports = router;
