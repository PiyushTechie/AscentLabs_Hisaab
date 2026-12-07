import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
} from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import {
  ALL_CURRENCY_CODES,
  getCurrencyMeta,
  MAX_EXPENSE_MAJOR,
  type CurrencyCode,
} from '../../types/hisaab';

interface MoneyInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  value: string;
  onValueChange: (value: string) => void;
  currency: CurrencyCode;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

export const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(
  (
    {
      value,
      onValueChange,
      currency,
      onCurrencyChange,
      disabled = false,
      className = '',
      ...props
    },
    ref,
  ) => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);

    const activeCurrency = getCurrencyMeta(currency);

    const allCurrencies = useMemo(
      () => ALL_CURRENCY_CODES.map((code) => getCurrencyMeta(code)),
      [],
    );

    const filteredCurrencies = useMemo(() => {
      const q = searchQuery.trim().toLowerCase();
      if (!q) return allCurrencies;
      return allCurrencies.filter(
        (c) =>
          c.code.toLowerCase().includes(q) ||
          c.name.toLowerCase().includes(q) ||
          c.symbol.toLowerCase().includes(q),
      );
    }, [allCurrencies, searchQuery]);

    useEffect(() => {
      if (!dropdownOpen) {
        setSearchQuery('');
        return;
      }
      const handleClickOutside = (e: MouseEvent) => {
        if (
          containerRef.current &&
          !containerRef.current.contains(e.target as Node)
        ) {
          setDropdownOpen(false);
        }
      };
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          setDropdownOpen(false);
        }
      };
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        window.removeEventListener('keydown', handleKeyDown);
      };
    }, [dropdownOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/[^\d.]/g, '');
      const parts = raw.split('.');
      if (parts.length > 2) return;
      if (parts[1] && parts[1].length > 2) return;
      if (raw !== '') {
        const numeric = Number.parseFloat(raw);
        if (!Number.isFinite(numeric) || numeric > MAX_EXPENSE_MAJOR) {
          return;
        }
      }
      onValueChange(raw);
    };

    return (
      <div ref={containerRef} className="relative mt-1">
        <div
          className={`flex items-center overflow-hidden rounded-xl border bg-white transition-all duration-150 focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-500/15 ${
            disabled
              ? 'cursor-not-allowed border-slate-200 bg-slate-50'
              : 'border-slate-300 hover:border-slate-400'
          } ${className}`}
        >
          <span className="flex h-full items-center border-r border-slate-200 bg-[#F6F8FA] px-3 py-2 text-sm font-semibold text-slate-600 select-none">
            {activeCurrency.symbol}
          </span>

          <input
            ref={ref}
            type="text"
            inputMode="decimal"
            value={value}
            onChange={handleChange}
            disabled={disabled}
            className="w-full min-w-0 bg-transparent px-3 py-2 text-sm font-medium tabular-nums text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed disabled:text-slate-400"
            {...props}
          />

          <button
            type="button"
            disabled={disabled}
            aria-label="Select currency"
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            onClick={() => !disabled && setDropdownOpen((prev) => !prev)}
            className="flex shrink-0 cursor-pointer items-center gap-1 border-l border-slate-200 bg-[#F6F8FA] px-2.5 py-2 text-xs font-semibold tracking-wide text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{activeCurrency.code}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                dropdownOpen ? 'rotate-180 text-teal-600' : ''
              }`}
            />
          </button>
        </div>

        <div
          role="listbox"
          className={`absolute right-0 z-30 mt-1.5 w-64 origin-top-right rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg transition-all duration-150 ease-out ${
            dropdownOpen
              ? 'pointer-events-auto scale-100 opacity-100 translate-y-0'
              : 'pointer-events-none scale-95 opacity-0 -translate-y-1'
          }`}
        >
          <div className="mb-1.5 flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F6F8FA] px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search currency..."
              className="w-full bg-transparent text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <div className="max-h-56 overflow-y-auto">
            {filteredCurrencies.length === 0 ? (
              <p className="px-2.5 py-3 text-center text-xs text-slate-400">
                No matching currency
              </p>
            ) : (
              filteredCurrencies.map((item) => {
                const isSelected = item.code === activeCurrency.code;

                return (
                  <button
                    key={item.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onCurrencyChange(item.code);
                      setDropdownOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-[#F0FDFA] font-semibold text-teal-700'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="w-6 shrink-0 font-semibold text-slate-500">
                        {item.symbol}
                      </span>
                      <span className="shrink-0 font-medium">{item.code}</span>
                      <span className="truncate text-slate-400">
                        {item.name}
                      </span>
                    </span>
                    {isSelected && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  },
);

MoneyInput.displayName = 'MoneyInput';
