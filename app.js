import express from 'express';
import pkg from 'pg';

const { Client } = pkg;

const app = express();

app.use(express.json());
app.use(express.static('public'));

function criarCliente() {
    return new Client({
        host: 'localhost',
        port: 5432,
        user: 'postgres',
        password: 'root',
        database: 'cardapio_db'
    });
}

app.get('/api/pratos', async (req, res) => {
    const client = criarCliente();

    try {
        await client.connect();

        const resultado = await client.query(`
            SELECT
                p.id,
                p.nome,
                p.descricao,
                p.preco,
                p.disponivel,
                c.nome AS categoria
            FROM pratos p
            INNER JOIN categorias c
                ON p.categoria_id = c.id
            ORDER BY p.nome ASC
        `);

        res.json(resultado.rows);

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });

    } finally {
        await client.end();
    }
});

app.get('/api/pratos/:id', async (req, res) => {
    const client = criarCliente();

    try {
        await client.connect();

        const resultado = await client.query(`
            SELECT
                p.id,
                p.nome,
                p.descricao,
                p.preco,
                p.disponivel,
                c.nome AS categoria
            FROM pratos p
            INNER JOIN categorias c
                ON p.categoria_id = c.id
            WHERE p.id = $1
        `, [req.params.id]);

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Esse prato nem existe ome'
            });
        }

        res.json(resultado.rows[0]);

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });

    } finally {
        await client.end();
    }
});

app.get('/api/categorias', async (req, res) => {
    const client = criarCliente();

    try {
        await client.connect();

        const resultado = await client.query(
            'SELECT * FROM categorias ORDER BY nome'
        );

        res.json(resultado.rows);

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });

    } finally {
        await client.end();
    }
});

app.post('/api/pratos', async (req, res) => {
    const client = criarCliente();

    try {
        await client.connect();

        const {
            nome,
            descricao,
            preco,
            disponivel,
            categoria_id
        } = req.body;

        if (!nome || !preco || !categoria_id) {
            return res.status(400).json({
                erro: 'Nome, preço e categoria são obrigatórios'
            });
        }

        if (preco <= 0) {
            return res.status(400).json({
                erro: 'O preço deve ser maior que zero'
            });
        }

        const resultado = await client.query(`
            INSERT INTO pratos (
                nome,
                descricao,
                preco,
                disponivel,
                categoria_id
            )
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *
        `, [
            nome,
            descricao,
            preco,
            disponivel,
            categoria_id
        ]);

        res.status(201).json(resultado.rows[0]);

    } catch (erro) {

        if (erro.code === '23503') {
            return res.status(400).json({
                erro: 'Categoria não encontrada ome'
            });
        }

        res.status(500).json({
            erro: erro.message
        });

    } finally {
        await client.end();
    }
});

app.put('/api/pratos/:id', async (req, res) => {
    const client = criarCliente();

    try {
        await client.connect();

        const {
            nome,
            descricao,
            preco,
            disponivel,
            categoria_id
        } = req.body;

        if (!nome || !preco || !categoria_id) {
            return res.status(400).json({
                erro: 'Nome, preço e categoria são obrigatórios'
            });
        }

        if (preco <= 0) {
            return res.status(400).json({
                erro: 'O preço deve ser maior que zero'
            });
        }

        const resultado = await client.query(`
            UPDATE pratos
            SET
                nome = $1,
                descricao = $2,
                preco = $3,
                disponivel = $4,
                categoria_id = $5
            WHERE id = $6
            RETURNING *
        `, [
            nome,
            descricao,
            preco,
            disponivel,
            categoria_id,
            req.params.id
        ]);

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Esse prato nem existe ome'
            });
        }

        res.json(resultado.rows[0]);

    } catch (erro) {

        if (erro.code === '23503') {
            return res.status(400).json({
                erro: 'Categoria não encontrada'
            });
        }

        res.status(500).json({
            erro: erro.message
        });

    } finally {
        await client.end();
    }
});

app.delete('/api/pratos/:id', async (req, res) => {
    const client = criarCliente();

    try {
        await client.connect();

        const resultado = await client.query(`
            DELETE FROM pratos
            WHERE id = $1
            RETURNING *
        `, [req.params.id]);

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                erro: 'Prato não encontrado'
            });
        }

        res.json({
            mensagem: 'Prato removido topzera'
        });

    } catch (erro) {
        res.status(500).json({
            erro: erro.message
        });
    } finally {
        await client.end();
    }
});

app.listen(3000, () => {
    console.log('Servidor rodando em http://localhost:3000');
});