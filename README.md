# 📦 Pedidos API

API REST para gerenciamento de pedidos desenvolvida com Node.js, Express e MySQL.

## 🚀 Como Rodar o Projeto

### Pré-requisitos
- Node.js instalado (versão 16 ou superior)
- MySQL rodando com o schema `pedidosApi` criado

### 1. Instalar as dependências
```bash
npm install
```

### 2. Configurar as variáveis de ambiente
Copie o arquivo `.env.example` e renomeie para `.env`:
```bash
cp .env.example .env
```
Edite o `.env` com suas credenciais do MySQL:
```
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=sua_senha_aqui
DB_NAME=pedidosApi
```

### 3. Iniciar o servidor
```bash
# Modo produção
npm start

# Modo desenvolvimento (reinicia ao salvar arquivos)
npm run dev
```

---

## 📁 Estrutura do Projeto

```
pedidos-api/
├── src/
│   ├── config/
│   │   └── database.js        # Configuração do pool MySQL
│   ├── controllers/
│   │   └── orderController.js # Recebe requisições e retorna respostas
│   ├── middlewares/
│   │   └── validateOrder.js   # Validação dos dados de entrada
│   ├── routes/
│   │   └── orderRoutes.js     # Define as URLs e métodos HTTP
│   ├── services/
│   │   └── orderService.js    # Lógica de negócio e queries SQL
│   ├── utils/
│   │   └── orderMapper.js     # Transforma dados (request ↔ banco)
│   ├── app.js                 # Configuração do Express
│   └── server.js              # Ponto de entrada
├── .env.example
├── .gitignore
└── package.json
```

---

## 🔗 Endpoints

### ➕ Criar Pedido
`POST /order`

**Body:**
```json
{
  "numeroPedido": "v10089015vdb-01",
  "valorTotal": 10000,
  "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
  "items": [
    {
      "idItem": "2434",
      "quantidadeItem": 1,
      "valorItem": 1000
    }
  ]
}
```

**Resposta (201):**
```json
{
  "success": true,
  "message": "Pedido criado com sucesso",
  "data": {
    "orderId": "v10089015vdb-01",
    "value": 10000,
    "creationDate": "2023-07-19T12:24:11.529Z",
    "items": [{ "productId": 2434, "quantity": 1, "price": 1000 }]
  }
}
```

---

### 🔍 Buscar Pedido por ID
`GET /order/:orderId`

```bash
curl http://localhost:3000/order/v10089015vdb-01
```

**Resposta (200):**
```json
{
  "success": true,
  "data": { "orderId": "...", "value": 10000, ... }
}
```

---

### 📋 Listar Todos os Pedidos
`GET /order/list`

```bash
curl http://localhost:3000/order/list
```

**Resposta (200):**
```json
{
  "success": true,
  "total": 2,
  "data": [...]
}
```

---

### ✏️ Atualizar Pedido
`PUT /order/:orderId`

Mesmo body da criação. Atualiza o pedido e substitui todos os itens.

---

### 🗑️ Deletar Pedido
`DELETE /order/:orderId`

```bash
curl -X DELETE http://localhost:3000/order/v10089015vdb-01
```

**Resposta (200):**
```json
{
  "success": true,
  "message": "Pedido \"v10089015vdb-01\" deletado com sucesso"
}
```

---

## 📊 Mapeamento de Campos

| Request (entrada)  | Banco de Dados (saída) |
|--------------------|------------------------|
| numeroPedido       | orderId                |
| valorTotal         | value                  |
| dataCriacao        | creationDate           |
| items[].idItem     | items[].productId      |
| items[].quantidadeItem | items[].quantity   |
| items[].valorItem  | items[].price          |

---

## ⚠️ Códigos de Status HTTP

| Código | Significado                              |
|--------|------------------------------------------|
| 200    | Sucesso                                  |
| 201    | Criado com sucesso                       |
| 400    | Dados inválidos (erro de validação)      |
| 404    | Pedido não encontrado                    |
| 409    | Conflito - orderId já existe             |
| 500    | Erro interno do servidor                 |
