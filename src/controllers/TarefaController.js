const Tarefa = require("../models/Tarefa");
const StatusTarefa = require("../models/StatusTarefa");

// Erro específico para dados inválidos
class ErroValidacao extends Error {}

// Responsável pelas regras de negócio
class TarefaController {
    constructor(repository) {
        this.repository = repository;
    }

    // Valida os dados de uma tarefa
    validarDados(dados) {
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

        return {
            titulo: titulo.trim(),
            descricao: (descricao || "").trim(),
            responsavel: responsavel.trim()
        };
    }

    // Valida o identificador da tarefa
    validarId(id) {
        const numero = Number(id);

        if (
            !/^\d+$/.test(String(id)) ||
            !Number.isSafeInteger(numero) ||
            numero <= 0
        ) {
            throw new ErroValidacao(
                "ID da tarefa inválido."
            );
        }

        return numero;
    }

    // Cadastra uma nova tarefa
    criar(dados) {
        const dadosValidados = this.validarDados(dados);

        const tarefa = new Tarefa(dadosValidados);

        return this.repository.criar(tarefa);
    }

    // Retorna todas as tarefas
    listar() {
        return this.repository.listar();
    }

    // Edita uma tarefa existente
    editar(id, dados) {
        const idValidado = this.validarId(id);

        const dadosValidados = this.validarDados(dados);

        return this.repository.atualizar(
            idValidado,
            dadosValidados
        );
    }

    // Exclui uma tarefa existente
    excluir(id) {
        const idValidado = this.validarId(id);

        return this.repository.excluir(idValidado);
    }

    // Valida e altera o status da tarefa
    alterarStatus(id, status) {
        const idValidado = this.validarId(id);

        const statusPermitidos = Object.values(StatusTarefa);

        if (!statusPermitidos.includes(status)) {
            throw new ErroValidacao(
                "Status da tarefa inválido."
            );
        }

        return this.repository.alterarStatus(
            idValidado,
            status
        );
    }

    // Calcula os indicadores de desempenho
    obterIndicadores() {
        const indicadores = this.repository.obterIndicadores();

        const taxaConclusao = indicadores.total > 0
            ? (indicadores.concluidas / indicadores.total) * 100
            : 0;

        return {
            ...indicadores,
            taxa_conclusao: Number(taxaConclusao.toFixed(2))
        };
    }
}

module.exports = { TarefaController, ErroValidacao };