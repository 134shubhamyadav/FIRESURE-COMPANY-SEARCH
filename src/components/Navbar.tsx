interface NavbarProps {
  totalCount: number;
  onResetHome: () => void;
}

export function Navbar({ totalCount, onResetHome }: NavbarProps) {
  return (
    <header className="md:sticky md:top-0 z-20 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-6 px-4 py-3.5 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            type="button"
            onClick={onResetHome}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 rounded-md px-1 py-1 -ml-1 transition-colors cursor-pointer"
          >
            Filesure
          </button>
          <span className="text-slate-300 select-none" aria-hidden="true">
            /
          </span>
          <span className="text-sm font-medium text-slate-600 whitespace-nowrap truncate">
            Company Search
          </span>
        </div>

        <nav
          aria-label="Page sections"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#directory"
            className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
          >
            Directory
          </a>
          <a
            href="#overview"
            className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
          >
            Overview
          </a>
          <a
            href="#capabilities"
            className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
          >
            Search Engine
          </a>
          <a
            href="#schema"
            className="hover:text-slate-900 hover:underline underline-offset-4 whitespace-nowrap shrink-0 transition-colors"
          >
            Data Schema
          </a>
        </nav>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 whitespace-nowrap shrink-0">
          <span className="font-mono font-medium text-slate-900 tabular-nums">
            {totalCount.toLocaleString('en-IN')} Companies
          </span>
        </div>
      </div>
    </header>
  );
}
