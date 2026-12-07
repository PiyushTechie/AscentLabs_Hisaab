import {
  getCurrencyMeta,
  MAX_EXPENSE_PAISE,
  type CurrencyCode,
} from '../types/hisaab';

const numberFormatters = new Map<string, Intl.NumberFormat>();

function getFormatter(currency: string): Intl.NumberFormat {
  const code = (currency || 'INR').toUpperCase();
  let fmt = numberFormatters.get(code);
  if (!fmt) {
    const locale = code === 'INR' ? 'en-IN' : 'en-US';
    fmt = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    numberFormatters.set(code, fmt);
  }
  return fmt;
}

export function formatPaise(
  paise: number,
  showPlusSign = false,
  currency: CurrencyCode = 'INR',
): string {
  const safePaise = Number.isFinite(paise) ? Math.round(paise) : 0;
  const { symbol, code } = getCurrencyMeta(currency);
  const absPaise = Math.abs(safePaise);
  const whole = Math.floor(absPaise / 100);
  const frac = absPaise % 100;
  const formatted = getFormatter(code).format(whole + frac / 100);

  if (safePaise < 0) {
    return `-${symbol}${formatted}`;
  }
  if (safePaise > 0 && showPlusSign) {
    return `+${symbol}${formatted}`;
  }
  return `${symbol}${formatted}`;
}

export function parseRupeesToPaise(raw: string | null | undefined): number | null {
  if (typeof raw !== 'string') {
    return null;
  }
  const trimmed = raw.trim().replace(/,/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
    return null;
  }

  const [wholePart, fracPart = ''] = trimmed.split('.');
  const paise =
    Number.parseInt(wholePart, 10) * 100 +
    Number.parseInt(fracPart.padEnd(2, '0'), 10);

  if (
    !Number.isSafeInteger(paise) ||
    !Number.isFinite(paise) ||
    paise <= 0 ||
    paise > MAX_EXPENSE_PAISE
  ) {
    return null;
  }
  return paise;
}

export function paiseToInputString(paise: number): string {
  if (!Number.isFinite(paise) || paise <= 0) {
    return '';
  }
  const abs = Math.abs(Math.round(paise));
  const whole = Math.floor(abs / 100);
  const frac = abs % 100;
  return frac === 0 ? String(whole) : `${whole}.${String(frac).padStart(2, '0')}`;
}
