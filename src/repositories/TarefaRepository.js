const Tarefa = require("../models/Tarefa");

// Responsável pelas operações no banco de dados
class TarefaRepository {
    constructor(db) {
        this.db = db;
    }

    // Cadastra uma nova tarefa no banco
    criar(tarefa) {
        const comando = this.db.prepare(`
            INSERT INTO tarefas (
                titulo,
                descricao,
                responsavel,
                status
            )
            VALUES (?, ?, ?, ?)
        `);

        const resultado = comando.run(
            tarefa.titulo,
            tarefa.descricao,
            tarefa.responsavel,
            tarefa.status
        );

        const registro = this.db.prepare(`
            SELECT * FROM tarefas WHERE id = ?
        `).get(resultado.lastInsertRowid);

        return new Tarefa(registro);
    }

    // Lista todas as tarefas cadastradas
    listar() {
        const registros = this.db.prepare(`
            SELECT * FROM tarefas
            ORDER BY id DESC
        `).all();

        return registros.map(
            registro => new Tarefa(registro)
        );
    }
}

module.exports = TarefaRepository;