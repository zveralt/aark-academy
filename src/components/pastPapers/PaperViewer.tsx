import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { SESSION_LABEL, fileCode, isLinked, type Paper } from '@/lib/pastPapers';
import { focusRing } from './shared';
import { ViewerContext, type OpenPaper, type ViewerFile } from './viewerContext';


const FILES: { kind: ViewerFile; label: string; short: string; key: 'qpUrl' | 'msUrl' | 'insertUrl' | 'erUrl' }[] = [
  { kind: 'qp', label: 'Question paper', short: 'Paper', key: 'qpUrl' },
  { kind: 'ms', label: 'Mark scheme', short: 'Mark scheme', key: 'msUrl' },
  { kind: 'insert', label: 'Insert', short: 'Insert', key: 'insertUrl' },
  { kind: 'er', label: 'Examiner report', short: 'Report', key: 'erUrl' },
];

export function PaperViewerProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ paper: Paper; kind: ViewerFile } | null>(null);
  const open = useCallback<OpenPaper>((paper, kind) => setState({ paper, kind }), []);
  return (
    <ViewerContext.Provider value={open}>
      {children}
      {state && (
        <PaperViewer
          paper={state.paper}
          kind={state.kind}
          onKind={(kind) => setState((s) => (s ? { ...s, kind } : s))}
          onClose={() => setState(null)}
        />
      )}
    </ViewerContext.Provider>
  );
}

/** Android Chrome and some in-app browsers can't render a PDF inside an iframe. */
function canEmbedPdf() {
  if (typeof navigator === 'undefined') return true;
  const flag = (navigator as Navigator & { pdfViewerEnabled?: boolean }).pdfViewerEnabled;
  return flag !== false;
}

