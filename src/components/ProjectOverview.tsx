import { ArrowUpRight } from 'lucide-react';
import type { DatasetMetadata } from '../types/company';
import { LiveWaveBackground } from './LiveWaveBackground';

interface ProjectOverviewProps {
  metadata: DatasetMetadata;
  onTryQuery: (query: string) => void;
}

const SCHEMA_FIELDS = [
  {
    field: 'company_number',
    format: 'Exact alphanumeric string (21-char CIN)',
    role: 'Highest-priority exact & partial lookup key; one-click copy',
  },
  {
    field: 'name',
    format: 'Registered legal name',
    role: 'Exact, prefix, token, suffix-normalized, and fuzzy search',
  },
  {
    field: 'old_name',
    format: 'Former registered name (when present)',
    role: 'Indexed & ranked cleanly below comparable current-name matches',
  },
  {
    field: 'state',
    format: 'Registered Indian state',
    role: 'Dynamic State dropdown filter with live record counts',
  },
  {
    field: 'incorporated',
    format: 'DD MMM YYYY (timezone-safe parsing)',
    role: 'Distinguishes incorporation chronology without UTC date shifts',
  },
  {
    field: 'status',
    format: 'Active / Amalgamated / Strike Off / Under Liquidation',
    role: 'Accessible icon-paired status badge and dynamic filter',
  },
  {
    field: 'paid_up_capital_inr',
    format: 'Indian numbering currency (e.g. ₹1,42,00,000)',
    role: 'Tabular-numeral display distinguishing paid-up capital accurately',
  },
] as const;

