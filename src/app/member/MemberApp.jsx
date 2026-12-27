import { useMemo, useState } from 'react';
import { Menu } from 'lucide-react';
import { linkProps, navigate } from '../../router';
import {
  APP_PRODUCTS,
  DEMO_MEMBER,
  INITIAL_APPLICATIONS,
  INITIAL_CHECKED,
  INITIAL_LEARNED_QUESTIONS,
  INITIAL_USED_DOCS,
  MODULES,
  productById,
} from '../../data/appData';
import { CheckoutReminderModal } from '../../components/CheckoutReminderModal';
import { Toast, usePersistentState, useToast } from '../shared';
import { ownedProductsFor, useContent, useUsers } from '../contentStore';
import { MemberContext } from './memberStore';
import { MemberSidebar } from './MemberSidebar';
import { BerandaPage, KelasInteraktifPage, ProdukPage } from './HomePages';
import {
  MaterialsListPage,
  ModuleReaderPage,
  NotFound,
  ProductOverviewPage,
  SectionPage,
} from './ProductPages';
import {
  CareerSummaryPage,
  ChecklistPage,
  DocumentsPage,
  InterviewPage,
  QuestionsPage,
  TrackerPage,
} from './CareerPages';
import { AccountPage, Avatar } from './AccountPage';
import { AffiliatePage } from './AffiliatePage';
import { LockedBanner, LockedPanel } from './ui';

const INITIAL_PROGRESS = {
  completedModules: ['excel-1', 'admin-1', 'star-method'],
  watchedVideos: [],
  usedFiles: ['f-latihan', 'f-absensi', 'f-shortcut', 'l-sertifikat'],
  usedDocs: INITIAL_USED_DOCS,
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
  if (a === 'excel' || a === 'accounting') {
    if (!b) return { page: <ProductOverviewPage productId={a} />, active: `/dashboard/${a}` };
    return { page: <SectionPage key={b} productId={a} sectionId={b} />, active: `/dashboard/${a}/${b}` };
  }
  if (a === 'materials') {
    if (!b) return { page: <MaterialsListPage />, active: '/dashboard/career', career: true };
    const mod = MODULES[b];
    const active = mod?.sectionId ? `/dashboard/${mod.productId}/${mod.sectionId}` : '/dashboard/career';
    return { page: <ModuleReaderPage key={b} moduleId={b} />, active, career: mod?.productId === 'career' };
  }
  if (a === 'career') return { page: <CareerSummaryPage />, active: '/dashboard/career', career: true };
  if (a === 'documents') return { page: <DocumentsPage category={b} />, active: '/dashboard/documents', career: true };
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
  const [progress, setProgress] = usePersistentState('progress', INITIAL_PROGRESS);
  const [applications, setApplications] = usePersistentState('applications', INITIAL_APPLICATIONS);
  const [checkoutProduct, setCheckoutProduct] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, showToast] = useToast();
  const [users] = useUsers();
  const { content } = useContent();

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

  const ctx = {
    member,
    owned,
    content,
    progress,
    setProgress,
    applications,
    setApplications,
    navigate,
    showToast,
    openCheckout: setCheckoutProduct,
    updateMember: (patch) => setMemberData((m) => ({ ...m, ...patch })),
  };

  const segments = path.split('/').filter(Boolean);
  const { page, active, career } = resolve(segments, search);
  const careerLocked = career && !owned.includes('career');
  const careerProduct = productById('career');

  return (
    <MemberContext.Provider value={ctx}>
      <div className="flex min-h-screen bg-ew-bg font-sans text-ew-ink">
        <MemberSidebar
          activeTo={active}
          owned={owned}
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
                <span className="text-xs text-ew-muted">{owned.length} dari {APP_PRODUCTS.length} produk</span>
              </span>
              <Avatar member={member} />
            </a>
          </header>
          <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-7 sm:px-8 sm:py-8">
            {careerLocked ? (
              <>
                <LockedBanner product={careerProduct} />
                <LockedPanel product={careerProduct} />
              </>
            ) : (
              page
            )}
          </main>
        </div>
      </div>
      <CheckoutReminderModal product={checkoutProduct} onClose={() => setCheckoutProduct(null)} />
      <Toast message={toast} />
    </MemberContext.Provider>
  );
}

