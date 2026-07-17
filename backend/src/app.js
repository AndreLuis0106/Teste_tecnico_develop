// src/app.js
// Instância do Express — configuração de middlewares e rotas

require('dotenv').config();
const express = require('express');
const cors = require('cors');

const authRoutes    = require('./modules/auth/auth.routes');
const clientesRoutes = require('./modules/clientes/clientes.routes');
const produtosRoutes = require('./modules/produtos/produtos.routes');
const pedidosRoutes  = require('./modules/pedidos/pedidos.routes');
const financeiroRoutes = require('./modules/financeiro/financeiro.routes');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

// ─── Middlewares Globais ──────────────────────────────────────────────────────

app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json());           // parse de body JSON
app.use(express.urlencoded({ extended: true }));

// ─── Health Check ─────────────────────────────────────────────────────────────

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── Rotas da API ─────────────────────────────────────────────────────────────

app.use('/api/auth',     authRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/produtos', produtosRoutes);
app.use('/api/pedidos',  pedidosRoutes);
app.use('/api/financeiro', financeiroRoutes);

// ─── 404 para rotas desconhecidas ─────────────────────────────────────────────

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Rota não encontrada.' });
});

// ─── Handler Global de Erros (deve ser o último middleware) ───────────────────

app.use(errorMiddleware);

module.exports = app;
