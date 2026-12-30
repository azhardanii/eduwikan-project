import { useState } from 'react';
export const newQuestion = () => ({ s: '', o: ['', '', '', ''], correct: 0, e: '' });
const input = 'block w-full rounded-xl border border-ew-line px-3 py-2 text-ew-ink';
export function QuizEditor({ form, setForm }) {
  const { questions } = form;
  const [index, setIndex] = useState(0);
  const q = questions[index];
  const patch = (fields) => setForm({ ...form, ...fields });
  const edit = (fields) =>
    patch({ questions: questions.map((item, i) => (i === index ? { ...item, ...fields } : item)) });
  function add() {
    setIndex(questions.length);
    patch({ questions: [...questions, newQuestion()] });
  }
  function remove() {
    setIndex(Math.max(0, index - 1));
    patch({
      questions: questions.filter((_, i) => i !== index),
      count: Math.min(form.count, questions.length - 1),
    });
  }
  return (
    <section className="space-y-4 text-sm">
      <label className="block">
        Nama materi di sertifikat
        <input
          className={input}
          maxLength={80}
          value={form.subject}
          placeholder={form.title || 'Otomatis mengikuti judul'}
          onChange={(e) => patch({ subject: e.target.value })}
        />
      </label>
      <div className="grid grid-cols-2 gap-3">
        {[
          ['count', 'Jumlah soal', 'Semua soal'],
          ['minutes', 'Waktu (menit)', 'Tanpa batas'],
        ].map(([key, label, hint]) => (
          <label key={key}>
            {label}
            <input
              type="number"
              min="1"
              max={key === 'count' ? questions.length : 240}
              className={input}
              placeholder={hint}
              value={form[key] || ''}
              onChange={(e) => patch({ [key]: Number(e.target.value) })}
            />
          </label>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <select
          aria-label="Pilih soal"
          className="min-w-0 flex-1 rounded-lg border p-2"
          value={index}
          onChange={(e) => setIndex(+e.target.value)}
        >
          {questions.map((item, i) => (
            <option key={i} value={i}>
              Soal {i + 1} · {item.s.slice(0, 32) || 'Baru'}
            </option>
          ))}
        </select>
        {questions.length > 1 && (
          <button
            type="button"
            className="text-rose-700"
            onClick={() => window.confirm('Hapus soal ini?') && remove()}
          >
            Hapus soal
          </button>
        )}
      </div>
      <textarea
        required
        maxLength={2000}
        className={input}
        placeholder="Tulis pertanyaan"
        value={q.s}
        onChange={(e) => edit({ s: e.target.value })}
      />
      {q.diagram != null && (
        <p>
          Ilustrasi Excel bawaan ·{' '}
          <button type="button" onClick={() => edit({ diagram: undefined })}>
            Lepas ilustrasi
          </button>
        </p>
      )}
      <p>Pilih bulatan di samping jawaban yang benar.</p>
      {q.o.map((o, i) => (
        <div className="flex items-center gap-3" key={i}>
          <input
            type="radio"
            aria-label={'Kunci jawaban ' + (i + 1)}
            className="h-5 w-5 accent-green-700"
            checked={q.correct === i}
            onChange={() => edit({ correct: i })}
          />
          <input
            required
            maxLength={2000}
            className={input + (q.correct === i ? ' bg-green-50' : '')}
            value={o}
            placeholder={'Pilihan ' + (i + 1)}
            onChange={(e) => edit({ o: q.o.map((v, j) => (i === j ? e.target.value : v)) })}
          />
        </div>
      ))}
      <textarea
        className={input}
        maxLength={3000}
        placeholder="Pembahasan (opsional)"
        value={q.e}
        onChange={(e) => edit({ e: e.target.value })}
      />
      <button
        type="button"
        className="rounded-xl bg-ew-bg px-4 py-3 font-bold"
        onClick={add}
        disabled={questions.length >= 200}
      >
        + Tambah soal
      </button>
      <p className="text-ew-muted">
        Semua peserta yang menyelesaikan kuis mendapat sertifikat. Skor dihitung dari persentase jawaban
        benar.
      </p>
    </section>
  );
}
