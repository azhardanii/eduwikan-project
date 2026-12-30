import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, Copy, Plus, Trash2, Undo2 } from 'lucide-react';

export function CollectionEditor({
  noun,
  items,
  update,
  create,
  describe,
  issue,
  children,
  limit = 200,
  locate,
  quickFilter,
}) {
  const [index, select] = useState(0);
  const [query, search] = useState('');
  const [removed, setRemoved] = useState(null);
  const active = useRef(null);
  const listRef = useRef(null);
  const record = useRef(null);
  const item = items[index];
  const incomplete = items.filter(issue).length;
  const matches = items
    .map((row, i) => ({ ...describe(row), i }))
    .filter(({ i, title, detail }) =>
      (i + 1 + ' ' + title + ' ' + detail).toLowerCase().includes(query.trim().toLowerCase()),
    );
  function go(i) {
    select(i);
    requestAnimationFrame(() => {
      active.current?.scrollIntoView({ block: 'nearest' });
      if (matchMedia('(max-width: 767px)').matches) record.current?.scrollIntoView({ block: 'start' });
    });
  }
  useEffect(() => {
    if (locate) {
      search('');
      go(Math.min(items.length - 1, locate.index));
    }
  }, [locate]);
  function change(row) {
    update(items.map((v, i) => (i === index ? row : v)));
  }
  function insert(row, at) {
    const list = items.slice();
    list.splice(at, 0, row);
    update(list);
    search('');
    go(at);
  }
  function move(offset) {
    const list = items.slice();
    list.splice(index, 1);
    list.splice(index + offset, 0, item);
    update(list);
    search('');
    go(index + offset);
  }
  function remove() {
    if (
      !confirm(
        'Hapus ' +
          noun +
          ' ' +
          (index + 1) +
          ' “' +
          (describe(item).title || 'Tanpa judul').slice(0, 80) +
          '”? Perubahan berlaku setelah disimpan.',
      )
    )
      return;
    setRemoved({ item, index });
    update(items.filter((_, i) => i !== index));
    search('');
    go(Math.max(0, index - 1));
  }
  return (
    <section className="collection">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-bold text-base">
            {items.length} {noun}
          </h3>
          <p className={incomplete ? 'text-amber-800' : 'text-emerald-700'}>
            {incomplete ? incomplete + ' belum lengkap' : 'Semua isian wajib lengkap'}
          </p>
        </div>
        {quickFilter && (
          <button
            type="button"
            className="action secondary"
            aria-pressed={query === quickFilter.query}
            onClick={() => search(query === quickFilter.query ? '' : quickFilter.query)}
          >
            {query === quickFilter.query ? 'Tampilkan semua' : quickFilter.text}
          </button>
        )}
        <button
          type="button"
          className="action"
          disabled={items.length >= limit}
          onClick={() => insert(create(item), items.length)}
        >
          <Plus size={16} />
          Tambah {noun}
        </button>
      </div>
      {removed && (
        <button
          type="button"
          className="flex items-center gap-2 font-bold text-blue-800"
          onClick={() => {
            insert(removed.item, Math.min(items.length, removed.index));
            setRemoved(null);
          }}
          disabled={items.length >= limit}
        >
          <Undo2 size={16} />
          Urungkan penghapusan {noun}
        </button>
      )}
      <div className="collection-body">
        <div className="min-w-0">
          <input
            type="search"
            className="field"
            placeholder={'Cari ' + noun + ' atau nomor'}
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <div className="record-list" ref={listRef} aria-label={'Daftar ' + noun}>
            {matches.map(({ i, title, detail }) => (
              <button
                key={i}
                type="button"
                ref={index === i ? active : null}
                aria-current={index === i ? 'true' : undefined}
                onClick={() => go(i)}
              >
                <span>{i + 1}</span>
                <span>
                  <strong>{title || 'Belum ada judul'}</strong>
                  <small className={issue(items[i]) ? 'text-amber-800' : ''}>
                    {issue(items[i]) ? 'Belum lengkap' : detail}
                  </small>
                </span>
              </button>
            ))}
            {!matches.length && (
              <p className="p-3">
                Tidak ada hasil.{' '}
                <button type="button" onClick={() => search('')}>
                  Hapus pencarian
                </button>
              </p>
            )}
          </div>
        </div>
        <div className="record" ref={record}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <button
              className="md:!hidden"
              type="button"
              onClick={() => listRef.current.scrollIntoView({ block: 'center' })}
            >
              Daftar {noun}
            </button>
            <h3 className="font-bold capitalize">
              {noun} {index + 1} / {items.length}
            </h3>
            <div className="flex gap-1">
              <button type="button" aria-label="Pindah ke atas" disabled={!index} onClick={() => move(-1)}>
                <ArrowUp size={16} />
              </button>
              <button
                type="button"
                aria-label="Pindah ke bawah"
                disabled={index === items.length - 1}
                onClick={() => move(1)}
              >
                <ArrowDown size={16} />
              </button>
              <button
                type="button"
                disabled={items.length >= limit}
                onClick={() => insert(structuredClone(item), index + 1)}
              >
                <Copy size={15} />
                Salin
              </button>
              <button type="button" className="text-rose-700" disabled={items.length === 1} onClick={remove}>
                <Trash2 size={15} />
                Hapus
              </button>
            </div>
          </div>
          {children(item, (fields) => change({ ...item, ...fields }), index)}
          {issue(item) ? (
            <p className="text-amber-800">{issue(item)}</p>
          ) : (
            <p className="flex gap-2 items-center text-emerald-700">
              <CheckCircle2 size={16} />
              Lengkap
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
