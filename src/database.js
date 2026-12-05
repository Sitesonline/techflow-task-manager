const { DatabaseSync } = require("node:sqlite");
const path = require("node:path");

const caminhoBanco = path.join(__dirname, "..", "techflow.db");

function criarBanco(arquivo = caminhoBanco) {
    const db = new DatabaseSync(arquivo);

    // Cria a tabela caso ainda não exista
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
            criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            prioridade TEXT NOT NULL DEFAULT 'MEDIA'
                CHECK (prioridade IN (
                    'BAIXA',
                    'MEDIA',
                    'ALTA'
                ))
        )
    `);

    // Verifica as colunas do banco existente
    const colunas = db.prepare(
        "PRAGMA table_info(tarefas)"
    ).all();

    const possuiPrioridade = colunas.some(
        coluna => coluna.name === "prioridade"
    );

    // Migração do banco sem excluir os dados existentes
    if (!possuiPrioridade) {
        db.exec(`
            ALTER TABLE tarefas
            ADD COLUMN prioridade TEXT
            NOT NULL DEFAULT 'MEDIA'
            CHECK (prioridade IN (
                'BAIXA',
                'MEDIA',
                'ALTA'
            ))
        `);
    }

    return db;
}

module.exports = { criarBanco };