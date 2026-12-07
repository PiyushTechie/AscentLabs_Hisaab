import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  EXPENSE_CATEGORIES,
  MAX_EXPENSE_MAJOR,
  MAX_EXPENSE_PAISE,
  MAX_EXPENSE_TITLE_LENGTH,
  MAX_GROUP_NAME_LENGTH,
  MAX_GROUPS,
  MAX_MEMBER_NAME_LENGTH,
  MAX_MEMBERS_PER_GROUP,
  type CurrencyCode,
  type Expense,
  type ExpenseCategory,
  type Group,
  type Person,
} from '../types/hisaab';

export const HISAAB_STORAGE_KEY = 'hisaab_state_v1';

interface ExpenseInput {
  title: string;
  category: ExpenseCategory;
  amountPaise: number;
  paidById: string;
  splitAmongIds: string[];
}

interface ActionResult {
  ok: boolean;
  error?: string;
}

export interface HisaabState {
  groups: Group[];
  activeGroupId: string;
  addGroup: (name: string) => string | null;
  renameGroup: (groupId: string, name: string) => void;
  setGroupCurrency: (groupId: string, currency: CurrencyCode) => void;
  deleteGroup: (groupId: string) => void;
  switchGroup: (groupId: string) => void;
  addPerson: (groupId: string, name: string) => ActionResult & { id?: string };
  removePerson: (groupId: string, personId: string) => ActionResult;
  addExpense: (groupId: string, input: ExpenseInput) => ActionResult;
  updateExpense: (
    groupId: string,
    expenseId: string,
    input: ExpenseInput,
  ) => ActionResult;
  deleteExpense: (groupId: string, expenseId: string) => void;
  resetAll: () => void;
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function createDefaultGroup(name = 'Squad'): Group {
  return {
    id: makeId(),
    name,
    people: [],
    expenses: [],
    createdAt: new Date().toISOString(),
  };
}

function createInitialData(): Pick<HisaabState, 'groups' | 'activeGroupId'> {
  const defaultGroup = createDefaultGroup('Squad');
  return {
    groups: [defaultGroup],
    activeGroupId: defaultGroup.id,
  };
}

function validateExpenseInput(
  group: Group,
  input: ExpenseInput,
): { ok: true; title: string; splitAmongIds: string[] } | { ok: false; error: string } {
  const title = typeof input?.title === 'string' ? input.title.trim() : '';
  if (!title) {
    return { ok: false, error: 'Expense title is required.' };
  }
  if (title.length > MAX_EXPENSE_TITLE_LENGTH) {
    return {
      ok: false,
      error: `Title cannot exceed ${MAX_EXPENSE_TITLE_LENGTH} characters.`,
    };
  }
  if (
    typeof input?.amountPaise !== 'number' ||
    !Number.isFinite(input.amountPaise) ||
    !Number.isInteger(input.amountPaise) ||
    input.amountPaise <= 0
  ) {
    return { ok: false, error: 'Amount must be greater than 0.' };
  }
  if (input.amountPaise > MAX_EXPENSE_PAISE) {
    return {
      ok: false,
      error: `Amount cannot exceed ${MAX_EXPENSE_MAJOR.toLocaleString('en-US')}.`,
    };
  }
  const personIds = new Set(group.people.map((p) => p.id));
  if (!personIds.has(input.paidById)) {
    return { ok: false, error: 'Select who paid for this expense.' };
  }
  const rawSplit = Array.isArray(input.splitAmongIds) ? input.splitAmongIds : [];
  const validSplit = Array.from(new Set(rawSplit)).filter((id) =>
    personIds.has(id),
  );
  if (validSplit.length === 0) {
    return { ok: false, error: 'Select at least one person to split with.' };
  }
  return { ok: true, title, splitAmongIds: validSplit };
}

export const useHisaabStore = create<HisaabState>()(
  persist(
    (set, get) => ({
      ...createInitialData(),

      addGroup: (name) => {
        const trimmed = typeof name === 'string' ? name.trim().slice(0, MAX_GROUP_NAME_LENGTH) : '';
        if (!trimmed) return null;
        if (get().groups.length >= MAX_GROUPS) return null;
        const newGroup = createDefaultGroup(trimmed);
        set((state) => ({
          groups: [...state.groups, newGroup],
          activeGroupId: newGroup.id,
        }));
        return newGroup.id;
      },

      renameGroup: (groupId, name) => {
        const trimmed = typeof name === 'string' ? name.trim().slice(0, MAX_GROUP_NAME_LENGTH) : '';
        if (!trimmed) return;
        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId ? { ...g, name: trimmed } : g,
          ),
        }));
      },

