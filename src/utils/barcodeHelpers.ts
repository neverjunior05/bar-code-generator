import JsBarcode from 'jsbarcode';
import type { BarcodeConfig, BarcodeFormat, FormatDefinition, StylePreset } from '../types/barcode';

function randomDigits(length: number): string {
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += Math.floor(Math.random() * 10).toString();
  }
  return out;
}

export function computeEanCheckDigit(digits: string): number {
  const arr = digits.split('').map(Number);
  let sum = 0;
  // Standard GS1 Mod-10 from right to left (weight 3 on odd positions from right)
  for (let i = arr.length - 1, pos = 1; i >= 0; i -= 1, pos += 1) {
    sum += arr[i] * (pos % 2 === 1 ? 3 : 1);
  }
  return (10 - (sum % 10)) % 10;
}

export const FORMAT_DEFINITIONS: FormatDefinition[] = [
  {
    id: 'CODE128',
    label: 'Code 128',
    category: 'General',
    charsetHint: 'Full ASCII characters (letters, digits, symbols)',
    useCase: 'Shipping labels, asset tracking, inventory SKUs, and general logistics.',
    sample: () => `BF-${randomDigits(4)}-${['A', 'B', 'C', 'X'][Math.floor(Math.random() * 4)]}${randomDigits(2)}`,
  },
  {
    id: 'EAN13',
    label: 'EAN-13',
    category: 'Retail',
    charsetHint: '12 or 13 numeric digits (13th check digit auto-computed if 12 entered)',
    useCase: 'International retail point-of-sale products and ISBN book identifiers.',
    sample: () => {
      const base = `590${randomDigits(9)}`;
      return `${base}${computeEanCheckDigit(base)}`;
    },
  },
  {
    id: 'UPC',
    label: 'UPC-A',
    category: 'Retail',
    charsetHint: '11 or 12 numeric digits (12th check digit auto-computed if 11 entered)',
    useCase: 'North American retail consumer packaged goods and grocery checkout.',
    sample: () => {
      const base = `0${randomDigits(10)}`;
      return `${base}${computeEanCheckDigit(base)}`;
    },
  },
  {
    id: 'EAN8',
    label: 'EAN-8',
    category: 'Retail',
    charsetHint: '7 or 8 numeric digits (8th check digit auto-computed if 7 entered)',
    useCase: 'Compact retail packaging such as cosmetics, stationery, and small hardware.',
    sample: () => {
      const base = randomDigits(7);
      return `${base}${computeEanCheckDigit(base)}`;
    },
  },
  {
    id: 'CODE39',
    label: 'Code 39',
    category: 'Logistics',
    charsetHint: 'Uppercase A–Z, 0–9, space, and - . $ / + %',
    useCase: 'Automotive badges, defense logistics, and legacy warehouse racks.',
    sample: () => `ASSET-${randomDigits(5)}`,
  },
  {
    id: 'ITF14',
    label: 'ITF-14',
    category: 'Logistics',
    charsetHint: '13 or 14 numeric digits (14th check digit auto-computed)',
    useCase: 'Corrugated outer cartons, pallets, and wholesale transit packaging.',
    sample: () => {
      const base = `100${randomDigits(10)}`;
      return `${base}${computeEanCheckDigit(base)}`;
    },
  },
  {
    id: 'CODE128C',
    label: 'Code 128C',
    category: 'General',
    charsetHint: 'Even number of numeric digits only (high-density pairs)',
    useCase: 'Compact numeric serial numbers, courier tracking, and utility bills.',
    sample: () => randomDigits(12),
  },
  {
    id: 'CODE128B',
    label: 'Code 128B',
    category: 'General',
    charsetHint: 'Printable ASCII characters (ASCII 32 to 127)',
    useCase: 'Mixed-case SKU codes, internal office routing, and document indexing.',
    sample: () => `Doc-${randomDigits(5)}`,
  },
  {
    id: 'CODE128A',
    label: 'Code 128A',
    category: 'General',
    charsetHint: 'Uppercase A–Z, digits 0–9, and basic punctuation',
    useCase: 'Industrial equipment tags and uppercase serial codes.',
    sample: () => `UNIT-${randomDigits(5)}`,
  },
  {
    id: 'MSI',
    label: 'MSI Plessey',
    category: 'Logistics',
    charsetHint: 'Numeric digits 0–9 only',
    useCase: 'Retail shelf-edge tags and grocery warehouse bin labels.',
    sample: () => randomDigits(8),
  },
  {
    id: 'codabar',
    label: 'Codabar',
    category: 'Specialized',
    charsetHint: 'Digits 0–9 and - $ : / . + (optional A–D start/stop)',
    useCase: 'Blood banks, medical labs, libraries, and photo finishing envelopes.',
    sample: () => `A${randomDigits(7)}B`,
  },
  {
    id: 'pharmacode',
    label: 'Pharmacode',
    category: 'Specialized',
    charsetHint: 'Whole integer between 3 and 131070',
    useCase: 'Pharmaceutical blister packs, leaflets, and high-speed packaging verification.',
    sample: () => String(100 + Math.floor(Math.random() * 9000)),
  },
];

