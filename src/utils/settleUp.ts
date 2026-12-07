import type {
  Expense,
  Person,
  PersonBalance,
  Settlement,
  SettleUpResult,
} from '../types/hisaab';

export function calculateSettleUp(
  people: Person[],
  expenses: Expense[],
): SettleUpResult {
  const personIds = new Set(people.map((p) => p.id));
  const paidMap = new Map<string, number>();
  const shareMap = new Map<string, number>();

  for (const person of people) {
    paidMap.set(person.id, 0);
    shareMap.set(person.id, 0);
  }

  let totalSpendPaise = 0;

  for (const expense of expenses) {
    if (
      !Number.isInteger(expense.amountPaise) ||
      expense.amountPaise <= 0 ||
      !personIds.has(expense.paidById)
    ) {
      continue;
    }

    const participants = Array.from(new Set(expense.splitAmongIds)).filter((id) =>
      personIds.has(id),
    );
    if (participants.length === 0) {
      continue;
    }

    totalSpendPaise += expense.amountPaise;
    paidMap.set(
      expense.paidById,
      (paidMap.get(expense.paidById) ?? 0) + expense.amountPaise,
    );

    const k = participants.length;
    const baseShare = Math.floor(expense.amountPaise / k);
    const remainder = expense.amountPaise % k;

    for (let i = 0; i < k; i++) {
      const participantId = participants[i];
      const extra = i < remainder ? 1 : 0;
      shareMap.set(
        participantId,
        (shareMap.get(participantId) ?? 0) + baseShare + extra,
      );
    }
  }

  const balances: PersonBalance[] = people.map((person) => {
    const paidPaise = paidMap.get(person.id) ?? 0;
    const sharePaise = shareMap.get(person.id) ?? 0;
    return {
      personId: person.id,
      name: person.name,
      paidPaise,
      sharePaise,
      netPaise: paidPaise - sharePaise,
    };
  });

  const creditors = balances
    .filter((b) => b.netPaise > 0)
    .map((b) => ({ id: b.personId, name: b.name, remaining: b.netPaise }));

  const debtors = balances
    .filter((b) => b.netPaise < 0)
    .map((b) => ({ id: b.personId, name: b.name, remaining: -b.netPaise }));

  const settlements: Settlement[] = [];

  while (creditors.length > 0 && debtors.length > 0) {
    creditors.sort((a, b) => b.remaining - a.remaining || a.id.localeCompare(b.id));
    debtors.sort((a, b) => b.remaining - a.remaining || a.id.localeCompare(b.id));

    const creditor = creditors[0];
    const debtor = debtors[0];
    const transferPaise = Math.min(creditor.remaining, debtor.remaining);

    settlements.push({
      fromId: debtor.id,
      fromName: debtor.name,
      toId: creditor.id,
      toName: creditor.name,
      amountPaise: transferPaise,
    });

    creditor.remaining -= transferPaise;
    debtor.remaining -= transferPaise;

    if (creditor.remaining === 0) {
      creditors.shift();
    }
    if (debtor.remaining === 0) {
      debtors.shift();
    }
  }

  return { balances, settlements, totalSpendPaise };
}
