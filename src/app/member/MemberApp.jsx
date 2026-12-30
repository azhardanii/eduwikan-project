import { useEffect, useRef, useMemo, useState } from 'react';
import { Certificates } from './Quiz';
import { Menu } from 'lucide-react';
import { linkProps, navigate } from '../../router';
import { api } from '../session';
import { MaterialSearch } from './MaterialSearch';
import { Toast, useToast } from '../shared';
import { unlockedAccess } from '../catalogStore';
import { MemberContext } from './memberStore';
import { MemberSidebar } from './MemberSidebar';
import { OpenSidebar, useSidebar } from '../sidebarToggle';
import { BerandaPage, KelasInteraktifPage, ProdukPage } from './HomePages';
import { AccessViewerPage, NotFound, ProductDetailPage } from './AccessPages';
import { CareerSummaryPage, ChecklistPage, InterviewPage, QuestionsPage, TrackerPage } from './CareerPages';
import { AccountPage, Avatar } from './AccountPage';
import { AffiliatePage } from './AffiliatePage';
import { BillingModal } from './BillingModal';
import { LockedBanner, LockedPanel } from './ui';

/** Resolve "/dashboard/..." into a page + the sidebar item to highlight. */
function resolve(segments, search) {
  const [, a, b] = segments; // segments[0] === 'dashboard'
  const params = new URLSearchParams(search);
  if (!a) return { page: <BerandaPage />, active: '/dashboard' };
  if (a === 'sertifikat') return { page: <Certificates />, active: '/dashboard/sertifikat' };
  if (a === 'produk') return { page: <ProdukPage />, active: '/dashboard/produk' };
  if (a === 'kelas-interaktif')
    return { page: <KelasInteraktifPage />, active: '/dashboard/kelas-interaktif' };
  if (a === 'p' && b)
    return { page: <ProductDetailPage key={b} productId={b} />, active: `/dashboard/p/${b}` };
  if (a === 'akses' && b)
    return { page: <AccessViewerPage key={b} accessId={b} />, active: `/dashboard/akses/${b}` };
  if (a === 'career') return { page: <CareerSummaryPage />, active: '/dashboard/career', career: true };
  if (a === 'interview' && b === 'questions') {
    return {
      page: <QuestionsPage key={search} initialCategory={params.get('cat')} />,
      active: '/dashboard/interview/questions',
      career: true,
    };
  }
  if (a === 'interview') return { page: <InterviewPage />, active: '/dashboard/interview', career: true };
  if (a === 'tracker') return { page: <TrackerPage />, active: '/dashboard/tracker', career: true };
  if (a === 'checklist') return { page: <ChecklistPage />, active: '/dashboard/checklist', career: true };
  if (a === 'affiliate') return { page: <AffiliatePage />, active: '/dashboard/affiliate' };
  if (a === 'account') return { page: <AccountPage />, active: '/dashboard/account' };
  return { page: <NotFound />, active: '' };
}

