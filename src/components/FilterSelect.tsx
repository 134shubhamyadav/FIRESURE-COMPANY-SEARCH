import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface FilterSelectOption {
  value: string;
  label: string;
  count?: number;
  icon?: ReactNode;
}

interface FilterSelectProps {
  label: string;
  value: string;
  options: FilterSelectOption[];
  leadingIcon?: ReactNode;
  align?: 'left' | 'right';
  onChange: (value: string) => void;
}

export function FilterSelect({
  label,
  value,
  options,
  leadingIcon,
  align = 'left',
  onChange,
}: FilterSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);
  const listboxId = useId();
  const labelId = useId();

  const selectedOption = options.find((opt) => opt.value === value) ?? options[0];
  const isFiltered = value !== 'ALL' && value !== 'relevance';

  useEffect(() => {
    if (!isOpen) return;

    const currentIdx = options.findIndex((opt) => opt.value === value);
    setHighlightedIndex(currentIdx >= 0 ? currentIdx : 0);

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen, options, value]);

  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && optionRefs.current[highlightedIndex]) {
      optionRefs.current[highlightedIndex]?.scrollIntoView({ block: 'nearest' });
    }
  }, [isOpen, highlightedIndex]);

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!isOpen) {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'Enter' ||
        event.key === ' '
      ) {
        event.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev + 1 < options.length ? prev + 1 : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : options.length - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      setHighlightedIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setHighlightedIndex(options.length - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < options.length) {
        handleSelect(options[highlightedIndex].value);
      }
    } else if (event.key === 'Tab') {
      setIsOpen(false);
    }
  };

  const activeOptionId =
    isOpen && highlightedIndex >= 0 ? `${listboxId}-opt-${highlightedIndex}` : undefined;

  return (
    <div ref={containerRef} className="relative min-w-0 sm:w-52">
      <span id={labelId} className="sr-only">
        {label}
      </span>

      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={labelId}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={activeOptionId}
        onClick={() => setIsOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/20 cursor-pointer ${
          isFiltered
            ? 'border-blue-600 bg-blue-50/70 text-blue-950'
            : isOpen
            ? 'border-slate-400 bg-white text-slate-900 shadow-xs'
            : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50/50'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {leadingIcon && (
            <span className="text-slate-400 shrink-0" aria-hidden="true">
              {leadingIcon}
            </span>
          )}
          <span className="truncate">{selectedOption?.label ?? label}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-150 ${
            isOpen ? 'rotate-180 text-slate-800' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
          className={`animate-dropdown absolute z-30 mt-1.5 max-h-[min(18rem,55dvh)] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg focus:outline-none ${
            align === 'right'
              ? 'left-0 right-0 sm:left-auto sm:right-0 sm:min-w-[236px]'
              : 'left-0 right-0 sm:right-auto sm:min-w-[236px]'
          }`}
        >
          {options.map((option, idx) => {
            const isSelected = option.value === value;
            const isHighlighted = idx === highlightedIndex;
            const isZeroCount = option.count === 0;
            return (
              <li
                key={option.value}
                id={`${listboxId}-opt-${idx}`}
                ref={(el) => {
                  optionRefs.current[idx] = el;
                }}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(idx)}
                onClick={() => handleSelect(option.value)}
                className={`flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-blue-50 text-blue-900 font-medium'
                    : isHighlighted
                    ? 'bg-slate-100 text-slate-900'
                    : isZeroCount
                    ? 'text-slate-400'
                    : 'text-slate-700'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  {option.icon && (
                    <span className="shrink-0" aria-hidden="true">
                      {option.icon}
                    </span>
                  )}
                  <span className="truncate">{option.label}</span>
                </span>

                <span className="flex items-center gap-2 shrink-0">
                  {typeof option.count === 'number' && (
                    <span className="font-mono text-xs text-slate-400 tabular-nums">
                      {option.count}
                    </span>
                  )}
                  <Check
                    className={`h-3.5 w-3.5 text-blue-700 transition-opacity ${
                      isSelected ? 'opacity-100' : 'opacity-0'
                    }`}
                    aria-hidden="true"
                  />
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
