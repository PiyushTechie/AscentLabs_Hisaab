import { Check } from 'lucide-react';

export interface SelectorChipOption {
  id: string;
  label: string;
}

interface SelectorChipsProps {
  options: SelectorChipOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
}

export function SelectorChips({
  options,
  selectedIds,
  onToggle,
}: SelectorChipsProps) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = selectedIds.includes(option.id);
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onToggle(option.id)}
            className={`inline-flex cursor-pointer items-center rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95 ${
              isSelected
                ? 'border-teal-500 bg-[#F0FDFA] text-teal-800 shadow-xs'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span
              className={`inline-flex items-center overflow-hidden transition-all duration-200 ${
                isSelected ? 'mr-1.5 w-3.5 opacity-100' : 'mr-0 w-0 opacity-0'
              }`}
            >
              <Check className="h-3.5 w-3.5 shrink-0 text-teal-600" strokeWidth={2.5} />
            </span>
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
