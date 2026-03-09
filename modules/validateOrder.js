// src/middlewares/validateOrder.js
// Middleware de validação: verifica se os dados recebidos na requisição são válidos
// antes de chegarem ao controller. Se inválidos, retorna erro 400 imediatamente.

const { body, validationResult } = require('express-validator');

/**
 * Regras de validação para criação e atualização de pedido.
 * Cada item do array é uma regra que o express-validator vai checar.
 */
const orderValidationRules = [
  // numeroPedido: obrigatório e não pode ser vazio
  body('numeroPedido')
    .notEmpty()
    .withMessage('O campo numeroPedido é obrigatório'),

  // valorTotal: obrigatório e deve ser um número positivo
  body('valorTotal')
    .notEmpty()
    .withMessage('O campo valorTotal é obrigatório')
    .isFloat({ min: 0 })
    .withMessage('valorTotal deve ser um número positivo'),

  // dataCriacao: obrigatório e deve ser uma data válida
  body('dataCriacao')
    .notEmpty()
    .withMessage('O campo dataCriacao é obrigatório')
    .isISO8601()
    .withMessage('dataCriacao deve ser uma data válida no formato ISO 8601'),

  // items: obrigatório e deve ser um array não vazio
  body('items')
    .isArray({ min: 1 })
    .withMessage('items deve ser um array com pelo menos 1 item'),

  // items[*].idItem: cada item deve ter idItem
  body('items.*.idItem')
    .notEmpty()
    .withMessage('Cada item deve ter um idItem'),

  // items[*].quantidadeItem: deve ser número inteiro positivo
  body('items.*.quantidadeItem')
    .isInt({ min: 1 })
    .withMessage('quantidadeItem deve ser um número inteiro maior que 0'),

  // items[*].valorItem: deve ser número positivo
  body('items.*.valorItem')
    .isFloat({ min: 0 })
    .withMessage('valorItem deve ser um número positivo')
];

/**
 * Middleware que verifica se existem erros de validação.
 * Se existirem, retorna 400 com a lista de erros.
 * Se não existirem, passa para o próximo middleware/controller.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Dados inválidos na requisição',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg
      }))
    });
  }

  next(); // Sem erros: continua para o controller
};

module.exports = { orderValidationRules, handleValidationErrors };
