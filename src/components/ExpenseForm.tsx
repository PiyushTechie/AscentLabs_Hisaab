import { useEffect, useState } from 'react';
import { PlusCircle, Save } from 'lucide-react';
import {
  EXPENSE_CATEGORIES,
  MAX_EXPENSE_TITLE_LENGTH,
  type CurrencyCode,
  type Expense,
  type ExpenseCategory,
  type Person,
} from '../types/hisaab';
import { paiseToInputString, parseRupeesToPaise } from '../utils/format';
import { MoneyInput } from './ui/money-input';
import { OriginButton } from './ui/origin-button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/r-select';
import { SelectorChips } from './ui/selector-chips';

const CATEGORY_GIFS: Partial<Record<ExpenseCategory, string>> = {
  Food: '/fast-food.gif',
  Transport: '/bus.gif',
  Accommodation: '/hotel.gif',
  Groceries: '/grocery-basket.gif',
};

interface ExpenseFormProps {
  people: Person[];
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
  editingExpense: Expense | null;
  onCancelEdit: () => void;
  onSubmitExpense: (input: {
    title: string;
    category: ExpenseCategory;
    amountPaise: number;
    paidById: string;
    splitAmongIds: string[];
  }) => { ok: boolean; error?: string };
}

export function ExpenseForm({
  people,
  currency,
  onCurrencyChange,
  editingExpense,
  onCancelEdit,
  onSubmitExpense,
}: ExpenseFormProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [amountInput, setAmountInput] = useState('');
  const [paidById, setPaidById] = useState('');
  const [splitAmongIds, setSplitAmongIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (editingExpense) {
      setTitle(editingExpense.title);
      setCategory(editingExpense.category);
      setAmountInput(paiseToInputString(editingExpense.amountPaise));
      setPaidById(editingExpense.paidById);
      setSplitAmongIds(editingExpense.splitAmongIds);
      setError(null);
    } else {
      setTitle('');
      setCategory('Food');
      setAmountInput('');
      setPaidById(people[0]?.id ?? '');
      setSplitAmongIds(people.map((p) => p.id));
      setError(null);
    }
  }, [editingExpense, people]);

  const toggleParticipant = (id: string) => {
    setSplitAmongIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amountPaise = parseRupeesToPaise(amountInput);
    if (amountPaise === null) {
      setError(
        'Enter a valid positive amount up to 10,000,000.00 (max 2 decimals).',
      );
      return;
    }

    const res = onSubmitExpense({
      title,
      category,
      amountPaise,
      paidById,
      splitAmongIds,
    });

    if (!res.ok) {
      setError(res.error ?? 'Could not save expense.');
      return;
    }

    if (!editingExpense) {
      setTitle('');
      setAmountInput('');
      setCategory('Food');
      setSplitAmongIds(people.map((p) => p.id));
    }
    setError(null);
  };

  const disabled = people.length === 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">
          {editingExpense ? 'Edit Expense' : 'Log Expense'}
        </h2>
        {editingExpense && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            Cancel Edit
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        <div>
          <label className="block text-xs font-medium text-slate-600">
            Description
          </label>
          <input
            type="text"
            value={title}
            maxLength={MAX_EXPENSE_TITLE_LENGTH}
            onChange={(e) => setTitle(e.target.value)}
            disabled={disabled}
            placeholder="e.g. Beach shack dinner"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none disabled:bg-slate-50"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-600">
              Amount
            </label>
            <MoneyInput
              value={amountInput}
              onValueChange={setAmountInput}
              currency={currency}
              onCurrencyChange={onCurrencyChange}
              disabled={disabled}
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600">
              Category
            </label>
            <Select
              value={category}
              onValueChange={(val) => setCategory(val as ExpenseCategory)}
              disabled={disabled}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <SelectItem
                    key={cat}
                    value={cat}
                    icon={
                      CATEGORY_GIFS[cat] ? (
                        <img
                          src={CATEGORY_GIFS[cat]}
                          alt=""
                          className="h-6 w-6 shrink-0 object-contain"
                        />
                      ) : undefined
                    }
                  >
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600">
            Paid By
          </label>
          <Select
            value={paidById}
            onValueChange={setPaidById}
            disabled={disabled}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select who paid" />
            </SelectTrigger>
            <SelectContent>
              {people.map((person) => (
                <SelectItem key={person.id} value={person.id}>
                  {person.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-slate-600">
              Split Equally Among
            </label>
            {people.length > 0 && (
              <button
                type="button"
                onClick={() => setSplitAmongIds(people.map((p) => p.id))}
                className="text-xs font-medium text-teal-600 hover:text-teal-700"
              >
                Select All
              </button>
            )}
          </div>
          <SelectorChips
            options={people.map((p) => ({ id: p.id, label: p.name }))}
            selectedIds={splitAmongIds}
            onToggle={toggleParticipant}
          />
        </div>

        {error && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
            {error}
          </p>
        )}

        <OriginButton type="submit" disabled={disabled}>
          {editingExpense ? (
            <>
              <Save className="h-4 w-4" />
              Save Changes
            </>
          ) : (
            <>
              <PlusCircle className="h-4 w-4" />
              Add Expense
            </>
          )}
        </OriginButton>
      </form>
    </section>
  );
}
