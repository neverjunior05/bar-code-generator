import { ArrowUpRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { BarcodeCategory, BarcodeFormat } from '../types/barcode';
import { FORMAT_DEFINITIONS } from '../utils/barcodeHelpers';

interface FormatsDirectoryProps {
  activeFormat: BarcodeFormat;
  onUseFormat: (format: BarcodeFormat) => void;
}

const CATEGORIES: ('All' | BarcodeCategory)[] = [
  'All',
  'General',
  'Retail',
  'Logistics',
  'Specialized',
];

export function FormatsDirectory({ activeFormat, onUseFormat }: FormatsDirectoryProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | BarcodeCategory>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FORMAT_DEFINITIONS.filter((fmt) => {
      if (category !== 'All' && fmt.category !== category) return false;
      if (!q) return true;
      return (
        fmt.label.toLowerCase().includes(q) ||
        fmt.id.toLowerCase().includes(q) ||
        fmt.charsetHint.toLowerCase().includes(q) ||
        fmt.useCase.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Supported Barcode Formats
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Compare character rules, check-digit handling, and typical industry applications across all 12 supported 1D symbologies.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter formats or use cases..."
            aria-label="Filter barcode formats"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15 dark:focus:ring-sky-400/30"
          />
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-900 w-fit overflow-x-auto max-w-full">
        {CATEGORIES.map((cat) => {
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Clean Data Table */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3.5 px-4">Format</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Character Rules</th>
                <th className="py-3.5 px-4">Common Use Case</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {filtered.map((fmt) => {
                const isCurrent = fmt.id === activeFormat;
                return (
                  <tr
                    key={fmt.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-medium text-slate-900 dark:text-slate-100">
                        {fmt.label}
                      </div>
                      <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {fmt.id}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300">
                      {fmt.category}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 max-w-xs">
                      {fmt.charsetHint}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 max-w-sm">
                      {fmt.useCase}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onUseFormat(fmt.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                          isCurrent
                            ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950'
                            : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span>{isCurrent ? 'Active' : 'Use Format'}</span>
                        <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 px-4 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No barcode formats match "{search}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
