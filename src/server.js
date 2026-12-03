const app = require("./app");

// Define a porta de execução do servidor
const PORT = process.env.PORT || 3000;

// Inicializa o servidor
app.listen(PORT, () => {
    console.log("====================================");
    console.log("TechFlow Task Manager");
    console.log(`Servidor rodando em http://localhost:${PORT}`);
    console.log("====================================");
});