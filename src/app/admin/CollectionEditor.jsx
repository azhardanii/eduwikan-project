import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, Copy, FolderPlus, PencilLine, Plus, Trash2, Undo2 } from 'lucide-react';
import { ask, askText } from '../popup';

const NEW_GROUP = '\u0000new';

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
  group,
}) {
  const [index, select] = useState(0);
  const [query, search] = useState('');
  const [removed, setRemoved] = useState(null);
  const active = useRef(null);
  const listRef = useRef(null);
  const record = useRef(null);
  const item = items[index];
  const incomplete = items.filter(issue).length;
  // The published page lists sections one after another, so the editor uses the same order.
  const groups = new Map();
  items.forEach((row, i) => {
    const name = group ? group.of(row) : '';
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(i);
  });
  const names = [...groups.keys()];
  const order = [...groups.values()].flat();
  const place = order.indexOf(index);
  const siblings = item ? groups.get(group ? group.of(item) : '') : [];
  const spot = siblings.indexOf(index);
  const matches = order
    .map((i, n) => ({ ...describe(items[i]), i, n, name: group ? group.of(items[i]) : '' }))
    .filter(({ n, title, detail, name }) =>
      (n + 1 + ' ' + title + ' ' + detail + ' ' + name).toLowerCase().includes(query.trim().toLowerCase()),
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
  const focusFirst = () =>
    requestAnimationFrame(() => record.current?.querySelector('[data-first]')?.focus({ preventScroll: true }));
  function add(name) {
    const row = create(item);
    if (!group) return insert(row, items.length);
    const last = groups.get(name)?.at(-1) ?? items.length - 1;
    insert(group.set(row, name), last + 1);
    focusFirst();
  }
  const nameOf = (options, own) =>
    askText({
      label: 'Nama bagian',
      placeholder: 'Misalnya, Rumus dasar',
      check: (text) =>
        names.some((n) => n !== own && n.toLowerCase() === text.toLowerCase()) && 'Bagian ini sudah ada.',
      ...options,
    });
  async function addGroup() {
    const name = await nameOf({
      title: 'Tambah bagian',
      text: 'Bagian ini langsung dibuat dengan satu ' + noun + ' kosong.',
      confirm: 'Buat bagian',
    });
    if (name) add(name);
  }
  async function renameGroup(old) {
    const name = await nameOf(
      { title: 'Ganti nama bagian', text: 'Berlaku untuk semua ' + noun + ' di bagian ini.', value: old },
      old,
    );
    if (name) update(items.map((row) => (group.of(row) === old ? group.set(row, name) : row)));
  }
  async function assign(value) {
    const name =
      value === NEW_GROUP
        ? await nameOf({ title: 'Bagian baru', text: 'Item ini akan dipindah ke bagian baru.', confirm: 'Buat bagian' })
        : value;
    if (!name || name === group.of(item)) return;
    // Keep each section together, so the row moves to the end of its new section.
    const list = items.filter((_, i) => i !== index);
    const last = list.findLastIndex((row) => group.of(row) === name);
    const at = last < 0 ? list.length : last + 1;
    list.splice(at, 0, group.set(item, name));
    update(list);
    search('');
    go(at);
  }
  function move(offset) {
    const target = siblings[spot + offset];
    const list = items.slice();
    [list[index], list[target]] = [list[target], list[index]];
    update(list);
    search('');
    go(target);
  }
  async function remove() {
    const sure = await ask({
      title: 'Hapus ' + noun + ' ' + (place + 1) + '?',
      text:
        '“' + (describe(item).title || 'Tanpa judul').slice(0, 80) + '” dihapus setelah kamu menekan Simpan.',
      confirm: 'Hapus',
      danger: true,
    });
    if (!sure) return;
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
        <div className="flex flex-wrap gap-2">
          {group && (
            <button
              type="button"
              className="action secondary"
              disabled={items.length >= limit}
              onClick={addGroup}
            >
              <FolderPlus size={16} />
              Tambah bagian
            </button>
          )}
          <button
            type="button"
            className="action"
            disabled={items.length >= limit}
            onClick={() => add(group?.of(item))}
          >
            <Plus size={16} />
            Tambah {noun}
          </button>
        </div>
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
            {matches.map(({ i, n, name, title, detail }, m) => (
              <Fragment key={i}>
              {group && name !== matches[m - 1]?.name && (
                <div className="record-group">
                  <strong>{name || 'Tanpa bagian'}</strong>
                  <span>{groups.get(name).length}</span>
                  <button
                    type="button"
                    aria-label={'Ganti nama bagian ' + name}
                    title="Ganti nama"
                    onClick={() => renameGroup(name)}
                  >
                    <PencilLine size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    aria-label={'Tambah ' + noun + ' di ' + name}
                    title={'Tambah ' + noun}
                    disabled={items.length >= limit}
                    onClick={() => add(name)}
                  >
                    <Plus size={18} aria-hidden="true" />
                  </button>
                </div>
              )}
              <button
                type="button"
                ref={index === i ? active : null}
                aria-current={index === i ? 'true' : undefined}
                onClick={() => go(i)}
              >
                <span>{n + 1}</span>
                <span>
                  <strong>{title || 'Belum ada judul'}</strong>
                  <small className={issue(items[i]) ? 'text-amber-800' : ''}>
                    {issue(items[i]) ? 'Belum lengkap' : detail}
                  </small>
                </span>
              </button>
              </Fragment>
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
              {noun} {place + 1} / {items.length}
            </h3>
            <div className="flex gap-1">
              <button type="button" aria-label="Pindah ke atas" disabled={spot < 1} onClick={() => move(-1)}>
                <ArrowUp size={16} />
              </button>
              <button
                type="button"
                aria-label="Pindah ke bawah"
                disabled={spot === siblings.length - 1}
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
          {children(
            item,
            (fields) => change({ ...item, ...fields }),
            index,
            group && (
              <label>
                Bagian
                <select aria-label="Bagian" className="field" value={group.of(item)} onChange={(e) => assign(e.target.value)}>
                  {names.map((name) => (
                    <option key={name} value={name}>
                      {name || 'Pilih bagian'}
                    </option>
                  ))}
                  <option value={NEW_GROUP}>+ Bagian baru…</option>
                </select>
              </label>
            ),
          )}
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
