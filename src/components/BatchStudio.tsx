import { AlertTriangle, Download, Printer, Shuffle, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { BarcodeConfig } from '../types/barcode';
import {
  downloadPngFile,
  downloadSvgFile,
  getFormatDefinition,
  renderBarcodeToSvg,
  sanitizeFilename,
} from '../utils/barcodeHelpers';

interface BatchStudioProps {
  config: BarcodeConfig;
}

const DEFAULT_BATCH_LINES = `BF-2026-1001
BF-2026-1002
BF-2026-1003
BF-2026-1004`;

export function BatchStudio({ config }: BatchStudioProps) {
  const [rawInput, setRawInput] = useState<string>(DEFAULT_BATCH_LINES);
  const formatDef = getFormatDefinition(config.format);

  const items = useMemo(() => {
    return rawInput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 60);
  }, [rawInput]);

  const handleGenerateSamples = () => {
    const generated = Array.from({ length: 6 }, () => formatDef.sample()).join('\n');
    setRawInput(generated);
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Batch Generator
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Enter one payload per line (up to 60 items). Every barcode inherits your active{' '}
            <span className="font-medium text-slate-900 dark:text-slate-200">{formatDef.label}</span>{' '}
            style configuration from the Generator.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleGenerateSamples}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Fill 6 Samples</span>
          </button>

          <button
            type="button"
            onClick={() => setRawInput('')}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            disabled={items.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 transition-colors whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print Sheet</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="no-print lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <label
              htmlFor="batch-lines"
              className="text-sm font-semibold text-slate-900 dark:text-slate-100"
            >
              Payload List
            </label>
            <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              {items.length} / 60 lines
            </span>
          </div>

          <textarea
            id="batch-lines"
            rows={12}
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            placeholder={`Enter one value per line...\nExample:\n${formatDef.sample()}`}
            spellCheck={false}
            className="w-full px-3 py-2.5 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15 dark:focus:ring-sky-400/30 resize-y"
          />

          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Format rule: {formatDef.charsetHint}
          </p>
        </div>

        <div className="lg:col-span-8">
          {items.length === 0 ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-12 text-center">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                No payloads entered yet
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Paste values into the list on the left or click Fill 6 Samples to preview a batch.
              </p>
              <button
                type="button"
                onClick={handleGenerateSamples}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fill 6 Samples</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {items.map((value, idx) => (
                <BatchBarcodeTile key={`${idx}-${value}`} value={value} config={config} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BatchBarcodeTile({ value, config }: { value: string; config: BarcodeConfig }) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [valid, setValid] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!svgRef.current) return;
    const res = renderBarcodeToSvg(svgRef.current, config, value);
    setValid(res.valid);
    setErrorMessage(res.errorMessage);
  }, [config, value]);

  const filename = sanitizeFilename(value, config.format);

  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4 flex flex-col justify-between gap-3">
      <div className="flex items-center justify-center min-h-[140px] rounded-lg bg-slate-50/70 dark:bg-slate-900/60 p-3 overflow-x-auto">
        <svg ref={svgRef} className={`max-w-full h-auto ${valid ? 'block' : 'hidden'}`} />
        {!valid && (
          <div className="flex items-start gap-2 text-xs text-amber-700 dark:text-amber-400 px-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      <div className="no-print flex items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
        <span className="font-mono text-xs text-slate-600 dark:text-slate-300 truncate">
          {value}
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={!valid}
            onClick={() => svgRef.current && downloadSvgFile(svgRef.current, filename)}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            <Download className="w-3 h-3" aria-hidden="true" />
            <span>SVG</span>
          </button>
          <button
            type="button"
            disabled={!valid}
            onClick={() => svgRef.current && void downloadPngFile(svgRef.current, filename, 2)}
            className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            <Download className="w-3 h-3" aria-hidden="true" />
            <span>PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
