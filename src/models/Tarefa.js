const StatusTarefa = require("./StatusTarefa");
const PrioridadeTarefa = require("./PrioridadeTarefa");

class Tarefa {
    constructor({
        id = null,
        titulo,
        descricao = "",
        responsavel,
        status = StatusTarefa.A_FAZER,
        criado_em = null,
        prioridade = PrioridadeTarefa.MEDIA
    }) {
        this.id = id;
        this.titulo = titulo;
        this.descricao = descricao;
        this.responsavel = responsavel;
        this.status = status;
        this.criado_em = criado_em;
        this.prioridade = prioridade;
    }
}

module.exports = Tarefa;