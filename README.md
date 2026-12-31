# TankOps

[![testes](https://github.com/DeividGalindo/TankOps/actions/workflows/testes.yml/badge.svg)](https://github.com/DeividGalindo/TankOps/actions/workflows/testes.yml)

**Plataforma em TypeScript que opera várias contas de um jogo de navegador sem abrir o jogo**, com um painel web que mostra em tempo real o que cada conta está fazendo.

> **Sobre este repositório:** é a vitrine do projeto. O código completo é privado. Aqui estão a arquitetura, as decisões técnicas, telas do painel e amostras de código com testes. Todas as telas usam dados fictícios.

![Painel com a lista de contas, estado e módulos de cada uma](docs/img/contas.png)

## O problema

Tarefas diárias repetitivas em várias contas exigem horas de atenção e uma janela de jogo aberta para cada uma. O TankOps reúne tudo em um painel e decide o que cada conta faz a cada momento do dia.

## O que ele faz

- **Cliente sem interface gráfica:** mantém a comunicação em tempo real, com reconexão automática.
- **Agenda por prioridade:** antes de um evento com hora marcada, a conta espera um ponto seguro para parar o que fazia. Se o horário aperta, sai na hora. Depois do evento, volta às outras tarefas.
- **Coordenação entre contas:** contas formam duplas e grupos, com regras para não disputar a mesma parceira.
- **Simulação física:** calcula trajetórias com vento, gravidade e terreno destrutível, e compara o previsto com o resultado real.
- **Painel ao vivo:** estado, batalha animada, agenda, logs e configuração de cada módulo.

## Telas

**Conta em detalhe:** batalha ao vivo, com a trajetória prevista (tracejada) sobre a real

![Tela de uma conta com batalha ao vivo, módulos e eventos](docs/img/conta.png)

| Módulos | Grupos e duplas |
|---|---|
| ![Configuração dos módulos](docs/img/modulos.png) | ![Configuração de duplas e grupos](docs/img/grupos.png) |

**Logs estruturados por módulo**

![Logs de uma conta](docs/img/logs.png)

## Arquitetura

```mermaid
flowchart LR
    P["Painel<br/>React + Vite"] -->|REST| A["API<br/>Fastify"]
    A -->|SSE| P
    A <-->|Pub/Sub e Streams| R[("Redis")]
    R <--> W["Worker<br/>uma sessão por conta"]
    W <-->|TCP| G["Servidor do jogo"]
```

O painel nunca fala com o worker diretamente. O Redis separa os dois, então reiniciar a API não derruba nenhuma conta. Detalhes em [docs/arquitetura.md](docs/arquitetura.md) e [docs/decisoes.md](docs/decisoes.md).

## Tecnologias

| Camada | Uso |
|---|---|
| Linguagem | TypeScript em Node.js 24, monorepo com pnpm |
| API | Fastify, REST e Server-Sent Events |
| Painel | React 19, Vite, CSS próprio com temas claro e escuro |
| Dados | Redis com persistência em disco |
| Qualidade | Vitest e verificação de tipos |
| Entrega | GitHub Actions, PM2 e nginx |

## Em números

| | |
|---|---|
| Código-fonte, sem testes | cerca de 25 mil linhas |
| Testes automatizados | mais de 430 casos em 56 arquivos |
| Organização | 4 aplicações e 2 pacotes compartilhados |

## Amostras de código

| Amostra | O que mostra |
|---|---|
| [samples/secrets](samples/secrets) | Cifragem autenticada de credenciais (AES-256-GCM), adaptada do projeto |
| [samples/scheduler](samples/scheduler) | Modelo simplificado, escrito para esta vitrine, da regra de prioridade com interrupção em ponto seguro |

Sem dependências externas. Com Node.js 24 ou superior:

```bash
npm test
```

## Autoria

Desenvolvido por **Deivid Galindo**, com contribuição de [@MagnataFT123](https://github.com/MagnataFT123).

[LinkedIn](https://www.linkedin.com/in/deividgalindo) · [GitHub](https://github.com/DeividGalindo)

Projeto independente, sem vínculo com a empresa responsável pelo jogo. Direitos reservados, veja [LICENSE](LICENSE).

---

### In English

TankOps is a TypeScript platform that runs multiple browser-game accounts without opening the game, with a real-time web dashboard. It features a headless network client, a preemptive priority scheduler, multi-account coordination and trajectory simulation. Stack: Node.js, Fastify, React, Redis, GitHub Actions. This repository is a showcase: the full source is private, and all screenshots use fictional data.
