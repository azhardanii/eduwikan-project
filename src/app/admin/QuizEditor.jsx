import { ask } from '../popup';
import { CollectionEditor } from './CollectionEditor';
import { figure } from '../member/excelFigures';
import '../member/quiz.css';
export const newQuestion = () => ({ s: '', o: ['', '', '', ''], correct: 0, e: '' });
export function questionError(q) {
  if (!q.s.trim()) return 'Tulis pertanyaan terlebih dahulu.';
  if (q.o.some((o) => !o.trim())) return 'Lengkapi empat pilihan jawaban.';
  if (new Set(q.o.map((o) => o.trim())).size !== 4) return 'Gunakan empat pilihan yang berbeda.';
  return '';
}
export function QuizEditor({ form, setForm, locate }) {
  const { questions } = form;
  const patch = (fields) => setForm({ ...form, ...fields });
  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-[2fr_1fr_1fr]">
        <label className="col-span-2 md:col-auto">
          Nama materi di sertifikat
          <input
            className="field"
            maxLength={80}
            value={form.subject}
            placeholder={form.title || 'Mengikuti judul kuis'}
            onChange={(e) => patch({ subject: e.target.value })}
          />
        </label>
        {[
          ['count', 'Soal per sesi', 'Semua soal'],
          ['minutes', 'Durasi (menit)', 'Tanpa batas'],
        ].map(([key, label, hint]) => (
          <label key={key}>
            {label}
            <input
              type="number"
              min="1"
              max={key === 'count' ? questions.length : 240}
              className="field"
              placeholder={hint}
              value={form[key] || ''}
              onChange={(e) => patch({ [key]: Number(e.target.value) })}
            />
          </label>
        ))}
      </div>
      <CollectionEditor
        noun="soal"
        items={questions}
        locate={locate}
        update={(questions) => patch({ questions, count: Math.min(form.count, questions.length) })}
        create={newQuestion}
        describe={(q) => ({ title: q.s, detail: 'Kunci ' + 'ABCD'[q.correct] + ' · ' + q.o[q.correct] })}
        issue={questionError}
      >
        {(q, edit) => (
          <>
            <label>
              Pertanyaan
              <textarea
                className="field"
                rows={3}
                maxLength={2000}
                placeholder="Tulis pertanyaan"
                value={q.s}
                onChange={(e) => edit({ s: e.target.value })}
              />
            </label>
            {q.diagram != null && (
              <details>
                <summary className="cursor-pointer font-semibold">Lihat ilustrasi Excel</summary>
                <div className="quiz-sheet my-2" dangerouslySetInnerHTML={{ __html: figure(q.diagram) }} />
                <button
                  type="button"
                  onClick={async () => {
                    const sure = await ask({
                      title: 'Lepas ilustrasi Excel?',
                      text: 'Soal ini akan tampil tanpa ilustrasi.',
                      confirm: 'Lepas',
                      danger: true,
                    });
                    if (sure) edit({ diagram: undefined });
                  }}
                >
                  Lepas ilustrasi
                </button>
              </details>
            )}
            <fieldset>
              <legend className="font-semibold">Pilih huruf untuk menandai jawaban benar</legend>
              {q.o.map((o, i) => (
                <div key={i} className="option" data-correct={q.correct === i}>
                  <label>
                    <input
                      type="radio"
                      name="correct"
                      aria-label={'Kunci jawaban ' + (i + 1)}
                      checked={q.correct === i}
                      onChange={() => edit({ correct: i })}
                    />
                    <span>{'ABCD'[i]}</span>
                  </label>
                  <input
                    maxLength={2000}
                    value={o}
                    placeholder={'Pilihan ' + (i + 1)}
                    onChange={(e) => edit({ o: q.o.map((v, j) => (i === j ? e.target.value : v)) })}
                  />
                  {q.correct === i && <b>Benar</b>}
                </div>
              ))}
            </fieldset>
            <label>
              Pembahasan
              <textarea
                className="field"
                maxLength={3000}
                placeholder="Pembahasan (opsional)"
                value={q.e}
                onChange={(e) => edit({ e: e.target.value })}
              />
            </label>
          </>
        )}
      </CollectionEditor>
      <p className="text-sm text-ew-muted">
        Setiap peserta mendapat sertifikat setelah menyelesaikan kuis. Skor dihitung dari persentase jawaban
        benar.
      </p>
    </>
  );
}
