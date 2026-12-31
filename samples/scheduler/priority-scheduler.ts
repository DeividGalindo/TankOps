// Modelo simplificado, escrito para esta vitrine, da regra de prioridade do TankOps: cada conta executa
// uma tarefa por vez, a de maior prioridade ganha, e a tarefa em andamento só cede a vez em um ponto seguro.

export interface Task {
  name: string;
  /** 0 = mais urgente */
  priority: number;
  /** a tarefa tem trabalho a fazer agora? */
  wants(): boolean;
  /** false enquanto interromper deixaria o estado inconsistente */
  canYield(): boolean;
  start(): void;
  stop(reason: string): void;
}

export type Decision =
  | { action: 'idle' }
  | { action: 'keep'; task: string }
  | { action: 'wait'; task: string; for: string }
  | { action: 'start'; task: string; preempted?: string };

export class PriorityScheduler {
  private readonly tasks: readonly Task[];
  private running: Task | null = null;

  constructor(tasks: readonly Task[]) {
    // sort é estável: empate de prioridade mantém a ordem de cadastro
    this.tasks = [...tasks].sort((a, b) => a.priority - b.priority);
  }

  get current(): string | null {
    return this.running?.name ?? null;
  }

  /** Uma rodada de decisão. Determinística: o mesmo estado sempre gera a mesma escolha. */
  tick(): Decision {
    const previous = this.running;
    if (previous && !previous.wants() && previous.canYield()) {
      previous.stop('concluída');
      this.running = null;
    }

    const next = this.tasks.find((t) => t.wants());
    const active = this.running;

    if (active) {
      const outranked = next && next !== active && next.priority < active.priority;
      if (!outranked) return { action: 'keep', task: active.name };
      if (!active.canYield()) return { action: 'wait', task: next.name, for: active.name };
      active.stop(`prioridade para ${next.name}`);
      this.running = next;
      next.start();
      return { action: 'start', task: next.name, preempted: active.name };
    }

    if (!next) return { action: 'idle' };
    this.running = next;
    next.start();
    return { action: 'start', task: next.name };
  }
}
