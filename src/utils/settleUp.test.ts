import { describe, expect, it } from 'vitest';
import type { Expense, ExpenseCategory, Person } from '../types/hisaab';
import { calculateSettleUp } from './settleUp';

function makeExpense(
  id: string,
  amountPaise: number,
  paidById: string,
  splitAmongIds: string[],
  category: ExpenseCategory = 'Food',
): Expense {
  return {
    id,
    groupId: 'g1',
    title: `Expense ${id}`,
    category,
    amountPaise,
    paidById,
    splitAmongIds,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

function createRng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('calculateSettleUp', () => {
  it('handles an empty group with zero balances and zero transactions', () => {
    const result = calculateSettleUp([], []);
    expect(result.balances).toEqual([]);
    expect(result.settlements).toEqual([]);
    expect(result.totalSpendPaise).toBe(0);
  });

  it('handles indivisible paise splits while keeping balances exact zero-sum', () => {
    const people: Person[] = [
      { id: 'a', name: 'Aarav' },
      { id: 'b', name: 'Bhavna' },
      { id: 'c', name: 'Chirag' },
    ];
    const expenses = [makeExpense('e1', 10000, 'a', ['a', 'b', 'c'])];
    const result = calculateSettleUp(people, expenses);

    const netSum = result.balances.reduce((acc, b) => acc + b.netPaise, 0);
    expect(netSum).toBe(0);
    expect(result.totalSpendPaise).toBe(10000);
    expect(result.settlements.length).toBeLessThanOrEqual(people.length - 1);
    expect(result.settlements).toEqual([
      { fromId: 'b', fromName: 'Bhavna', toId: 'a', toName: 'Aarav', amountPaise: 3333 },
      { fromId: 'c', fromName: 'Chirag', toId: 'a', toName: 'Aarav', amountPaise: 3333 },
    ]);
  });

  it('settles a single-payer N-person group in at most N - 1 transactions', () => {
    const people: Person[] = [
      { id: 'p1', name: 'P1' },
      { id: 'p2', name: 'P2' },
      { id: 'p3', name: 'P3' },
      { id: 'p4', name: 'P4' },
    ];
    const expenses = [
      makeExpense('e1', 40000, 'p1', ['p1', 'p2', 'p3', 'p4'], 'Accommodation'),
    ];
    const result = calculateSettleUp(people, expenses);
    expect(result.settlements).toHaveLength(3);
    expect(result.balances.reduce((s, b) => s + b.netPaise, 0)).toBe(0);
  });

  it('produces zero transactions when everyone pays their exact share', () => {
    const people: Person[] = [
      { id: 'a', name: 'A' },
      { id: 'b', name: 'B' },
    ];
    const expenses = [
      makeExpense('e1', 5000, 'a', ['a', 'b']),
      makeExpense('e2', 5000, 'b', ['a', 'b']),
    ];
    const result = calculateSettleUp(people, expenses);
    expect(result.settlements).toHaveLength(0);
    expect(result.balances.every((b) => b.netPaise === 0)).toBe(true);
  });

  it('satisfies zero-sum, integer-paise, <= N-1, and full-settlement invariants across 250 randomized scenarios', () => {
    const rng = createRng(42);

    for (let trial = 0; trial < 250; trial++) {
      const n = 2 + Math.floor(rng() * 14); // 2 to 15 people
      const people: Person[] = Array.from({ length: n }, (_, i) => ({
        id: `u${i}`,
        name: `User ${i}`,
      }));

      const expenseCount = 1 + Math.floor(rng() * 40);
      const expenses: Expense[] = [];

      for (let e = 0; e < expenseCount; e++) {
        const amountPaise = 1 + Math.floor(rng() * 500000); // 1 paisa to ₹5,000
        const paidById = people[Math.floor(rng() * n)].id;
        const splitAmongIds = people
          .filter(() => rng() < 0.6)
          .map((p) => p.id);
        if (splitAmongIds.length === 0) {
          splitAmongIds.push(people[Math.floor(rng() * n)].id);
        }
        expenses.push(makeExpense(`e-${trial}-${e}`, amountPaise, paidById, splitAmongIds));
      }

      const result = calculateSettleUp(people, expenses);

      const netSum = result.balances.reduce((sum, b) => sum + b.netPaise, 0);
      expect(netSum).toBe(0);

      expect(result.settlements.length).toBeLessThanOrEqual(n - 1);

      for (const s of result.settlements) {
        expect(Number.isInteger(s.amountPaise)).toBe(true);
        expect(s.amountPaise).toBeGreaterThan(0);
        expect(s.fromId).not.toBe(s.toId);
      }

      const postBalances = new Map<string, number>();
      for (const b of result.balances) {
        postBalances.set(b.personId, b.netPaise);
      }
      for (const s of result.settlements) {
        postBalances.set(s.fromId, (postBalances.get(s.fromId) ?? 0) + s.amountPaise);
        postBalances.set(s.toId, (postBalances.get(s.toId) ?? 0) - s.amountPaise);
      }
      for (const [, remaining] of postBalances) {
        expect(remaining).toBe(0);
      }
    }
  });
});