export const DEFAULT_CONFIG: BarcodeConfig = {
  value: 'BF-2026-4819',
  format: 'CODE128',
  width: 2,
  height: 96,
  margin: 16,
  lineColor: '#0F172A',
  background: '#FFFFFF',
  transparentBg: false,
  displayValue: true,
  customText: '',
  font: 'JetBrains Mono',
  fontSize: 15,
  textAlign: 'center',
  textPosition: 'bottom',
  textMargin: 6,
  bold: false,
  italic: false,
  flat: false,
};

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: 'thermal',
    name: 'Thermal Label',
    description: 'Crisp dark ink on white label stock with monospace caption.',
    patch: {
      lineColor: '#0F172A',
      background: '#FFFFFF',
      transparentBg: false,
      width: 2,
      height: 96,
      margin: 16,
      displayValue: true,
      font: 'JetBrains Mono',
      fontSize: 15,
      textAlign: 'center',
      textPosition: 'bottom',
      textMargin: 6,
      bold: false,
      italic: false,
    },
  },
  {
    id: 'minimal-ink',
    name: 'Minimalist Ink',
    description: 'Tall slender bars with refined sans-serif label.',
    patch: {
      lineColor: '#18181B',
      background: '#FAFAFA',
      transparentBg: false,
      width: 1.5,
      height: 112,
      margin: 20,
      displayValue: true,
      font: 'DM Sans',
      fontSize: 13,
      textAlign: 'center',
      textPosition: 'bottom',
      textMargin: 8,
      bold: true,
      italic: false,
    },
  },
  {
    id: 'slate-dark',
    name: 'Inverted Slate',
    description: 'High-contrast white bars on deep navy packaging stock.',
    patch: {
      lineColor: '#F8FAFC',
      background: '#0F172A',
      transparentBg: false,
      width: 2,
      height: 92,
      margin: 18,
      displayValue: true,
      font: 'JetBrains Mono',
      fontSize: 14,
      textAlign: 'center',
      textPosition: 'bottom',
      textMargin: 7,
      bold: false,
      italic: false,
    },
  },
  {
    id: 'crate-amber',
    name: 'Warehouse Crate',
    description: 'Bold wide bars on warm kraft yellow stock for quick scanning.',
    patch: {
      lineColor: '#18181B',
      background: '#FEF3C7',
      transparentBg: false,
      width: 2.5,
      height: 104,
      margin: 16,
      displayValue: true,
      font: 'Plus Jakarta Sans',
      fontSize: 16,
      textAlign: 'left',
      textPosition: 'top',
      textMargin: 6,
      bold: true,
      italic: false,
    },
  },
  {
    id: 'vector-cut',
    name: 'Clean Vector',
    description: 'Transparent background, pure black bars, no caption text.',
    patch: {
      lineColor: '#000000',
      background: '#FFFFFF',
      transparentBg: true,
      width: 2,
      height: 88,
      margin: 12,
      displayValue: false,
      bold: false,
      italic: false,
    },
  },
];

export const COLOR_SWATCHES_INK = [
  { label: 'Obsidian', hex: '#0F172A' },
  { label: 'Pure Black', hex: '#000000' },
  { label: 'Cobalt', hex: '#1D4ED8' },
  { label: 'Forest', hex: '#14532D' },
  { label: 'Crimson', hex: '#991B1B' },
  { label: 'Chalk White', hex: '#F8FAFC' },
];

export const COLOR_SWATCHES_BG = [
  { label: 'Pure White', hex: '#FFFFFF' },
  { label: 'Paper Off-White', hex: '#F8FAFC' },
  { label: 'Warm Kraft', hex: '#FEF3C7' },
  { label: 'Ice Blue', hex: '#EFF6FF' },
  { label: 'Deep Slate', hex: '#0F172A' },
];

