// src/utils/orderMapper.js
// Responsável por transformar (mapear) os dados entre o formato da requisição
// e o formato que será salvo no banco de dados.

/**
 * Transforma o body da requisição para o formato do banco de dados.
 *
 * Entrada (request body):
 * {
 *   numeroPedido: "v10089015vdb-01",
 *   valorTotal: 10000,
 *   dataCriacao: "2023-07-19T12:24:11.5299601+00:00",
 *   items: [{ idItem: "2434", quantidadeItem: 1, valorItem: 1000 }]
 * }
 *
 * Saída (formato banco de dados):
 * {
 *   orderId: "v10089015vdb-01",
 *   value: 10000,
 *   creationDate: "2023-07-19T12:24:11.529Z",
 *   items: [{ productId: 2434, quantity: 1, price: 1000 }]
 * }
 */
const mapRequestToDatabase = (body) => {
  return {
    orderId: body.numeroPedido,                    // numeroPedido → orderId
    value: body.valorTotal,                        // valorTotal   → value
    creationDate: new Date(body.dataCriacao),      // dataCriacao  → creationDate (Date object)
    items: body.items.map((item) => ({
      productId: parseInt(item.idItem),            // idItem        → productId (string → int)
      quantity: item.quantidadeItem,               // quantidadeItem→ quantity
      price: item.valorItem                        // valorItem     → price
    }))
  };
};

/**
 * Transforma os dados do banco de dados para o formato de resposta da API.
 * Usado para retornar os pedidos ao cliente de forma padronizada.
 */
const mapDatabaseToResponse = (order, items) => {
  return {
    orderId: order.orderId,
    value: parseFloat(order.value),
    creationDate: order.creationDate,
    items: items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
      price: parseFloat(item.price)
    }))
  };
};

module.exports = { mapRequestToDatabase, mapDatabaseToResponse };
