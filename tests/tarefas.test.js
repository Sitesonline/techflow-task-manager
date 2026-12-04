const request = require("supertest");

const {
    describe,
    test,
    expect,
    beforeEach,
    afterEach
} = require("@jest/globals");

const criarApp = require("../src/app");
const { criarBanco } = require("../src/database");

let db;
let app;

// Cria um banco temporário antes de cada teste
beforeEach(() => {
    db = criarBanco(":memory:");
    app = criarApp(db);
});

// Encerra o banco após cada teste
afterEach(() => {
    db.close();
});

// Dados utilizados nos testes
const tarefaTeste = {
    titulo: "Conferir estoque",
    descricao: "Verificar produtos no deposito",
    responsavel: "Carlos"
};

// Função auxiliar para cadastrar uma tarefa
async function cadastrarTarefa(dados = tarefaTeste) {
    const resposta = await request(app)
        .post("/api/tarefas")
        .send(dados)
        .expect(201);

    return resposta.body;
}

describe("TechFlow Task Manager - API de tarefas", () => {

    // TESTE 1 - Listagem inicial
    test("Deve retornar uma lista vazia inicialmente", async () => {
        const resposta = await request(app)
            .get("/api/tarefas");

        expect(resposta.status).toBe(200);
        expect(resposta.body).toEqual([]);
    });

    // TESTE 2 - Cadastro
    test("Deve cadastrar uma tarefa com sucesso", async () => {
        const resposta = await request(app)
            .post("/api/tarefas")
            .send(tarefaTeste);

        expect(resposta.status).toBe(201);

        expect(resposta.body).toMatchObject({
            id: 1,
            titulo: "Conferir estoque",
            descricao: "Verificar produtos no deposito",
            responsavel: "Carlos",
            status: "A_FAZER"
        });
    });

    // TESTE 3 - Validação do título
    test("Deve impedir o cadastro sem titulo", async () => {
        const resposta = await request(app)
            .post("/api/tarefas")
            .send({
                titulo: "",
                responsavel: "Carlos"
            });

        expect(resposta.status).toBe(400);

        expect(resposta.body.erro).toBe(
            "O título da tarefa é obrigatório."
        );
    });

    // TESTE 4 - Validação do responsável
    test("Deve impedir o cadastro sem responsavel", async () => {
        const resposta = await request(app)
            .post("/api/tarefas")
            .send({
                titulo: "Conferir estoque",
                responsavel: ""
            });

        expect(resposta.status).toBe(400);

        expect(resposta.body.erro).toBe(
            "O responsável pela tarefa é obrigatório."
        );
    });

    // TESTE 5 - Listagem de registros
    test("Deve listar as tarefas cadastradas", async () => {
        await cadastrarTarefa();

        await cadastrarTarefa({
            titulo: "Planejar entregas",
            descricao: "Organizar as rotas",
            responsavel: "Ana"
        });

        const resposta = await request(app)
            .get("/api/tarefas");

        expect(resposta.status).toBe(200);
        expect(resposta.body).toHaveLength(2);

        expect(resposta.body[0].titulo).toBe(
            "Planejar entregas"
        );
    });

    // TESTE 6 - Edição
    test("Deve editar uma tarefa existente", async () => {
        const tarefa = await cadastrarTarefa();

        const resposta = await request(app)
            .put(`/api/tarefas/${tarefa.id}`)
            .send({
                titulo: "Conferir estoque geral",
                descricao: "Verificar todos os produtos",
                responsavel: "Lucas"
            });

        expect(resposta.status).toBe(200);

        expect(resposta.body).toMatchObject({
            id: tarefa.id,
            titulo: "Conferir estoque geral",
            responsavel: "Lucas",
            status: "A_FAZER"
        });
    });

    // TESTE 7 - Edição de tarefa inexistente
    test("Deve impedir a edicao de tarefa inexistente", async () => {
        const resposta = await request(app)
            .put("/api/tarefas/999")
            .send(tarefaTeste);

        expect(resposta.status).toBe(404);

        expect(resposta.body.erro).toBe(
            "Tarefa não encontrada."
        );
    });

    // TESTE 8 - Exclusão
    test("Deve excluir uma tarefa existente", async () => {
        const tarefa = await cadastrarTarefa();

        const resposta = await request(app)
            .delete(`/api/tarefas/${tarefa.id}`);

        expect(resposta.status).toBe(200);

        expect(resposta.body.mensagem).toBe(
            "Tarefa excluída com sucesso."
        );

        const listagem = await request(app)
            .get("/api/tarefas");

        expect(listagem.body).toHaveLength(0);
    });

    // TESTE 9 - Identificador inválido
    test("Deve impedir a exclusao com ID invalido", async () => {
        const resposta = await request(app)
            .delete("/api/tarefas/abc");

        expect(resposta.status).toBe(400);

        expect(resposta.body.erro).toBe(
            "ID da tarefa inválido."
        );
    });

    // TESTE 10 - Alteração de status
    test("Deve alterar o status de uma tarefa", async () => {
        const tarefa = await cadastrarTarefa();

        const resposta = await request(app)
            .patch(`/api/tarefas/${tarefa.id}/status`)
            .send({
                status: "EM_PROGRESSO"
            });

        expect(resposta.status).toBe(200);

        expect(resposta.body.status).toBe(
            "EM_PROGRESSO"
        );
    });

    // TESTE 11 - Status inválido
    test("Deve impedir a alteracao para status invalido", async () => {
        const tarefa = await cadastrarTarefa();

        const resposta = await request(app)
            .patch(`/api/tarefas/${tarefa.id}/status`)
            .send({
                status: "CANCELADO"
            });

        expect(resposta.status).toBe(400);

        expect(resposta.body.erro).toBe(
            "Status da tarefa inválido."
        );
    });

    // TESTE 12 - Indicadores sem tarefas
    test("Deve retornar indicadores zerados sem tarefas", async () => {
        const resposta = await request(app)
            .get("/api/tarefas/indicadores");

        expect(resposta.status).toBe(200);

        expect(resposta.body).toEqual({
            total: 0,
            a_fazer: 0,
            em_progresso: 0,
            concluidas: 0,
            taxa_conclusao: 0
        });
    });

    // TESTE 13 - Cálculo dos indicadores
    test("Deve calcular corretamente os indicadores", async () => {
        const tarefa1 = await cadastrarTarefa();

        await cadastrarTarefa({
            titulo: "Organizar entregas",
            descricao: "Planejamento logistico",
            responsavel: "Ana"
        });

        await request(app)
            .patch(`/api/tarefas/${tarefa1.id}/status`)
            .send({
                status: "CONCLUIDO"
            })
            .expect(200);

        const resposta = await request(app)
            .get("/api/tarefas/indicadores");

        expect(resposta.status).toBe(200);

        expect(resposta.body).toEqual({
            total: 2,
            a_fazer: 1,
            em_progresso: 0,
            concluidas: 1,
            taxa_conclusao: 50
        });
    });
});