export function ProjectOverview({ metadata, onTryQuery }: ProjectOverviewProps) {
  return (
    <div className="border-t border-slate-200/80 bg-white">
      {/* Problem & Solution Overview */}
      <section
        id="overview"
        className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10"
      >
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-blue-700">
            What this project solves
          </p>
          <h2 className="mt-2 font-display text-2xl sm:text-[30px] font-semibold tracking-tight text-slate-900 leading-tight text-balance">
            Accurate corporate lookup when exact names are forgotten or ambiguous.
          </h2>
          <p className="mt-3 text-[15px] sm:text-base text-slate-600 leading-relaxed">
            In compliance, due diligence, and litigation research, practitioners rarely have a spotless company name on hand. Standard exact-match tables miss renamed entities, fail on minor spelling mistakes, and hide duplicate-name conflicts.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5 sm:p-6">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Where standard registry lookups break down
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600 leading-relaxed">
              <li>
                · Rejecting valid queries over a single missing letter, swapped character, or omitted parenthesis like <span className="font-mono text-xs text-slate-800">(India)</span>.
              </li>
              <li>
                · Treating <span className="font-medium text-slate-800">Pvt Ltd</span> and <span className="font-medium text-slate-800">Private Limited</span> as unrelated strings.
              </li>
              <li>
                · Failing to surface companies when a user only remembers their former registered name prior to rebranding.
              </li>
              <li>
                · Merging or obscuring multiple distinct legal entities that happen to share an identical company name.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
            <h3 className="font-display text-base font-semibold text-slate-900">
              How Filesure Company Search resolves it
            </h3>
            <ul className="mt-3.5 space-y-2.5 text-sm text-slate-600 leading-relaxed">
              <li>
                · Runs an 8-tier client-side ranking pipeline combining exact, prefix, suffix-normalized, Damerau-Levenshtein, and Fuse.js fuzzy matching.
              </li>
              <li>
                · Indexes all {metadata.recordsWithOldName} historical <span className="font-mono text-xs text-slate-800">old_name</span> records alongside current names and tags each result with why it matched.
              </li>
              <li>
                · Preserves all {metadata.totalCount} CSV rows intact—including {metadata.duplicateNameGroupCount} shared-name groups—surfacing CIN, state, date, status, and paid-up capital side-by-side.
              </li>
              <li>
                · Filters instantaneously across {metadata.states.length} states and {metadata.statuses.length} statuses with zero server latency.
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Asymmetric Bento Capabilities Grid */}
      <section
        id="capabilities"
        className="relative border-t border-slate-200/80 bg-[#F8FAFC]"
      >
        <LiveWaveBackground variant="section" />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-700">
              Search &amp; Ranking Architecture
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-[30px] font-semibold tracking-tight text-slate-900 leading-tight text-balance">
              Built to rank intent accurately and explain every match.
            </h2>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {/* 01 - Wide */}
            <div className="lg:col-span-2 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300">
              <div>
                <p className="font-mono text-xs font-medium text-slate-400">01.</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                  Eight-Tier Deterministic &amp; Typo-Tolerant Ranking
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-2xl">
                  Exact company numbers and exact current names always take priority over partial or historical matches. When spelling errors occur—missing letters, extra letters, or adjacent character swaps—token-level Damerau-Levenshtein alignment and Fuse.js recover the intended entity while strict score thresholds prevent unrelated filler results.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Example: <span className="font-mono text-slate-700">Chndika Textils</span> → Chandika Textiles Private Limited
                </span>
                <button
                  type="button"
                  onClick={() => onTryQuery('Chndika Textils')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1 py-0.5 cursor-pointer"
                >
                  <span>Test typo search</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 02 - Compact */}
            <div className="lg:col-span-1 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300">
              <div>
                <p className="font-mono text-xs font-medium text-slate-400">02.</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                  Previous Name Resolution
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Searching a former legal name surfaces the current entity and clearly labels it <span className="font-medium text-slate-800">Previously known as</span>, while keeping current-name matches ranked higher on ties.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-500 truncate">
                  Everline Foods Pvt Ltd
                </span>
                <button
                  type="button"
                  onClick={() => onTryQuery('Everline Foods')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1 py-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Try old name</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 03 - Compact */}
            <div className="lg:col-span-1 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300">
              <div>
                <p className="font-mono text-xs font-medium text-slate-400">03.</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                  Zero-Deduplication Disambiguation
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  All {metadata.totalCount} records remain intact. When entities share a name, every card displays its distinct CIN, state, incorporation date, status, and paid-up capital.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-slate-500 truncate">
                  5× Manthan Logistics
                </span>
                <button
                  type="button"
                  onClick={() => onTryQuery('Manthan Logistics')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1 py-0.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Inspect duplicates</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* 04 - Wide */}
            <div className="lg:col-span-2 flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-slate-300">
              <div>
                <p className="font-mono text-xs font-medium text-slate-400">04.</p>
                <h3 className="mt-2 font-display text-lg font-semibold text-slate-900">
                  Suffix, Punctuation &amp; CIN Normalization
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-2xl">
                  Queries with abbreviated suffixes (<span className="font-mono text-xs text-slate-800">Pvt Ltd</span>, <span className="font-mono text-xs text-slate-800">Ltd</span>), omitted parentheses, extra spaces, or lowercase registration numbers resolve seamlessly without altering or fabricating any underlying company field.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Example: <span className="font-mono text-slate-700">Girnar Infra India</span> → Girnar Infra (India) Limited
                </span>
                <button
                  type="button"
                  onClick={() => onTryQuery('Girnar Infra India')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded px-1 py-0.5 cursor-pointer"
                >
                  <span>Test normalization</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dataset Schema & Formatting Specification */}
      <section
        id="schema"
        className="border-t border-slate-200/80 bg-white"
      >
        <div className="mx-auto w-full max-w-[1440px] px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-blue-700">
              Dataset Structure &amp; Data Integrity
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-[30px] font-semibold tracking-tight text-slate-900 leading-tight text-balance">
              Seven source fields parsed directly without fabrication.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              Every card and detail drawer renders values straight from the bundled CSV dataset with strict string preservation for registration numbers, Indian currency formatting, and timezone-safe dates.
            </p>
          </div>

          <div className="mt-7 overflow-hidden rounded-xl border border-slate-200 bg-white">
            {/* Mobile stacked specification list */}
            <dl className="divide-y divide-slate-100 sm:hidden">
              {SCHEMA_FIELDS.map((item) => (
                <div key={item.field} className="p-4 space-y-1">
                  <dt className="font-mono text-xs font-semibold text-slate-900">
                    {item.field}
                  </dt>
                  <dd className="text-xs font-medium text-blue-800">
                    {item.format}
                  </dd>
                  <dd className="text-xs text-slate-600 leading-relaxed">
                    {item.role}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Tablet & Desktop structured table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <tr>
                    <th className="px-4 py-3 whitespace-nowrap">CSV Field</th>
                    <th className="px-4 py-3 whitespace-nowrap">Display Standard</th>
                    <th className="px-4 py-3">Role in Directory</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {SCHEMA_FIELDS.map((item) => (
                    <tr
                      key={item.field}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-4 py-3 font-mono text-xs font-medium text-slate-900 whitespace-nowrap">
                        {item.field}
                      </td>
                      <td className="px-4 py-3 text-slate-700 whitespace-nowrap">
                        {item.format}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {item.role}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
