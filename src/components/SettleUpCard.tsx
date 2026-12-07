import { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
} from 'lucide-react';
import type { CurrencyCode, Settlement } from '../types/hisaab';
import { formatPaise } from '../utils/format';

interface SettleUpCardProps {
  groupName: string;
  currency: CurrencyCode;
  settlements: Settlement[];
}

function settlementKey(s: Settlement): string {
  return `${s.fromId}->${s.toId}:${s.amountPaise}`;
}

export function SettleUpCard({
  groupName,
  currency,
  settlements,
}: SettleUpCardProps) {
  const [copied, setCopied] = useState(false);
  const [paidKeys, setPaidKeys] = useState<Set<string>>(new Set());

  const summaryText = [
    `Hisaab Settle-Up — ${groupName}`,
    ...settlements.map(
      (s) =>
        `• ${s.fromName} pays ${s.toName} ${formatPaise(s.amountPaise, false, currency)}`,
    ),
  ].join('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      return;
    }
  };

  const togglePaid = (key: string) => {
    setPaidKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const paidCount = settlements.filter((s) =>
    paidKeys.has(settlementKey(s)),
  ).length;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(summaryText)}`;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Settle-Up Plan
          </h2>
          <p className="text-xs text-slate-500">
            {settlements.length === 0
              ? 'No payments needed'
              : `${settlements.length} simplified payment${
                  settlements.length === 1 ? '' : 's'
                } to settle all debts${
                  paidCount > 0 ? ` • ${paidCount} of ${settlements.length} paid` : ''
                }`}
          </p>
        </div>

        {settlements.length > 0 && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              className="relative inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
            >
              <span className="relative h-3.5 w-3.5">
                <Copy
                  className={`absolute inset-0 h-3.5 w-3.5 transition-all duration-200 ${
                    copied ? 'scale-0 opacity-0' : 'scale-100 opacity-100'
                  }`}
                />
                <Check
                  className={`absolute inset-0 h-3.5 w-3.5 text-emerald-600 transition-all duration-200 ${
                    copied ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
                  }`}
                />
              </span>
              <span>{copied ? 'Copied' : 'Copy Summary'}</span>
            </button>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              title="Share on WhatsApp"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50"
            >
              <img
                src="/whatsapp.png"
                alt="WhatsApp"
                className="h-4 w-4 object-contain"
              />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
          </div>
        )}
      </div>

      {settlements.length === 0 ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>Everyone is all settled up!</span>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/60">
          {settlements.map((s) => {
            const key = settlementKey(s);
            const isPaid = paidKeys.has(key);

            return (
              <li
                key={key}
                className="flex items-center justify-between gap-3 px-4 py-3 transition-colors"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => togglePaid(key)}
                    aria-label={
                      isPaid
                        ? `Unmark ${s.fromName} to ${s.toName} as paid`
                        : `Mark ${s.fromName} to ${s.toName} as paid`
                    }
                    className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full border transition ${
                      isPaid
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-slate-300 bg-white text-transparent hover:border-emerald-500'
                    }`}
                  >
                    <Check className="h-3 w-3" strokeWidth={2.5} />
                  </button>

                  <div
                    className={`flex flex-wrap items-center gap-1.5 text-sm font-medium ${
                      isPaid ? 'line-through opacity-50' : ''
                    }`}
                  >
                    <span className="font-semibold text-rose-700">
                      {s.fromName}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                    <span className="font-semibold text-emerald-700">
                      {s.toName}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <span
                    className={`text-sm font-bold tabular-nums ${
                      isPaid
                        ? 'text-slate-400 line-through'
                        : 'text-slate-900'
                    }`}
                  >
                    {formatPaise(s.amountPaise, false, currency)}
                  </span>

                  <button
                    type="button"
                    onClick={() => togglePaid(key)}
                    className={`cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition ${
                      isPaid
                        ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'text-slate-500 hover:bg-slate-200/60 hover:text-slate-800'
                    }`}
                  >
                    {isPaid ? 'Paid' : 'Mark paid'}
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
