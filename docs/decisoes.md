# Decisões técnicas

### Redis entre a API e o worker

**Alternativa:** um processo único.
**Escolha:** processos separados com Redis no meio.
**Motivo:** a API pode reiniciar ou falhar sem derrubar as sessões das contas, que vivem em outro processo. O custo é manter mais um serviço.

### SSE em vez de WebSocket no painel

**Motivo:** o fluxo contínuo é só do servidor para o navegador, e os comandos já usam REST. O SSE reconecta sozinho e passa por proxies HTTP comuns.

### Retrato inicial mais mudanças

**Motivo:** ao abrir ou reconectar, o painel recebe o estado completo e depois só as diferenças. Assim, depois de uma queda, a tela volta ao estado atual sem precisar recarregar a página.

### Testes sem depender do jogo

**Motivo:** um serviço externo é lento, instável e fora do meu controle. Os testes usam um servidor simulado para a conexão e sessões simuladas para as tarefas, e cobrem os principais fluxos.

### Previsão comparada com o resultado

**Motivo:** cada tiro da própria conta é registrado com o ponto previsto e o ponto em que de fato caiu. A diferença aparece no painel e ajuda a perceber quando a simulação precisa de ajuste.

### Fato separado de hipótese

**Motivo:** é fácil tratar suposição como verdade. A documentação interna marca o que foi confirmado e o que ainda é hipótese.
