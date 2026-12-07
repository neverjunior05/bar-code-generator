export function ScanningGuide() {
  return (
    <div className="max-w-4xl space-y-10">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
          Barcode Design &amp; Print Readiness Guide
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
          Practical guidelines for configuring bar geometry, quiet zones, ink contrast, and export formats so every label scans cleanly on laser and camera readers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-2.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            01. Preserve the Quiet Zone
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Optical scanners require blank margin space on both the left and right edges of a barcode to detect where bars begin and end. Keep Quiet Zone Margin at 12 px or higher (at least 10x your narrowest bar width) when placing labels near packaging borders.
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-2.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            02. Maximize Bar-to-Stock Contrast
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Infrared laser scanners read dark bars on light reflective backgrounds best. Avoid red or orange bar inks because red lasers cannot distinguish them from white paper. Aim for a contrast ratio above 7:1 whenever possible.
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-2.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            03. Choose SVG for Print, 3x PNG for Labels
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Export SVG when importing into Illustrator, Figma, or print PDFs so bar edges stay mathematically sharp at any size. Use 2x or 3x PNG when uploading directly to thermal label software, Shopify, or warehouse portals.
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-2.5">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            04. Match Symbology to Workflow
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            Use Code 128 for internal SKUs, assets, and shipping labels with mixed letters and numbers. Choose EAN-13 or UPC-A for retail point-of-sale checkout, and ITF-14 when marking corrugated master cartons.
          </p>
        </article>
      </div>
    </div>
  );
}
