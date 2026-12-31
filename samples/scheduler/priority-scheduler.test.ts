import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { PriorityScheduler, type Task } from './priority-scheduler.ts';

function fake(name: string, priority: number) {
  const state = { wants: false, safe: true, log: [] as string[] };
  const task: Task = {
    name,
    priority,
    wants: () => state.wants,
    canYield: () => state.safe,
    start: () => void state.log.push('start'),
    stop: (reason) => void state.log.push(`stop: ${reason}`),
  };
  return { task, state };
}

describe('PriorityScheduler', () => {
  it('fica ocioso sem trabalho', () => {
    assert.deepEqual(new PriorityScheduler([fake('rotina', 4).task]).tick(), { action: 'idle' });
  });

  it('escolhe a mais urgente, qualquer que seja a ordem de cadastro', () => {
    const rotina = fake('rotina', 4);
    const evento = fake('evento', 0);
    rotina.state.wants = evento.state.wants = true;
    assert.deepEqual(new PriorityScheduler([rotina.task, evento.task]).tick(), { action: 'start', task: 'evento' });
  });

  it('interrompe a tarefa menos urgente e volta para ela depois', () => {
    const rotina = fake('rotina', 4);
    const evento = fake('evento', 0);
    const s = new PriorityScheduler([rotina.task, evento.task]);
    rotina.state.wants = true;
    s.tick();
    evento.state.wants = true;
    assert.deepEqual(s.tick(), { action: 'start', task: 'evento', preempted: 'rotina' });
    evento.state.wants = false;
    assert.deepEqual(s.tick(), { action: 'start', task: 'rotina' });
    assert.deepEqual(rotina.state.log, ['start', 'stop: prioridade para evento', 'start']);
  });

  it('espera o ponto seguro antes de interromper', () => {
    const rotina = fake('rotina', 4);
    const evento = fake('evento', 0);
    const s = new PriorityScheduler([rotina.task, evento.task]);
    rotina.state.wants = true;
    s.tick();
    rotina.state.safe = false;
    evento.state.wants = true;
    assert.deepEqual(s.tick(), { action: 'wait', task: 'evento', for: 'rotina' });
    assert.equal(s.current, 'rotina');
    rotina.state.safe = true;
    assert.equal(s.tick().action, 'start');
    assert.equal(s.current, 'evento');
  });

  it('não troca entre tarefas de mesma prioridade', () => {
    const a = fake('a', 2);
    const b = fake('b', 2);
    const s = new PriorityScheduler([a.task, b.task]);
    b.state.wants = true;
    s.tick();
    a.state.wants = true;
    assert.deepEqual(s.tick(), { action: 'keep', task: 'b' });
  });
});
