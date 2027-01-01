import { homePage } from './domains';
import { rememberReferral } from './referral';
import { useEffect, useState, lazy, Suspense } from 'react';
import { NetworkProgress, PageLoading } from './app/Loading'
import { PopupHost } from './app/popup';
import './app/fonts/font.css'
import './app/dashboard.css'
import { V1Page } from './variants/v1/V1Page';
import { ProductPage } from './variants/v1/ProductPage';

import { LoginPage } from './components/LoginPage';
const V2Page = lazy(() => import('./variants/v2/V2Page').then((m) => ({ default: m.V2Page })));
const V3Page = lazy(() => import('./variants/v3/V3Page').then((m) => ({ default: m.V3Page })));
const MemberApp = lazy(() => import('./app/member/MemberApp').then((m) => ({ default: m.MemberApp })));
const AdminApp = lazy(() => import('./app/admin/AdminApp').then((m) => ({ default: m.AdminApp })));
import { navigate, useLocation } from './router';
import { api, auth, callback, login, logout } from './app/session';

function Protected({ path, search, area }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [step, setStep] = useState(area === 'callback' ? 'Menghubungkan akun Google…' : 'Memuat sesi…');
  const buy = new URLSearchParams(search).get('buy');
  useEffect(() => {
    let gone = false,
      subscription;
    const start = async () => {
      if (area === 'callback') return callback();
      const client = await auth();
      const {
        data: { session },
      } = await client.getSession();
      if (gone) return;
      if (!session) {
        if (area === 'login') setData({});
        else navigate('/login' + (buy ? '?buy=' + encodeURIComponent(buy) : ''), { replace: true });
        return;
      }
      subscription = client.onAuthStateChange((event, next) => {
        if (event === 'SIGNED_OUT' || (next && next.user.id !== session.user.id)) location.replace('/login');
      }).data.subscription;
      if (area === 'login') {
        navigate('/dashboard' + search, { replace: true });
        return;
      }
      const order = new URLSearchParams(search).get('order');
      if (order && /^[a-f0-9-]{36}$/.test(order)) {
        setStep('Memeriksa pembayaran…');
        await api('/orders/' + order + '/check', 'POST').catch(() => {});
      }
      if (gone) return;
      setStep(area === 'admin' ? 'Memuat data admin…' : 'Memuat materi dan progres…');
      const result = await api('/' + area);
      if (!gone) setData(result);
    };
    start().catch((e) => {
      if (!gone) setError(e.message);
    });
    return () => {
      gone = true;
      subscription?.unsubscribe();
    };
  }, [area]);
  if (error)
    return (
      <main className="mx-auto max-w-lg p-10 text-ew-navy">
        <p role="alert">{error}</p>
        <a href="/" className="underline">
          Beranda
        </a>{' '}
        · <button onClick={logout}>Keluar dan coba lagi</button>
      </main>
    );
  if (!data)
    return <PageLoading>{step}</PageLoading>;
  if (area === 'login')
    return (
      <LoginPage
        buyProductId={buy}
        onLoginSuccess={() => login(buy)}
        onBackHome={() => navigate('/')}
        onSeeProducts={() => navigate('/#produk')}
      />
    );
  const Page = area === 'admin' ? AdminApp : MemberApp;
  return (
    <Suspense fallback={<PageLoading>Membuka dashboard…</PageLoading>}>
      <NetworkProgress/>
      <Page path={path} search={search} data={data} setData={setData} onLogout={logout} />
    </Suspense>
  );
}
export default function App() {
  const { path, search } = useLocation();
  const [showIntro] = useState(() => path === '/');
  const params = new URLSearchParams(search);
  useEffect(() => {
    rememberReferral(params);
  }, [search]);
  const area =
    path === '/auth/callback'
      ? 'callback'
      : path === '/login'
        ? 'login'
        : /^\/admin(\/|$)/.test(path)
          ? 'admin'
          : /^\/dashboard(\/|$)/.test(path)
            ? 'member'
            : null;
  if (area)
    return (
      <>
        <Protected key={area} area={area} path={path} search={search} />
        <PopupHost />
      </>
    );
  const onOpenLogin = () => navigate('/login');
  if (/^\/[\w-]+$/.test(path)) return <ProductPage key={path} slug={path.slice(1)} onOpenLogin={onOpenLogin} />;
  const variant = params.get('v') || homePage();
  if (['2', 'v2'].includes(variant))
    return (
      <Suspense fallback={null}>
        <V2Page onOpenLogin={onOpenLogin} />
      </Suspense>
    );
  if (['3', 'v3'].includes(variant))
    return (
      <Suspense fallback={null}>
        <V3Page onOpenLogin={onOpenLogin} showIntro={showIntro} />
      </Suspense>
    );
  return <V1Page onOpenLogin={onOpenLogin} />;
}
