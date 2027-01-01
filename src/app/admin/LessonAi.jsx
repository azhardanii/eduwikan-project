import { useState } from 'react';
import { CheckCircle2, CircleAlert, ClipboardPaste, Copy } from 'lucide-react';
import { notify } from '../popup';
import { extractHtml, newPrompt, repairPrompt } from './lessonPrompt';

export function CopyPrompt({ text, children, secondary, className }) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setManual(true);
    }
  }
  return (
    <>
      <button type="button" className={className || 'action ' + (secondary ? 'secondary' : '')} onClick={copy}>
        {copied ? <CheckCircle2 size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        <span aria-live="polite">{copied ? 'Prompt tersalin' : children}</span>
      </button>
      {manual && (
        <label className="w-full">
          Browser menolak menyalin. Salin teks ini secara manual.
          <textarea className="field" rows={6} readOnly value={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </>
  );
}

export function LessonAi({ onSource }) {
  const [pasted, setPasted] = useState('');
  function use() {
    const source = extractHtml(pasted);
    if (!source)
      return notify({
        title: 'Kodenya belum lengkap',
        text: 'Salin seluruh kode dari AI, mulai <!doctype html> sampai </html>.',
      });
    onSource(source);
  }
  return (
    <section className="lesson-ai">
      <h3>Buat materi dengan AI</h3>
      <ol>
        <li>
          <p>Salin prompt, lalu tempel ke ChatGPT, Claude, Gemini, atau AI lain.</p>
          <div className="flex flex-wrap gap-2">
            <CopyPrompt text={newPrompt()}>Salin prompt materi baru</CopyPrompt>
            <CopyPrompt secondary text={repairPrompt()}>
              Salin prompt perbaiki HTML lama
            </CopyPrompt>
          </div>
        </li>
        <li>
          <p>Di bagian akhir prompt, isi bahan materi beserta link video dan unduhannya.</p>
        </li>
        <li>
          <label>
            Unggah file dari AI dengan tombol di atas, atau tempel kodenya di sini.
            <textarea
              className="field font-mono"
              rows={4}
              spellCheck={false}
              placeholder="<!doctype html>…"
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
            />
          </label>
          <button type="button" className="action secondary" disabled={!pasted.trim()} onClick={use}>
            <ClipboardPaste size={16} aria-hidden="true" />
            Pakai kode ini
          </button>
        </li>
      </ol>
      <details>
        <summary>Lihat isi prompt</summary>
        <pre tabIndex={0}>{newPrompt()}</pre>
      </details>
    </section>
  );
}

export function LessonCheck({ check }) {
  const { problems, outline, sections, topics, videos, links } = check;
  const ok = !problems.length;
  return (
    <section className="lesson-check" data-ok={ok} aria-live="polite">
      <h3>
        {ok ? <CheckCircle2 size={20} aria-hidden="true" /> : <CircleAlert size={20} aria-hidden="true" />}
        {ok ? 'Semua penanda terbaca' : problems.length + ' hal perlu diperbaiki'}
      </h3>
      <p>
        Terbaca: {sections} bagian, {topics} topik dengan centang progres, {videos} video, {links} link.
      </p>
      {!ok && (
        <>
          <ul>
            {problems.slice(0, 8).map((p) => (
              <li key={p}>{p}</li>
            ))}
            {problems.length > 8 && <li>Dan {problems.length - 8} lainnya. Semuanya ikut di prompt perbaikan.</li>}
          </ul>
          <p>Salin prompt ini, lampirkan file HTML-nya ke AI, lalu unggah hasilnya lewat Ganti file.</p>
          <CopyPrompt text={repairPrompt(problems)}>Salin prompt perbaikan</CopyPrompt>
        </>
      )}
      {!!outline.length && (
        <details>
          <summary>Lihat bagian dan topik</summary>
          <ul>
            {outline.map((s) => (
              <li key={s.title}>
                <strong>{s.title}</strong>: {s.items.map((i) => i.title).join(', ')}
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}
