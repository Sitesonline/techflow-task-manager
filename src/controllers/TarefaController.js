const Tarefa = require("../models/Tarefa");

// Erro específico para dados inválidos
class ErroValidacao extends Error {}

// Responsável pelas regras de negócio
class TarefaController {
    constructor(repository) {
        this.repository = repository;
    }

    // Valida os dados e cadastra uma tarefa
    criar(dados) {
        dados = dados || {};

        const { titulo, descricao, responsavel } = dados;

        if (typeof titulo !== "string" || !titulo.trim()) {
            throw new ErroValidacao(
                "O título da tarefa é obrigatório."
            );
        }

        if (
            typeof responsavel !== "string" ||
            !responsavel.trim()
        ) {
            throw new ErroValidacao(
                "O responsável pela tarefa é obrigatório."
            );
        }

        if (
            descricao !== undefined &&
            typeof descricao !== "string"
        ) {
            throw new ErroValidacao(
                "A descrição deve ser um texto."
            );
        }

        const tarefa = new Tarefa({
            titulo: titulo.trim(),
            descricao: (descricao || "").trim(),
            responsavel: responsavel.trim()
        });

        return this.repository.criar(tarefa);
    }

    // Retorna todas as tarefas cadastradas
    listar() {
        return this.repository.listar();
    }
}

module.exports = { TarefaController, ErroValidacao };