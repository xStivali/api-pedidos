# 📦 Pedidos API

API REST para gerenciamento de pedidos desenvolvida com Node.js, Express e MySQL.

## 🚀 Como Rodar o Projeto

### Pré-requisitos
- Node.js instalado (versão 16 ou superior)
- MySQL rodando com o schema `pedidosApi` criado

### 1. Clonar o repositório
```bash
git clone https://github.com/xStivali/api-pedidos.git
cd api-pedidos
```

### 2. Instalar as dependências
```bash
npm install
```

### 3. Configurar as variáveis de ambiente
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

### 4. Criar as tabelas no banco de dados
```sql
CREATE TABLE pedidosApi.Order (
  orderId VARCHAR(50) PRIMARY KEY,
  value DECIMAL(10,2) NOT NULL,
  creationDate DATETIME NOT NULL
);

CREATE TABLE pedidosApi.Items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  orderId VARCHAR(50) NOT NULL,
  productId INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (orderId) REFERENCES pedidosApi.Order(orderId)
);
```

### 5. Iniciar o servidor
```bash
npm start
```

---

## 📁 Estrutura do Projeto

```
api-pedidos/
├── config/
│   └── database.js          # Configuração do pool de conexões MySQL
├── modules/
│   ├── orderController.js   # Recebe requisições e retorna respostas HTTP
│   ├── orderMapper.js       # Transforma dados (request ↔ banco de dados)
│   ├── orderRoutes.js       # Define as URLs e métodos HTTP
│   ├── orderService.js      # Lógica de negócio e queries SQL
│   └── validateOrder.js     # Validação dos dados de entrada
├── .env.example             # Modelo de variáveis de ambiente
├── .gitignore
├── app.js                   # Configuração do Express e rotas
├── package.json
├── pedidos-api.postman_collection.json  # Documentação para importar no Postman
├── README.md
└── server.js                # Ponto de entrada da aplicação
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

---

### 📋 Listar Todos os Pedidos
`GET /order/list`

```bash
curl http://localhost:3000/order/list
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

---

## 📊 Mapeamento de Campos

| Request (entrada)      | Banco de Dados (saída) |
|------------------------|------------------------|
| numeroPedido           | orderId                |
| valorTotal             | value                  |
| dataCriacao            | creationDate           |
| items[].idItem         | items[].productId      |
| items[].quantidadeItem | items[].quantity       |
| items[].valorItem      | items[].price          |

---

## 📬 Documentação (Postman)

Importe o arquivo `pedidos-api.postman_collection.json` no Postman para testar todos os endpoints com exemplos prontos.

1. Abra o Postman
2. Clique em **Import**
3. Selecione o arquivo `pedidos-api.postman_collection.json`
4. Todos os endpoints estarão disponíveis para teste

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
