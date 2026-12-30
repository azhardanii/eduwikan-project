import { HtmlEditor } from './HtmlEditor';
import { useEffect, useState } from 'react';
import { BookOpen, Eye, Upload, ArrowLeft } from 'lucide-react';
import { api } from '../session';
import { Loading } from '../Loading';
import { InteractiveViewer } from '../member/AccessPages';
import { CollectionEditor } from './CollectionEditor';
import { newTopic, newLesson, lessonError, parseLesson, renderLesson } from './lessonDocument';
import { MAX_PDF_BYTES } from '../pdfStore';

export function lessonSource(draft, form) {
  if (!draft.topic || (draft.source && !draft.edited && draft.imported)) return draft.source;
  return renderLesson(draft.topic, form.title, form.description);
}
function Field({ label, value, onChange, area = false, ...props }) {
  const Control = area ? 'textarea' : 'input';
  return (
    <label>
      {label}
      <Control className="field" {...props} value={value || ''} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
function Topic({ topic, change, form, locate }) {
  const fields = (key, label, props = {}) => (
    <Field label={label} {...props} value={topic[key]} onChange={(value) => change({ [key]: value })} />
  );
  const missingVideos = topic.items.filter((item) => item.sprite && !item.video).length;
  const sections = [...new Set(topic.items.map((item) => item.section).filter(Boolean))];
  return (
    <>
      <details className="topic-style">
        <summary>
          <span style={{ background: topic.color }} />
          Tampilan halaman
        </summary>
        <div className="grid gap-3 mt-3 sm:grid-cols-2">
          {fields('heading', 'Judul halaman', { placeholder: form.title || 'Mengikuti judul file akses' })}
          {fields('intro', 'Pengantar', { placeholder: form.description || 'Mengikuti deskripsi' })}
          <div className="flex gap-4">
            {fields('color', 'Warna header', { type: 'color' })}
            {fields('accent', 'Warna tombol', { type: 'color' })}
          </div>
          {fields('footer', 'Catatan bawah', { area: true })}
        </div>
      </details>
      <CollectionEditor
        noun="materi"
        items={topic.items}
        issue={lessonError}
        limit={500}
        locate={locate}
        update={(items) => change({ items })}
        quickFilter={missingVideos ? { text: missingVideos + ' tanpa video', query: 'tanpa video' } : null}
        describe={(row) => ({
          title: row.title,
          detail: row.section + (row.sprite && !row.video ? ' · Tanpa video' : ''),
        })}
        create={(row) => newLesson(row.section)}
      >
        {(row, edit) => {
          const field = (key, label, props = {}) => (
            <Field label={label} {...props} value={row[key]} onChange={(value) => edit({ [key]: value })} />
          );
          return (
            <>
              <datalist id="topic-sections">
                {sections.map((s) => (
                  <option value={s} key={s} />
                ))}
              </datalist>
              {field('section', 'Bagian', {
                list: 'topic-sections',
                placeholder: 'Pilih atau ketik bagian baru',
              })}
              {field('title', 'Judul materi', { placeholder: 'Misalnya, Menulis CV' })}
              {field('summary', 'Ringkasan')}
              {field('body', 'Penjelasan', { area: true, rows: 4 })}
              {field('video', 'Video YouTube atau Shorts', { placeholder: 'https://youtu.be/…' })}
              {field('download', 'Tautan unduhan', {
                placeholder: row.practice ? 'Latihan Excel otomatis' : 'https://…',
              })}
              {row.download && field('label', 'Teks tombol unduhan')}
              {row.practice && (
                <p className="text-xs text-ew-muted">
                  {row.download
                    ? 'Tautan ini menggantikan latihan otomatis.'
                    : 'Latihan otomatis · ' + row.practice}
                </p>
              )}
              <details open={!!row.example}>
                <summary>Contoh, gambar dan catatan</summary>
                {field('example', 'Contoh atau rumus', { area: true })}
                {row.terms.map(([a, b], i) => (
                  <div className="flex items-end gap-2" key={i}>
                    {[a, b].map((v, j) => (
                      <Field
                        key={j}
                        label={j ? 'Arti' : 'Istilah'}
                        value={v}
                        onChange={(value) =>
                          edit({
                            terms: row.terms.map((pair, k) =>
                              i === k ? (j ? [a, value] : [value, b]) : pair,
                            ),
                          })
                        }
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => edit({ terms: row.terms.filter((_, k) => k !== i) })}
                    >
                      Hapus
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="mt-2 text-blue-800"
                  onClick={() => edit({ terms: [...row.terms, ['', '']] })}
                >
                  + Tambah istilah
                </button>
                {field('image', 'Tautan gambar sampul', {
                  placeholder: row.sprite ? 'Gambar asli' : 'Otomatis dari video',
                })}
                {field('note', 'Catatan tambahan')}
              </details>
            </>
          );
        }}
      </CollectionEditor>
    </>
  );
}
export function LessonEditor({ draft, setDraft, form, locate }) {
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    if (locate) setPreview('');
  }, [locate]);
  const [version, retry] = useState(0);
  const fileId = form.page?.fileId;
  useEffect(() => {
    if (!fileId) return;
    let active = true;
    setLoading(true);
    api('/files/' + fileId)
      .then((blob) => blob.text())
      .then((source) => {
        if (active) setDraft({ source, topic: parseLesson(source), name: form.page.name, dirty: false });
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [fileId, version]);
  async function upload(e) {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file || (draft && !confirm('Ganti draf dengan file ini? Materi lama tetap ada sampai disimpan.')))
      return;
    if (!/\.html?$/i.test(file.name) || file.size > MAX_PDF_BYTES)
      return setError('Pilih satu file HTML hingga 25 MB.');
    setLoading(true);
    try {
      const source = await file.text();
      if (!/<html[\s>]/i.test(source)) throw Error('Dokumen HTML belum lengkap.');
      setDraft({ source, topic: parseLesson(source), name: file.name, dirty: true, imported: true });
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  if (loading) return <Loading>Memuat editor materi…</Loading>;
  return (
    <div className="space-y-4">
      {error && (
        <p role="alert">
          {error}{' '}
          {fileId && (
            <button
              type="button"
              onClick={() => {
                setError('');
                retry(version + 1);
              }}
            >
              Coba lagi
            </button>
          )}
        </p>
      )}
      {preview && (
        <>
          <button type="button" className="action" onClick={() => setPreview('')}>
            <ArrowLeft size={16} />
            Kembali ke editor
          </button>
          <div className="h-[64dvh] overflow-hidden rounded-xl border">
            <InteractiveViewer source={preview} title="Pratinjau materi" />
          </div>
        </>
      )}
      <div hidden={!!preview} className="space-y-4">
        <div className="flex flex-wrap gap-2 items-center">
          {!draft && (
            <button
              className="action"
              type="button"
              onClick={() => {
                setDraft({ name: 'index.html', topic: newTopic(), dirty: true });
                setError('');
              }}
            >
              <BookOpen size={16} />
              Pakai template
            </button>
          )}
          <label className="action secondary">
            <Upload size={16} />
            {draft ? 'Ganti file' : 'Unggah HTML'}
            <input className="sr-only" type="file" accept=".html,.htm,text/html" onChange={upload} />
          </label>
          {draft && (
            <button
              className="action secondary"
              type="button"
              onClick={() => setPreview(lessonSource(draft, form))}
            >
              <Eye size={16} />
              Pratinjau
            </button>
          )}
        </div>
        {!draft ? (
          <p>Pakai susunan materi seperti Ratusan Rumus Excel atau unggah halaman sendiri. Maksimal 25 MB.</p>
        ) : draft.topic ? (
          <Topic
            topic={draft.topic}
            locate={locate}
            change={(patch) =>
              setDraft({ ...draft, dirty: true, edited: true, topic: { ...draft.topic, ...patch } })
            }
            form={form}
          />
        ) : (
          <HtmlEditor
            source={draft.source}
            onChange={(source) => setDraft({ ...draft, source, dirty: true })}
          />
        )}
      </div>
    </div>
  );
}
