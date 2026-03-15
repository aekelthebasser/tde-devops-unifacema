const express = require('express');
const { Pool } = require('pg');

const app = express();
const PORT = process.env.PORT || 3000;

// Configuração do banco de dados
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'database',
    database: process.env.DB_NAME || 'tde_devops',
    password: process.env.DB_PASSWORD || 'postgres',
    port: process.env.DB_PORT || 5432,
});

app.use(express.json());

// Rota de health check
app.get('/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        message: 'API está funcionando!',
        timestamp: new Date().toISOString()
    });
});

// Rota para testar conexão com banco
app.get('/db-test', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW() as current_time');
        res.json({ 
            status: 'ok', 
            message: 'Conectado ao PostgreSQL!',
            database_time: result.rows[0].current_time
        });
    } catch (error) {
        console.error('Erro ao conectar ao banco:', error);
        res.status(500).json({ 
            status: 'error', 
            message: 'Falha na conexão com o banco',
            error: error.message
        });
    }
});

// Rota para criar tabela de exemplo
app.post('/setup', async (req, res) => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS usuarios (
                id SERIAL PRIMARY KEY,
                nome VARCHAR(100) NOT NULL,
                email VARCHAR(100) UNIQUE NOT NULL,
                created_at TIMESTAMP DEFAULT NOW()
            )
        `);
        res.json({ message: 'Tabela criada com sucesso!' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Rota para listar usuários
app.get('/usuarios', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM usuarios');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Rota para criar usuário
app.post('/usuarios', async (req, res) => {
    const { nome, email } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO usuarios (nome, email) VALUES ($1, $2) RETURNING *',
            [nome, email]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`API rodando na porta ${PORT}`);
});