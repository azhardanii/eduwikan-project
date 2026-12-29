import { useEffect, useRef, useMemo, useState } from 'react';
import { Menu } from 'lucide-react';
import { linkProps, navigate } from '../../router';
import { api } from '../session';
import { CAREER_TOOLS_ID } from '../../data/catalog';
import { Toast, useToast } from '../shared';
import { unlockedAccess } from '../catalogStore';
import { MemberContext } from './memberStore';
import { MemberSidebar } from './MemberSidebar';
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
  const refresh = async () => setData(await api('/member'));
  useEffect(() => {
    const pending = orders.find((o) => o.status === 'pending');
    if (!pending) return;
    const timer = setInterval(async () => {
      if (document.hidden) return;
      try {
        await api('/orders/' + pending.id + '/check', 'POST');
        await refresh();
      } catch {
        clearInterval(timer);
      }
    }, 20000);
    return () => clearInterval(timer);
  }, [orders]);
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
  const careerLocked = career && !unlocked.has(CAREER_TOOLS_ID);
  const careerProduct = products.find((p) => p.accessIds.includes(CAREER_TOOLS_ID));

  return (
    <MemberContext.Provider value={ctx}>
      <div className="flex min-h-screen bg-ew-bg font-sans text-ew-ink">
        <MemberSidebar
          activeTo={active}
          showAdminLink={member.role === 'ADMIN'}
          onLogout={onLogout}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ew-line bg-white px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu"
              className="rounded-lg p-2 lg:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
            <p className="hidden text-[15px] text-ew-muted lg:block">
              Upgrade Your Skills, Upgrade Your Career.
            </p>
            <a {...linkProps('/dashboard/account')} className="flex items-center gap-3">
              <span className="hidden text-right sm:block">
                <span className="block text-[15px] font-semibold leading-tight text-ew-ink">
                  {member.name}
                </span>
                <span className="text-xs text-ew-muted">
                  {owned.length} dari {products.length} produk
                </span>
              </span>
              <Avatar member={member} />
            </a>
          </header>
          <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-7 sm:px-8 sm:py-8">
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
              page
            )}
          </main>
        </div>
      </div>
      {billingProduct && <BillingModal product={billingProduct} onClose={() => setBillingProduct(null)} />}
      <Toast message={toast} />
    </MemberContext.Provider>
  );
}
