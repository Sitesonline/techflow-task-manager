# TechFlow Task Manager

## Sobre o projeto

O TechFlow Task Manager é um sistema web de gerenciamento de tarefas desenvolvido para simular uma solução da empresa fictícia TechFlow Solutions, destinada a uma startup do setor de logística.

Projeto acadêmico da disciplina de Software Engineering (Engenharia de Software) da UniFECAF.

## Objetivo

Facilitar a organização das atividades operacionais, o acompanhamento do fluxo de trabalho e o monitoramento do desempenho das equipes.

## Escopo inicial (implementado)

- Cadastro, listagem, edição e exclusão de tarefas (CRUD).
- Definição de responsáveis e controle de status (A Fazer, Em Progresso e Concluído).
- Painel de indicadores e taxa de conclusão.
- Interface web responsiva com quadro Kanban e confirmação personalizada de exclusão.
- Persistência das tarefas no SQLite.

## Mudança de escopo — SM-001

**Solicitação simulada do cliente:** classificar tarefas por prioridade e permitir a filtragem, para facilitar a organização das atividades logísticas.

**Implementação:**

- Prioridades alta, média e baixa (`ALTA`, `MEDIA`, `BAIXA`).
- Seleção da prioridade no cadastro e na edição, com identificação visual nos cards.
- Filtro por prioridade integrado à API.
- Migração do SQLite, atribuindo prioridade média aos registros anteriores sem excluí-los.
- Indicadores gerais independentes do filtro.
- Dez testes adicionais para prioridades, filtros e migração.

## Metodologia ágil

O desenvolvimento utiliza Kanban no GitHub Projects, com as colunas Pendência (Todo), Em andamento (In Progress) e Feito (Done). A mudança de escopo é acompanhada como uma atividade adicional, preservando o histórico do planejamento inicial.

## Tecnologias utilizadas

- HTML5, CSS3 e JavaScript.
- Node.js 22, Express e SQLite (`node:sqlite`).
- Jest e Supertest para testes automatizados.
- ESLint para análise estática.
- Git, GitHub, GitHub Projects e GitHub Actions.

## Arquitetura

A interface utiliza a API REST do Express. As rotas encaminham as solicitações ao controller, responsável pelas validações e regras de negócio. O repository executa as consultas parametrizadas ao SQLite. Os models representam as tarefas, os status e as prioridades.

```text
public/             Interface web
src/
  controllers/      Regras de negócio e validações
  models/           Modelos e valores permitidos
  repositories/     Acesso ao SQLite
  routes/           Endpoints da API
  app.js            Configuração do Express
  database.js       Criação e migração do banco
  server.js         Inicialização do servidor
tests/              Testes automatizados
docs/               Diagramas UML
.github/workflows/  Pipeline de integração contínua
```

## Execução do projeto

Pré-requisitos: Git, Node.js 22.13 ou superior dentro da série 22 (recomenda-se uma versão corrigida e atualizada) e npm.

```bash
git clone https://github.com/Sitesonline/techflow-task-manager.git
cd techflow-task-manager
npm ci
npm start
```

Abra `http://localhost:3000` no navegador. O arquivo `techflow.db` é criado automaticamente caso não exista. A migração de prioridades também é executada na inicialização. Os registros são persistidos localmente.

## Endpoints da API

| Método | Endpoint | Finalidade |
| --- | --- | --- |
| GET | `/api` | Informações da API |
| GET | `/api/status` | Status do servidor e banco |
| GET | `/api/tarefas` | Listar tarefas |
| GET | `/api/tarefas?prioridade=ALTA` | Filtrar tarefas (ALTA, MEDIA ou BAIXA) |
| POST | `/api/tarefas` | Cadastrar tarefa |
| PUT | `/api/tarefas/:id` | Editar tarefa |
| DELETE | `/api/tarefas/:id` | Excluir tarefa |
| PATCH | `/api/tarefas/:id/status` | Alterar status |
| GET | `/api/tarefas/indicadores` | Consultar indicadores gerais |

Exemplo de dados para cadastro:

```json
{
  "titulo": "Conferir estoque",
  "descricao": "Verificar produtos no deposito",
  "responsavel": "Carlos",
  "prioridade": "ALTA"
}
```

## Diagramas UML

### Escopo inicial

- [Diagrama de casos de uso inicial](docs/diagrama-casos-de-uso.png)
- [Diagrama de classes inicial](docs/diagrama-classes.png)

### Escopo atualizado — SM-001

![Diagrama de casos de uso atualizado](docs/diagrama-casos-de-uso-v2.png)

![Diagrama de classes atualizado](docs/diagrama-classes-v2.png)

Os diagramas iniciais são preservados para demonstrar a evolução do projeto.

## Controle de qualidade

```bash
npm run lint
npm test
npm run test:coverage
```

Os testes de integração utilizam bancos temporários, sem modificar o banco real. O GitHub Actions executa a instalação de dependências, o ESLint, os testes e o relatório de cobertura em alterações enviadas à branch `main` e em pull requests destinados a ela.

### Resultados observados antes e depois da mudança de escopo

| Indicador | Antes | Depois |
| --- | ---: | ---: |
| Testes aprovados | 13/13 | 23/23 |
| Instruções | 85,81% | 88,82% |
| Condições | 65,45% | 72,85% |
| Funções | 90,32% | 90,90% |
| Linhas | 85,81% | 88,82% |

Os resultados correspondem aos relatórios locais do Jest. A cobertura refere-se aos arquivos analisados, não à totalidade da aplicação, e não equivale a uma auditoria de segurança.

- [Execuções de integração contínua](https://github.com/Sitesonline/techflow-task-manager/actions)
- [Execução aprovada após os novos testes](https://github.com/Sitesonline/techflow-task-manager/actions/runs/47558143472)

## Versionamento

Os commits seguem convenções semânticas: `feat` (funcionalidades), `fix` (correções), `docs` (documentação), `test` (testes), `chore` (configuração) e `ci` (integração contínua).

[Histórico de commits](https://github.com/Sitesonline/techflow-task-manager/commits/main/)

## Status do projeto

Escopo inicial e funcionalidade de prioridades implementados e testados. Projeto acadêmico em fase de finalização. A auditoria de dependências e a revisão da versão do ESLint ainda estão pendentes.

## Instituição

UniFECAF — Software Engineering.
