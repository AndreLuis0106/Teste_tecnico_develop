// src/server.js
// Ponto de entrada — inicia o servidor HTTP

const app = require('./app');

// A importação do banco já testa a conexão ao iniciar
require('./config/database');

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/health`);
  console.log(`📦 Ambiente: ${process.env.NODE_ENV || 'development'}`);
});
