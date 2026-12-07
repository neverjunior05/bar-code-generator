# Barform — Barcode Generator & Style Studio

Barform is a fast, client-side 1D barcode generator web application built with React, TypeScript, Tailwind CSS, and JsBarcode. It provides a clean live preview stage alongside an interactive style configuration panel, batch label generation, a symbology reference directory, and instant SVG, high-DPI PNG, clipboard, and print exports.

---

## Features

- **Live Barcode Studio**: Instant vector SVG rendering as you edit payloads, symbologies, geometry, colors, or label typography.
- **12 Supported 1D Symbologies**: Code 128 (Auto, A, B, C), EAN-13, EAN-8, UPC-A, Code 39, ITF-14, MSI Plessey, Codabar, and Pharmacode—complete with valid sample generators and format validation feedback.
- **User-Friendly Configuration Panel**:
  - **Style Presets**: One-click themes (*Thermal Label*, *Minimalist Ink*, *Inverted Slate*, *Warehouse Crate*, and *Clean Vector*).
  - **Geometry Controls**: Adjustable bar width (`1–4 px`), bar height (`32–180 px`), quiet zone margin (`0–44 px`), and flat guard bar toggles for EAN-13/EAN-8.
  - **Ink & Surface Customization**: Curated ink and label stock swatches, native color pickers, direct hex input, transparent background support with checkerboard preview, and real-time WCAG/scanner contrast ratio calculation with low-contrast warnings.
  - **Label Typography**: Toggle human-readable text, set custom caption overrides, choose from bundled fonts (`JetBrains Mono`, `DM Sans`, `Plus Jakarta Sans`, `monospace`), adjust font size and spacing, change top/bottom placement, align left/center/right, and toggle bold/italic styling.
- **Multi-Format Export**:
  - Download crisp vector `.svg` files.
  - Export `.png` files at selectable `1x`, `2x`, or `3x` raster scales.
  - Copy raw SVG markup directly to your clipboard.
  - Print labels cleanly via print-optimized CSS (`@media print`).
- **Batch Generator**: Paste up to 60 payloads (one per line) to generate a synchronized grid of barcodes inheriting your active studio style, with individual SVG/PNG downloads and full-sheet printing.
- **Saved History & Dual Theme**: Persist up to 6 recently saved/exported barcodes and your light/dark workspace preference in `localStorage`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | React 19 + TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Barcode Engine | `jsbarcode` |
| Icons | `lucide-react` |
| Typography | Plus Jakarta Sans, DM Sans, JetBrains Mono |

---

## Project Structure

```text
├── index.html                        # Entry HTML, metadata, and Google Fonts imports
├── metadata.json                     # Application manifest metadata
├── package.json                      # Dependencies and npm scripts
├── vite.config.ts                    # Vite & Tailwind CSS v4 configuration
├── tsconfig.json                     # TypeScript compiler options
└── src/
    ├── main.tsx                      # React root mount
    ├── index.css                     # Tailwind v4 setup, dark variant, slider & print styles
    ├── App.tsx                       # Root state, theme/history persistence, view routing
    ├── types/
    │   └── barcode.ts                # TypeScript definitions for configs, presets, and history
    ├── utils/
    │   └── barcodeHelpers.ts         # Format specs, sample generators, SVG/PNG export, contrast math
    └── components/
        ├── Header.tsx                # Top navigation bar and primary export action
        ├── BarcodePreviewStage.tsx   # Live SVG stage, contrast alerts, export bar, saved history
        ├── ConfigPanel.tsx           # Tabbed configuration panel (geometry, colors, typography)
        ├── BatchStudio.tsx           # Multi-line batch barcode generator and print sheet
        ├── FormatsDirectory.tsx      # Searchable/filterable table of supported symbologies
        └── ScanningGuide.tsx         # Best practices for quiet zones, contrast, and print DPI
```

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm** 9+

### Installation & Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server** (runs on port `3000`):
   ```bash
   npm run dev
   ```

3. Open your browser to `http://localhost:3000`.

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Vite development server on `0.0.0.0:3000` |
| `npm run build` | Builds the production bundle into `dist/` |
| `npm run preview` | Serves the production build locally for verification |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes `dist/` build artifacts |

---

## Supported Barcode Symbologies

| Format | Identifier | Input Rules | Common Use Cases |
| :--- | :--- | :--- | :--- |
| **Code 128** | `CODE128` | Full ASCII characters | Shipping labels, inventory SKUs, asset tags |
| **Code 128A** | `CODE128A` | Uppercase `A–Z`, digits `0–9`, basic punctuation | Industrial equipment tags |
| **Code 128B** | `CODE128B` | Printable ASCII (32–127) | Mixed-case internal SKUs and document tracking |
| **Code 128C** | `CODE128C` | Even-length numeric digits only | High-density serials and courier tracking |
| **EAN-13** | `EAN13` | 12 or 13 digits (auto check digit) | Global retail POS & ISBN codes |
| **EAN-8** | `EAN8` | 7 or 8 digits (auto check digit) | Small retail packaging |
| **UPC-A** | `UPC` | 11 or 12 digits (auto check digit) | North American retail goods |
| **Code 39** | `CODE39` | `A–Z`, `0–9`, space, `- . $ / + %` | Automotive, defense, and warehouse racks |
| **ITF-14** | `ITF14` | 13 or 14 digits (auto check digit) | Corrugated cartons & wholesale pallets |
| **MSI Plessey** | `MSI` | Numeric digits `0–9` | Shelf-edge and warehouse bin tags |
| **Codabar** | `codabar` | Digits `0–9` and `- $ : / . +` (`A–D` optional) | Libraries, medical labs, blood banks |
| **Pharmacode** | `pharmacode` | Whole integer `3` to `131070` | Pharmaceutical blister packs & leaflets |

---

## Printing & Scanning Tips

- **Quiet Zones**: Keep the Quiet Zone Margin at `12 px` or higher so optical scanners can reliably detect start and stop guards.
- **Ink Contrast**: Aim for at least a `7:1` contrast ratio between bars and background stock. Avoid red bars, as red laser scanners reflect red ink similarly to white paper.
- **Export Choice**: Use **SVG** for vector design tools (Illustrator, Figma, print PDFs) and **PNG (2x / 3x)** for thermal label printers and e-commerce dashboards.
