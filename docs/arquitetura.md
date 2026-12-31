# Arquitetura

O TankOps é um monorepo com processos independentes que se comunicam pelo Redis.

| Parte | Responsabilidade |
|---|---|
| Painel | Interface em React. Recebe um retrato inicial do estado e depois só as mudanças. |
| API | Autentica o operador, valida comandos e transmite eventos ao painel. |
| Worker | Mantém a sessão de cada conta e executa as tarefas. |
| Pacote de protocolo | Codifica e interpreta mensagens. Não conhece Redis nem painel, o que facilita testar. |
| Pacote compartilhado | Tipos e contrato entre worker, API e painel. |

## Caminho de um comando

```mermaid
sequenceDiagram
    participant P as Painel
    participant A as API
    participant R as Redis
    participant W as Worker
    P->>A: ligar conta
    A->>R: publica comando com id
    R->>W: entrega
    W->>R: responde com o mesmo id
    R->>A: entrega resposta
    A->>P: resultado
    W->>R: publica novo estado
    R->>A: evento
    A-->>P: atualização via SSE
```

O id liga a resposta ao pedido, então o painel sabe se o comando foi mesmo aplicado.

## Dados no Redis

- **Chaves:** último estado e configuração de cada conta. Quem abre o painel vê tudo na hora.
- **Pub/Sub:** comandos e mudanças frequentes, que não precisam de histórico.
- **Streams:** eventos que precisam de histórico, com tamanho limitado.

## Agendamento

| Prioridade | Tipo de tarefa |
|---|---|
| P0 | Evento com hora marcada |
| P1 | Ciclo diário |
| P2 e P3 | Atividades feitas uma vez por dia |
| P4 | Tarefas contínuas |

Uma tarefa mais urgente pede a vez. Normalmente, a que está rodando cede em um ponto seguro, por exemplo entre duas batalhas. A exceção é o evento com hora marcada: quando falta pouco, a conta sai até de uma batalha em andamento. Um modelo simplificado da regra do ponto seguro está em [samples/scheduler](../samples/scheduler).

## Credenciais

As senhas das contas são guardadas cifradas com AES-256-GCM e nunca são devolvidas pela API. A chave mestra fica só no ambiente do servidor, e o processo não inicia sem ela.
