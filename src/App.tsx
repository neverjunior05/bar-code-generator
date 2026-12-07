import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { BarcodePreviewStage } from './components/BarcodePreviewStage';
import { BatchStudio } from './components/BatchStudio';
import { ConfigPanel } from './components/ConfigPanel';
import { FormatsDirectory } from './components/FormatsDirectory';
import { Header, type ActiveView } from './components/Header';
import { ScanningGuide } from './components/ScanningGuide';
import type { BarcodeConfig, BarcodeFormat, HistoryItem } from './types/barcode';
import {
  DEFAULT_CONFIG,
  downloadPngFile,
  downloadSvgFile,
  getFormatDefinition,
  renderBarcodeToSvg,
  sanitizeFilename,
} from './utils/barcodeHelpers';

const HISTORY_STORAGE_KEY = 'barform_history_v1';
const THEME_STORAGE_KEY = 'barform_theme_v1';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('generator');
  const [config, setConfig] = useState<BarcodeConfig>(DEFAULT_CONFIG);
  const [pngScale, setPngScale] = useState<number>(2);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore storage access errors
    }
    return false;
  });

  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(0, 6) : [];
    } catch {
      return [];
    }
  });

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [isValid, setIsValid] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [svgDimensions, setSvgDimensions] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useLayoutEffect(() => {
    if (activeView !== 'generator' || !svgRef.current) return;
    const svgEl = svgRef.current;
    const result = renderBarcodeToSvg(svgEl, config);
    setIsValid(result.valid);
    setErrorMessage(result.errorMessage);

    if (result.valid) {
      const w = Number(svgEl.getAttribute('width')) || svgEl.getBoundingClientRect().width || 0;
      const h = Number(svgEl.getAttribute('height')) || svgEl.getBoundingClientRect().height || 0;
      setSvgDimensions({ width: w, height: h });
    } else {
      setSvgDimensions({ width: 0, height: 0 });
    }
  }, [config, activeView]);

  const updateConfig = useCallback((patch: Partial<BarcodeConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleFormatChange = useCallback((nextFormat: BarcodeFormat) => {
    setConfig((prev) => {
      const testSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const probe = renderBarcodeToSvg(testSvg, { ...prev, format: nextFormat });
      if (probe.valid) {
        return { ...prev, format: nextFormat };
      }
      const nextSample = getFormatDefinition(nextFormat).sample();
      return { ...prev, format: nextFormat, value: nextSample };
    });
  }, []);

  const handleInsertSample = useCallback(() => {
    setConfig((prev) => ({
      ...prev,
      value: getFormatDefinition(prev.format).sample(),
    }));
  }, []);

  const handleResetStyles = useCallback(() => {
    setConfig((prev) => ({
      ...DEFAULT_CONFIG,
      value: prev.value,
      format: prev.format,
    }));
  }, []);

  const recordHistory = useCallback((value: string, format: BarcodeFormat) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    setHistory((prev) => {
      const filtered = prev.filter(
        (item) => !(item.value === trimmed && item.format === format)
      );
      const next: HistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        value: trimmed,
        format,
        timestamp: Date.now(),
      };
      return [next, ...filtered].slice(0, 6);
    });
  }, []);

  const handleDownloadSvg = useCallback(() => {
    if (!svgRef.current || !isValid) return;
    downloadSvgFile(svgRef.current, sanitizeFilename(config.value, config.format));
    recordHistory(config.value, config.format);
  }, [config.format, config.value, isValid, recordHistory]);

  const handleDownloadPng = useCallback(async () => {
    if (!svgRef.current || !isValid) return;
    await downloadPngFile(
      svgRef.current,
      sanitizeFilename(config.value, config.format),
      pngScale
    );
    recordHistory(config.value, config.format);
  }, [config.format, config.value, isValid, pngScale, recordHistory]);

  const handleCopySvg = useCallback(async (): Promise<boolean> => {
    if (!svgRef.current || !isValid) return false;
    try {
      const clone = svgRef.current.cloneNode(true) as SVGSVGElement;
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const markup = new XMLSerializer().serializeToString(clone);
      await navigator.clipboard.writeText(markup);
      return true;
    } catch {
      return false;
    }
  }, [isValid]);

  const handlePrimaryHeaderDownload = useCallback(() => {
    if (activeView !== 'generator') {
      setActiveView('generator');
      return;
    }
    void handleDownloadPng();
  }, [activeView, handleDownloadPng]);

  const handleUseFormatFromDirectory = useCallback(
    (format: BarcodeFormat) => {
      handleFormatChange(format);
      setActiveView('generator');
    },
    [handleFormatChange]
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        onPrimaryDownload={handlePrimaryHeaderDownload}
        canDownload={activeView === 'generator' ? isValid : true}
      />

      <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeView === 'generator' && (
          <div className="space-y-6">
            <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
                  Barcode Studio
                </h1>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Configure symbology, bar geometry, ink contrast, and label typography with instant vector and raster export.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 xl:col-span-8 min-w-0">
                <BarcodePreviewStage
                  config={config}
                  svgRef={svgRef}
                  isValid={isValid}
                  errorMessage={errorMessage}
                  svgDimensions={svgDimensions}
                  pngScale={pngScale}
                  onChangePngScale={setPngScale}
                  onDownloadPng={() => void handleDownloadPng()}
                  onDownloadSvg={handleDownloadSvg}
                  onCopySvg={handleCopySvg}
                  onPrint={() => window.print()}
                  onInsertSample={handleInsertSample}
                  onResetStyles={handleResetStyles}
                  showGrid={showGrid}
                  onToggleGrid={() => setShowGrid((prev) => !prev)}
                  isDark={isDark}
                  onToggleTheme={() => setIsDark((prev) => !prev)}
                  history={history}
                  onSaveHistory={() => recordHistory(config.value, config.format)}
                  onSelectHistory={(item) =>
                    setConfig((prev) => ({
                      ...prev,
                      format: item.format,
                      value: item.value,
                    }))
                  }
                  onClearHistory={() => setHistory([])}
                />
              </div>

              <div className="lg:col-span-5 xl:col-span-4 min-w-0">
                <ConfigPanel
                  config={config}
                  onChange={updateConfig}
                  onFormatChange={handleFormatChange}
                  onApplyPreset={updateConfig}
                  onInsertSample={handleInsertSample}
                />
              </div>
            </div>
          </div>
        )}

        {activeView === 'batch' && <BatchStudio config={config} />}

        {activeView === 'formats' && (
          <FormatsDirectory
            activeFormat={config.format}
            onUseFormat={handleUseFormatFromDirectory}
          />
        )}

        {activeView === 'guide' && <ScanningGuide />}
      </main>

      <footer className="no-print border-t border-slate-200 dark:border-slate-800 py-5 mt-8">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>Barform · Client-side 1D barcode studio</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveView('formats')}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              Supported Symbologies
            </button>
            <button
              type="button"
              onClick={() => setActiveView('guide')}
              className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
            >
              Print &amp; Scan Guide
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