function PaperViewer({ paper, kind, onKind, onClose }: { paper: Paper; kind: ViewerFile; onKind: (k: ViewerFile) => void; onClose: () => void }) {
  const files = FILES.filter((f) => isLinked(paper[f.key]));
  const current = files.find((f) => f.kind === kind) ?? files[0];
  const url = current ? paper[current.key]! : '';
  const [loaded, setLoaded] = useState(false);
  const [embed] = useState(canEmbedPdf);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const code = fileCode(paper);

  // Focus, Escape to close, scroll lock, and focus restore.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      opener?.focus?.();
    };
  }, [onClose]);

  useEffect(() => setLoaded(false), [url]);

  const action = `inline-flex h-10 items-center justify-center gap-2 rounded-full border border-white/15 px-3.5 text-[0.8125rem] font-semibold text-white transition-colors hover:border-white/35 hover:bg-white/[0.06] ${focusRing} focus-visible:ring-offset-charcoal-950`;

  return createPortal(
    <div className="pv-backdrop fixed inset-0 z-[90] flex items-stretch justify-center bg-charcoal-950/70 backdrop-blur-sm sm:items-center sm:p-4 lg:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="pv-panel relative flex h-[100dvh] w-full flex-col overflow-hidden bg-charcoal-950 text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,0.8)] sm:h-[min(94dvh,64rem)] sm:max-w-6xl sm:rounded-[1.5rem] sm:border sm:border-white/10"
      >
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_60%_100%_at_15%_0%,rgba(237,41,71,0.22),transparent)]" />

        {/* Header */}
        <header className="relative flex items-start gap-3 px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))] sm:items-center sm:px-6 sm:pt-5">
          <span aria-hidden className="relative hidden h-12 w-10 shrink-0 place-items-end rounded-md border border-white/15 bg-white/[0.04] pb-1 sm:grid">
            <span className="absolute left-1 top-1.5 h-1.5 w-5 rounded-sm bg-crimson-600" />
            <span className="w-full text-center text-[0.75rem] font-bold">P{paper.paper}</span>
          </span>
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="truncate font-display text-lg font-semibold tracking-tight sm:text-xl">
              {paper.title ?? `Paper ${paper.paper}`}
              {paper.topicLabel && <span className="font-serif font-normal italic text-charcoal-300"> {paper.topicLabel}</span>}
            </h2>
            <p className="mt-0.5 truncate text-[0.8125rem] text-charcoal-400">
              {paper.level} {paper.subject} · {SESSION_LABEL[paper.session]} {paper.year} · {code}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {url && (
              <a href={url} target="_blank" rel="noopener noreferrer" className={action} aria-label={`Open ${current.label.toLowerCase()} in a new tab`}>
                <ExternalLink className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">Open in new tab</span>
              </a>
            )}
            {url && (
              <a href={url} download className={`${action} hidden w-10 px-0 sm:inline-flex`} aria-label={`Download ${current.label.toLowerCase()}`} title="Download">
                <Download className="h-4 w-4" aria-hidden />
              </a>
            )}
            <button ref={closeRef} type="button" onClick={onClose} className={`${action} w-10 px-0`} aria-label="Close viewer">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </header>

        {/* File tabs */}
        {files.length > 1 && (
          <div className="relative px-4 pb-3 sm:px-6">
            <div role="tablist" aria-label="Files for this paper" className="syl-chips -mx-1 flex gap-1 overflow-x-auto px-1">
              <div className="inline-flex gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1">
                {files.map((f) => {
                  const on = f.kind === current.kind;
                  return (
                    <button
                      key={f.kind}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => onKind(f.kind)}
                      className={`inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full px-3.5 text-[0.8125rem] font-semibold transition-colors ${focusRing} focus-visible:ring-offset-charcoal-950 ${
                        on ? 'bg-white text-charcoal-900' : 'text-charcoal-300 hover:text-white'
                      }`}
                    >
                      <span className="sm:hidden">{f.short}</span>
                      <span className="hidden sm:inline">{f.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Document */}
        <div className="relative mx-2 mb-[max(0.5rem,env(safe-area-inset-bottom))] flex-1 overflow-hidden rounded-2xl border border-white/10 bg-charcoal-900 sm:mx-6 sm:mb-6">
          {embed && url ? (
            <>
              <iframe
                key={url}
                src={`${url}#view=FitH`}
                title={`${current.label} — ${code}`}
                onLoad={() => setLoaded(true)}
                className={`absolute inset-0 h-full w-full bg-white transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
              />
              {!loaded && (
                <div className="absolute inset-0 grid place-items-center" aria-live="polite">
                  <div className="flex flex-col items-center gap-5">
                    <div aria-hidden className="pv-sheet relative h-44 w-32 rounded-xl border border-white/10 bg-white/[0.05] p-3">
                      <span className="block h-1.5 w-10 rounded-full bg-crimson-600" />
                      <span className="mt-3 block text-[0.6875rem] font-semibold tracking-[0.08em] text-charcoal-300">{code}</span>
                      <span className="absolute inset-x-3 bottom-3 space-y-1.5">
                        {[90, 72, 84, 58].map((w) => (
                          <span key={w} className="block h-1 rounded-full bg-white/10" style={{ width: `${w}%` }} />
                        ))}
                      </span>
                    </div>
                    <p className="text-[0.875rem] text-charcoal-300">Loading {current.label.toLowerCase()}…</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 grid place-items-center p-6 text-center">
              <div className="max-w-sm">
                <span aria-hidden className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-crimson/15 text-crimson-300">
                  <FileText className="h-6 w-6" />
                </span>
                <p className="mt-4 font-display text-lg font-semibold">{current?.label ?? 'File'} · {code}</p>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-charcoal-300">
                  This browser can’t show PDFs inside the page. Open it in a new tab to read or save it.
                </p>
                {url && (
                  <a href={url} target="_blank" rel="noopener noreferrer" className={`mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-crimson-600 px-5 text-[0.875rem] font-semibold text-white hover:bg-crimson-700 ${focusRing}`}>
                    <ExternalLink className="h-4 w-4" aria-hidden /> Open in new tab
                  </a>
                )}
              </div>
            </div>
          )}
        </div>
        <p className="sr-only">Official Cambridge file from cambridgeinternational.org</p>
      </div>
    </div>,
    document.body,
  );
}
