const Tarefa = require("../models/Tarefa");

// Responsável pelas operações no banco de dados
class TarefaRepository {
    constructor(db) {
        this.db = db;
    }

    // Cadastra uma nova tarefa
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

        return this.buscarPorId(resultado.lastInsertRowid);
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

    // Busca uma tarefa pelo ID
    buscarPorId(id) {
        const registro = this.db.prepare(`
            SELECT * FROM tarefas
            WHERE id = ?
        `).get(id);

        return registro ? new Tarefa(registro) : null;
    }

    // Atualiza os dados de uma tarefa
    atualizar(id, tarefa) {
        const resultado = this.db.prepare(`
            UPDATE tarefas
            SET titulo = ?,
                descricao = ?,
                responsavel = ?
            WHERE id = ?
        `).run(
            tarefa.titulo,
            tarefa.descricao,
            tarefa.responsavel,
            id
        );

        if (resultado.changes === 0) {
            return null;
        }

        return this.buscarPorId(id);
    }

    // Exclui uma tarefa pelo ID
    excluir(id) {
        const resultado = this.db.prepare(`
            DELETE FROM tarefas
            WHERE id = ?
        `).run(id);

        return resultado.changes > 0;
    }

    // Altera o status de uma tarefa
    alterarStatus(id, status) {
        const resultado = this.db.prepare(`
            UPDATE tarefas
            SET status = ?
            WHERE id = ?
        `).run(status, id);

        if (resultado.changes === 0) {
            return null;
        }

        return this.buscarPorId(id);
    }

    // Consulta os indicadores de desempenho
    obterIndicadores() {
        return this.db.prepare(`
            SELECT
                COUNT(*) AS total,

                COUNT(CASE
                    WHEN status = 'A_FAZER'
                    THEN 1
                END) AS a_fazer,

                COUNT(CASE
                    WHEN status = 'EM_PROGRESSO'
                    THEN 1
                END) AS em_progresso,

                COUNT(CASE
                    WHEN status = 'CONCLUIDO'
                    THEN 1
                END) AS concluidas

            FROM tarefas
        `).get();
    }
}

module.exports = TarefaRepository;