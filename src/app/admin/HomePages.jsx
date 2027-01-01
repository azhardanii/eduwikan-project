import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, CircleAlert, ExternalLink, FlaskConical, House } from 'lucide-react';
import { siteOrigin } from '../../domains';
import { notify } from '../popup';
import { Tag } from '../shared';
import { useAdmin } from './adminStore';
import { Modal, Panel, Title } from './AdminPages';
import { LandingRows, UploadBox, action, mainAction, useUpload } from './LandingPages';
import { CopyPrompt } from './LessonAi';
import { extractHtml } from './lessonPrompt';
import { homePrompt, homeRepairPrompt } from './homePrompt';

const VERSIONS = [
  ['v1', 'Versi 1', 'Biru dan kuning, dengan kartu produk, isi aplikasi, langkah beli, dan tanya jawab.'],
  ['v2', 'Versi 2', 'Gelap penuh, dengan video pembuka, testimoni, dan profil founder.'],
  ['v3', 'Versi 3', 'Animasi pembuka, latar terang, dan produk yang bisa dipilih satu per satu.'],
];

/** Opens the uploaded page at phone width and waits for the report it sends about itself. */
function HomeTest({ page, onClose }) {
  const admin = useAdmin();
  const frame = useRef(null);
  const [problems, setProblems] = useState(null);
  const [saving, setSaving] = useState(false);
  const current = admin.home === page.id;
  useEffect(() => {
    const receive = (event) => {
      if (event.source !== frame.current?.contentWindow || event.data?.type !== 'eduwikan-uji') return;
      setProblems(event.data.problems.map((text) => String(text).slice(0, 300)).slice(0, 30));
    };
    window.addEventListener('message', receive);
    const timer = setTimeout(() => setProblems((found) => found || ['Halaman tidak selesai dimuat dalam 20 detik']), 20000);
    return () => {
      window.removeEventListener('message', receive);
      clearTimeout(timer);
    };
  }, []);
  async function use() {
    setSaving(true);
    if (await admin.mutate('settings', 'home', { value: page.id })) onClose();
    else setSaving(false);
  }
  return (
    <Modal wide title={'Uji ' + page.title} onClose={onClose}>
      <div role="status">
        {!problems ? (
          <p className="text-[15px] font-semibold">Menguji tombol beli, link, dan tampilan HP…</p>
        ) : problems.length === 0 ? (
          <p className="flex gap-2 text-[15px] font-semibold text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            Lolos uji. Tombol beli tiap produk ada, semua link punya tujuan, dan tampilan HP tidak bergeser.
          </p>
        ) : (
          <>
            <p className="flex gap-2 font-semibold text-amber-800">
              <CircleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              {problems.length} hal perlu diperbaiki
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-6 text-[15px]">
              {problems.map((text) => <li key={text} className="break-words">{text}</li>)}
            </ul>
          </>
        )}
      </div>
      {problems && (
        <div className="mt-4 flex flex-wrap gap-2">
          {problems.length > 0 && <CopyPrompt className={mainAction} text={homeRepairPrompt(admin, problems)}>Salin prompt perbaikan</CopyPrompt>}
          {!current && (
            <button type="button" disabled={saving} onClick={use} className={problems.length ? action : mainAction}>
              {problems.length ? 'Tetap jadikan halaman utama' : 'Jadikan halaman utama'}
            </button>
          )}
        </div>
      )}
      <div className="mt-5 overflow-x-auto rounded-2xl border border-ew-line bg-ew-bg">
        <iframe
          ref={frame}
          title={'Pratinjau ' + page.title}
          src={siteOrigin() + '/' + page.slug + '?uji=1'}
          className="mx-auto block h-[560px] w-[360px] max-w-none bg-white"
        />
      </div>
    </Modal>
  );
}

