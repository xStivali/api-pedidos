// src/config/database.js
// Responsável por criar e exportar a conexão com o banco de dados MySQL

const mysql = require('mysql2/promise');
require('dotenv').config();

/**
 * Cria um pool de conexões com o MySQL.
 * Pool é melhor que uma única conexão pois reutiliza conexões abertas,
 * melhorando a performance em múltiplas requisições simultâneas.
 */
const pool = mysql.createPool({
  host: process.env.DB_HOST,         // Endereço do servidor MySQL (ex: localhost)
  port: process.env.DB_PORT || 3306, // Porta padrão do MySQL
  user: process.env.DB_USER,         // Usuário do banco
  password: process.env.DB_PASSWORD, // Senha do banco
  database: process.env.DB_NAME,     // Nome do schema/banco: pedidosApi
  waitForConnections: true,          // Aguarda uma conexão ficar disponível
  connectionLimit: 10,               // Máximo de 10 conexões simultâneas
  queueLimit: 0                      // Sem limite de requisições na fila
});

/**
 * Testa a conexão com o banco ao iniciar.
 * Se falhar, loga o erro (mas não encerra o processo aqui).
 */
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Conexão com MySQL estabelecida com sucesso!');
    connection.release(); // Devolve a conexão para o pool
  } catch (error) {
    console.error('❌ Erro ao conectar com MySQL:', error.message);
    console.error('Verifique as variáveis de ambiente no arquivo .env');
  }
};

module.exports = { pool, testConnection };
