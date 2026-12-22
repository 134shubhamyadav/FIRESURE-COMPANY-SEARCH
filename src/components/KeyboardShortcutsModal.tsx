import { useEffect, useRef } from 'react';
import { Keyboard, X } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFocusSearch: () => void;
}

interface ShortcutItem {
  keys: string[];
  description: string;
}

interface ShortcutGroup {
  title: string;
  items: ShortcutItem[];
}

const SHORTCUT_GROUPS: ShortcutGroup[] = [
  {
    title: 'Search & Focus',
    items: [
      {
        keys: ['/'],
        description: 'Focus the company search bar from anywhere',
      },
      {
        keys: ['Esc'],
        description: 'Dismiss suggestions, clear search input, or close modal',
      },
    ],
  },
  {
    title: 'Results & Suggestions',
    items: [
      {
        keys: ['↓', '↑'],
        description: 'Navigate quick autocomplete suggestions or directory cards',
      },
      {
        keys: ['Enter'],
        description: 'Open details for the highlighted or sole matching company',
      },
    ],
  },
  {
    title: 'Quick Help',
    items: [
      {
        keys: ['?'],
        description: 'Open or close this keyboard shortcuts guide',
      },
    ],
  },
];

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function KeyboardShortcutsModal({
  isOpen,
  onClose,
  onFocusSearch,
}: KeyboardShortcutsModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const skipRestoreRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const onFocusSearchRef = useRef(onFocusSearch);
  onCloseRef.current = onClose;
  onFocusSearchRef.current = onFocusSearch;

  useEffect(() => {
    if (!isOpen) return;

    skipRestoreRef.current = false;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' || event.key === '?') {
        event.preventDefault();
        onCloseRef.current();
      } else if (event.key === '/') {
        event.preventDefault();
        skipRestoreRef.current = true;
        onCloseRef.current();
        onFocusSearchRef.current();
      } else if (event.key === 'Tab' && panelRef.current) {
        const focusables = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (!skipRestoreRef.current && previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="keyboard-shortcuts-title"
    >
      {/* Backdrop */}
      <div
        className="animate-modal-backdrop fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal / Bottom Drawer */}
      <div
        ref={panelRef}
        className="animate-modal-panel relative z-10 flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-2xl sm:rounded-xl border border-slate-200 bg-white shadow-xl sm:max-w-md"
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <Keyboard className="h-5 w-5 text-blue-700 shrink-0" aria-hidden="true" />
            <h2
              id="keyboard-shortcuts-title"
              className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate"
            >
              Keyboard shortcuts
            </h2>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="text-xs font-semibold text-slate-500 mb-2">
                {group.title}
              </h3>
              <ul className="divide-y divide-slate-100 border-t border-b border-slate-100">
                {group.items.map((item) => (
                  <li
                    key={item.description}
                    className="flex items-center justify-between gap-4 py-2.5 text-sm"
                  >
                    <span className="text-slate-700 leading-snug">
                      {item.description}
                    </span>
                    <span className="flex items-center gap-1 shrink-0">
                      {item.keys.map((keyLabel) => (
                        <kbd
                          key={keyLabel}
                          className="inline-flex min-w-[28px] h-7 items-center justify-center rounded-md border border-slate-200 bg-slate-50 px-2 font-mono text-xs font-medium text-slate-800"
                        >
                          {keyLabel}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end border-t border-slate-200 bg-slate-50/60 px-5 pt-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              skipRestoreRef.current = true;
              onClose();
              onFocusSearch();
            }}
            className="w-full sm:w-auto rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 transition-colors cursor-pointer"
          >
            Focus search bar
          </button>
        </div>
      </div>
    </div>
  );
}
