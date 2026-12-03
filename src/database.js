const { DatabaseSync } = require("node:sqlite");
const path = require("node:path");

// Define o local do banco de dados
const caminhoBanco = path.join(__dirname, "..", "techflow.db");

// Cria a conexão e inicializa o banco de dados
function criarBanco(arquivo = caminhoBanco) {
    const db = new DatabaseSync(arquivo);

    // Cria a tabela de tarefas caso ainda não exista
    db.exec(`
        CREATE TABLE IF NOT EXISTS tarefas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            descricao TEXT NOT NULL DEFAULT '',
            responsavel TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'A_FAZER'
                CHECK (status IN (
                    'A_FAZER',
                    'EM_PROGRESSO',
                    'CONCLUIDO'
                )),
            criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
    `);

    return db;
}

module.exports = { criarBanco };