      setGroupCurrency: (groupId, currency) => {
        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId ? { ...g, currency } : g,
          ),
        }));
      },

      deleteGroup: (groupId) => {
        set((state) => {
          const remaining = state.groups.filter((g) => g.id !== groupId);
          if (remaining.length === 0) {
            const fallback = createDefaultGroup('Squad');
            return { groups: [fallback], activeGroupId: fallback.id };
          }
          const nextActive =
            state.activeGroupId === groupId ? remaining[0].id : state.activeGroupId;
          return { groups: remaining, activeGroupId: nextActive };
        });
      },

      switchGroup: (groupId) => {
        const exists = get().groups.some((g) => g.id === groupId);
        if (exists) {
          set({ activeGroupId: groupId });
        }
      },

      addPerson: (groupId, name) => {
        const trimmed = typeof name === 'string' ? name.trim().replace(/\s+/g, ' ') : '';
        if (!trimmed) {
          return { ok: false, error: 'Name cannot be empty.' };
        }
        if (trimmed.length > MAX_MEMBER_NAME_LENGTH) {
          return {
            ok: false,
            error: `Name cannot exceed ${MAX_MEMBER_NAME_LENGTH} characters.`,
          };
        }
        if (!/^[\p{L}\s]+$/u.test(trimmed)) {
          return {
            ok: false,
            error: 'Name must contain letters only (no numbers or symbols).',
          };
        }
        const group = get().groups.find((g) => g.id === groupId);
        if (!group) {
          return { ok: false, error: 'Group not found.' };
        }
        if (group.people.length >= MAX_MEMBERS_PER_GROUP) {
          return {
            ok: false,
            error: `Maximum ${MAX_MEMBERS_PER_GROUP} members allowed per group.`,
          };
        }
        const duplicate = group.people.some(
          (p) => p.name.toLowerCase() === trimmed.toLowerCase(),
        );
        if (duplicate) {
          return { ok: false, error: `${trimmed} is already in this group.` };
        }
        const id = makeId();
        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId
              ? { ...g, people: [...g.people, { id, name: trimmed }] }
              : g,
          ),
        }));
        return { ok: true, id };
      },

      removePerson: (groupId, personId) => {
        const group = get().groups.find((g) => g.id === groupId);
        if (!group) {
          return { ok: false, error: 'Group not found.' };
        }
        const isInvolved = group.expenses.some(
          (e) => e.paidById === personId || e.splitAmongIds.includes(personId),
        );
        if (isInvolved) {
          return {
            ok: false,
            error:
              'Cannot remove a member who is part of an existing expense. Edit or delete those expenses first.',
          };
        }
        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId
              ? { ...g, people: g.people.filter((p) => p.id !== personId) }
              : g,
          ),
        }));
        return { ok: true };
      },

      addExpense: (groupId, input) => {
        const group = get().groups.find((g) => g.id === groupId);
        if (!group) {
          return { ok: false, error: 'Group not found.' };
        }
        const validated = validateExpenseInput(group, input);
        if (!validated.ok) {
          return validated;
        }
        const now = new Date().toISOString();
        const expense: Expense = {
          id: makeId(),
          groupId,
          title: validated.title,
          category: input.category,
          amountPaise: input.amountPaise,
          paidById: input.paidById,
          splitAmongIds: validated.splitAmongIds,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId
              ? { ...g, expenses: [expense, ...g.expenses] }
              : g,
          ),
        }));
        return { ok: true };
      },

      updateExpense: (groupId, expenseId, input) => {
        const group = get().groups.find((g) => g.id === groupId);
        if (!group) {
          return { ok: false, error: 'Group not found.' };
        }
        const validated = validateExpenseInput(group, input);
        if (!validated.ok) {
          return validated;
        }
        const now = new Date().toISOString();
        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId
              ? {
                  ...g,
                  expenses: g.expenses.map((e) =>
                    e.id === expenseId
                      ? {
                          ...e,
                          title: validated.title,
                          category: input.category,
                          amountPaise: input.amountPaise,
                          paidById: input.paidById,
                          splitAmongIds: validated.splitAmongIds,
                          updatedAt: now,
                        }
                      : e,
                  ),
                }
              : g,
          ),
        }));
        return { ok: true };
      },

      deleteExpense: (groupId, expenseId) => {
        set((state) => ({
          groups: state.groups.map((g) =>
            g.id === groupId
              ? {
                  ...g,
                  expenses: g.expenses.filter((e) => e.id !== expenseId),
                }
              : g,
          ),
        }));
      },

      resetAll: () => {
        set(createInitialData());
      },
    }),
    {
      name: HISAAB_STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        groups: state.groups,
        activeGroupId: state.activeGroupId,
      }),
      merge: (persistedState, currentState) => {
        if (!persistedState || typeof persistedState !== 'object') {
          return currentState;
        }
        const raw = persistedState as {
          groups?: unknown;
          activeGroupId?: unknown;
        };
        if (!Array.isArray(raw.groups) || raw.groups.length === 0) {
          return currentState;
        }

        const validCategories = new Set<string>(EXPENSE_CATEGORIES);
        const sanitizedGroups: Group[] = [];

        for (const g of raw.groups.slice(0, MAX_GROUPS)) {
          if (!g || typeof g !== 'object') continue;
          const grp = g as Record<string, unknown>;
          if (typeof grp.id !== 'string' || typeof grp.name !== 'string') continue;

          const people: Person[] = Array.isArray(grp.people)
            ? grp.people
                .filter(
                  (p): p is Person =>
                    Boolean(p) &&
                    typeof p === 'object' &&
                    typeof (p as Person).id === 'string' &&
                    typeof (p as Person).name === 'string',
                )
                .slice(0, MAX_MEMBERS_PER_GROUP)
            : [];
          const personIds = new Set(people.map((p) => p.id));

          const expenses: Expense[] = Array.isArray(grp.expenses)
            ? grp.expenses.filter((e): e is Expense => {
                if (!e || typeof e !== 'object') return false;
                const exp = e as Expense;
                return (
                  typeof exp.id === 'string' &&
                  typeof exp.title === 'string' &&
                  validCategories.has(exp.category) &&
                  typeof exp.amountPaise === 'number' &&
                  Number.isInteger(exp.amountPaise) &&
                  exp.amountPaise > 0 &&
                  exp.amountPaise <= MAX_EXPENSE_PAISE &&
                  personIds.has(exp.paidById) &&
                  Array.isArray(exp.splitAmongIds) &&
                  exp.splitAmongIds.some((id) => personIds.has(id))
                );
              })
            : [];

          sanitizedGroups.push({
            id: grp.id,
            name: grp.name.trim().slice(0, MAX_GROUP_NAME_LENGTH) || 'Squad',
            currency:
              typeof grp.currency === 'string' && /^[A-Z]{3}$/.test(grp.currency)
                ? grp.currency
                : 'INR',
            people,
            expenses,
            createdAt:
              typeof grp.createdAt === 'string'
                ? grp.createdAt
                : new Date().toISOString(),
          });
        }

        if (sanitizedGroups.length === 0) {
          return currentState;
        }

        const activeGroupId =
          typeof raw.activeGroupId === 'string' &&
          sanitizedGroups.some((g) => g.id === raw.activeGroupId)
            ? raw.activeGroupId
            : sanitizedGroups[0].id;

        return {
          ...currentState,
          groups: sanitizedGroups,
          activeGroupId,
        };
      },
    },
  ),
);
