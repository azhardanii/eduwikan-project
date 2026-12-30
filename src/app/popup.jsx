import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { CircleAlert, CircleHelp, PencilLine, Trash2 } from 'lucide-react';

let queue = [];
const listeners = new Set();
const emit = (next) => {
  queue = next;
  listeners.forEach((fn) => fn());
};
const open = (options) => new Promise((resolve) => emit([...queue, { ...options, resolve }]));

/** Resolves to true when the person confirms. */
export const ask = (options) => open({ kind: 'ask', confirm: 'Lanjutkan', ...options });
/** Resolves to the trimmed text, or null when cancelled. "check" returns an error message or nothing. */
export const askText = (options) => open({ kind: 'text', confirm: 'Simpan', ...options });
export const notify = (options) => open({ kind: 'notice', confirm: 'Mengerti', ...options });

const ICONS = { danger: Trash2, text: PencilLine, ask: CircleHelp, notice: CircleAlert };

function Popup({ item }) {
  const { kind, title, text, label, placeholder, value = '', check, confirm, cancel = 'Batal', danger } = item;
  const dialog = useRef(null);
  const input = useRef(null);
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState('');
  const Icon = ICONS[danger ? 'danger' : kind];
  useEffect(() => {
    const before = document.activeElement;
    // A modal dialog sits above every other layer, including the payment dialog.
    dialog.current.showModal();
    input.current?.select();
    return () => before?.isConnected && before.focus({ preventScroll: true });
  }, []);
  function finish(result) {
    dialog.current.close();
    emit(queue.slice(1));
    item.resolve(result);
  }
  const dismiss = () => finish(kind === 'text' ? null : false);
  function submit(e) {
    e.preventDefault();
    if (kind !== 'text') return finish(true);
    const clean = draft.replace(/\s+/g, ' ').trim();
    const problem = clean ? check?.(clean) : 'Isi dulu namanya.';
    if (!problem) return finish(clean);
    setError(problem);
    input.current.focus();
  }
  return (
    <dialog
      ref={dialog}
      className="popup"
      aria-labelledby="popup-title"
      aria-describedby={text ? 'popup-text' : undefined}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onMouseDown={(e) => e.target === dialog.current && dismiss()}
    >
      <form onSubmit={submit} noValidate>
        <span className="popup-icon" data-danger={danger || undefined} aria-hidden="true">
          <Icon size={26} />
        </span>
        <h2 id="popup-title">{title}</h2>
        {text && <p id="popup-text">{text}</p>}
        {kind === 'text' && (
          <label>
            {label}
            <input
              ref={input}
              value={draft}
              maxLength={100}
              placeholder={placeholder}
              aria-invalid={!!error}
              aria-describedby={error ? 'popup-error' : undefined}
              onChange={(e) => {
                setDraft(e.target.value);
                setError('');
              }}
            />
          </label>
        )}
        {error && (
          <p id="popup-error" role="alert">
            {error}
          </p>
        )}
        <div className="popup-actions">
          {kind !== 'notice' && (
            <button type="button" onClick={dismiss} autoFocus={!!danger}>
              {cancel}
            </button>
          )}
          <button type="submit" className="popup-confirm" data-danger={danger || undefined}>
            {confirm}
          </button>
        </div>
      </form>
    </dialog>
  );
}

let nextKey = 0;
const keys = new WeakMap();
export function PopupHost() {
  const [item] = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => queue,
  );
  if (!item) return null;
  if (!keys.has(item)) keys.set(item, ++nextKey);
  return <Popup key={keys.get(item)} item={item} />;
}
