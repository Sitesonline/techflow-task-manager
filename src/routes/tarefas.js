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

    // GET /api/tarefas - Listar e filtrar tarefas
router.get("/", (req, res, next) => {
    try {
        const tarefas = controller.listar(
            req.query.prioridade
        );

        res.status(200).json(tarefas);
    } catch (erro) {
        if (erro instanceof ErroValidacao) {
            return res.status(400).json({
                erro: erro.message
            });
        }

        next(erro);
    }
});

    // GET /api/tarefas/indicadores - Consultar indicadores
    router.get("/indicadores", (req, res, next) => {
        try {
            const indicadores = controller.obterIndicadores();

            res.status(200).json(indicadores);
        } catch (erro) {
            next(erro);
        }
    });

    // PUT /api/tarefas/:id - Editar tarefa
    router.put("/:id", (req, res, next) => {
        try {
            const tarefa = controller.editar(
                req.params.id,
                req.body
            );

            if (!tarefa) {
                return res.status(404).json({
                    erro: "Tarefa não encontrada."
                });
            }

            res.status(200).json(tarefa);
        } catch (erro) {
            if (erro instanceof ErroValidacao) {
                return res.status(400).json({
                    erro: erro.message
                });
            }

            next(erro);
        }
    });

    // DELETE /api/tarefas/:id - Excluir tarefa
    router.delete("/:id", (req, res, next) => {
        try {
            const excluida = controller.excluir(
                req.params.id
            );

            if (!excluida) {
                return res.status(404).json({
                    erro: "Tarefa não encontrada."
                });
            }

            res.status(200).json({
                mensagem: "Tarefa excluída com sucesso."
            });
        } catch (erro) {
            if (erro instanceof ErroValidacao) {
                return res.status(400).json({
                    erro: erro.message
                });
            }

            next(erro);
        }
    });

    // PATCH /api/tarefas/:id/status - Alterar status
    router.patch("/:id/status", (req, res, next) => {
        try {
            const tarefa = controller.alterarStatus(
                req.params.id,
                req.body?.status
            );

            if (!tarefa) {
                return res.status(404).json({
                    erro: "Tarefa não encontrada."
                });
            }

            res.status(200).json(tarefa);
        } catch (erro) {
            if (erro instanceof ErroValidacao) {
                return res.status(400).json({
                    erro: erro.message
                });
            }

            next(erro);
        }
    });

    return router;
}

module.exports = criarRotasTarefas;