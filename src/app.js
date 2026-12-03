const express = require("express");

const app = express();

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

module.exports = app;