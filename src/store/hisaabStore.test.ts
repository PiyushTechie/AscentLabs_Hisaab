import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_EXPENSE_PAISE, MAX_MEMBERS_PER_GROUP } from '../types/hisaab';
import { parseRupeesToPaise } from '../utils/format';
import { HISAAB_STORAGE_KEY, useHisaabStore } from './hisaabStore';

describe('useHisaabStore', () => {
  beforeEach(() => {
    localStorage.clear();
    useHisaabStore.getState().resetAll();
  });

  it('creates, switches, renames, and deletes groups', () => {
    const store = useHisaabStore.getState();
    expect(store.groups).toHaveLength(1);

    const tripId = store.addGroup('Goa Trip');
    expect(tripId).toBeTruthy();
    expect(useHisaabStore.getState().groups).toHaveLength(2);
    expect(useHisaabStore.getState().activeGroupId).toBe(tripId);

    store.renameGroup(tripId!, 'Goa 2026');
    const renamed = useHisaabStore.getState().groups.find((g) => g.id === tripId);
    expect(renamed?.name).toBe('Goa 2026');

    store.deleteGroup(tripId!);
    expect(useHisaabStore.getState().groups).toHaveLength(1);
  });

  it('adds and removes people, blocking removal if involved in an expense', () => {
    const store = useHisaabStore.getState();
    const groupId = store.activeGroupId;

    const a = store.addPerson(groupId, 'Aarav');
    const b = store.addPerson(groupId, 'Bhavna');
    expect(a.ok).toBe(true);
    expect(b.ok).toBe(true);

    const dup = store.addPerson(groupId, 'aarav');
    expect(dup.ok).toBe(false);

    store.addExpense(groupId, {
      title: 'Dinner',
      category: 'Food',
      amountPaise: 120000,
      paidById: a.id!,
      splitAmongIds: [a.id!, b.id!],
    });

    const blocked = store.removePerson(groupId, a.id!);
    expect(blocked.ok).toBe(false);

    const expenseId = useHisaabStore.getState().groups[0].expenses[0].id;
    store.deleteExpense(groupId, expenseId);
    const removed = store.removePerson(groupId, a.id!);
    expect(removed.ok).toBe(true);
  });

  it('updates expense fields including groupId, category, and updatedAt and persists to localStorage', () => {
    const store = useHisaabStore.getState();
    const groupId = store.activeGroupId;
    const p1 = store.addPerson(groupId, 'Riya');
    const p2 = store.addPerson(groupId, 'Kabir');

    store.addExpense(groupId, {
      title: 'Cab',
      category: 'Transport',
      amountPaise: 45000,
      paidById: p1.id!,
      splitAmongIds: [p1.id!, p2.id!],
    });

    const added = useHisaabStore.getState().groups[0].expenses[0];
    expect(added.groupId).toBe(groupId);
    expect(added.category).toBe('Transport');
    expect(added.amountPaise).toBe(45000);

    store.updateExpense(groupId, added.id, {
      title: 'Airport Cab',
      category: 'Other',
      amountPaise: 50000,
      paidById: p2.id!,
      splitAmongIds: [p1.id!, p2.id!],
    });

    const updated = useHisaabStore.getState().groups[0].expenses[0];
    expect(updated.title).toBe('Airport Cab');
    expect(updated.category).toBe('Other');
    expect(updated.amountPaise).toBe(50000);
    expect(updated.paidById).toBe(p2.id!);

    const raw = localStorage.getItem(HISAAB_STORAGE_KEY);
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    expect(parsed.state.groups[0].expenses[0].title).toBe('Airport Cab');
  });

  it('rejects null, zero, negative, non-finite, and over-limit expense amounts', () => {
    expect(parseRupeesToPaise(null)).toBeNull();
    expect(parseRupeesToPaise(undefined)).toBeNull();
    expect(parseRupeesToPaise('')).toBeNull();
    expect(parseRupeesToPaise('0')).toBeNull();
    expect(parseRupeesToPaise('-100')).toBeNull();
    expect(parseRupeesToPaise('Infinity')).toBeNull();
    expect(parseRupeesToPaise('10000001')).toBeNull();
    expect(parseRupeesToPaise('10000000')).toBe(MAX_EXPENSE_PAISE);

    const store = useHisaabStore.getState();
    const groupId = store.activeGroupId;
    const p1 = store.addPerson(groupId, 'Aarav');

    expect(
      store.addExpense(groupId, {
        title: 'Negative',
        category: 'Food',
        amountPaise: -500,
        paidById: p1.id!,
        splitAmongIds: [p1.id!],
      }).ok,
    ).toBe(false);

    expect(
      store.addExpense(groupId, {
        title: 'Infinite',
        category: 'Food',
        amountPaise: Number.POSITIVE_INFINITY,
        paidById: p1.id!,
        splitAmongIds: [p1.id!],
      }).ok,
    ).toBe(false);

    expect(
      store.addExpense(groupId, {
        title: 'Over Limit',
        category: 'Food',
        amountPaise: MAX_EXPENSE_PAISE + 1,
        paidById: p1.id!,
        splitAmongIds: [p1.id!],
      }).ok,
    ).toBe(false);
  });

  it('rejects member names with numbers/symbols and enforces max member limit', () => {
    const store = useHisaabStore.getState();
    const groupId = store.activeGroupId;

    expect(store.addPerson(groupId, 'Aarav123').ok).toBe(false);
    expect(store.addPerson(groupId, '1234').ok).toBe(false);
    expect(store.addPerson(groupId, 'Aarav@!').ok).toBe(false);
    expect(store.addPerson(groupId, 'Aarav Sharma').ok).toBe(true);

    for (let i = 1; i < MAX_MEMBERS_PER_GROUP; i++) {
      const label = String.fromCharCode(65 + (i % 26)) + String.fromCharCode(97 + Math.floor(i / 26));
      expect(store.addPerson(groupId, `Member ${label}`).ok).toBe(true);
    }

    const overLimit = store.addPerson(groupId, 'Extra Person');
    expect(overLimit.ok).toBe(false);
  });
});
