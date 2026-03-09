// src/controllers/orderController.js
// Camada de controle: recebe as requisições HTTP, chama o service adequado,
// e retorna a resposta HTTP com o status correto.
// O controller NÃO faz lógica de negócio nem acessa o banco diretamente.

const orderService = require('./orderService');

/**
 * POST /order
 * Cria um novo pedido.
 * Retorna 201 (Created) em caso de sucesso.
 */
const createOrder = async (req, res) => {
  try {
    const newOrder = await orderService.createOrder(req.body);

    return res.status(201).json({
      success: true,
      message: 'Pedido criado com sucesso',
      data: newOrder
    });

  } catch (error) {
    // Erro de entrada duplicada (orderId já existe no banco)
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: `Já existe um pedido com o número: ${req.body.numeroPedido}`
      });
    }

    console.error('Erro ao criar pedido:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Erro interno ao criar o pedido'
    });
  }
};

/**
 * GET /order/:orderId
 * Busca um pedido específico pelo ID passado na URL.
 * Retorna 200 se encontrado, 404 se não existir.
 */
const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params; // Pega o parâmetro da URL

    const order = await orderService.getOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Pedido com ID "${orderId}" não encontrado`
      });
    }

    return res.status(200).json({
      success: true,
      data: order
    });

  } catch (error) {
    console.error('Erro ao buscar pedido:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Erro interno ao buscar o pedido'
    });
  }
};

/**
 * GET /order/list
 * Lista todos os pedidos cadastrados.
 * Retorna 200 com array (pode ser vazio se não houver pedidos).
 */
const listAllOrders = async (req, res) => {
  try {
    const orders = await orderService.listAllOrders();

    return res.status(200).json({
      success: true,
      total: orders.length,
      data: orders
    });

  } catch (error) {
    console.error('Erro ao listar pedidos:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Erro interno ao listar os pedidos'
    });
  }
};

/**
 * PUT /order/:orderId
 * Atualiza um pedido existente.
 * Retorna 200 se atualizado, 404 se não encontrado.
 */
const updateOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const updatedOrder = await orderService.updateOrder(orderId, req.body);

    if (!updatedOrder) {
      return res.status(404).json({
        success: false,
        message: `Pedido com ID "${orderId}" não encontrado para atualização`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Pedido atualizado com sucesso',
      data: updatedOrder
    });

  } catch (error) {
    console.error('Erro ao atualizar pedido:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Erro interno ao atualizar o pedido'
    });
  }
};

/**
 * DELETE /order/:orderId
 * Remove um pedido do banco de dados.
 * Retorna 200 se deletado, 404 se não encontrado.
 */
const deleteOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    const deleted = await orderService.deleteOrder(orderId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: `Pedido com ID "${orderId}" não encontrado para exclusão`
      });
    }

    return res.status(200).json({
      success: true,
      message: `Pedido "${orderId}" deletado com sucesso`
    });

  } catch (error) {
    console.error('Erro ao deletar pedido:', error.message);
    return res.status(500).json({
      success: false,
      message: 'Erro interno ao deletar o pedido'
    });
  }
};

module.exports = {
  createOrder,
  getOrderById,
  listAllOrders,
  updateOrder,
  deleteOrder
};
