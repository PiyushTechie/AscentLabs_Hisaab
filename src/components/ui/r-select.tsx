import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Check, ChevronDown } from 'lucide-react';

interface OptionMeta {
  label: string;
  icon?: ReactNode;
}

interface SelectContextValue {
  value: string;
  onValueChange: (value: string) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  disabled: boolean;
  options: Map<string, OptionMeta>;
  registerOption: (val: string, label: string, icon?: ReactNode) => void;
}

const SelectContext = createContext<SelectContextValue | null>(null);

function useSelectContext() {
  const ctx = useContext(SelectContext);
  if (!ctx) {
    throw new Error('Select components must be used within <Select>');
  }
  return ctx;
}

interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  disabled?: boolean;
  children: ReactNode;
}

export function Select({
  value,
  onValueChange,
  disabled = false,
  children,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [, setTick] = useState(0);
  const optionsRef = useRef<Map<string, OptionMeta>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);

  const registerOption = (val: string, label: string, icon?: ReactNode) => {
    const existing = optionsRef.current.get(val);
    if (!existing || existing.label !== label || existing.icon !== icon) {
      optionsRef.current.set(val, { label, icon });
      setTick((t) => t + 1);
    }
  };

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (disabled && open) {
      setOpen(false);
    }
  }, [disabled, open]);

  return (
    <SelectContext.Provider
      value={{
        value,
        onValueChange,
        open,
        setOpen,
        disabled,
        options: optionsRef.current,
        registerOption,
      }}
    >
      <div ref={containerRef} className="relative">
        {children}
      </div>
    </SelectContext.Provider>
  );
}

interface SelectTriggerProps {
  children: ReactNode;
  className?: string;
}

export function SelectTrigger({ children, className = '' }: SelectTriggerProps) {
  const { open, setOpen, disabled } = useSelectContext();

  return (
    <button
      type="button"
      disabled={disabled}
      aria-haspopup="listbox"
      aria-expanded={open}
      onClick={() => !disabled && setOpen(!open)}
      className={`mt-1 flex w-full items-center justify-between gap-2 rounded-xl border bg-white px-3 py-2 text-left text-sm transition-all duration-150 active:scale-[0.99] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 ${
        open
          ? 'border-teal-500 ring-2 ring-teal-500/15'
          : 'border-slate-300 hover:border-slate-400'
      } ${className}`}
    >
      <span className="flex min-w-0 items-center gap-2 truncate">{children}</span>
      <ChevronDown
        className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
          open ? 'rotate-180 text-teal-600' : ''
        }`}
      />
    </button>
  );
}

interface SelectValueProps {
  placeholder?: string;
}

export function SelectValue({ placeholder = 'Select...' }: SelectValueProps) {
  const { value, options } = useSelectContext();
  const meta = options.get(value);
  const display = meta?.label || value || placeholder;
  const isPlaceholder = !value;

  return (
    <span
      className={`inline-flex items-center gap-2 truncate ${
        isPlaceholder ? 'text-slate-400' : 'text-slate-900'
      }`}
    >
      {meta?.icon}
      <span className="truncate">{display}</span>
    </span>
  );
}

interface SelectContentProps {
  children: ReactNode;
  className?: string;
}

export function SelectContent({ children, className = '' }: SelectContentProps) {
  const { open } = useSelectContext();

  return (
    <div
      role="listbox"
      className={`absolute left-0 right-0 z-30 mt-1.5 max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg transition-all duration-150 ease-out origin-top ${
        open
          ? 'pointer-events-auto scale-100 opacity-100 translate-y-0'
          : 'pointer-events-none scale-95 opacity-0 -translate-y-1'
      } ${className}`}
    >
      {children}
    </div>
  );
}

interface SelectItemProps {
  value: string;
  icon?: ReactNode;
  children: string;
}

export function SelectItem({ value, icon, children }: SelectItemProps) {
  const {
    value: selectedValue,
    onValueChange,
    setOpen,
    registerOption,
  } = useSelectContext();

  useEffect(() => {
    registerOption(value, children, icon);
  }, [value, children, icon, registerOption]);

  const isSelected = selectedValue === value;

  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      onClick={() => {
        onValueChange(value);
        setOpen(false);
      }}
      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
        isSelected
          ? 'bg-[#F0FDFA] font-medium text-teal-700'
          : 'text-slate-700 hover:bg-slate-100'
      }`}
    >
      <span className="inline-flex min-w-0 items-center gap-2 truncate">
        {icon}
        <span className="truncate">{children}</span>
      </span>
      {isSelected && <Check className="h-3.5 w-3.5 shrink-0 text-teal-600" />}
    </button>
  );
}
