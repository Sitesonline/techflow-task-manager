const API = "/api/tarefas";

// Elementos da interface
const modal = document.getElementById("modal");
const formulario = document.getElementById("form-tarefa");
const mensagem = document.getElementById("mensagem");
const erroForm = document.getElementById("erro-form");

const statusDisponiveis = {
    A_FAZER: "A Fazer",
    EM_PROGRESSO: "Em Progresso",
    CONCLUIDO: "Concluído"
};

const prioridadesDisponiveis = {
    ALTA: "ALTA",
    MEDIA: "MÉDIA",
    BAIXA: "BAIXA"
};

const filtroPrioridade = document.getElementById(
    "filtro-prioridade"
);

let ultimaConsulta = 0;

// Realiza solicitações para a API
async function requisicao(url, metodo = "GET", dados) {
    const opcoes = { method: metodo };

    if (dados !== undefined) {
        opcoes.headers = {
            "Content-Type": "application/json"
        };

        opcoes.body = JSON.stringify(dados);
    }

    const resposta = await fetch(url, opcoes);
    const resultado = await resposta.json();

    if (!resposta.ok) {
        throw new Error(
            resultado.erro || "Erro ao realizar operação."
        );
    }

    return resultado;
}

// Exibe mensagens ao usuário
function mostrarMensagem(texto, erro = false) {
    mensagem.textContent = texto;
    mensagem.classList.toggle("erro", erro);
}

// Atualiza os indicadores do painel
function atualizarIndicadores(dados) {
    document.getElementById("total").textContent =
        dados.total;

    document.getElementById("a-fazer").textContent =
        dados.a_fazer;

    document.getElementById("em-progresso").textContent =
        dados.em_progresso;

    document.getElementById("concluidas").textContent =
        dados.concluidas;

    document.getElementById("taxa").textContent =
        `${dados.taxa_conclusao}%`;

    document.getElementById("barra-progresso").value =
        dados.taxa_conclusao;
}

// Cria elementos HTML de forma segura
function criarElemento(tag, classe, texto) {
    const elemento = document.createElement(tag);

    if (classe) {
        elemento.className = classe;
    }

    if (texto !== undefined) {
        elemento.textContent = texto;
    }

    return elemento;
}

// Cria um card para cada tarefa
function criarCard(tarefa) {
    const card = criarElemento("article", "task-card");

    const id = criarElemento(
        "span",
        "task-id",
        `TAREFA #${tarefa.id}`
    );

    const prioridade = tarefa.prioridade || "MEDIA";

    const prioridadeVisual = criarElemento(
        "span",
        `task-priority priority-${prioridade.toLowerCase()}`,
        prioridadesDisponiveis[prioridade]
    );

    const cabecalho = criarElemento(
        "div",
        "task-top"
    );

    cabecalho.append(id, prioridadeVisual);

    const titulo = criarElemento(
        "h3",
        "",
        tarefa.titulo
    );

    const descricao = criarElemento(
        "p",
        "task-description",
        tarefa.descricao || "Sem descrição."
    );

    const responsavel = criarElemento(
        "p",
        "task-owner",
        `Responsável: ${tarefa.responsavel}`
    );

    // Seletor para alterar o status
    const select = document.createElement("select");

    select.setAttribute(
        "aria-label",
        `Status da tarefa ${tarefa.id}`
    );

    Object.entries(statusDisponiveis).forEach(
        ([valor, nome]) => {
            const option = document.createElement("option");

            option.value = valor;
            option.textContent = nome;

            select.appendChild(option);
        }
    );

    select.value = tarefa.status;

    select.addEventListener("change", async () => {
        select.disabled = true;

        try {
            await requisicao(
                `${API}/${tarefa.id}/status`,
                "PATCH",
                { status: select.value }
            );

            await carregarDados();

            mostrarMensagem("Status atualizado com sucesso.");
        } catch (erro) {
            select.value = tarefa.status;
            mostrarMensagem(erro.message, true);
        } finally {
            select.disabled = false;
        }
    });

    // Botões de edição e exclusão
    const acoes = criarElemento("div", "task-actions");

    const editar = criarElemento(
        "button",
        "btn-edit",
        "Editar"
    );

    editar.addEventListener("click", () => {
        abrirModal(tarefa);
    });

    const excluir = criarElemento(
        "button",
        "btn-delete",
        "Excluir"
    );

    excluir.addEventListener("click", () => {
    excluirTarefa(tarefa);
});

    acoes.append(editar, excluir);

    card.append(
    cabecalho,
    titulo,
    descricao,
    responsavel,
    select,
    acoes
);

    return card;
}

// Distribui as tarefas entre as colunas
function renderizarTarefas(tarefas) {
    const colunas = [
        {
            status: "A_FAZER",
            lista: "lista-todo",
            contador: "contador-todo"
        },
        {
            status: "EM_PROGRESSO",
            lista: "lista-progress",
            contador: "contador-progress"
        },
        {
            status: "CONCLUIDO",
            lista: "lista-done",
            contador: "contador-done"
        }
    ];

    colunas.forEach(coluna => {
        const lista = document.getElementById(coluna.lista);

        lista.replaceChildren();

        const filtradas = tarefas.filter(
            tarefa => tarefa.status === coluna.status
        );

        document.getElementById(
            coluna.contador
        ).textContent = filtradas.length;

        if (filtradas.length === 0) {
            lista.appendChild(
                criarElemento(
                    "p",
                    "empty",
                    "Nenhuma tarefa nesta coluna."
                )
            );
        }

        filtradas.forEach(tarefa => {
            lista.appendChild(criarCard(tarefa));
        });
    });
}

