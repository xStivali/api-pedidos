// src/server.js
// Ponto de entrada da aplicação: carrega as variáveis de ambiente,
// testa a conexão com o banco e inicia o servidor HTTP.

require('dotenv').config(); // DEVE ser a primeira linha para carregar o .env

const app = require('./app');
const { testConnection } = require('./config/database');

const PORT = process.env.PORT || 3000;

// Função principal assíncrona para iniciar tudo em ordem
const startServer = async () => {
  // 1. Testa a conexão com o banco de dados
  await testConnection();

  // 2. Inicia o servidor HTTP
  app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`📋 Listar pedidos: http://localhost:${PORT}/order/list`);
    console.log(`📌 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  });
};

startServer();
