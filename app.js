// src/app.js
// Configuração principal do Express: middlewares globais e registro de rotas.
// Separado do server.js para facilitar testes no futuro.

const express = require('express');
const app = express();

// ─────────────────────────────────────────────────
// MIDDLEWARES GLOBAIS
// ─────────────────────────────────────────────────

// Permite que a API receba e envie JSON no body das requisições
app.use(express.json());

// ─────────────────────────────────────────────────
// ROTAS
// ─────────────────────────────────────────────────

// Todas as rotas de pedido começam com /order
const orderRoutes = require('./modules/orderRoutes');
app.use('/order', orderRoutes); 

// ─────────────────────────────────────────────────
// ROTA RAIZ (health check)
// ─────────────────────────────────────────────────
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'API de Pedidos está rodando!',
    endpoints: {
      criarPedido: 'POST /order',
      buscarPedido: 'GET /order/:orderId',
      listarPedidos: 'GET /order/list',
      atualizarPedido: 'PUT /order/:orderId',
      deletarPedido: 'DELETE /order/:orderId'
    }
  });
});

// ─────────────────────────────────────────────────
// MIDDLEWARE PARA ROTAS NÃO ENCONTRADAS (404)
// ─────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Rota não encontrada: ${req.method} ${req.originalUrl}`
  });
});

// ─────────────────────────────────────────────────
// MIDDLEWARE GLOBAL DE ERROS (500)
// Captura erros não tratados em qualquer rota
// ─────────────────────────────────────────────────
app.use((error, req, res, next) => {
  console.error('Erro não tratado:', error);
  res.status(500).json({
    success: false,
    message: 'Ocorreu um erro interno no servidor'
  });
});

module.exports = app;