// Consulta o backend com filtro de prioridade
async function carregarDados() {
    const consultaAtual = ++ultimaConsulta;

    const prioridade = filtroPrioridade.value;

    const urlTarefas = prioridade
        ? `${API}?prioridade=${encodeURIComponent(prioridade)}`
        : API;

    const [tarefas, indicadores] = await Promise.all([
        requisicao(urlTarefas),
        requisicao(`${API}/indicadores`)
    ]);

    // Evita exibir resultados de consultas antigas
    if (consultaAtual !== ultimaConsulta) {
        return;
    }

    renderizarTarefas(tarefas);
    atualizarIndicadores(indicadores);
}

// Abre o formulário de cadastro ou edição
function abrirModal(tarefa = null) {
    formulario.reset();
    erroForm.textContent = "";

    document.getElementById("modal-titulo").textContent =
        tarefa ? "Editar tarefa" : "Nova tarefa";

    document.getElementById("tarefa-id").value =
        tarefa ? tarefa.id : "";

    document.getElementById("titulo").value =
        tarefa ? tarefa.titulo : "";

    document.getElementById("descricao").value =
        tarefa ? tarefa.descricao : "";

    document.getElementById("responsavel").value =
        tarefa ? tarefa.responsavel : "";

    document.getElementById("prioridade").value =
        tarefa ? (tarefa.prioridade || "MEDIA") : "MEDIA";

    modal.showModal();
}

// Cadastra ou edita uma tarefa
formulario.addEventListener("submit", async evento => {
    evento.preventDefault();

    const id = document.getElementById("tarefa-id").value;
    const botaoSalvar = document.getElementById("salvar");

    const dados = {
        titulo: document.getElementById("titulo").value,
        descricao: document.getElementById("descricao").value,
        responsavel: document.getElementById("responsavel").value,
        prioridade: document.getElementById("prioridade").value
    };

    erroForm.textContent = "";
    botaoSalvar.disabled = true;

    try {
        if (id) {
            await requisicao(
                `${API}/${id}`,
                "PUT",
                dados
            );
        } else {
            await requisicao(API, "POST", dados);
        }

        modal.close();

        try {
            await carregarDados();

            mostrarMensagem(
                id
                    ? "Tarefa editada com sucesso."
                    : "Tarefa cadastrada com sucesso."
            );
        } catch {
            mostrarMensagem(
                "Tarefa salva. Clique em Atualizar para recarregar o painel.",
                true
            );
        }

    } catch (erro) {
        erroForm.textContent = erro.message;
    } finally {
        botaoSalvar.disabled = false;
    }
});

// Abre o modal personalizado de confirmação
function confirmarExclusao(tarefa) {
    const modalExclusao = document.getElementById(
        "modal-exclusao"
    );

    const nomeTarefa = document.getElementById(
        "nome-tarefa-exclusao"
    );

    nomeTarefa.textContent = tarefa.titulo;

    // Evita reutilizar uma confirmação anterior
    modalExclusao.returnValue = "cancelar";

    return new Promise(resolve => {
        modalExclusao.addEventListener("close", () => {
            resolve(
                modalExclusao.returnValue === "confirmar"
            );
        }, { once: true });

        modalExclusao.showModal();
    });
}

// Exclui uma tarefa após a confirmação
async function excluirTarefa(tarefa) {
    const confirmar = await confirmarExclusao(tarefa);

    if (!confirmar) {
        return;
    }

    try {
        await requisicao(
            `${API}/${tarefa.id}`,
            "DELETE"
        );
    } catch (erro) {
        mostrarMensagem(erro.message, true);
        return;
    }

    try {
        await carregarDados();

        mostrarMensagem(
            "Tarefa excluída com sucesso."
        );
    } catch {
        mostrarMensagem(
            "Tarefa excluída. Clique em Atualizar para recarregar o painel.",
            true
        );
    }
}

// Eventos dos botões
document.getElementById("nova-tarefa")
    .addEventListener("click", () => abrirModal());

document.getElementById("fechar-modal")
    .addEventListener("click", () => modal.close());

document.getElementById("cancelar")
    .addEventListener("click", () => modal.close());

document.getElementById("atualizar")
    .addEventListener("click", async () => {
        try {
            await carregarDados();

            mostrarMensagem("Painel atualizado.");
        } catch (erro) {
            mostrarMensagem(erro.message, true);
        }
    });

// Atualiza o quadro quando o filtro for alterado
filtroPrioridade.addEventListener("change", async () => {
    try {
        await carregarDados();

        mostrarMensagem("");
    } catch (erro) {
        mostrarMensagem(erro.message, true);
    }
});

    // Carregamento inicial do sistema
carregarDados().catch(erro => {
    mostrarMensagem(erro.message, true);
});