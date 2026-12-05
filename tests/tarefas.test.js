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

// ==========================================
// MUDANCA DE ESCOPO - PRIORIDADES E FILTROS
// ==========================================

describe("Mudanca de escopo - Prioridades", () => {

    // TESTE 14 - Prioridade padrao
    test("Deve cadastrar tarefa com prioridade media por padrao", async () => {
        const tarefa = await cadastrarTarefa();

        expect(tarefa.prioridade).toBe("MEDIA");
    });

    // TESTE 15 - Cadastro com prioridades
    test("Deve cadastrar tarefas com prioridade alta e baixa", async () => {
        const tarefaAlta = await cadastrarTarefa({
            ...tarefaTeste,
            prioridade: "ALTA"
        });

        const tarefaBaixa = await cadastrarTarefa({
            ...tarefaTeste,
            prioridade: "BAIXA"
        });

        expect(tarefaAlta.prioridade).toBe("ALTA");
        expect(tarefaBaixa.prioridade).toBe("BAIXA");
    });

    // TESTE 16 - Prioridade invalida no cadastro
    test("Deve rejeitar cadastro com prioridade invalida", async () => {
        const resposta = await request(app)
            .post("/api/tarefas")
            .send({
                ...tarefaTeste,
                prioridade: "URGENTE"
            });

        expect(resposta.status).toBe(400);

        expect(resposta.body.erro).toBe(
            "Prioridade da tarefa inválida."
        );
    });

    // TESTE 17 - Edicao da prioridade
    test("Deve permitir editar a prioridade de uma tarefa", async () => {
        const tarefa = await cadastrarTarefa();

        const resposta = await request(app)
            .put(`/api/tarefas/${tarefa.id}`)
            .send({
                ...tarefaTeste,
                prioridade: "ALTA"
            });

        expect(resposta.status).toBe(200);
        expect(resposta.body.prioridade).toBe("ALTA");
    });

    // TESTE 18 - Preservacao da prioridade
    test("Deve preservar a prioridade quando nao informada na edicao", async () => {
        const tarefa = await cadastrarTarefa({
            ...tarefaTeste,
            prioridade: "ALTA"
        });

        const resposta = await request(app)
            .put(`/api/tarefas/${tarefa.id}`)
            .send({
                ...tarefaTeste,
                titulo: "Conferir estoque geral"
            });

        expect(resposta.status).toBe(200);
        expect(resposta.body.prioridade).toBe("ALTA");
    });

    // TESTE 19 - Prioridade invalida na edicao
    test("Deve rejeitar prioridade invalida durante a edicao", async () => {
        const tarefa = await cadastrarTarefa();

        const resposta = await request(app)
            .put(`/api/tarefas/${tarefa.id}`)
            .send({
                ...tarefaTeste,
                prioridade: "INVALIDA"
            });

        expect(resposta.status).toBe(400);

        expect(resposta.body.erro).toBe(
            "Prioridade da tarefa inválida."
        );
    });

    // TESTE 20 - Filtro por prioridade
    test("Deve filtrar corretamente as tres prioridades", async () => {
        const prioridades = ["ALTA", "MEDIA", "BAIXA"];

        for (const prioridade of prioridades) {
            await cadastrarTarefa({
                ...tarefaTeste,
                prioridade
            });
        }

        for (const prioridade of prioridades) {
            const resposta = await request(app)
                .get(`/api/tarefas?prioridade=${prioridade}`);

            expect(resposta.status).toBe(200);
            expect(resposta.body).toHaveLength(1);

            expect(resposta.body[0].prioridade).toBe(
                prioridade
            );
        }
    });

    // TESTE 21 - Filtro invalido
    test("Deve rejeitar filtro com prioridade invalida", async () => {
        const resposta = await request(app)
            .get("/api/tarefas?prioridade=URGENTE");

        expect(resposta.status).toBe(400);

        expect(resposta.body.erro).toBe(
            "Prioridade da tarefa inválida."
        );
    });

    // TESTE 22 - Indicadores gerais
    test("Deve manter indicadores gerais independentes dos filtros", async () => {
        const tarefa = await cadastrarTarefa({
            ...tarefaTeste,
            prioridade: "ALTA"
        });

        await cadastrarTarefa({
            ...tarefaTeste,
            prioridade: "BAIXA"
        });

        await request(app)
            .patch(`/api/tarefas/${tarefa.id}/status`)
            .send({
                status: "CONCLUIDO"
            })
            .expect(200);

        await request(app)
            .get("/api/tarefas?prioridade=ALTA")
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

    // TESTE 23 - Migracao do banco de dados
    test("Deve migrar banco antigo sem perder tarefas", () => {
        const fs = require("node:fs");
        const os = require("node:os");
        const path = require("node:path");
        const { DatabaseSync } = require("node:sqlite");

        const pasta = fs.mkdtempSync(
            path.join(os.tmpdir(), "techflow-")
        );

        const arquivo = path.join(pasta, "teste.db");

        try {
            const bancoAntigo = new DatabaseSync(arquivo);

            try {
                bancoAntigo.exec(`
                    CREATE TABLE tarefas (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        titulo TEXT NOT NULL,
                        descricao TEXT NOT NULL DEFAULT '',
                        responsavel TEXT NOT NULL,
                        status TEXT NOT NULL DEFAULT 'A_FAZER',
                        criado_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
                    );

                    INSERT INTO tarefas (
                        titulo,
                        descricao,
                        responsavel,
                        status
                    )
                    VALUES (
                        'Tarefa antiga',
                        'Registro anterior',
                        'Carlos',
                        'CONCLUIDO'
                    );
                `);
            } finally {
                bancoAntigo.close();
            }

            const bancoMigrado = criarBanco(arquivo);

            try {
                const tarefa = bancoMigrado.prepare(`
                    SELECT * FROM tarefas WHERE id = 1
                `).get();

                expect(tarefa).toMatchObject({
                    id: 1,
                    titulo: "Tarefa antiga",
                    descricao: "Registro anterior",
                    responsavel: "Carlos",
                    status: "CONCLUIDO",
                    prioridade: "MEDIA"
                });
            } finally {
                bancoMigrado.close();
            }
        } finally {
            fs.rmSync(pasta, {
                recursive: true,
                force: true
            });
        }
    });
});