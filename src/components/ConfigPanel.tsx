import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, Shuffle } from 'lucide-react';
import { useState } from 'react';
import type { BarcodeConfig, BarcodeFormat } from '../types/barcode';
import {
  COLOR_SWATCHES_BG,
  COLOR_SWATCHES_INK,
  FORMAT_DEFINITIONS,
  getFormatDefinition,
  STYLE_PRESETS,
} from '../utils/barcodeHelpers';

interface ConfigPanelProps {
  config: BarcodeConfig;
  onChange: (patch: Partial<BarcodeConfig>) => void;
  onFormatChange: (format: BarcodeFormat) => void;
  onApplyPreset: (patch: Partial<BarcodeConfig>) => void;
  onInsertSample: () => void;
}

type StyleTab = 'geometry' | 'colors' | 'typography';

const FONT_CHOICES = [
  { label: 'JetBrains Mono', value: 'JetBrains Mono' },
  { label: 'DM Sans', value: 'DM Sans' },
  { label: 'Plus Jakarta Sans', value: 'Plus Jakarta Sans' },
  { label: 'System Monospace', value: 'monospace' },
];

export function ConfigPanel({
  config,
  onChange,
  onFormatChange,
  onApplyPreset,
  onInsertSample,
}: ConfigPanelProps) {
  const [activeTab, setActiveTab] = useState<StyleTab>('geometry');
  const currentFormatDef = getFormatDefinition(config.format);
  const supportsFlatGuard = config.format === 'EAN13' || config.format === 'EAN8';

  return (
    <aside
      aria-label="Barcode configuration panel"
      className="no-print rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] divide-y divide-slate-200/80 dark:divide-slate-800"
    >
      {/* Section 1: Data & Symbology */}
      <div className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Content &amp; Symbology
          </h2>
          <button
            type="button"
            onClick={onInsertSample}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-800 dark:text-sky-400 dark:hover:text-sky-300 transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Random Valid</span>
          </button>
        </div>

        <div>
          <label
            htmlFor="barcode-payload"
            className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Barcode Value
          </label>
          <input
            id="barcode-payload"
            type="text"
            value={config.value}
            onChange={(e) => onChange({ value: e.target.value })}
            placeholder="Enter SKU, serial, or digits..."
            spellCheck={false}
            className="w-full px-3 py-2 text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15 dark:focus:ring-sky-400/30 focus:border-slate-900 dark:focus:border-sky-400 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="barcode-format"
            className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Barcode Format
          </label>
          <select
            id="barcode-format"
            value={config.format}
            onChange={(e) => onFormatChange(e.target.value as BarcodeFormat)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900/15 dark:focus:ring-sky-400/30 focus:border-slate-900 dark:focus:border-sky-400 transition-colors"
          >
            {FORMAT_DEFINITIONS.map((fmt) => (
              <option key={fmt.id} value={fmt.id}>
                {fmt.label} — {fmt.category}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {currentFormatDef.charsetHint}
          </p>
        </div>
      </div>

      {/* Section 2: Quick Style Presets */}
      <div className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Style Presets
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">One-click themes</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
          {STYLE_PRESETS.map((preset) => {
            const ink = preset.patch.lineColor ?? '#0F172A';
            const bg = preset.patch.transparentBg ? '#F8FAFC' : preset.patch.background ?? '#FFFFFF';
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset.patch)}
                title={preset.description}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-50/50 dark:bg-slate-900/70 hover:border-slate-400 dark:hover:border-slate-500 text-left transition-colors"
              >
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded border border-slate-300 dark:border-slate-600 shrink-0 flex items-center justify-center overflow-hidden"
                  style={{ backgroundColor: bg }}
                >
                  <span className="flex gap-[1.5px] h-3">
                    <span className="w-[1.5px] h-full" style={{ backgroundColor: ink }} />
                    <span className="w-[2.5px] h-full" style={{ backgroundColor: ink }} />
                    <span className="w-[1px] h-full" style={{ backgroundColor: ink }} />
                  </span>
                </span>
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                  {preset.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section 3: Tabbed Style Customizer */}
      <div className="p-5 space-y-5">
        <div
          role="tablist"
          aria-label="Style customization categories"
          className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800"
        >
          {(
            [
              { id: 'geometry', label: 'Geometry' },
              { id: 'colors', label: 'Colors' },
              { id: 'typography', label: 'Typography' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`py-1.5 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap truncate ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Geometry */}
        {activeTab === 'geometry' && (
          <div className="space-y-4">
            <SliderField
              id="bar-width"
              label="Bar Width"
              value={config.width}
              min={1}
              max={4}
              step={0.5}
              unit="px"
              onChange={(width) => onChange({ width })}
            />
            <SliderField
              id="bar-height"
              label="Bar Height"
              value={config.height}
              min={32}
              max={180}
              step={2}
              unit="px"
              onChange={(height) => onChange({ height })}
            />
            <SliderField
              id="quiet-margin"
              label="Quiet Zone Margin"
              value={config.margin}
              min={0}
              max={44}
              step={2}
              unit="px"
              onChange={(margin) => onChange({ margin })}
            />

            {supportsFlatGuard && (
              <label className="flex items-center justify-between gap-3 pt-1 cursor-pointer">
                <div>
                  <span className="block text-xs font-medium text-slate-800 dark:text-slate-200">
                    Flat Guard Bars
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Align outer guard bars with data bars
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={config.flat}
                  onChange={(e) => onChange({ flat: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 dark:border-slate-600 dark:bg-slate-800"
                />
              </label>
            )}
          </div>
        )}

        {/* Tab 2: Colors */}
        {activeTab === 'colors' && (
          <div className="space-y-5">
            {/* Bar Ink Color */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="bar-color-hex"
                  className="text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  Bar &amp; Text Color
                </label>
                <span className="font-mono text-xs text-slate-500 dark:text-slate-400 uppercase tabular-nums">
                  {config.lineColor}
                </span>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {COLOR_SWATCHES_INK.map((swatch) => {
                  const selected = config.lineColor.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.hex}
                      type="button"
                      title={swatch.label}
                      aria-label={`Set bar color to ${swatch.label}`}
                      onClick={() => onChange({ lineColor: swatch.hex })}
                      className={`w-7 h-7 rounded-lg border transition-transform ${
                        selected
                          ? 'ring-2 ring-slate-900 dark:ring-sky-400 ring-offset-2 dark:ring-offset-slate-900 scale-105 border-slate-400'
                          : 'border-slate-300 dark:border-slate-600 hover:scale-105'
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}

                <div className="flex items-center gap-1.5 ml-auto">
                  <input
                    type="color"
                    aria-label="Pick custom bar color"
                    value={config.lineColor}
                    onChange={(e) => onChange({ lineColor: e.target.value })}
                    className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer p-0.5"
                  />
                  <input
                    id="bar-color-hex"
                    type="text"
                    value={config.lineColor}
                    onChange={(e) => onChange({ lineColor: e.target.value })}
                    className="w-20 px-2 py-1 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            {/* Background Surface */}
            <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                  Transparent Background
                </span>
                <input
                  type="checkbox"
                  checked={config.transparentBg}
                  onChange={(e) => onChange({ transparentBg: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 dark:border-slate-600 dark:bg-slate-800"
                />
              </label>

              {!config.transparentBg && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="bg-color-hex"
                      className="text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      Background Fill
                    </label>
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400 uppercase tabular-nums">
                      {config.background}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {COLOR_SWATCHES_BG.map((swatch) => {
                      const selected =
                        config.background.toLowerCase() === swatch.hex.toLowerCase();
                      return (
                        <button
                          key={swatch.hex}
                          type="button"
                          title={swatch.label}
                          aria-label={`Set background color to ${swatch.label}`}
                          onClick={() => onChange({ background: swatch.hex })}
                          className={`w-7 h-7 rounded-lg border transition-transform ${
                            selected
                              ? 'ring-2 ring-slate-900 dark:ring-sky-400 ring-offset-2 dark:ring-offset-slate-900 scale-105 border-slate-400'
                              : 'border-slate-300 dark:border-slate-600 hover:scale-105'
                          }`}
                          style={{ backgroundColor: swatch.hex }}
                        />
                      );
                    })}

                    <div className="flex items-center gap-1.5 ml-auto">
                      <input
                        type="color"
                        aria-label="Pick custom background color"
                        value={config.background}
                        onChange={(e) => onChange({ background: e.target.value })}
                        className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer p-0.5"
                      />
                      <input
                        id="bg-color-hex"
                        type="text"
                        value={config.background}
                        onChange={(e) => onChange({ background: e.target.value })}
                        className="w-20 px-2 py-1 text-xs font-mono rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Typography */}
        {activeTab === 'typography' && (
          <div className="space-y-4">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Show Human-Readable Text
              </span>
              <input
                type="checkbox"
                checked={config.displayValue}
                onChange={(e) => onChange({ displayValue: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900 dark:border-slate-600 dark:bg-slate-800"
              />
            </label>

            {config.displayValue && (
              <>
                <div>
                  <label
                    htmlFor="custom-caption"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Custom Label Override (optional)
                  </label>
                  <input
                    id="custom-caption"
                    type="text"
                    value={config.customText}
                    onChange={(e) => onChange({ customText: e.target.value })}
                    placeholder="Defaults to encoded value"
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/15 dark:focus:ring-sky-400/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="label-font"
                    className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Font Family
                  </label>
                  <select
                    id="label-font"
                    value={config.font}
                    onChange={(e) => onChange({ font: e.target.value })}
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-900/15 dark:focus:ring-sky-400/30"
                  >
                    {FONT_CHOICES.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <SliderField
                  id="font-size"
                  label="Font Size"
                  value={config.fontSize}
                  min={10}
                  max={28}
                  step={1}
                  unit="px"
                  onChange={(fontSize) => onChange({ fontSize })}
                />

                <SliderField
                  id="text-margin"
                  label="Text Spacing"
                  value={config.textMargin}
                  min={0}
                  max={20}
                  step={1}
                  unit="px"
                  onChange={(textMargin) => onChange({ textMargin })}
                />

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Position
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                      {(['bottom', 'top'] as const).map((pos) => (
                        <button
                          key={pos}
                          type="button"
                          onClick={() => onChange({ textPosition: pos })}
                          className={`py-1 text-xs font-medium rounded-md capitalize transition-colors ${
                            config.textPosition === pos
                              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                          }`}
                        >
                          {pos}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      Style
                    </span>
                    <div className="grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        aria-pressed={config.bold}
                        onClick={() => onChange({ bold: !config.bold })}
                        className={`inline-flex items-center justify-center py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                          config.bold
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-400 dark:bg-sky-500/20 dark:text-sky-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Bold className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="sr-only">Bold</span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={config.italic}
                        onClick={() => onChange({ italic: !config.italic })}
                        className={`inline-flex items-center justify-center py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                          config.italic
                            ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-400 dark:bg-sky-500/20 dark:text-sky-300'
                            : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Italic className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="sr-only">Italic</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    Alignment
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800">
                    {(
                      [
                        { id: 'left', icon: AlignLeft, label: 'Left' },
                        { id: 'center', icon: AlignCenter, label: 'Center' },
                        { id: 'right', icon: AlignRight, label: 'Right' },
                      ] as const
                    ).map((opt) => {
                      const Icon = opt.icon;
                      const active = config.textAlign === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChange({ textAlign: opt.id })}
                          className={`inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
                            active
                              ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

interface SliderFieldProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
}

function SliderField({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: SliderFieldProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-xs font-medium text-slate-700 dark:text-slate-200">
          {label}
        </label>
        <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums">
          {value} {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-slider w-full bg-slate-200 dark:bg-slate-700"
      />
    </div>
  );
}
