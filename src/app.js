const express = require("express");
const { criarBanco } = require("./database");

const app = express();

// Inicializa a conexão com o banco de dados
const db = criarBanco();

app.locals.db = db;

// Permite receber dados no formato JSON
app.use(express.json());

// Rota inicial para verificar o funcionamento da API
app.get("/", (req, res) => {
    res.json({
        sistema: "TechFlow Task Manager",
        mensagem: "API funcionando com sucesso!",
        status: "online"
    });
});

// Rota para verificar a conexão com o banco de dados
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

module.exports = app;