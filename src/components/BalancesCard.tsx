import type { CurrencyCode, PersonBalance } from '../types/hisaab';
import { formatPaise } from '../utils/format';

interface BalancesCardProps {
  balances: PersonBalance[];
  currency: CurrencyCode;
}

export function BalancesCard({ balances, currency }: BalancesCardProps) {
  const netSum = balances.reduce((sum, b) => sum + b.netPaise, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">Net Balances</h2>
        <span className="text-xs text-slate-500">
          Sum:{' '}
          <strong className="text-slate-700">
            {formatPaise(netSum, false, currency)}
          </strong>
        </span>
      </div>

      {balances.length === 0 ? (
        <p className="mt-4 text-center text-xs text-slate-400">
          Add members to view balances.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-xs text-slate-500">
                <th className="py-2 font-medium">Member</th>
                <th className="py-2 text-right font-medium">Paid</th>
                <th className="py-2 text-right font-medium">Share</th>
                <th className="py-2 text-right font-medium">Net</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {balances.map((b) => {
                const netColor =
                  b.netPaise > 0
                    ? 'text-emerald-700'
                    : b.netPaise < 0
                      ? 'text-rose-700'
                      : 'text-slate-500';
                return (
                  <tr key={b.personId}>
                    <td className="py-2.5 font-medium text-slate-800">{b.name}</td>
                    <td className="py-2.5 text-right text-slate-600">
                      {formatPaise(b.paidPaise, false, currency)}
                    </td>
                    <td className="py-2.5 text-right text-slate-600">
                      {formatPaise(b.sharePaise, false, currency)}
                    </td>
                    <td className={`py-2.5 text-right font-semibold ${netColor}`}>
                      {formatPaise(b.netPaise, true, currency)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
