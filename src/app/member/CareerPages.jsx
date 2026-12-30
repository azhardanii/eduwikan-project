import { Fragment, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  CircleCheck,
  Layers,
  Lightbulb,
  MessageSquareText,
  Pencil,
  PlayCircle,
  Plus,
  Search,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { linkProps } from '../../router';
import {
  APPLICATION_STATUSES,
  CHECKLIST_GROUPS,

  INTERVIEW_TIPS,

  QUESTION_CATEGORIES,
  STAR_STEPS,
} from '../../data/appData';
import { ProgressBar, Tag } from '../shared';
import { toggleIn, useMember } from './memberStore';
import { Card, PageTitle, YellowButton } from './ui';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

export function formatDate(iso) {
  if (!iso) return '-';
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function formatDateTime(iso) {
  if (!iso) return '-';
  const time = iso.length > 10 ? `, ${iso.slice(11, 16).replace(':', '.')}` : '';
  return `${formatDate(iso)}${time}`;
}

const STATUS_TONE = {
  Wishlist: 'gray',
  Applied: 'blue',
  'Under Review': 'yellow',
  Interview: 'purple',
  Accepted: 'green',
  Rejected: 'red',
};

const categoryLabel = (id) => QUESTION_CATEGORIES.find((c) => c.id === id)?.label;

function checklistItems() {
  return CHECKLIST_GROUPS.flatMap((g) => g.items);
}

/* ------------------------------------------------------------------ */

export function CareerSummaryPage() {
  const { member, progress, applications, activities, questions: INTERVIEW_QUESTIONS } = useMember();
  const learned = progress.learnedQuestions.length;
  const allChecklist = checklistItems();
  const checkedCount = allChecklist.filter((i) => progress.checked.includes(i.id)).length;
  const pct = Math.round(((learned + checkedCount) / (INTERVIEW_QUESTIONS.length + allChecklist.length)) * 100);
  const interviews = applications
    .filter((a) => a.status === 'Interview' && a.interviewAt)
    .sort((a, b) => a.interviewAt.localeCompare(b.interviewAt));

  const stats = [
    [Layers, INTERVIEW_QUESTIONS.length, 'Pertanyaan Interview'],
    [CircleCheck, learned, 'Sudah Dipelajari'],
    [CalendarClock, interviews.length, 'Jadwal Interview'],
    [Briefcase, applications.length, 'Total Lamaran'],
  ];
  const continueItems = [
    { to: '/dashboard/interview', title: 'Interview Preparation', meta: 'Metode STAR & tips interview' },
    { to: '/dashboard/interview/questions', title: INTERVIEW_QUESTIONS[0].question, meta: `${categoryLabel(INTERVIEW_QUESTIONS[0].category)} · contoh jawaban` },
    { to: '/dashboard/checklist', title: 'Career Checklist', meta: `${checkedCount} dari ${allChecklist.length} selesai` },
  ];

  return (
    <>
      <p className="text-[15px] font-medium text-ew-muted">Berkas Lengkap Career</p>
      <PageTitle title={`Semangat, ${member.firstName} 🚀`} subtitle="Yuk lanjut. Sedikit-sedikit, lama-lama siap kerja!" />

      <section className="grid gap-4 rounded-3xl bg-ew-navy p-6 text-white sm:p-7 md:grid-cols-[1fr_320px]">
        <div>
          <p className="text-[15px] text-white/85">Progress Career Preparation</p>
          <p className="mt-1 text-4xl font-extrabold text-ew-yellow">{pct}%</p>
        </div>
        <p className="text-[15px] leading-relaxed text-white/70">
          Dihitung dari pertanyaan interview yang udah dipelajari dan career checklist yang udah dicentang.
        </p>
        <ProgressBar value={pct} dark className="md:col-span-2" />
      </section>

      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(([Icon, value, label]) => (
          <Card key={label} className="p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ew-bg text-ew-ink"><Icon className="h-5 w-5" /></span>
            <p className="mt-4 text-2xl font-extrabold text-ew-ink">{value}</p>
            <p className="text-[15px] text-ew-muted">{label}</p>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.9fr_1fr]">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ew-ink">Continue Your Preparation</h2>
            <a {...linkProps('/dashboard/interview/questions')} className="inline-flex shrink-0 items-center text-[15px] font-semibold text-ew-ink hover:underline">Semua pertanyaan</a>
          </div>
          <ul className="mt-3 divide-y divide-ew-line">
            {continueItems.map((c) => (
              <li key={c.to + c.title}>
                <a {...linkProps(c.to)} className="group flex items-center gap-4 py-3.5">
                  <PlayCircle className="h-7 w-7 shrink-0 text-ew-navy" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ew-ink">{c.title}</span>
                    <span className="text-xs text-ew-muted">{c.meta}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-ew-muted group-hover:translate-x-0.5" />
                </a>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ew-ink">Jadwal Interview</h2>
            <a {...linkProps('/dashboard/tracker')} className="inline-flex shrink-0 items-center text-[15px] font-semibold text-ew-ink hover:underline">Tracker</a>
          </div>
          <div className="mt-4 space-y-3">
            {interviews.length === 0 && <p className="text-sm text-ew-muted">Belum ada jadwal interview.</p>}
            {interviews.map((a) => (
              <div key={a.id} className="rounded-xl bg-ew-bg p-3.5">
                <p className="font-semibold text-ew-ink">{a.company}</p>
                <p className="text-sm text-ew-muted">{a.position}</p>
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                  <CalendarClock className="h-3.5 w-3.5" /> {formatDateTime(a.interviewAt)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card className="p-6">
          <h2 className="text-lg font-bold text-ew-ink">Status Lamaran</h2>
          <ul className="mt-4 space-y-2.5">
            {APPLICATION_STATUSES.map((s) => (
              <li key={s} className="flex justify-between text-[15px]">
                <span className="text-ew-muted">{s}</span>
                <span className="font-semibold text-ew-ink">{applications.filter((a) => a.status === s).length}</span>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-bold text-ew-ink">Career Checklist</h2>
          <p className="mt-4 text-3xl font-extrabold text-ew-ink">
            {checkedCount}<span className="text-lg font-medium text-ew-muted">/{allChecklist.length}</span>
          </p>
          <ProgressBar value={(checkedCount / allChecklist.length) * 100} className="mt-3" />
          <a {...linkProps('/dashboard/checklist')} className="mt-5 inline-flex items-center gap-1.5 font-semibold text-ew-ink hover:underline">
            Lanjutkan checklist <ArrowRight className="h-4 w-4" />
          </a>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-bold text-ew-ink">Aktivitas Terakhir</h2>
          <ul className="mt-4 space-y-3">
            {activities.map((a) => (
              <li key={a.id} className="flex gap-3">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-ew-muted" />
                <span>
                  <span className="block text-[15px] text-ew-ink">{a.text}</span>
                  <span className="text-xs text-ew-muted">{a.time}</span>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */

function FilterPills({ options, value, onChange }) {
  return (
    <div className="mb-6 flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
          className={`rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${
            value === o.id ? 'bg-ew-navy font-semibold text-white' : 'border border-ew-line bg-white text-ew-ink hover:bg-ew-bg'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ChecklistCard({ group }) {
  const { progress, setProgress } = useMember();
  const done = group.items.filter((i) => progress.checked.includes(i.id)).length;
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-ew-ink">{group.title}</h3>
        <span className="text-sm text-ew-muted">{done}/{group.items.length}</span>
      </div>
      <ul className="mt-4 space-y-3">
        {group.items.map((item) => {
          const checked = progress.checked.includes(item.id);
          return (
            <li key={item.id}>
              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => setProgress((p) => ({ ...p, checked: toggleIn(p.checked, item.id) }))}
                  className="h-5 w-5 shrink-0 cursor-pointer rounded-md border-ew-line accent-ew-navy"
                />
                <span className={`text-[15px] ${checked ? 'text-ew-muted line-through' : 'text-ew-ink'}`}>{item.label}</span>
              </label>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export function InterviewPage() {
  const { progress, navigate,questions: INTERVIEW_QUESTIONS } = useMember();
  const learned = progress.learnedQuestions.length;
  const total = INTERVIEW_QUESTIONS.length;
  return (
    <>
      <PageTitle
        title="Interview Preparation"
        subtitle="Latihan interview di sini: pelajari pertanyaannya, intip contoh jawaban, dan kuasai STAR Method."
        action={
          <YellowButton onClick={() => navigate('/dashboard/interview/questions')}>
            Yuk Latihan <ArrowRight className="h-4 w-4" />
          </YellowButton>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_2.1fr]">
        <Card className="p-6">
          <MessageSquareText className="h-7 w-7 text-ew-ink" />
          <p className="mt-6 text-[15px] text-ew-muted">Pertanyaan dipelajari</p>
          <p className="text-3xl font-extrabold text-ew-ink">
            {learned}<span className="text-lg font-medium text-ew-muted">/{total}</span>
          </p>
          <ProgressBar value={(learned / total) * 100} className="mt-3" />
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-bold text-ew-ink">Kategori Pertanyaan</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {QUESTION_CATEGORIES.map((c) => (
              <a key={c.id} {...linkProps(`/dashboard/interview/questions?cat=${c.id}`)} className="group flex items-center justify-between rounded-xl border border-ew-line px-4 py-3.5 hover:bg-ew-bg">
                <span>
                  <span className="block font-semibold text-ew-ink">{c.label}</span>
                  <span className="text-sm text-ew-muted">{INTERVIEW_QUESTIONS.filter((x) => x.category === c.id).length} pertanyaan</span>
                </span>
                <ArrowRight className="h-4 w-4 text-ew-muted group-hover:translate-x-0.5" />
              </a>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-5 p-6">
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-ew-ink"><Target className="h-5 w-5" /> STAR Method Guide</h2>
        <p className="mt-1 text-[15px] text-ew-muted">
          Rumus simpel buat jawab pertanyaan berbasis pengalaman, misalnya "Ceritain pengalamanmu waktu menghadapi konflik".
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STAR_STEPS.map((s) => (
            <div key={s.letter} className="rounded-xl bg-ew-bg p-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-ew-navy text-lg font-extrabold text-ew-yellow">{s.letter}</span>
              <p className="mt-3 text-lg font-bold text-ew-ink">{s.title}</p>
              <p className="mt-1 text-[15px] text-ew-muted">{s.text}</p>
            </div>
          ))}
        </div>
        <a {...linkProps('/dashboard/materials/star-method')} className="mt-5 inline-flex items-center gap-2 font-semibold text-ew-ink hover:underline">
          <BookOpen className="h-4 w-4" /> Baca panduan lengkap dan contoh STAR
        </a>
      </Card>

      <Card className="mt-5 p-6">
        <h2 className="flex items-center gap-2.5 text-lg font-bold text-ew-ink"><Lightbulb className="h-5 w-5 text-ew-yellow" /> Tips Menjawab Pertanyaan</h2>
        <ul className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
          {INTERVIEW_TIPS.map((t) => (
            <li key={t} className="flex gap-3 text-[15px] text-ew-ink"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> {t}</li>
          ))}
        </ul>
      </Card>

      <h2 className="mb-4 mt-8 text-lg font-bold text-ew-ink">Checklist Persiapan Interview</h2>
      <div className="grid gap-5 lg:grid-cols-2">
        {CHECKLIST_GROUPS.filter((g) => g.id === 'sebelum' || g.id === 'sesudah').map((g) => (
          <ChecklistCard key={g.id} group={g} />
        ))}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */

export function QuestionsPage({ initialCategory }) {
 const {questions:INTERVIEW_QUESTIONS}=useMember()
  const { progress, setProgress } = useMember();
  const [category, setCategory] = useState(initialCategory || 'all');
  const [query, setQuery] = useState('');
  const [onlyUnlearned, setOnlyUnlearned] = useState(false);
  const [openId, setOpenId] = useState(INTERVIEW_QUESTIONS[0].id);

  const list = INTERVIEW_QUESTIONS.filter(
    (x) =>
      (category === 'all' || x.category === category) &&
      (!onlyUnlearned || !progress.learnedQuestions.includes(x.id)) &&
      x.question.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <>
      <PageTitle title="Interview Questions" subtitle="Pertanyaan interview lengkap sama contoh jawaban dan tipsnya. Centang yang udah kamu kuasai." />
      <FilterPills options={[{ id: 'all', label: 'Semua' }, ...QUESTION_CATEGORIES]} value={category} onChange={setCategory} />
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Cari pertanyaan</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ew-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari pertanyaan..."
            className="w-full rounded-xl border border-ew-line bg-white py-3 pl-10 pr-4 text-[15px] outline-none focus:border-ew-navy"
          />
        </label>
        <label className="flex items-center gap-2 text-[15px] text-ew-muted">
          <input type="checkbox" checked={onlyUnlearned} onChange={(e) => setOnlyUnlearned(e.target.checked)} className="h-4 w-4 accent-ew-navy" />
          Tampilkan yang belum dipelajari aja
        </label>
        <span className="font-bold text-ew-ink">{progress.learnedQuestions.length}/{INTERVIEW_QUESTIONS.length} dipelajari</span>
      </div>

      <div className="space-y-3">
        {list.length === 0 && <p className="py-10 text-center text-ew-muted">Nggak ada pertanyaan yang cocok.</p>}
        {list.map((x) => {
          const learned = progress.learnedQuestions.includes(x.id);
          const open = openId === x.id;
          return (
            <div key={x.id} className={`overflow-hidden rounded-2xl border bg-white ${learned ? 'border-emerald-200' : 'border-ew-line'}`}>
              <div className="flex items-start gap-4 px-5 py-4">
                <button
                  type="button"
                  aria-label={learned ? 'Tandai belum dipelajari' : 'Tandai sudah dipelajari'}
                  aria-pressed={learned}
                  onClick={() => setProgress((p) => ({ ...p, learnedQuestions: toggleIn(p.learnedQuestions, x.id) }))}
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${learned ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-ew-line'}`}
                >
                  {learned && <CheckCircle2 className="h-4 w-4" />}
                </button>
                <button type="button" onClick={() => setOpenId(open ? null : x.id)} aria-expanded={open} className="flex flex-1 items-start justify-between gap-4 text-left">
                  <span>
                    <span className="block text-sm text-ew-muted">#{x.id} · {categoryLabel(x.category)}</span>
                    <span className="mt-0.5 block text-lg font-semibold text-ew-ink">{x.question}</span>
                  </span>
                  <ChevronDown className={`mt-2 h-5 w-5 shrink-0 text-ew-ink transition-transform ${open ? 'rotate-180' : ''}`} />
                </button>
              </div>
              {open && (
                <div className="border-t border-ew-line bg-ew-bg/60 px-5 py-5 sm:pl-14">
                  <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-ew-ink"><MessageSquareText className="h-4 w-4" /> Contoh Jawaban</p>
                  <p className="mt-2 leading-relaxed text-ew-ink">{x.answer}</p>
                  <div className="mt-4 rounded-xl bg-amber-50 p-4">
                    <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-amber-700"><Lightbulb className="h-4 w-4" /> Tips</p>
                    <p className="mt-1 text-ew-ink">{x.tip}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */

const EMPTY_APP = { company: '', position: '', appliedAt: '', source: '', status: 'Applied', interviewAt: '', notes: '' };

function ApplicationModal({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial || EMPTY_APP);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const field = 'mt-1.5 w-full rounded-xl border border-ew-line px-3.5 py-2.5 text-[15px] outline-none focus:border-ew-navy';
  return (
    <div role="dialog" aria-modal="true" aria-label="Form lamaran" className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ew-ink/60" onClick={onClose} />
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form);
        }}
        className="animate-fade-slide relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-ew-ink">{initial ? 'Edit Lamaran' : 'Tambah Lamaran'}</h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="rounded-lg p-1.5 hover:bg-ew-bg"><X className="h-5 w-5" /></button>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-ew-ink">Perusahaan<input required value={form.company} onChange={set('company')} className={field} /></label>
          <label className="text-sm font-semibold text-ew-ink">Posisi<input required value={form.position} onChange={set('position')} className={field} /></label>
          <label className="text-sm font-semibold text-ew-ink">Tanggal apply<input type="date" required value={form.appliedAt} onChange={set('appliedAt')} className={field} /></label>
          <label className="text-sm font-semibold text-ew-ink">Sumber<input value={form.source} onChange={set('source')} placeholder="LinkedIn, JobStreet..." className={field} /></label>
          <label className="text-sm font-semibold text-ew-ink">Status
            <select value={form.status} onChange={set('status')} className={field}>
              {APPLICATION_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold text-ew-ink">Jadwal interview<input type="datetime-local" value={form.interviewAt} onChange={set('interviewAt')} className={field} /></label>
          <label className="text-sm font-semibold text-ew-ink sm:col-span-2">Catatan<textarea rows={3} value={form.notes} onChange={set('notes')} className={field} /></label>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-xl border border-ew-line px-5 py-2.5 font-semibold text-ew-ink hover:bg-ew-bg">Batal</button>
          <button type="submit" className="rounded-xl bg-ew-navy px-5 py-2.5 font-semibold text-white hover:bg-ew-navy-deep">Simpan</button>
        </div>
      </form>
    </div>
  );
}

export function TrackerPage() {
  const { applications, setApplications } = useMember();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [editing, setEditing] = useState(null); // null | 'new' | application
  const [deleting, setDeleting] = useState(null);

  const counts = useMemo(() => {
    const c = Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, 0]));
    applications.forEach((a) => { c[a.status] += 1; });
    return c;
  }, [applications]);
  const responseRate = applications.length
    ? Math.round(((counts.Interview + counts.Accepted) / applications.length) * 100)
    : 0;

  const q = query.trim().toLowerCase();
  const rows = applications
    .filter((a) => status === 'all' || a.status === status)
    .filter((a) => !q || `${a.company} ${a.position} ${a.source}`.toLowerCase().includes(q))
    .sort((a, b) => b.appliedAt.localeCompare(a.appliedAt));

  const save = (form) => {
    if (editing === 'new') {
      setApplications((list) => [...list, { ...form, id: `a${Date.now()}` }]);
    } else {
      setApplications((list) => list.map((a) => (a.id === editing.id ? { ...form, id: a.id } : a)));
    }
    setEditing(null);
  };

  return (
    <>
      <PageTitle
        title="Job Application Tracker"
        subtitle="Semua lamaran kerjamu, kecatat rapi di satu tempat."
        action={<YellowButton onClick={() => setEditing('new')}><Plus className="h-4 w-4" /> Tambah Lamaran</YellowButton>}
      />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {[['Total', applications.length], ...APPLICATION_STATUSES.map((s) => [s, counts[s]]), ['Response rate', `${responseRate}%`]].map(([label, v]) => (
          <Card key={label} className="p-4">
            <p className="text-sm text-ew-muted">{label}</p>
            <p className="mt-1 text-2xl font-extrabold text-ew-ink">{v}</p>
          </Card>
        ))}
      </div>

      <div className="my-5 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Cari lamaran</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ew-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari perusahaan, posisi, atau sumber..."
            className="w-full rounded-xl border border-ew-line bg-white py-3 pl-10 pr-4 text-[15px] outline-none focus:border-ew-navy" />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter status"
          className="rounded-xl border border-ew-line bg-white px-4 py-3 text-[15px] sm:w-52">
          <option value="all">Semua status</option>
          {APPLICATION_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* A phone shows each application as a block, because the table needs 900px. */}
      <ul className="space-y-3 lg:hidden">
        {rows.map((a) => (
          <li key={a.id} className="rounded-2xl border border-ew-line bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="break-words font-semibold text-ew-ink">{a.company}</p>
                <p className="break-words text-sm text-ew-muted">{a.position}</p>
              </div>
              <span className="shrink-0"><Tag tone={STATUS_TONE[a.status]}>{a.status}</Tag></span>
            </div>
            <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
              {[
                ['Tgl apply', formatDate(a.appliedAt)],
                ['Sumber', a.source],
                ['Interview', a.interviewAt && formatDateTime(a.interviewAt)],
                ['Catatan', a.notes],
              ].filter(([, value]) => value).map(([label, value]) => (
                <Fragment key={label}>
                  <dt className="text-ew-muted">{label}</dt>
                  <dd className="break-words text-ew-ink">{value}</dd>
                </Fragment>
              ))}
            </dl>
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => setEditing(a)} aria-label={`Edit ${a.company}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-ew-line text-sm font-semibold"><Pencil className="h-4 w-4" /> Edit</button>
              <button type="button" onClick={() => setDeleting(a)} aria-label={`Hapus ${a.company}`} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-ew-line text-sm font-semibold text-rose-700"><Trash2 className="h-4 w-4" /> Hapus</button>
            </div>
          </li>
        ))}
        {rows.length === 0 && (
          <li className="rounded-2xl border border-ew-line bg-white px-4 py-10 text-center text-ew-muted">Belum ada lamaran yang cocok.</li>
        )}
      </ul>
      <Card className="relative hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[900px] text-left text-[15px]">
          <thead className="bg-ew-bg text-xs font-semibold uppercase tracking-wide text-ew-muted">
            <tr>
              <th className="px-4 py-3.5">Perusahaan & Posisi</th>
              <th className="px-4 py-3.5">Tgl Apply</th>
              <th className="px-4 py-3.5">Sumber</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Interview</th>
              <th className="px-4 py-3.5">Catatan</th>
              <th className="px-4 py-3.5"><span className="sr-only">Aksi</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ew-line">
            {rows.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-ew-ink">{a.company}</p>
                  <p className="text-sm text-ew-muted">{a.position}</p>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-ew-ink">{formatDate(a.appliedAt)}</td>
                <td className="px-4 py-3 text-ew-ink">{a.source || '-'}</td>
                <td className="px-4 py-3"><Tag tone={STATUS_TONE[a.status]}>{a.status}</Tag></td>
                <td className="whitespace-nowrap px-4 py-3 text-ew-ink">{formatDateTime(a.interviewAt)}</td>
                <td className="max-w-[200px] truncate px-4 py-3 text-ew-muted">{a.notes || '-'}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right">
                  <button type="button" onClick={() => setEditing(a)} aria-label={`Edit ${a.company}`} className="rounded-lg p-2 text-ew-muted hover:bg-ew-bg hover:text-ew-ink"><Pencil className="h-4 w-4" /></button>
                  <button type="button" onClick={() => setDeleting(a)} aria-label={`Hapus ${a.company}`} className="rounded-lg p-2 text-ew-muted hover:bg-rose-50 hover:text-rose-600"><Trash2 className="h-4 w-4" /></button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-10 text-center text-ew-muted">Belum ada lamaran yang cocok.</td></tr>
            )}
          </tbody>
        </table>
      </Card>

      {editing && (
        <ApplicationModal initial={editing === 'new' ? null : editing} onSave={save} onClose={() => setEditing(null)} />
      )}
      {deleting && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ew-ink/60" onClick={() => setDeleting(null)} />
          <div className="animate-fade-slide relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <p className="text-lg font-bold text-ew-ink">Hapus lamaran ini?</p>
            <p className="mt-1 text-ew-muted">{deleting.position} di {deleting.company} bakal dihapus dari tracker.</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setDeleting(null)} className="rounded-xl border border-ew-line px-4 py-2.5 font-semibold">Batal</button>
              <button
                type="button"
                onClick={() => { setApplications((list) => list.filter((x) => x.id !== deleting.id)); setDeleting(null); }}
                className="rounded-xl bg-rose-600 px-4 py-2.5 font-semibold text-white hover:bg-rose-700"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */

export function ChecklistPage() {
  const { progress } = useMember();
  const all = checklistItems();
  const done = all.filter((i) => progress.checked.includes(i.id)).length;
  const pct = Math.round((done / all.length) * 100);
  return (
    <>
      <PageTitle title="Career Checklist" subtitle="Centang satu-satu, progress-nya otomatis kesimpan di akunmu." />
      <section className="rounded-2xl bg-ew-navy p-5 text-white">
        <div className="mb-3 flex justify-between gap-3 font-semibold">
          <span>Career Preparation Checklist</span>
          <span className="shrink-0 whitespace-nowrap text-ew-yellow">{done}/{all.length} · {pct}%</span>
        </div>
        <ProgressBar value={pct} dark />
      </section>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {CHECKLIST_GROUPS.map((g) => <ChecklistCard key={g.id} group={g} />)}
      </div>
    </>
  );
}
