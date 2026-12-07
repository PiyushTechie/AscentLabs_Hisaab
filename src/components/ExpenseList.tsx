import { Pencil, Trash2 } from 'lucide-react';
import type { CurrencyCode, Expense, ExpenseCategory, Person } from '../types/hisaab';
import { formatPaise } from '../utils/format';

const CATEGORY_GIFS: Partial<Record<ExpenseCategory, string>> = {
  Food: '/fast-food.gif',
  Transport: '/bus.gif',
  Accommodation: '/hotel.gif',
  Groceries: '/grocery-basket.gif',
};

interface ExpenseListProps {
  expenses: Expense[];
  people: Person[];
  currency: CurrencyCode;
  editingExpenseId: string | null;
  selectedCategory: ExpenseCategory | null;
  onClearCategoryFilter: () => void;
  onEditExpense: (expense: Expense) => void;
  onDeleteExpense: (expenseId: string) => void;
}

export function ExpenseList({
  expenses,
  people,
  currency,
  editingExpenseId,
  selectedCategory,
  onClearCategoryFilter,
  onEditExpense,
  onDeleteExpense,
}: ExpenseListProps) {
  const nameById = new Map(people.map((p) => [p.id, p.name]));

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">
          Expense History ({expenses.length})
          {selectedCategory && (
            <span className="ml-2 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {selectedCategory}
            </span>
          )}
        </h2>
        {selectedCategory && (
          <button
            type="button"
            onClick={onClearCategoryFilter}
            className="text-xs font-medium text-teal-600 hover:text-teal-700"
          >
            Clear filter
          </button>
        )}
      </div>

      {expenses.length === 0 ? (
        <p className="mt-4 text-center text-xs text-slate-400">
          {selectedCategory
            ? `No expenses in ${selectedCategory}.`
            : 'No expenses logged in this group yet.'}
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-slate-100">
          {expenses.map((expense) => {
            const payerName = nameById.get(expense.paidById) ?? 'Unknown';
            const splitNames = expense.splitAmongIds
              .map((id) => nameById.get(id) ?? 'Unknown')
              .join(', ');
            const isEditing = editingExpenseId === expense.id;

            return (
              <li
                key={expense.id}
                className={`flex items-start justify-between gap-3 py-3 ${
                  isEditing ? 'rounded-xl bg-[#F0FDFA]/80 px-3 -mx-3' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-900">
                      {expense.title}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {CATEGORY_GIFS[expense.category] && (
                        <img
                          src={CATEGORY_GIFS[expense.category]}
                          alt=""
                          className="h-6 w-6 shrink-0 object-contain"
                        />
                      )}
                      {expense.category}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Paid by <strong className="text-slate-700">{payerName}</strong>{' '}
                    &bull; Split among {splitNames}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900">
                    {formatPaise(expense.amountPaise, false, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEditExpense(expense)}
                    aria-label={`Edit ${expense.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-teal-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteExpense(expense.id)}
                    aria-label={`Delete ${expense.title}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
