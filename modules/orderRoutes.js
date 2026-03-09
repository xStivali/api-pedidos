// src/routes/orderRoutes.js
// Define todas as rotas da API e associa cada uma ao seu controller.
// Também aplica os middlewares de validação nas rotas que recebem dados.

const express = require('express');
const router = express.Router();

const orderController = require('./orderController');
const { orderValidationRules, handleValidationErrors } = require('./validateOrder');

// ─────────────────────────────────────────────────
// IMPORTANTE: A rota /list deve vir ANTES de /:orderId
// Se vier depois, o Express vai interpretar "list" como um orderId!
// ─────────────────────────────────────────────────

/**
 * GET /order/list
 * Lista todos os pedidos
 */
router.get('/list', orderController.listAllOrders);

/**
 * POST /order
 * Cria um novo pedido
 * Passa pelos middlewares de validação antes de chegar ao controller
 */
router.post('/', orderValidationRules, handleValidationErrors, orderController.createOrder);

/**
 * GET /order/:orderId
 * Busca um pedido pelo ID
 */
router.get('/:orderId', orderController.getOrderById);

/**
 * PUT /order/:orderId
 * Atualiza um pedido pelo ID
 * Também valida os dados do body
 */
router.put('/:orderId', orderValidationRules, handleValidationErrors, orderController.updateOrder);

/**
 * DELETE /order/:orderId
 * Deleta um pedido pelo ID
 */
router.delete('/:orderId', orderController.deleteOrder);

module.exports = router;
