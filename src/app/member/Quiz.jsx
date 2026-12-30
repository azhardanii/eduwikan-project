import { Loading } from '../Loading';
import { track } from '../pending';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../session';
import { linkProps } from '../../router';
import { useMember } from './memberStore';
import { figure } from './excelFigures';
import './quiz.css';

const primary = 'rounded-xl bg-ew-navy px-5 py-3 font-bold text-white disabled:opacity-50';
const secondary = 'rounded-xl border border-ew-line px-4 py-3 font-semibold disabled:opacity-50';
const panel = 'space-y-4 rounded-2xl border border-ew-line bg-white p-4 sm:p-6';
function Certificate({ data }) {
  const verificationUrl = new URL('/verifikasi/' + data.id, location.origin).href;
  const [canvas, setCanvas] = useState();
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    import('./certificate')
      .then((m) => m.drawCertificate(data, verificationUrl))
      .then((c) => {
        if (active) setCanvas(c);
      })
      .catch(() => setError('Gagal memuat sertifikat. Muat ulang halaman.'));
    return () => {
      active = false;
    };
  }, [data, verificationUrl]);
  const preview = useMemo(() => canvas?.toDataURL(), [canvas]);
  async function download(type) {
    try {
      const name = 'Sertifikat ' + data.title + ' - ' + data.nama;
      if (type === 'PDF') {
        const { jsPDF } = await import('jspdf');
        const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [297, 198] });
        pdf.addImage(canvas.toDataURL('image/jpeg', 0.98), 'JPEG', 0, 0, 297, 198);
        pdf.save(name + '.pdf');
      } else {
        const a = document.createElement('a');
        a.href = preview;
        a.download = name + '.png';
        a.click();
      }
    } catch {
      setError('Unduhan gagal. Coba lagi.');
    }
  }
  return (
    <div className="space-y-3">
      {canvas ? (
        <img
          className="w-full rounded-lg border"
          alt={'Sertifikat ' + data.title + ' atas nama ' + data.nama}
          src={preview}
        />
      ) : (
        !error && <Loading>Menyiapkan sertifikat…</Loading>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {['PDF', 'PNG'].map((t) => (
          <button
            key={t}
            disabled={!canvas}
            className={t === 'PDF' ? primary : secondary}
            onClick={() => track(() => download(t))}
          >
            Unduh {t}
          </button>
        ))}
        <a className={secondary} href={verificationUrl} target="_blank" rel="noopener noreferrer">
          Verifikasi sertifikat
        </a>
      </div>
    </div>
  );
}
export function Certificates() {
  const [list, setList] = useState();
  const [open, setOpen] = useState();
  useEffect(() => {
    api('/certificates')
      .then(setList)
      .catch(() => setList(null));
  }, []);
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-extrabold">Sertifikat Saya</h1>
      {list === undefined ? (
        <Loading>Memuat sertifikat…</Loading>
      ) : !list ? (
        <p role="alert">Sertifikat gagal dimuat. Muat ulang halaman.</p>
      ) : !list.length ? (
        <div className={panel}>
          <p>Selesaikan kuis di produkmu untuk mendapatkan sertifikat pertama.</p>
          <a {...linkProps('/dashboard/produk')} className="font-bold">
            Lihat produk
          </a>
        </div>
      ) : (
        list.map((d) => (
          <section key={d.id} className={panel}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">{d.title}</h2>
                <p>
                  {d.tgl} · Skor {d.skor}/100 · {d.pred}
                </p>
                <p className="text-sm text-ew-muted">{d.no}</p>
              </div>
              <button
                className={secondary}
                aria-expanded={open === d.id}
                onClick={() => setOpen(open === d.id ? null : d.id)}
              >
                {open === d.id ? 'Tutup' : 'Lihat sertifikat'}
              </button>
            </div>
            {open === d.id && <Certificate data={d} />}
          </section>
        ))
      )}
    </div>
  );
}
export function Quiz({ item }) {
  const { member } = useMember();
  const key = 'quiz:' + member.id + ':' + item.id;
  const [name, setName] = useState(member.name.slice(0, 80));
  const [run, setRun] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(key));
    } catch {
      return null;
    }
  });
  const [result, setResult] = useState();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now);
  const auto = useRef(false);
  const remaining = run?.expiresAt ? Math.max(0, Math.ceil((Date.parse(run.expiresAt) - now) / 1000)) : null;
  useEffect(() => {
    try {
      if (run) sessionStorage.setItem(key, JSON.stringify(run));
      else sessionStorage.removeItem(key);
    } catch {}
  }, [run, key]);
  useEffect(() => {
    if (!run?.expiresAt) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [run?.expiresAt]);
  async function start() {
    setBusy(true);
    setError('');
    try {
      const data = await api('/quizzes/' + item.id + '/start', 'POST', { name });
      auto.current = false;
      setNow(Date.now());
      setRun({ ...data, index: 0, answers: data.questions.map(() => null) });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function finish() {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      setResult(await api('/quizzes/' + run.id + '/finish', 'POST', { answers: run.answers }));
      setRun(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (remaining === 0 && !auto.current && !busy) {
      auto.current = true;
      finish();
    }
  }, [remaining, busy]);
  const message = error && (
    <p role="alert" className="text-rose-700">
      {error}
    </p>
  );
  if (result) {
    const d = result.certificate;
    return (
      <section className={panel}>
        <h2 className="text-2xl font-bold">
          Skor {d.skor}/100 · {d.pred}
        </h2>
        <p>
          {d.correct} dari {d.total} jawaban benar. Sertifikat tersimpan di{' '}
          <a {...linkProps('/dashboard/sertifikat')} className="font-bold underline">
            Sertifikat Saya
          </a>
          .
        </p>
        <Certificate data={d} />
        {result.review?.length > 0 && (
          <details>
            <summary className="cursor-pointer font-bold">Pembahasan jawaban</summary>
            {result.review.map((q, i) => (
              <div className="mt-4 border-t pt-3 [overflow-wrap:anywhere]" key={i}>
                <p className="font-bold">
                  {i + 1}. {q.s}
                </p>
                <p>Jawabanmu · {q.chosen || 'Kosong'}</p>
                <p className="text-green-800">Jawaban benar · {q.answer}</p>
                <p>{q.e}</p>
              </div>
            ))}
          </details>
        )}
        <button className={secondary} onClick={() => setResult(null)}>
          Ulangi kuis
        </button>
      </section>
    );
  }
  if (!run)
    return (
      <section className={panel}>
        <p className="text-xl font-bold">
          {item.count} soal · {item.minutes ? item.minutes + ' menit' : 'Tanpa batas waktu'}
        </p>
        <p>Setelah selesai, kamu langsung mendapat skor dan sertifikat. Pastikan namamu sudah benar.</p>
        <label className="block font-semibold">
          Nama di sertifikat
          <input
            maxLength={80}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-2 block w-full rounded-xl border p-3"
          />
        </label>
        <p className="text-sm text-ew-muted">
          Siapa pun yang memindai QR sertifikat dapat memeriksa nama, kuis, tanggal, dan skor.
        </p>
        {message}
        <button className={primary} disabled={!name.trim() || busy} onClick={start}>
          {busy ? <Loading>Memulai…</Loading> : 'Mulai kuis'}
        </button>
      </section>
    );
  const { questions, index, answers } = run;
  const q = questions[index],
    left = answers.filter((a) => a == null).length;
  function move(index) {
    setRun({ ...run, index });
  }
  return (
    <section className={panel}>
      <div className="flex justify-between font-bold">
        <span>
          Soal {index + 1} dari {questions.length}
        </span>
        {remaining != null && (
          <span>
            Sisa {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
          </span>
        )}
      </div>
      <progress className="w-full accent-ew-navy" value={questions.length - left} max={questions.length} />
      <h2 className="text-lg font-bold [overflow-wrap:anywhere]">{q.s}</h2>
      {q.diagram != null && (
        <div className="quiz-sheet min-w-0" dangerouslySetInnerHTML={{ __html: figure(q.diagram) }} />
      )}
      <fieldset className="space-y-2" disabled={busy || remaining === 0}>
        {q.o.map((o, i) => (
          <label
            key={i}
            className={
              'flex cursor-pointer items-center gap-3 rounded-xl border p-3 [overflow-wrap:anywhere] ' +
              (answers[index] === i ? 'border-ew-navy bg-ew-navy-soft' : 'border-ew-line')
            }
          >
            <input
              type="radio"
              name="answer"
              checked={answers[index] === i}
              onChange={() => setRun({ ...run, answers: answers.map((v, j) => (index === j ? i : v)) })}
            />
            {o}
          </label>
        ))}
      </fieldset>
      {message}
      <div className="flex flex-wrap justify-between gap-2">
        <button className={secondary} disabled={index === 0 || busy} onClick={() => move(index - 1)}>
          Sebelumnya
        </button>
        {remaining === 0 || (index === questions.length - 1 && !left) ? (
          <button className={primary} disabled={busy} onClick={finish}>
            {busy ? <Loading>Menghitung skor…</Loading> : 'Kumpulkan'}
          </button>
        ) : (
          <button
            className={primary}
            onClick={() => move(index === questions.length - 1 ? answers.indexOf(null) : index + 1)}
          >
            {index === questions.length - 1 ? 'Lengkapi ' + left + ' soal' : 'Selanjutnya'}
          </button>
        )}
        {error && (
          <button
            className={secondary}
            onClick={() => {
              setError('');
              setRun(null);
            }}
          >
            Mulai ulang
          </button>
        )}
      </div>
    </section>
  );
}
