// src/services/orderService.js
// Camada de serviço: contém a lógica de negócio e as consultas ao banco de dados.
// O controller chama o service, e o service fala com o banco.

const { pool } = require('../config/database');         // esse não muda!
const { mapRequestToDatabase, mapDatabaseToResponse } = require('./orderMapper');

/**
 * Cria um novo pedido no banco de dados.
 * Usa uma TRANSACTION para garantir que tanto o pedido quanto os itens
 * sejam salvos juntos. Se qualquer etapa falhar, tudo é revertido (ROLLBACK).
 *
 * @param {Object} body - Dados da requisição no formato original
 * @returns {Object} - Pedido criado no formato mapeado
 */
const createOrder = async (body) => {
  // 1. Transforma os dados do formato da requisição para o formato do banco
  const orderData = mapRequestToDatabase(body);

  // 2. Pega uma conexão dedicada do pool para usar a transaction
  const connection = await pool.getConnection();

  try {
    // Inicia a transaction (garante que tudo ou nada é salvo)
    await connection.beginTransaction();

    // 3. Insere o pedido principal na tabela Order
    await connection.execute(
      `INSERT INTO \`Order\` (orderId, value, creationDate) VALUES (?, ?, ?)`,
      [orderData.orderId, orderData.value, orderData.creationDate]
    );

    // 4. Insere cada item associado ao pedido na tabela Items
    for (const item of orderData.items) {
      await connection.execute(
        `INSERT INTO Items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)`,
        [orderData.orderId, item.productId, item.quantity, item.price]
      );
    }

    // 5. Confirma todas as operações (COMMIT)
    await connection.commit();

    // 6. Retorna o pedido no formato mapeado
    return orderData;

  } catch (error) {
    // Se qualquer erro ocorrer, desfaz tudo (ROLLBACK)
    await connection.rollback();
    throw error; // Re-lança o erro para o controller tratar

  } finally {
    // Sempre devolve a conexão ao pool, independente de sucesso ou erro
    connection.release();
  }
};

/**
 * Busca um pedido pelo orderId, incluindo seus itens.
 *
 * @param {string} orderId - Número/ID do pedido
 * @returns {Object|null} - Pedido encontrado ou null se não existir
 */
const getOrderById = async (orderId) => {
  // Busca o pedido principal
  const [orders] = await pool.execute(
    `SELECT * FROM \`Order\` WHERE orderId = ?`,
    [orderId]
  );

  // Se não encontrou nenhum pedido, retorna null
  if (orders.length === 0) {
    return null;
  }

  // Busca os itens desse pedido
  const [items] = await pool.execute(
    `SELECT * FROM Items WHERE orderId = ?`,
    [orderId]
  );

  // Combina pedido + itens no formato de resposta
  return mapDatabaseToResponse(orders[0], items);
};

/**
 * Lista todos os pedidos com seus respectivos itens.
 *
 * @returns {Array} - Array com todos os pedidos
 */
const listAllOrders = async () => {
  // Busca todos os pedidos
  const [orders] = await pool.execute(`SELECT * FROM \`Order\` ORDER BY creationDate DESC`);

  // Para cada pedido, busca seus itens e monta o objeto completo
  const ordersWithItems = await Promise.all(
    orders.map(async (order) => {
      const [items] = await pool.execute(
        `SELECT * FROM Items WHERE orderId = ?`,
        [order.orderId]
      );
      return mapDatabaseToResponse(order, items);
    })
  );

  return ordersWithItems;
};

/**
 * Atualiza os dados de um pedido existente.
 * Usa transaction para atualizar pedido e recriar os itens de forma segura.
 *
 * @param {string} orderId - ID do pedido a atualizar
 * @param {Object} body - Novos dados no formato original da requisição
 * @returns {Object|null} - Pedido atualizado ou null se não existir
 */
const updateOrder = async (orderId, body) => {
  // Verifica se o pedido existe antes de atualizar
  const [existing] = await pool.execute(
    `SELECT orderId FROM \`Order\` WHERE orderId = ?`,
    [orderId]
  );

  if (existing.length === 0) {
    return null; // Pedido não encontrado
  }

  // Transforma os dados
  const orderData = mapRequestToDatabase(body);

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Atualiza os campos do pedido principal
    await connection.execute(
      `UPDATE \`Order\` SET value = ?, creationDate = ? WHERE orderId = ?`,
      [orderData.value, orderData.creationDate, orderId]
    );

    // Remove os itens antigos e insere os novos (estratégia mais simples e segura)
    await connection.execute(`DELETE FROM Items WHERE orderId = ?`, [orderId]);

    for (const item of orderData.items) {
      await connection.execute(
        `INSERT INTO Items (orderId, productId, quantity, price) VALUES (?, ?, ?, ?)`,
        [orderId, item.productId, item.quantity, item.price]
      );
    }

    await connection.commit();

    // Retorna os dados atualizados
    return { ...orderData, orderId };

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
};

/**
 * Remove um pedido e seus itens do banco de dados.
 * Os itens são deletados automaticamente pela FOREIGN KEY (CASCADE não configurado),
 * então deletamos manualmente os itens antes do pedido.
 *
 * @param {string} orderId - ID do pedido a deletar
 * @returns {boolean} - true se deletou, false se não encontrou
 */
const deleteOrder = async (orderId) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Verifica se o pedido existe
    const [existing] = await connection.execute(
      `SELECT orderId FROM \`Order\` WHERE orderId = ?`,
      [orderId]
    );

    if (existing.length === 0) {
      await connection.rollback();
      return false;
    }

    // Deleta os itens primeiro (por causa da FOREIGN KEY)
    await connection.execute(`DELETE FROM Items WHERE orderId = ?`, [orderId]);

    // Agora deleta o pedido
    await connection.execute(`DELETE FROM \`Order\` WHERE orderId = ?`, [orderId]);

    await connection.commit();
    return true;

  } catch (error) {
    await connection.rollback();
    throw error;

  } finally {
    connection.release();
  }
};

module.exports = {
  createOrder,
  getOrderById,
  listAllOrders,
  updateOrder,
  deleteOrder
};
