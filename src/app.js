const express = require("express");
const path = require("node:path");
const { criarBanco } = require("./database");
const criarRotasTarefas = require("./routes/tarefas");

// Cria a aplicação
function criarApp(db = criarBanco()) {
    const app = express();

    app.locals.db = db;

    // Permite receber dados JSON
    app.use(express.json());

    // Disponibiliza os arquivos do frontend
    app.use(
        express.static(
            path.join(__dirname, "..", "public")
        )
    );

    // Rota inicial da API
    app.get("/api", (req, res) => {
        res.json({
            sistema: "TechFlow Task Manager",
            mensagem: "API funcionando com sucesso!",
            status: "online"
        });
    });

    // Verifica a conexão com o banco de dados
    app.get("/api/status", (req, res) => {
        const resultado = db.prepare(
            "SELECT COUNT(*) AS total FROM tarefas"
        ).get();

        res.json({
            servidor: "online",
            banco: "conectado",
            total_tarefas: resultado.total
        });
    });

    // Rotas de gerenciamento de tarefas
    app.use("/api/tarefas", criarRotasTarefas(db));

    // Tratamento de erros
    app.use((erro, req, res, next) => {
        if (res.headersSent) {
            return next(erro);
        }

        if (erro.status === 400) {
            return res.status(400).json({
                erro: "Dados da solicitação inválidos."
            });
        }

        console.error(erro);

        res.status(500).json({
            erro: "Erro interno do servidor."
        });
    });

    return app;
}

module.exports = criarApp;