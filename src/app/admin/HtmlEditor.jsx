import { useState } from 'react';

// This document has no browsing context. Never mount uploaded nodes in the dashboard.
function read(source) {
  const doc = document.implementation.createHTMLDocument('');
  doc.documentElement.innerHTML = source;
  const fields = [];
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent.trim() && !node.parentElement.closest('script,style,noscript,svg,template'))
        fields.push({ node, label: node.parentElement.tagName.match(/^H[1-6]$/) ? 'Judul' : 'Teks' });
    } else {
      const attr = node.matches('a[href]')
        ? 'href'
        : node.matches('iframe[src],video[src],img[src],source[src]')
          ? 'src'
          : null;
      if (attr && !node.getAttribute(attr).startsWith('data:'))
        fields.push({ node, attr, label: attr === 'href' ? 'Tautan' : 'Alamat media' });
    }
  }
  for (const f of fields)
    f.original = (f.attr ? f.node.getAttribute(f.attr) : f.node.textContent).toLowerCase();
  return { doc, fields };
}

export function HtmlEditor({ source, onChange }) {
  const [parsed, setParsed] = useState(() => read(source));
  const [code, setCode] = useState(!parsed.fields.length);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const value = ({ node, attr }) => (attr ? node.getAttribute(attr) : node.textContent);
  const fields = parsed.fields.filter((field) => field.original.includes(query.trim().toLowerCase()));
  function edit({ node, attr }, text) {
    if (attr) node.setAttribute(attr, text);
    else {
      // Keep the sidebar name equal to the heading the admin edits.
      const old = node.textContent.trim();
      for (const name of ['data-topik', 'data-bagian']) {
        const owner = node.parentElement?.closest('[' + name + ']');
        if (!old || !text.trim() || owner?.getAttribute(name).trim() !== old) continue;
        owner.setAttribute(name, text.trim());
        if (name === 'data-bagian')
          for (const opener of parsed.doc.querySelectorAll('[data-buka]'))
            if (opener.getAttribute('data-buka').trim() === old) opener.setAttribute('data-buka', text.trim());
      }
      node.textContent = text;
    }
    const opening = source.match(/<html\b[^>]*>/i)?.[0] || '<html>';
    onChange('<!doctype html>' + opening + parsed.doc.documentElement.innerHTML + '</html>');
  }
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-3 items-center">
        <button
          type="button"
          className={'action ' + (code ? 'secondary' : '')}
          onClick={() => {
            setParsed(read(source));
            setCode(false);
            setQuery('');
            setPage(0);
          }}
        >
          Teks dan tautan
        </button>
        <button
          type="button"
          className={'action ' + (!code ? 'secondary' : '')}
          onClick={() => setCode(true)}
        >
          Kode halaman
        </button>
      </div>
      {code ? (
        <textarea
          aria-label="Kode halaman"
          className="field font-mono"
          rows={14}
          spellCheck={false}
          value={source}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <>
          <p>Edit teks dan tautan statis. Untuk konten yang dibuat oleh skrip, buka kode halaman.</p>
          <input
            className="field"
            type="search"
            placeholder="Cari teks atau tautan"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
          {fields.slice(page * 10, page * 10 + 10).map((field) => (
            <label key={parsed.fields.indexOf(field)}>
              {field.label}
              <textarea
                rows={value(field).length > 80 ? 3 : 1}
                className="field"
                value={value(field)}
                onChange={(e) => edit(field, e.target.value)}
              />
            </label>
          ))}
          {!fields.length && <p>Tidak ada teks atau tautan yang cocok.</p>}
          {fields.length > 10 && (
            <div className="flex items-center justify-between">
              <button
                type="button"
                className="action secondary"
                disabled={!page}
                onClick={() => setPage(page - 1)}
              >
                Sebelumnya
              </button>
              {page + 1} / {Math.ceil(fields.length / 10)}
              <button
                type="button"
                className="action secondary"
                disabled={(page + 1) * 10 >= fields.length}
                onClick={() => setPage(page + 1)}
              >
                Berikutnya
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
