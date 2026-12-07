import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  Grid,
  Moon,
  Printer,
  RotateCcw,
  Save,
  Shuffle,
  Sun,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { BarcodeConfig, HistoryItem } from '../types/barcode';
import { getContrastRatio, getFormatDefinition } from '../utils/barcodeHelpers';

interface BarcodePreviewStageProps {
  config: BarcodeConfig;
  svgRef: React.RefObject<SVGSVGElement | null>;
  isValid: boolean;
  errorMessage: string | null;
  svgDimensions: { width: number; height: number };
  pngScale: number;
  onChangePngScale: (scale: number) => void;
  onDownloadPng: () => void;
  onDownloadSvg: () => void;
  onCopySvg: () => Promise<boolean>;
  onPrint: () => void;
  onInsertSample: () => void;
  onResetStyles: () => void;
  showGrid: boolean;
  onToggleGrid: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
  history: HistoryItem[];
  onSaveHistory: () => void;
  onSelectHistory: (item: HistoryItem) => void;
  onClearHistory: () => void;
}

export function BarcodePreviewStage({
  config,
  svgRef,
  isValid,
  errorMessage,
  svgDimensions,
  pngScale,
  onChangePngScale,
  onDownloadPng,
  onDownloadSvg,
  onCopySvg,
  onPrint,
  onInsertSample,
  onResetStyles,
  showGrid,
  onToggleGrid,
  isDark,
  onToggleTheme,
  history,
  onSaveHistory,
  onSelectHistory,
  onClearHistory,
}: BarcodePreviewStageProps) {
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1800);
    return () => clearTimeout(t);
  }, [copied]);

  useEffect(() => {
    if (!savedNotice) return;
    const t = setTimeout(() => setSavedNotice(false), 1500);
    return () => clearTimeout(t);
  }, [savedNotice]);

  const formatDef = getFormatDefinition(config.format);
  const contrast = config.transparentBg
    ? null
    : getContrastRatio(config.lineColor, config.background);
  const lowContrast = contrast !== null && contrast < 4.5;

  const handleCopy = async () => {
    const ok = await onCopySvg();
    if (ok) setCopied(true);
  };

  const handleSave = () => {
    onSaveHistory();
    setSavedNotice(true);
  };

  return (
    <div className="flex flex-col gap-5 min-w-0">
      {/* Workspace Utility Bar (kept in workspace, not header) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
          <span className="font-medium text-slate-700 dark:text-slate-200">{formatDef.label}</span>
          <span aria-hidden="true">·</span>
          <span>
            {isValid && svgDimensions.width > 0
              ? `${Math.round(svgDimensions.width)} × ${Math.round(svgDimensions.height)} px`
              : 'No output'}
          </span>
          {contrast !== null && (
            <>
              <span aria-hidden="true">·</span>
              <span
                className={
                  lowContrast
                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                    : 'text-slate-500 dark:text-slate-400'
                }
              >
                {contrast.toFixed(1)}:1 contrast
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onInsertSample}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Sample</span>
          </button>

          <button
            type="button"
            onClick={onToggleGrid}
            aria-pressed={showGrid}
            title="Toggle canvas grid"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              showGrid
                ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-500/60 dark:bg-sky-500/15 dark:text-sky-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Grid className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Grid</span>
          </button>

          <button
            type="button"
            onClick={onResetStyles}
            title="Reset style customizations"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Primary Focal Anchor: Live Barcode Studio Stage */}
      <section
        aria-label="Live barcode preview"
        className={`relative flex flex-col items-center justify-center min-h-[360px] lg:min-h-[440px] p-6 sm:p-10 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] overflow-hidden ${
          showGrid ? 'studio-canvas-grid' : ''
        }`}
      >
        <div
          className={`max-w-full overflow-x-auto rounded-lg transition-shadow duration-150 ${
            config.transparentBg
              ? 'checkerboard-surface border border-dashed border-slate-300 dark:border-slate-700'
              : 'shadow-sm ring-1 ring-slate-900/5 dark:ring-white/10'
          } ${isValid ? 'block' : 'hidden'}`}
        >
          <svg
            ref={svgRef}
            role="img"
            aria-label={`Barcode preview for ${config.value || 'empty value'}`}
            className="block max-w-full h-auto"
          />
        </div>

        {!isValid && (
          <div className="max-w-md text-center px-4 py-6">
            <div className="mx-auto mb-3 w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400">
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Payload Incompatible with {formatDef.label}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={onInsertSample}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Insert Valid Sample</span>
            </button>
          </div>
        )}
      </section>

      {/* Low Contrast Scanner Warning (explicit icon + text, never color alone) */}
      {isValid && lowContrast && (
        <div
          role="status"
          className="no-print flex items-start gap-2.5 px-4 py-3 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-xs sm:text-sm"
        >
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <span>
            Low bar-to-background contrast ({contrast?.toFixed(1)}:1). Optical scanners work most reliably above 7:1 contrast with dark ink on a light background.
          </span>
        </div>
      )}

      {/* Export Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onDownloadSvg}
            disabled={!isValid}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export SVG</span>
          </button>

          <button
            type="button"
            onClick={onDownloadPng}
            disabled={!isValid}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Export PNG ({pngScale}x)</span>
          </button>

          <div
            role="group"
            aria-label="PNG export scale"
            className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80"
          >
            {[1, 2, 3].map((scale) => (
              <button
                key={scale}
                type="button"
                onClick={() => onChangePngScale(scale)}
                className={`px-2 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  pngScale === scale
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {scale}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!isValid}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Copied SVG</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy SVG</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={!isValid}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Save</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onPrint}
            disabled={!isValid}
            title="Print label"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Print</span>
          </button>
        </div>
      </div>

      {/* Saved / Recent Barcodes */}
      <section
        aria-label="Recent saved barcodes"
        className="no-print rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-4"
      >
        <div className="flex items-center justify-between gap-4 mb-3">
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Saved Barcodes
          </h3>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click Save or export a barcode to keep a quick-access list of recent codes here.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {history.map((item) => {
              const def = getFormatDefinition(item.format);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectHistory(item)}
                  className="w-full py-2 px-2 -mx-2 rounded-lg flex items-center justify-between gap-4 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                >
                  <span className="font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                    {item.value}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                    {def.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
