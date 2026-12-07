export type CurrencyCode = string;

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  name: string;
}

const FALLBACK_CURRENCIES = ['INR', 'USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY', 'AED', 'SGD'];

export function getAllCurrencyCodes(): string[] {
  try {
    const intl = Intl as typeof Intl & {
      supportedValuesOf?: (key: string) => string[];
    };
    if (typeof intl.supportedValuesOf === 'function') {
      const all = intl.supportedValuesOf('currency');
      if (all.length > 0) {
        const pinned = FALLBACK_CURRENCIES.filter((c) => all.includes(c));
        const rest = all.filter((c) => !pinned.includes(c));
        return [...pinned, ...rest];
      }
    }
  } catch {
    return FALLBACK_CURRENCIES;
  }
  return FALLBACK_CURRENCIES;
}

export const ALL_CURRENCY_CODES: string[] = getAllCurrencyCodes();

const displayNames =
  typeof Intl.DisplayNames === 'function'
    ? new Intl.DisplayNames(['en'], { type: 'currency' })
    : null;

const currencyMetaCache = new Map<string, CurrencyMeta>();

export function getCurrencyMeta(code: string): CurrencyMeta {
  const normalized = (code || 'INR').toUpperCase();
  const cached = currencyMetaCache.get(normalized);
  if (cached) return cached;

  let symbol = normalized;
  try {
    const parts = new Intl.NumberFormat(
      normalized === 'INR' ? 'en-IN' : 'en-US',
      {
        style: 'currency',
        currency: normalized,
        currencyDisplay: 'narrowSymbol',
      },
    ).formatToParts(0);
    symbol = parts.find((p) => p.type === 'currency')?.value ?? normalized;
  } catch {
    symbol = normalized;
  }

  let name = normalized;
  try {
    name = displayNames?.of(normalized) ?? normalized;
  } catch {
    name = normalized;
  }

  const meta = { code: normalized, symbol, name };
  currencyMetaCache.set(normalized, meta);
  return meta;
}

export const MAX_EXPENSE_MAJOR = 10_000_000;
export const MAX_EXPENSE_PAISE = MAX_EXPENSE_MAJOR * 100;
export const MAX_MEMBERS_PER_GROUP = 20;
export const MAX_MEMBER_NAME_LENGTH = 30;
export const MAX_GROUPS = 25;
export const MAX_GROUP_NAME_LENGTH = 40;
export const MAX_EXPENSE_TITLE_LENGTH = 80;

export type ExpenseCategory =
  | 'Food'
  | 'Transport'
  | 'Accommodation'
  | 'Groceries'
  | 'Other';

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Transport',
  'Accommodation',
  'Groceries',
  'Other',
];

export interface Person {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  groupId: string;
  title: string;
  category: ExpenseCategory;
  amountPaise: number;
  paidById: string;
  splitAmongIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Group {
  id: string;
  name: string;
  currency?: CurrencyCode;
  people: Person[];
  expenses: Expense[];
  createdAt: string;
}

export interface PersonBalance {
  personId: string;
  name: string;
  paidPaise: number;
  sharePaise: number;
  netPaise: number;
}

export interface Settlement {
  fromId: string;
  fromName: string;
  toId: string;
  toName: string;
  amountPaise: number;
}

export interface SettleUpResult {
  balances: PersonBalance[];
  settlements: Settlement[];
  totalSpendPaise: number;
}
