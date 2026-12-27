import { useEffect, useMemo, useState } from 'react';
import { Menu } from 'lucide-react';
import { linkProps, navigate } from '../../router';
import {
  DEMO_MEMBER,
  INITIAL_APPLICATIONS,
  INITIAL_CHECKED,
  INITIAL_LEARNED_QUESTIONS,
} from '../../data/appData';
import { CAREER_TOOLS_ID } from '../../data/catalog';
import { Toast, usePersistentState, useToast } from '../shared';
import { ownedProductsFor, unlockedAccess, useAccess, useOrders, useProducts, useUsers } from '../catalogStore';
import { MemberContext } from './memberStore';
import { MemberSidebar } from './MemberSidebar';
import { BerandaPage, KelasInteraktifPage, ProdukPage } from './HomePages';
import { AccessViewerPage, NotFound, ProductDetailPage } from './AccessPages';
import {
  CareerSummaryPage,
  ChecklistPage,
  InterviewPage,
  QuestionsPage,
  TrackerPage,
} from './CareerPages';
import { AccountPage, Avatar } from './AccountPage';
import { AffiliatePage } from './AffiliatePage';
import { BillingModal } from './BillingModal';
import { LockedBanner, LockedPanel } from './ui';

const INITIAL_PROGRESS = {
  watchedVideos: [],
  usedFiles: [],
  learnedQuestions: INITIAL_LEARNED_QUESTIONS,
  checked: INITIAL_CHECKED,
};

// Demo only: lets reviewers open the admin panel from the member sidebar.
// In production this link must only render for users whose role is 'admin'.
const SHOW_ADMIN_LINK = true;

/** Resolve "/dashboard/..." into a page + the sidebar item to highlight. */
function resolve(segments, search) {
  const [, a, b] = segments; // segments[0] === 'dashboard'
  const params = new URLSearchParams(search);
  if (!a) return { page: <BerandaPage />, active: '/dashboard' };
  if (a === 'produk') return { page: <ProdukPage />, active: '/dashboard/produk' };
  if (a === 'kelas-interaktif') return { page: <KelasInteraktifPage />, active: '/dashboard/kelas-interaktif' };
  if (a === 'p' && b) return { page: <ProductDetailPage key={b} productId={b} />, active: `/dashboard/p/${b}` };
  if (a === 'akses' && b) return { page: <AccessViewerPage key={b} accessId={b} />, active: `/dashboard/akses/${b}` };
  if (a === 'career') return { page: <CareerSummaryPage />, active: '/dashboard/career', career: true };
  if (a === 'interview' && b === 'questions') {
    return { page: <QuestionsPage key={search} initialCategory={params.get('cat')} />, active: '/dashboard/interview/questions', career: true };
  }
  if (a === 'interview') return { page: <InterviewPage />, active: '/dashboard/interview', career: true };
  if (a === 'tracker') return { page: <TrackerPage />, active: '/dashboard/tracker', career: true };
  if (a === 'checklist') return { page: <ChecklistPage />, active: '/dashboard/checklist', career: true };
  if (a === 'affiliate') return { page: <AffiliatePage />, active: '/dashboard/affiliate' };
  if (a === 'account') return { page: <AccountPage />, active: '/dashboard/account' };
  return { page: <NotFound />, active: '' };
}

export function MemberApp({ path, search, onLogout }) {
  const [memberData, setMemberData] = usePersistentState('member', DEMO_MEMBER);
  const [progress, setProgress] = usePersistentState('progress-v2', INITIAL_PROGRESS);
  const [applications, setApplications] = usePersistentState('applications', INITIAL_APPLICATIONS);
  const [users, setUsers] = useUsers();
  const [products] = useProducts();
  const [access] = useAccess();
  const [orders, setOrders] = useOrders();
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
  // Access comes from the admin panel's user list (Pengguna), matched by Gmail.
  const owned = ownedProductsFor(users, member.email);
  const unlocked = unlockedAccess(products, owned);

  /** After a successful payment: open the product for this member (creating
   *  the account row if the Gmail isn't registered yet, like the real webhook). */
  const grantProduct = (productId) => {
    setUsers((list) => {
      const exists = list.some((u) => u.email.toLowerCase() === member.email.toLowerCase());
      if (!exists) {
        return [{ id: `u${Date.now()}`, name: member.name, email: member.email, role: 'member', products: [productId], lastActive: 'Baru saja', active: true, joinedAt: 'Hari ini' }, ...list];
      }
      return list.map((u) => (u.email.toLowerCase() === member.email.toLowerCase() && !u.products.includes(productId)
        ? { ...u, products: [...u.products, productId] }
        : u));
    });
  };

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
    setOrders,
    grantProduct,
    progress,
    setProgress,
    applications,
    setApplications,
    navigate,
    showToast,
    openBilling: setBillingProduct,
    updateMember: (patch) => setMemberData((m) => ({ ...m, ...patch })),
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
          showAdminLink={SHOW_ADMIN_LINK}
          onLogout={onLogout}
          mobileOpen={mobileOpen}
          onClose={() => setMobileOpen(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ew-line bg-white px-4 sm:px-6">
            <button type="button" onClick={() => setMobileOpen(true)} aria-label="Buka menu" className="rounded-lg p-2 lg:hidden">
              <Menu className="h-6 w-6" />
            </button>
            <p className="hidden text-[15px] text-ew-muted lg:block">Upgrade Your Skills, Upgrade Your Career.</p>
            <a {...linkProps('/dashboard/account')} className="flex items-center gap-3">
              <span className="hidden text-right sm:block">
                <span className="block text-[15px] font-semibold leading-tight text-ew-ink">{member.name}</span>
                <span className="text-xs text-ew-muted">{owned.length} dari {products.length} produk</span>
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
              ) : <NotFound />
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
