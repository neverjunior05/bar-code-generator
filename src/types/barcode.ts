export type BarcodeFormat =
  | 'CODE128'
  | 'CODE128A'
  | 'CODE128B'
  | 'CODE128C'
  | 'EAN13'
  | 'EAN8'
  | 'UPC'
  | 'CODE39'
  | 'ITF14'
  | 'MSI'
  | 'pharmacode'
  | 'codabar';

export type BarcodeCategory = 'General' | 'Retail' | 'Logistics' | 'Specialized';

export interface FormatDefinition {
  id: BarcodeFormat;
  label: string;
  category: BarcodeCategory;
  charsetHint: string;
  useCase: string;
  sample: () => string;
}

export interface BarcodeConfig {
  value: string;
  format: BarcodeFormat;
  width: number;
  height: number;
  margin: number;
  lineColor: string;
  background: string;
  transparentBg: boolean;
  displayValue: boolean;
  customText: string;
  font: string;
  fontSize: number;
  textAlign: 'left' | 'center' | 'right';
  textPosition: 'bottom' | 'top';
  textMargin: number;
  bold: boolean;
  italic: boolean;
  flat: boolean;
}

export interface StylePreset {
  id: string;
  name: string;
  description: string;
  patch: Partial<BarcodeConfig>;
}

export interface HistoryItem {
  id: string;
  value: string;
  format: BarcodeFormat;
  timestamp: number;
}
