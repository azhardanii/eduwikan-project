import { useEffect, useRef, useState } from 'react';
import { FileText, Loader2, Maximize, Minimize, Minus, Plus } from 'lucide-react';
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

// Keep page dimensions in the layout, but only allocate pixels near the viewport.
function PdfPage({ doc, number, ratio, scroller }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {
      root: scroller.current,
      rootMargin: '600px 0px',
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [scroller]);

  useEffect(() => {
    if (!visible) return;
    const wrapper = ref.current;
    let task;
    let cancelled = false;
    async function render() {
      try {
        const page = await doc.getPage(number);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        wrapper.style.aspectRatio = String(base.width / base.height);
        const canvas = wrapper.querySelector('canvas');
        const width = Math.min(
          wrapper.clientWidth * window.devicePixelRatio,
          3000,
          (3800 * base.width) / base.height,
        );
        const viewport = page.getViewport({ scale: width / base.width });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        task = page.render({ canvasContext: canvas.getContext('2d'), viewport });
        await task.promise;
      } catch (error) {
        if (!cancelled && error.name !== 'RenderingCancelledException') setFailed(true);
      }
    }
    let timer;
    const resize = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        task?.cancel();
        render();
      }, 80);
    });
    resize.observe(wrapper);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      task?.cancel();
      resize.disconnect();
    };
  }, [visible, doc, number]);

  return (
    <div
      ref={ref}
      style={{ aspectRatio: ratio }}
      className="mb-3 overflow-hidden rounded-lg bg-white shadow-sm last:mb-0"
    >
      {failed ? (
        <p className="p-4">Halaman {number} gagal dimuat.</p>
      ) : (
        visible && <canvas className="block h-full w-full" aria-label={`Halaman ${number}`} />
      )}
    </div>
  );
}

export function PdfViewer({ pdf }) {
  const viewer = useRef(null);
  const scroller = useRef(null);
  const [state, setState] = useState({ status: 'loading' });
  const [zoom, setZoom] = useState(1);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!pdf?.fileId) return;
    let cancelled = false;
    let loading;
    (async () => {
      try {
        setState({ status: 'loading' });
        const [pdfjs, blob] = await Promise.all([getPdfjs(), loadPdf(pdf.fileId)]);
        const data = new Uint8Array(await blob.arrayBuffer());
        if (cancelled) return;
        loading = pdfjs.getDocument({ data });
        const doc = await loading.promise;
        const first = (await doc.getPage(1)).getViewport({ scale: 1 });
        if (!cancelled)
          setState({ status: 'ready', pages: doc.numPages, doc, ratio: first.width / first.height });
      } catch {
        if (!cancelled) setState({ status: 'error' });
      }
    })();
    return () => {
      cancelled = true;
      loading?.destroy();
    };
  }, [pdf?.fileId]);

  useEffect(() => {
    const sync = () => setExpanded(document.fullscreenElement === viewer.current);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  useEffect(() => {
    if (!expanded) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const escape = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) setExpanded(false);
    };
    document.addEventListener('keydown', escape);
    return () => {
      document.body.style.overflow = overflow;
      document.removeEventListener('keydown', escape);
    };
  }, [expanded]);

  async function toggleFullscreen() {
    const element = viewer.current;
    if (expanded) {
      if (document.fullscreenElement === element) await document.exitFullscreen();
      else setExpanded(false);
      return;
    }
    if (document.fullscreenEnabled && element.requestFullscreen) {
      try {
        await element.requestFullscreen();
        return;
      } catch {
        // The browser can deny native fullscreen. Expand within the tab instead.
      }
    }
    if (element.isConnected) setExpanded(true);
  }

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
    <div
      ref={viewer}
      className={`flex flex-col overflow-hidden bg-ew-bg ${expanded ? 'fixed inset-0 z-[100] h-dvh w-full' : 'rounded-2xl border border-ew-line'}`}
    >
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-ew-line bg-white px-2 py-2.5 sm:px-4">
        <p className="truncate text-sm text-ew-muted">{state.pages ? `${state.pages} halaman` : pdf.name}</p>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}
            aria-label="Perkecil"
            className="rounded-lg p-1.5 hover:bg-ew-bg"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-sm font-semibold text-ew-ink">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.4, +(z + 0.2).toFixed(1)))}
            aria-label="Perbesar"
            className="rounded-lg p-1.5 hover:bg-ew-bg"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={expanded ? 'Keluar dari layar penuh' : 'Layar penuh'}
            title={expanded ? 'Keluar dari layar penuh' : 'Layar penuh'}
            className="ml-1 flex items-center gap-2 rounded-lg bg-ew-navy px-3 py-2 text-sm font-semibold text-white hover:bg-ew-navy-deep"
          >
            {expanded ? <Minimize size={17} /> : <Maximize size={17} />}
            <span className="hidden sm:inline">{expanded ? 'Keluar' : 'Layar penuh'}</span>
          </button>
        </div>
      </div>
      <div
        ref={scroller}
        className={`min-h-0 overflow-auto overscroll-contain p-3 sm:p-5 ${expanded ? 'flex-1' : 'max-h-[78vh]'}`}
        onContextMenu={(e) => e.preventDefault()}
      >
        {state.status === 'loading' && (
          <p className="flex items-center justify-center gap-2 py-16 text-ew-muted">
            <Loader2 className="h-5 w-5 animate-spin" /> Membuka PDF...
          </p>
        )}
        {state.status === 'error' && (
          <p className="py-16 text-center text-ew-muted">
            PDF-nya nggak bisa dibuka. Coba muat ulang halaman, atau kabari admin.
          </p>
        )}
        {state.doc && (
          <div className="mx-auto" style={{ width: Math.round(zoom * 100) + '%' }}>
            {Array.from({ length: state.pages }, (_, i) => (
              <PdfPage key={i} doc={state.doc} number={i + 1} ratio={state.ratio} scroller={scroller} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
