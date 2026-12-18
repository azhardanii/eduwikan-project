import { useState } from 'react';
import { Headset, ShieldCheck, User } from 'lucide-react';
import { ADMIN_WHATSAPP_URL, DUMMY_MEMBER } from '../data/memberDummyData';
import { CheckoutReminderModal } from './CheckoutReminderModal';
import {
  DashboardMobileHeader,
  DashboardSidebar,
} from './dashboard/DashboardSidebar';
import { DashboardHomeTab } from './dashboard/DashboardHomeTab';
import { DashboardAccessTab } from './dashboard/DashboardAccessTab';
import { DashboardTransactionsTab } from './dashboard/DashboardTransactionsTab';
import { DashboardAffiliateTab } from './dashboard/DashboardAffiliateTab';
import { AdminAffiliateView } from './dashboard/AdminAffiliateView';

const TAB_TITLES = {
  dashboard: 'Dashboard',
  akses: 'Akses Produk',
  transaksi: 'Transaksi',
  affiliasi: 'Affiliasi',
};

const SAMPLE_OTHER_AFFILIATES = [
  {
    id: 'aff-budi',
    name: 'Budi Sentosa Jaya',
    email: 'budi.sj@gmail.com',
    whatsapp: '081234567890',
    referralCode: 'BUDISJ',
    status: 'approved',
  },
  {
    id: 'aff-sinta',
    name: 'Sinta Maharani',
    email: 'sinta.maharani@gmail.com',
    whatsapp: '081398765432',
    referralCode: 'SINTAM',
    status: 'approved',
  },
];

const RESERVED_REFERRAL_CODES = ['EDUWIKAN', 'ADMIN', 'PROMO'];

export function MemberDashboard({ onLogout, onBackHome }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [checkoutProduct, setCheckoutProduct] = useState(null);

  // Clean role switch between Affiliator Member view and Admin Approval view
  const [affiliateRole, setAffiliateRole] = useState('member'); // 'member' | 'admin'
  const [affiliateApp, setAffiliateApp] = useState({
    status: 'unregistered', // 'unregistered' | 'pending' | 'approved'
    name: DUMMY_MEMBER.name,
    email: DUMMY_MEMBER.email,
    whatsapp: '',
    referralCode: 'RANIK',
    productLinks: {},
  });

  const handleSubmitAffiliate = ({ name, email, whatsapp, referralCode }) => {
    setAffiliateApp({
      status: 'pending',
      name,
      email,
      whatsapp,
      referralCode,
      productLinks: {},
    });
  };

  const handleApproveAffiliate = ({ referralCode, productLinks }) => {
    setAffiliateApp((prev) => ({
      ...prev,
      status: 'approved',
      referralCode,
      productLinks,
    }));
  };

  const handleResetAffiliate = () => {
    setAffiliateApp({
      status: 'unregistered',
      name: DUMMY_MEMBER.name,
      email: DUMMY_MEMBER.email,
      whatsapp: '',
      referralCode: 'RANIK',
      productLinks: {},
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F7FB] text-edu-ink flex">
      <DashboardSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        member={DUMMY_MEMBER}
        onLogout={onLogout}
        onBackHome={onBackHome}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardMobileHeader
          onOpenMobile={() => setMobileOpen(true)}
          title={TAB_TITLES[activeTab]}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8 pb-24">
          {activeTab === 'dashboard' && (
            <DashboardHomeTab
              member={DUMMY_MEMBER}
              onNavigateTab={setActiveTab}
            />
          )}
          {activeTab === 'akses' && (
            <DashboardAccessTab
              member={DUMMY_MEMBER}
              onCheckoutProduct={setCheckoutProduct}
            />
          )}
          {activeTab === 'transaksi' && <DashboardTransactionsTab />}
          {activeTab === 'affiliasi' && (
            <div className="space-y-6">
              {/* Clean Switch Bar separating Member Affiliator vs Admin View */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-edu-ink">
                    {affiliateRole === 'member'
                      ? 'Program Affiliasi Eduwikan'
                      : 'Admin Panel Affiliasi'}
                  </h1>
                  <p className="mt-1 text-xs text-edu-slate sm:text-sm">
                    {affiliateRole === 'member'
                      ? 'Ajak teman belajar skill praktis bersama Eduwikan dan dapatkan komisi dari setiap pembelian.'
                      : 'Kelola pengajuan affiliator, atur kode referral, dan aktifkan tautan produk member.'}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Pilih tampilan affiliasi"
                  className="inline-flex self-start rounded-full border border-edu-ocean/15 bg-white p-1 shadow-sm"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={affiliateRole === 'member'}
                    onClick={() => setAffiliateRole('member')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                      affiliateRole === 'member'
                        ? 'bg-edu-ocean text-white shadow-sm'
                        : 'text-edu-slate hover:text-edu-ink'
                    }`}
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>Halaman Member</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={affiliateRole === 'admin'}
                    onClick={() => setAffiliateRole('admin')}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                      affiliateRole === 'admin'
                        ? 'bg-edu-ocean-deep text-edu-sun shadow-sm'
                        : 'text-edu-slate hover:text-edu-ink'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Halaman Admin</span>
                  </button>
                </div>
              </div>

              {affiliateRole === 'member' ? (
                <DashboardAffiliateTab
                  application={affiliateApp}
                  takenCodes={[
                    ...SAMPLE_OTHER_AFFILIATES.map((a) => a.referralCode),
                    ...RESERVED_REFERRAL_CODES,
                  ]}
                  onSubmitApplication={handleSubmitAffiliate}
                  onSwitchToAdmin={() => setAffiliateRole('admin')}
                />
              ) : (
                <AdminAffiliateView
                  memberApplication={affiliateApp}
                  otherAffiliates={SAMPLE_OTHER_AFFILIATES}
                  onApproveApplication={handleApproveAffiliate}
                  onResetToUnregistered={handleResetAffiliate}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Floating Customer Service WhatsApp Button */}
      <a
        href={ADMIN_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Hubungi Admin via WhatsApp"
        className="group fixed bottom-6 right-6 z-40 inline-flex items-center gap-2.5 rounded-full bg-edu-ocean-deep px-4 py-3 text-white shadow-glow ring-2 ring-edu-sun/80 transition-all duration-300 hover:bg-edu-sun hover:text-edu-ink hover:-translate-y-1"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-edu-sun text-edu-ink transition-colors group-hover:bg-edu-ocean-deep group-hover:text-edu-sun">
          <Headset className="h-4 w-4" />
        </span>
        <span className="hidden pr-1 text-xs font-bold sm:inline">
          Hubungi Admin
        </span>
      </a>

      <CheckoutReminderModal
        product={checkoutProduct}
        onClose={() => setCheckoutProduct(null)}
      />
    </div>
  );
}