export function MemberApp({ path, search, onLogout, data, setData }) {
  const { member: memberData, products, owned, orders, access } = data;
  const [state, setState] = useState({
    progress: { watchedVideos: [], usedFiles: [], learnedQuestions: [], checked: [] },
    applications: [],
    ...data.state,
  });
  const { progress, applications } = state;
  const queue = useRef(Promise.resolve());
  const latest = useRef(state);
  const persist = (field, fn) => {
    const next = { ...latest.current, [field]: fn(latest.current[field]) };
    latest.current = next;
    setState(next);
    queue.current = queue.current
      .then(() => api('/member', 'PATCH', { state: next }))
      .catch(() => showToast('Perubahan belum tersimpan. Periksa koneksi.'));
  };
  const setProgress = (fn) => persist('progress', fn);
  const setApplications = (fn) => persist('applications', fn);
  const [billingProduct, setBillingProduct] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarShown, toggleSidebar] = useSidebar();
  const [toast, showToast] = useToast();

  const member = useMemo(() => {
    const parts = memberData.name.trim().split(/\s+/);
    return {
      ...memberData,
      firstName: parts[0],
      initials: (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase(),
    };
  }, [memberData]);
  const unlocked = unlockedAccess(products, owned);
  const [outlines, setOutlines] = useState({});
  const lessonFiles = access
    .filter((item) => item.type === 'interactive' && unlocked.has(item.id))
    .map((item) => item.id + '/' + item.page?.fileId)
    .join();
  useEffect(() => {
    if (!lessonFiles) return;
    let active = true;
    api('/outlines')
      .then((result) => active && setOutlines(result))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [lessonFiles]);
  const refresh = async () => setData(await api('/member'));
  useEffect(() => {
    const pending = orders.filter((o) => o.status === 'pending');
    const selected = pending.find((o) => o.productId === billingProduct?.id) || pending[0];
    let disposed = false;
    let busy = false;
    async function update() {
      if (document.hidden || busy) return;
      busy = true;
      try {
        if (selected) await api('/orders/' + selected.id + '/check', 'POST').catch(() => {});
        const current = await api('/member');
        if (!disposed) setData(current);
      } catch {
        // Keep the current view and retry on the next refresh.
      } finally {
        busy = false;
      }
    }
    const timer = setInterval(update, selected ? 15000 : 60000);
    window.addEventListener('focus', update);
    return () => {
      disposed = true;
      clearInterval(timer);
      window.removeEventListener('focus', update);
    };
  }, [orders, billingProduct?.id, setData]);
  // Landing "Mulai Sekarang" -> login -> /dashboard?buy=<productId>: open billing right away.
  const buyId = new URLSearchParams(search).get('buy');
  useEffect(() => {
    if (!buyId) return;
    const product = products.find((p) => p.id === buyId);
    navigate(path, { replace: true });
    if (!product) return;
    if (owned.includes(product.id)) {
      showToast(`${product.short} udah kamu punya`);
      navigate(`/dashboard/p/${product.id}`, { replace: true });
    } else {
      setBillingProduct(product);
    }
  }, [buyId]); // eslint-disable-line react-hooks/exhaustive-deps

  const ctx = {
    member,
    owned,
    unlocked,
    outlines,
    products,
    access,
    orders,
    activities: data.activities,
    questions: data.questions,
    affiliate: data.affiliate,
    referrals: data.referrals,
    canPay: data.canPay,
    refresh,
    progress,
    setProgress,
    applications,
    setApplications,
    navigate,
    showToast,
    openBilling: setBillingProduct,
    updateMember: async (patch) => {
      try {
        await api('/member', 'PATCH', patch);
        await refresh();
        showToast('Profil tersimpan');
      } catch (e) {
        showToast(e.message);
      }
    },
  };

  const segments = path.split('/').filter(Boolean);
  const { page, active, career } = resolve(segments, search);
  const fullLesson = segments[1] === 'akses' && unlocked.has(segments[2]) &&
    access.some(item => item.id === segments[2] && item.type === 'interactive');
  const careerItem = access.find((item) => item.type === 'career');
  const careerLocked = career && !unlocked.has(careerItem?.id);
  const careerProduct = products.find((p) => p.accessIds.includes(careerItem?.id));
  const currentProduct = products.find((p) => p.id === billingProduct?.id);
  return (
    <MemberContext.Provider value={ctx}>
      <div className="dashboard flex min-h-screen bg-ew-bg font-sans text-ew-ink">
        <MemberSidebar
          activeTo={career ? '/dashboard/career' : active}
          section={Number(new URLSearchParams(search).get('bagian'))}
          showAdminLink={member.role === 'ADMIN'}
          onLogout={onLogout}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
          shown={sidebarShown}
          onToggle={toggleSidebar}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-[72px] items-center gap-3 border-b border-ew-line bg-white px-3 sm:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu"
              className="rounded-lg p-2 lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            {!sidebarShown && <OpenSidebar onClick={toggleSidebar} />}
            <MaterialSearch />
            <a {...linkProps('/dashboard/account')} className="ml-auto flex shrink-0 items-center gap-3">
              <span className="hidden text-right sm:block">
                <span className="block max-w-[180px] truncate text-sm font-bold leading-tight text-ew-ink">
                  {member.name}
                </span>
                <span className="text-xs text-ew-muted">
                  {member.role === 'ADMIN' ? 'Administrator' : 'Member Eduwikan'}
                </span>
              </span>
              <Avatar member={member} />
            </a>
          </header>
          <main className={fullLesson ? 'h-[calc(100dvh-72px)] w-full bg-white' : 'mx-auto w-full max-w-[1200px] flex-1 px-4 py-7 sm:px-8 sm:py-8'}>
            {careerLocked ? (
              careerProduct ? (
                <>
                  <LockedBanner product={careerProduct} />
                  <LockedPanel product={careerProduct} />
                </>
              ) : (
                <NotFound />
              )
            ) : (
              <>
                {career && (
                  <nav aria-label="Alat karier" className="mb-6 flex flex-wrap gap-2">
                    {[
                      ['/dashboard/career', careerItem?.title],
                      ['/dashboard/interview', 'Persiapan wawancara'],
                      ['/dashboard/interview/questions', 'Latihan soal'],
                      ['/dashboard/tracker', 'Lamaran'],
                      ['/dashboard/checklist', 'Checklist'],
                    ].map(([to, title]) => (
                      <a
                        key={to}
                        {...linkProps(to)}
                        aria-current={to === active ? 'page' : undefined}
                        className={`inline-flex items-center rounded-lg px-3 py-2 text-sm font-semibold ${to === active ? 'bg-ew-navy text-white' : 'border border-ew-line bg-white hover:bg-ew-navy-soft'}`}
                      >
                        {title}
                      </a>
                    ))}
                  </nav>
                )}
                {page}
              </>
            )}
          </main>
        </div>
      </div>
      {currentProduct && (
        <BillingModal
          key={currentProduct.id}
          product={currentProduct}
          onClose={() => setBillingProduct(null)}
        />
      )}
      <Toast message={toast} />
    </MemberContext.Provider>
  );
}
