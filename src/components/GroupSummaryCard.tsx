import { useState } from 'react';
import { Receipt, Users, Wallet } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  type CurrencyCode,
  type Expense,
  type ExpenseCategory,
} from '../types/hisaab';
import { formatPaise } from '../utils/format';
import { DonutChart } from './ui/donut-chart';

interface GroupSummaryCardProps {
  groupName: string;
  currency: CurrencyCode;
  peopleCount: number;
  expenses: Expense[];
  totalSpendPaise: number;
  selectedCategory: ExpenseCategory | null;
  onSelectCategory: (category: ExpenseCategory | null) => void;
}

const CATEGORY_DOT_COLORS: Record<ExpenseCategory, string> = {
  Food: 'bg-amber-500',
  Transport: 'bg-sky-500',
  Accommodation: 'bg-teal-500',
  Groceries: 'bg-emerald-500',
  Other: 'bg-slate-400',
};

const CATEGORY_GIFS: Partial<Record<ExpenseCategory, string>> = {
  Food: '/fast-food.gif',
  Transport: '/bus.gif',
  Accommodation: '/hotel.gif',
  Groceries: '/grocery-basket.gif',
};

const CATEGORY_HEX_COLORS: Record<ExpenseCategory, string> = {
  Food: '#f59e0b',
  Transport: '#0ea5e9',
  Accommodation: '#14b8a6',
  Groceries: '#10b981',
  Other: '#94a3b8',
};

export function GroupSummaryCard({
  groupName,
  currency,
  peopleCount,
  expenses,
  totalSpendPaise,
  selectedCategory,
  onSelectCategory,
}: GroupSummaryCardProps) {
  const [walletImgError, setWalletImgError] = useState(false);
  const [expensesImgError, setExpensesImgError] = useState(false);
  const [membersImgError, setMembersImgError] = useState(false);

  const categoryTotals = new Map<ExpenseCategory, number>();
  for (const cat of EXPENSE_CATEGORIES) {
    categoryTotals.set(cat, 0);
  }
  for (const exp of expenses) {
    categoryTotals.set(
      exp.category,
      (categoryTotals.get(exp.category) ?? 0) + exp.amountPaise,
    );
  }

  const nonZeroCategories = EXPENSE_CATEGORIES.filter(
    (cat) => (categoryTotals.get(cat) ?? 0) > 0,
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-5">
        <h2 className="text-base text-slate-900">
          <span className="font-semibold">{groupName}</span>{' '}
          <span className="font-normal text-slate-400">&mdash;</span>{' '}
          <span className="font-normal text-slate-500">Group Summary</span>
        </h2>
      </div>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1 rounded-xl bg-[#F6F8FA] px-5 py-4">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            {!walletImgError ? (
              <img
                src="/purse.gif"
                alt="Wallet"
                onError={() => setWalletImgError(true)}
                className="h-10 w-10 shrink-0 object-contain"
              />
            ) : (
              <Wallet className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
            )}
            <span>Total Spend</span>
          </div>
          <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-700 sm:text-4xl">
            {formatPaise(totalSpendPaise, false, currency)}
          </p>
        </div>

        <div className="flex flex-col justify-center gap-4 sm:min-w-[230px] sm:border-l sm:border-slate-100 sm:pl-6">
          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              {!expensesImgError ? (
                <img
                  src="/money-bag.gif"
                  alt="Expenses"
                  onError={() => setExpensesImgError(true)}
                  className="h-10 w-10 shrink-0 object-contain"
                />
              ) : (
                <Receipt className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
              )}
              <span>Expenses</span>
            </div>
            <span className="text-2xl font-bold text-slate-950">
              {expenses.length}
            </span>
          </div>

          <div className="flex items-center justify-between gap-6">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              {!membersImgError ? (
                <img
                  src="/group.gif"
                  alt="Squad Members"
                  onError={() => setMembersImgError(true)}
                  className="h-10 w-10 shrink-0 object-contain"
                />
              ) : (
                <Users className="h-4 w-4 text-slate-500" strokeWidth={1.75} />
              )}
              <span>Squad Members</span>
            </div>
            <span className="text-2xl font-bold text-slate-950">
              {peopleCount}
            </span>
          </div>
        </div>
      </div>

      {nonZeroCategories.length > 0 && totalSpendPaise > 0 && (
        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              By Category
            </span>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className="text-xs font-medium text-teal-600 hover:text-teal-700"
              >
                Show all
              </button>
            )}
          </div>

          <div className="flex flex-col items-stretch justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex flex-1 flex-col gap-2 sm:max-w-md">
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                  selectedCategory === null
                    ? 'border-teal-500 bg-[#F0FDFA] text-teal-800 ring-2 ring-teal-500/20'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span>All Categories</span>
                <span className="tabular-nums text-slate-500">
                  {expenses.length} expense{expenses.length === 1 ? '' : 's'}
                </span>
              </button>

              {nonZeroCategories.map((cat) => {
                const catPaise = categoryTotals.get(cat) ?? 0;
                const pct = Math.round((catPaise * 100) / totalSpendPaise);
                const isSelected = selectedCategory === cat;

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() =>
                      onSelectCategory(isSelected ? null : cat)
                    }
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2 text-xs transition ${
                      isSelected
                        ? 'border-teal-500 bg-[#F0FDFA] ring-2 ring-teal-500/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {CATEGORY_GIFS[cat] ? (
                        <img
                          src={CATEGORY_GIFS[cat]}
                          alt=""
                          className="h-6 w-6 shrink-0 object-contain"
                        />
                      ) : (
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${CATEGORY_DOT_COLORS[cat]}`}
                        />
                      )}
                      <span className="font-medium text-slate-700">{cat}</span>
                    </span>
                    <span className="flex items-center gap-2.5">
                      <span className="font-semibold tabular-nums text-slate-900">
                        {formatPaise(catPaise, false, currency)}
                      </span>
                      <span className="w-8 text-right tabular-nums text-slate-400">
                        {pct}%
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-center sm:pr-4">
              <DonutChart
                segments={nonZeroCategories.map((cat) => {
                  const catPaise = categoryTotals.get(cat) ?? 0;
                  return {
                    id: cat,
                    label: cat,
                    value: catPaise,
                    formattedValue: formatPaise(catPaise, false, currency),
                    color: CATEGORY_HEX_COLORS[cat],
                  };
                })}
                totalValue={totalSpendPaise}
                totalFormatted={formatPaise(totalSpendPaise, false, currency)}
                selectedId={selectedCategory}
                onSelectSegment={(id) =>
                  onSelectCategory(id as ExpenseCategory | null)
                }
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
