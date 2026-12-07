import { useState } from 'react';
import { Lock, UserPlus, X } from 'lucide-react';
import {
  MAX_MEMBER_NAME_LENGTH,
  MAX_MEMBERS_PER_GROUP,
  type Expense,
  type Person,
} from '../types/hisaab';

interface PeoplePanelProps {
  people: Person[];
  expenses: Expense[];
  onAddPerson: (name: string) => { ok: boolean; error?: string };
  onRemovePerson: (personId: string) => { ok: boolean; error?: string };
}

const AVATAR_TINTS = [
  'bg-[#CCFBF1] text-[#0F766E]',
  'bg-[#E2E8F0] text-[#1E293B]',
  'bg-[#E0F2FE] text-[#0369A1]',
  'bg-[#D1FAE5] text-[#047857]',
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.trim().slice(0, 2).toUpperCase();
}

export function PeoplePanel({
  people,
  expenses,
  onAddPerson,
  onRemovePerson,
}: PeoplePanelProps) {
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const hasInput = name.trim().length > 0;
  const isAtLimit = people.length >= MAX_MEMBERS_PER_GROUP;

  const activeMemberIds = new Set<string>();
  for (const exp of expenses) {
    activeMemberIds.add(exp.paidById);
    for (const id of exp.splitAmongIds) {
      activeMemberIds.add(id);
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onAddPerson(name);
    if (!res.ok) {
      setError(res.error ?? 'Could not add member.');
      return;
    }
    setName('');
    setError(null);
  };

  const handleRemove = (personId: string) => {
    const res = onRemovePerson(personId);
    if (!res.ok) {
      setError(res.error ?? 'Could not remove member.');
    } else {
      setError(null);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-slate-900">
          Squad Members
        </h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-600">
          {people.length} / {MAX_MEMBERS_PER_GROUP} members
        </span>
      </div>

      {people.length < 2 && (
        <p className="mt-0.5 text-xs text-slate-500">
          Add trip members to split expenses with.
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-3 flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 transition-all focus-within:border-teal-600 focus-within:ring-2 focus-within:ring-teal-600/15"
      >
        <input
          type="text"
          value={name}
          maxLength={MAX_MEMBER_NAME_LENGTH}
          disabled={isAtLimit}
          onChange={(e) => {
            const lettersOnly = e.target.value.replace(/[^\p{L}\s]/gu, '');
            setName(lettersOnly);
            if (error) setError(null);
          }}
          placeholder={
            isAtLimit
              ? `Limit of ${MAX_MEMBERS_PER_GROUP} members reached`
              : 'Add person (letters only, e.g. Aarav)'
          }
          className="min-w-0 flex-1 bg-transparent px-2.5 py-1.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:text-slate-400"
        />

        {hasInput && !isAtLimit && (
          <kbd className="mr-1 hidden rounded border border-slate-200 bg-[#F6F8FA] px-1.5 py-0.5 text-[10px] font-medium text-slate-400 sm:inline-block">
            &crarr; Enter
          </kbd>
        )}

        <button
          type="submit"
          disabled={isAtLimit}
          className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 ${
            hasInput && !isAtLimit
              ? 'bg-[#0D9488] text-white shadow-xs hover:bg-teal-700'
              : 'bg-slate-100 text-slate-400 hover:bg-slate-200/70'
          }`}
        >
          <UserPlus className="h-3.5 w-3.5" />
          <span>Add</span>
        </button>
      </form>

      {error && (
        <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </p>
      )}

      {people.length === 0 ? (
        <p className="mt-4 text-center text-xs text-slate-400">
          No members yet. Add at least 2 people to start splitting!
        </p>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {people.map((person, index) => {
            const hasExpenses = activeMemberIds.has(person.id);
            const tint = AVATAR_TINTS[index % AVATAR_TINTS.length];

            return (
              <span
                key={person.id}
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1.5 pr-2.5 text-xs font-medium text-slate-800 shadow-2xs transition-all duration-150"
              >
                <span
                  className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full text-[10px] font-bold tracking-tight ${tint}`}
                >
                  {getInitials(person.name)}
                </span>

                <span>{person.name}</span>

                {hasExpenses ? (
                  <span
                    title="Cannot remove member with active expenses"
                    aria-label={`${person.name} has active expenses`}
                    className="inline-flex items-center rounded-full p-0.5 text-slate-400"
                  >
                    <Lock className="h-3 w-3" />
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRemove(person.id)}
                    aria-label={`Remove ${person.name}`}
                    className="cursor-pointer rounded-full p-0.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}
    </section>
  );
}
