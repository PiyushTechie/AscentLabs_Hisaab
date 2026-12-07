import { useMemo, useState } from 'react';
import { BalancesCard } from './components/BalancesCard';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { GroupBar } from './components/GroupBar';
import { GroupSummaryCard } from './components/GroupSummaryCard';
import { Header } from './components/Header';
import { PeoplePanel } from './components/PeoplePanel';
import { SettleUpCard } from './components/SettleUpCard';
import { useHisaabStore } from './store/hisaabStore';
import type { Expense, ExpenseCategory } from './types/hisaab';
import { calculateSettleUp } from './utils/settleUp';

export function App() {
  const groups = useHisaabStore((s) => s.groups);
  const activeGroupId = useHisaabStore((s) => s.activeGroupId);
  const addGroup = useHisaabStore((s) => s.addGroup);
  const renameGroup = useHisaabStore((s) => s.renameGroup);
  const setGroupCurrency = useHisaabStore((s) => s.setGroupCurrency);
  const deleteGroup = useHisaabStore((s) => s.deleteGroup);
  const switchGroup = useHisaabStore((s) => s.switchGroup);
  const addPerson = useHisaabStore((s) => s.addPerson);
  const removePerson = useHisaabStore((s) => s.removePerson);
  const addExpense = useHisaabStore((s) => s.addExpense);
  const updateExpense = useHisaabStore((s) => s.updateExpense);
  const deleteExpense = useHisaabStore((s) => s.deleteExpense);

  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [selectedCategory, setSelectedCategory] =
    useState<ExpenseCategory | null>(null);

  const activeGroup =
    groups.find((g) => g.id === activeGroupId) ?? groups[0];
  const activeCurrency = activeGroup.currency ?? 'INR';

  const settleUp = useMemo(
    () => calculateSettleUp(activeGroup.people, activeGroup.expenses),
    [activeGroup.people, activeGroup.expenses],
  );

  const filteredExpenses = useMemo(() => {
    if (!selectedCategory) return activeGroup.expenses;
    return activeGroup.expenses.filter((e) => e.category === selectedCategory);
  }, [activeGroup.expenses, selectedCategory]);

  const handleSwitchGroup = (groupId: string) => {
    setEditingExpense(null);
    setSelectedCategory(null);
    switchGroup(groupId);
  };

  const handleSubmitExpense = (input: {
    title: string;
    category: ExpenseCategory;
    amountPaise: number;
    paidById: string;
    splitAmongIds: string[];
  }) => {
    if (editingExpense) {
      const res = updateExpense(activeGroup.id, editingExpense.id, input);
      if (res.ok) {
        setEditingExpense(null);
      }
      return res;
    }
    return addExpense(activeGroup.id, input);
  };

  const handleDeleteExpense = (expenseId: string) => {
    if (editingExpense?.id === expenseId) {
      setEditingExpense(null);
    }
    deleteExpense(activeGroup.id, expenseId);
  };

  return (
    <div className="min-h-screen bg-[#F6F8FA] text-slate-900">
      <Header />

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        <GroupBar
          groups={groups}
          activeGroup={activeGroup}
          onSwitchGroup={handleSwitchGroup}
          onAddGroup={(name) => {
            setEditingExpense(null);
            setSelectedCategory(null);
            addGroup(name);
          }}
          onRenameGroup={renameGroup}
          onDeleteGroup={(id) => {
            setEditingExpense(null);
            setSelectedCategory(null);
            deleteGroup(id);
          }}
        />

        <GroupSummaryCard
          groupName={activeGroup.name}
          currency={activeCurrency}
          peopleCount={activeGroup.people.length}
          expenses={activeGroup.expenses}
          totalSpendPaise={settleUp.totalSpendPaise}
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <PeoplePanel
              people={activeGroup.people}
              expenses={activeGroup.expenses}
              onAddPerson={(name) => addPerson(activeGroup.id, name)}
              onRemovePerson={(personId) =>
                removePerson(activeGroup.id, personId)
              }
            />

            <ExpenseForm
              people={activeGroup.people}
              currency={activeCurrency}
              onCurrencyChange={(c) => setGroupCurrency(activeGroup.id, c)}
              editingExpense={editingExpense}
              onCancelEdit={() => setEditingExpense(null)}
              onSubmitExpense={handleSubmitExpense}
            />
          </div>

          <div className="space-y-6 lg:col-span-7">
            <SettleUpCard
              groupName={activeGroup.name}
              currency={activeCurrency}
              settlements={settleUp.settlements}
            />

            <BalancesCard
              balances={settleUp.balances}
              currency={activeCurrency}
            />

            <ExpenseList
              expenses={filteredExpenses}
              people={activeGroup.people}
              currency={activeCurrency}
              editingExpenseId={editingExpense?.id ?? null}
              selectedCategory={selectedCategory}
              onClearCategoryFilter={() => setSelectedCategory(null)}
              onEditExpense={setEditingExpense}
              onDeleteExpense={handleDeleteExpense}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
