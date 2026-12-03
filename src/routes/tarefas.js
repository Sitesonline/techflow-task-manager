const express = require("express");
const TarefaRepository = require("../repositories/TarefaRepository");

const {
    TarefaController,
    ErroValidacao
} = require("../controllers/TarefaController");

// Configura as rotas de gerenciamento de tarefas
function criarRotasTarefas(db) {
    const router = express.Router();

    const repository = new TarefaRepository(db);
    const controller = new TarefaController(repository);

    // POST /api/tarefas - Cadastrar tarefa
    router.post("/", (req, res, next) => {
        try {
            const tarefa = controller.criar(req.body);

            res.status(201).json(tarefa);
        } catch (erro) {
            if (erro instanceof ErroValidacao) {
                return res.status(400).json({
                    erro: erro.message
                });
            }

            next(erro);
        }
    });

    // GET /api/tarefas - Listar tarefas
    router.get("/", (req, res, next) => {
        try {
            const tarefas = controller.listar();

            res.status(200).json(tarefas);
        } catch (erro) {
            next(erro);
        }
    });

    return router;
}

module.exports = criarRotasTarefas;