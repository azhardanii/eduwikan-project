import { useEffect, useRef, useState } from 'react';
import { FileText, Loader2, Minus, Plus } from 'lucide-react';
import { loadPdf } from '../pdfStore';

// pdf.js is ~1 MB, so it's only loaded when a PDF is opened.
let pdfjsPromise;
function getPdfjs() {
  if (!pdfjsPromise) {
    pdfjsPromise = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]).then(([lib, worker]) => {
      lib.GlobalWorkerOptions.workerSrc = worker.default;
      return lib;
    });
  }
  return pdfjsPromise;
}

/** Renders every page of a stored PDF onto canvases, so it reads the same on
 *  desktop and phones (mobile browsers can't show PDFs inside a page). */
export function PdfViewer({ pdf }) {
  const pagesRef = useRef(null);
  const [state, setState] = useState({ status: 'loading', pages: 0 });
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!pdf?.fileId) return undefined;
    let cancelled = false;
    let doc;
    (async () => {
      try {
        setState({ status: 'loading', pages: 0 });
        const [pdfjs, blob] = await Promise.all([getPdfjs(), loadPdf(pdf.fileId)]);
        if (!blob) throw new Error('missing');
        doc = await pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) }).promise;
        if (cancelled) return;
        const container = pagesRef.current;
        container.replaceChildren();
        const width = container.clientWidth;
        const ratio = window.devicePixelRatio || 1;
        for (let n = 1; n <= doc.numPages; n += 1) {
          const page = await doc.getPage(n);
          if (cancelled) return;
          const base = page.getViewport({ scale: 1 });
          const viewport = page.getViewport({ scale: (width / base.width) * zoom });
          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width * ratio);
          canvas.height = Math.floor(viewport.height * ratio);
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.className = 'mx-auto mb-3 block max-w-none rounded-lg bg-white shadow-sm last:mb-0';
          canvas.setAttribute('aria-label', `Halaman ${n}`);
          container.appendChild(canvas);
          await page.render({ canvasContext: canvas.getContext('2d'), viewport, transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : null }).promise;
          if (n === 1) setState({ status: 'ready', pages: doc.numPages });
        }
      } catch {
        if (!cancelled) setState({ status: 'error', pages: 0 });
      }
    })();
    return () => {
      cancelled = true;
      doc?.destroy();
    };
  }, [pdf?.fileId, zoom]);

  if (!pdf?.fileId) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-ew-line bg-white px-6 py-14 text-center">
        <FileText className="h-10 w-10 text-ew-muted" />
        <p className="mt-3 font-semibold text-ew-ink">PDF-nya lagi disiapin admin</p>
        <p className="mt-1 text-sm text-ew-muted">Begitu diunggah, isinya langsung tampil di sini.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-ew-line bg-ew-bg">
      <div className="flex items-center justify-between gap-3 border-b border-ew-line bg-white px-4 py-2.5">
        <p className="truncate text-sm text-ew-muted">{state.pages ? `${state.pages} halaman` : pdf.name}</p>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} aria-label="Perkecil" className="rounded-lg p-1.5 hover:bg-ew-bg"><Minus className="h-4 w-4" /></button>
          <span className="w-12 text-center text-sm font-semibold text-ew-ink">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))} aria-label="Perbesar" className="rounded-lg p-1.5 hover:bg-ew-bg"><Plus className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="max-h-[78vh] overflow-auto p-3 sm:p-5" onContextMenu={(e) => e.preventDefault()}>
        {state.status === 'loading' && (
          <p className="flex items-center justify-center gap-2 py-16 text-ew-muted"><Loader2 className="h-5 w-5 animate-spin" /> Membuka PDF...</p>
        )}
        {state.status === 'error' && (
          <p className="py-16 text-center text-ew-muted">PDF-nya nggak bisa dibuka. Coba muat ulang halaman, atau kabari admin.</p>
        )}
        <div ref={pagesRef} />
      </div>
    </div>
  );
}
