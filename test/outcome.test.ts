import { describe, expect, it } from 'vitest';
import { act, award, startHand, winnings } from '../shared/engine';
import { outcomeLine } from '../src/components/Stage';
import { table } from './helpers';

const name = (id: string) => id.toUpperCase();

describe('outcome', () => {
  it('does not call uncalled chips a win', () => {
    let g = startHand(table([1000, 100]));
    g = act(g, g.toActId!, { kind: 'raise', amount: 1000 });
    g = act(g, g.toActId!, { kind: 'call' });
    g = award(g, { 0: ['p1'] });
    expect(outcomeLine(g, name)).toBe('P1 takes it');
    expect(winnings(g)).toEqual([{ potId: 0, id: 'p1', amount: 200 }]);
    expect(g.results.map((r) => [r.id, r.amount])).toEqual([
      ['p0', 900],
      ['p1', 200],
    ]);
  });

  it('still counts a side pot holding chips from someone who folded', () => {
    let g = startHand(table([1000, 1000, 50]));
    g = act(g, 'p0', { kind: 'raise', amount: 200 });
    g = act(g, 'p1', { kind: 'call' });
    g = act(g, 'p2', { kind: 'call' });
    g = act(g, 'p1', { kind: 'check' });
    g = act(g, 'p0', { kind: 'raise', amount: 100 });
    g = act(g, 'p1', { kind: 'fold' });
    g = award(g, { 0: ['p2'] });
    expect(outcomeLine(g, name)).toBe('P0 and P2 take pots');
  });

  it('says walk only when the big blind never had to raise', () => {
    let walk = startHand(table([1000, 1000, 1000]));
    walk = act(walk, 'p0', { kind: 'fold' });
    walk = act(walk, 'p1', { kind: 'fold' });
    expect(outcomeLine(walk, name)).toBe('A walk for P2');

    let raised = startHand(table([1000, 1000, 1000]));
    raised = act(raised, 'p0', { kind: 'raise', amount: 40 });
    raised = act(raised, 'p1', { kind: 'fold' });
    raised = act(raised, 'p2', { kind: 'raise', amount: 200 });
    raised = act(raised, 'p0', { kind: 'fold' });
    expect(outcomeLine(raised, name)).toBe('P2 takes it');
  });

  it('a walk with no small blind posted is still a win', () => {
    let g = startHand(table([1000, 1000], { sb: 0 }));
    g = act(g, g.toActId!, { kind: 'fold' });
    expect(outcomeLine(g, name)).toBe('A walk for P1');
    expect(winnings(g)).toHaveLength(1);
  });
});