export function HomePagesPage() {
  const admin = useAdmin();
  const { home, homePages, mutate } = admin;
  const [testing, setTesting] = useState(null);
  const [pasted, setPasted] = useState('');
  const upload = useUpload(null);
  const tested = homePages.find((p) => p.id === testing);

  async function send(files, page) {
    const ids = await upload.send(files, page);
    if (ids.length) setTesting(ids.at(-1));
    return ids.length > 0;
  }
  async function usePasted() {
    const source = extractHtml(pasted);
    if (!source) return notify({ title: 'Kodenya belum lengkap', text: 'Salin seluruh kode dari AI, mulai <!doctype html> sampai </html>.' });
    if (await send([new File([source], 'beranda.html', { type: 'text/html' })])) setPasted('');
  }
  const active = <Tag tone="green">Tampil sekarang</Tag>;

  return (
    <>
      <Title title="Halaman Utama" subtitle="Pilih landing page yang dilihat orang saat membuka alamat utama Eduwikan." />
      {!VERSIONS.some(([id]) => id === home) && !homePages.some((p) => p.id === home) && (
        <p role="alert" className="mb-5 rounded-xl bg-amber-100 p-4">Halaman utama yang dipilih tidak ditemukan. Versi 1 ditampilkan sebagai gantinya.</p>
      )}
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel className="min-w-0 p-5 sm:p-6">
          <h2 className="text-lg font-bold">Bawaan Eduwikan</h2>
          <ul className="mt-3 divide-y divide-ew-line border-t border-ew-line">
            {VERSIONS.map(([id, name, text]) => (
              <li key={id} className="py-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold">{name}</h3>
                  {home === id && active}
                </div>
                <p className="mt-1 text-[15px] text-ew-muted">{text}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {home !== id && (
                    <button type="button" aria-label={`Jadikan ${name} halaman utama`} onClick={() => mutate('settings', 'home', { value: id })} className={mainAction}>
                      <House className="h-4 w-4" aria-hidden="true" /> Jadikan utama
                    </button>
                  )}
                  <a href={siteOrigin() + '/?v=' + id.slice(1)} target="_blank" rel="noopener noreferrer" aria-label={'Lihat ' + name} className={action}>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" /> Lihat
                  </a>
                </div>
              </li>
            ))}
          </ul>
          <h2 className="mt-4 text-lg font-bold">Buatan sendiri</h2>
          {homePages.length === 0 ? (
            <p className="mt-2 text-[15px] text-ew-muted">Belum ada. Buat dengan prompt, lalu unggah hasilnya.</p>
          ) : (
            <LandingRows
              pages={homePages}
              upload={{ ...upload, send }}
              extra={(page) => (
                <button type="button" onClick={() => setTesting(page.id)} aria-label={`Uji ${page.title}`} className={home === page.id ? action : mainAction}>
                  <FlaskConical className="h-4 w-4" aria-hidden="true" /> {home === page.id ? 'Uji lagi' : 'Uji dan jadikan utama'}
                </button>
              )}
              badge={(page) => home === page.id && active}
              // Visitors would see an untested file at once.
              locked={(page) => home === page.id}
            />
          )}
        </Panel>
        <Panel className="min-w-0 p-5 sm:p-6">
          <h2 className="text-lg font-bold">Buat halaman utama dengan AI</h2>
          <ol className="mt-4 list-decimal space-y-5 pl-5 text-[15px] leading-relaxed">
            <li>
              <p>Salin prompt, lalu tempel ke ChatGPT, Claude, Gemini, atau AI lain. Data produk yang dijual sudah ikut di dalamnya.</p>
              <div className="mt-2 flex flex-wrap gap-2"><CopyPrompt className={mainAction} text={homePrompt(admin)}>Salin prompt halaman utama</CopyPrompt></div>
            </li>
            <li>Di bagian “Permintaan saya”, tulis gaya tampilan yang kamu mau. Bentuknya bebas.</li>
            <li>
              <p>Unggah file hasilnya, atau tempel kodenya. Sistem langsung mengujinya.</p>
              <div className="mt-3"><UploadBox upload={{ ...upload, send }} label="Unggah halaman utama (.html)" help="Belum tampil ke pengunjung sampai kamu memilihnya." /></div>
              <label className="mt-4 block font-semibold">
                Atau tempel kode dari AI
                <textarea rows={4} spellCheck={false} value={pasted} onChange={(e) => setPasted(e.target.value)} className="mt-1.5 w-full rounded-xl border border-ew-line px-4 py-3 text-base font-normal" />
              </label>
              <button type="button" disabled={!pasted.trim() || !!upload.busy} onClick={usePasted} className={`${action} mt-2`}>Simpan dan uji kode ini</button>
            </li>
          </ol>
        </Panel>
      </div>
      {tested && <HomeTest key={tested.fileId} page={tested} onClose={() => setTesting(null)} />}
    </>
  );
}