export function getFormatDefinition(format: BarcodeFormat): FormatDefinition {
  return FORMAT_DEFINITIONS.find((f) => f.id === format) ?? FORMAT_DEFINITIONS[0];
}

export function renderBarcodeToSvg(
  svgElement: SVGSVGElement,
  config: BarcodeConfig,
  overrideValue?: string
): { valid: boolean; errorMessage: string | null } {
  const payload = (overrideValue ?? config.value).trim();
  if (!payload) {
    while (svgElement.firstChild) {
      svgElement.removeChild(svgElement.firstChild);
    }
    return { valid: false, errorMessage: 'Enter a barcode value to generate a preview.' };
  }

  let isValid = true;
  const fontOptions = [config.bold ? 'bold' : '', config.italic ? 'italic' : '']
    .filter(Boolean)
    .join(' ');

  try {
    JsBarcode(svgElement, payload, {
      format: config.format,
      width: config.width,
      height: config.height,
      margin: config.margin,
      lineColor: config.lineColor,
      background: config.transparentBg ? 'transparent' : config.background,
      displayValue: config.displayValue,
      text: config.customText.trim() ? config.customText : undefined,
      font: config.font,
      fontSize: config.fontSize,
      textAlign: config.textAlign,
      textPosition: config.textPosition,
      textMargin: config.textMargin,
      fontOptions,
      flat: config.flat,
      valid: (valid) => {
        isValid = valid;
      },
    });
  } catch {
    isValid = false;
  }

  if (!isValid) {
    while (svgElement.firstChild) {
      svgElement.removeChild(svgElement.firstChild);
    }
    const def = getFormatDefinition(config.format);
    return {
      valid: false,
      errorMessage: `Invalid payload for ${def.label}. Expected: ${def.charsetHint}.`,
    };
  }

  return { valid: true, errorMessage: null };
}

export function buildBarcodeSvgMarkup(config: BarcodeConfig, overrideValue?: string): {
  markup: string;
  valid: boolean;
  errorMessage: string | null;
} {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const result = renderBarcodeToSvg(svg, config, overrideValue);
  if (!result.valid) {
    return { markup: '', valid: false, errorMessage: result.errorMessage };
  }
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const serializer = new XMLSerializer();
  return {
    markup: serializer.serializeToString(svg),
    valid: true,
    errorMessage: null,
  };
}

export function downloadSvgFile(svgElement: SVGSVGElement, filename: string): void {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const serializer = new XMLSerializer();
  const source = '<?xml version="1.0" encoding="UTF-8"?>\n' + serializer.serializeToString(clone);
  const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(blob, `${filename}.svg`);
}

export async function downloadPngFile(
  svgElement: SVGSVGElement,
  filename: string,
  scale = 3
): Promise<void> {
  const clone = svgElement.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const widthAttr = Number(clone.getAttribute('width')) || svgElement.getBoundingClientRect().width || 300;
  const heightAttr = Number(clone.getAttribute('height')) || svgElement.getBoundingClientRect().height || 150;

  clone.setAttribute('width', String(widthAttr));
  clone.setAttribute('height', String(heightAttr));

  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(clone);
  const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);

  try {
    const img = new Image();
    img.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Failed to render PNG from SVG.'));
      img.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(widthAttr * scale);
    canvas.height = Math.round(heightAttr * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');

    ctx.scale(scale, scale);
    ctx.drawImage(img, 0, 0, widthAttr, heightAttr);

    const pngBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), 'image/png', 1)
    );
    if (!pngBlob) throw new Error('Could not encode PNG.');
    triggerBlobDownload(pngBlob, `${filename}.png`);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function sanitizeFilename(raw: string, format: BarcodeFormat): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return cleaned ? `barform-${format.toLowerCase()}-${cleaned}` : `barform-${format.toLowerCase()}`;
}

function hexToRgb(hex: string): [number, number, number] | null {
  const normalized = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null;
  const num = parseInt(normalized, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function relativeLuminance(rgb: [number, number, number]): number {
  const [r, g, b] = rgb.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getContrastRatio(hexA: string, hexB: string): number | null {
  const rgbA = hexToRgb(hexA);
  const rgbB = hexToRgb(hexB);
  if (!rgbA || !rgbB) return null;
  const lumA = relativeLuminance(rgbA);
  const lumB = relativeLuminance(rgbB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}
