// src/config/database.js
// Pool de conexões MySQL — reutiliza conexões para melhor performance

const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     Number(process.env.DB_PORT) || 3306,
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME     || 'desafio_tecnico',
  waitForConnections: true,
  connectionLimit:    10,       // máximo de conexões simultâneas no pool
  queueLimit:         0,        // 0 = sem limite de fila de espera
  timezone: 'local',
  decimalNumbers: true,         // retorna DECIMAL como number, não string
});

// Testa a conexão ao iniciar
pool.getConnection()
  .then(conn => {
    console.log('✅ Banco de dados conectado com sucesso.');
    conn.release();
  })
  .catch(err => {
    console.error('❌ Erro ao conectar no banco de dados:', err.message);
    process.exit(1); // encerra o processo se não conseguir conectar
  });

module.exports = pool;
