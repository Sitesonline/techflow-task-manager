const StatusTarefa = require("./StatusTarefa");

// Classe que representa uma tarefa do sistema
class Tarefa {
    constructor({
        id = null,
        titulo,
        descricao = "",
        responsavel,
        status = StatusTarefa.A_FAZER,
        criado_em = null
    }) {
        this.id = id;
        this.titulo = titulo;
        this.descricao = descricao;
        this.responsavel = responsavel;
        this.status = status;
        this.criado_em = criado_em;
    }
}

module.exports = Tarefa;