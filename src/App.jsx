import { useState } from 'react';
import { V1Page } from './variants/v1/V1Page';
import { V2Page } from './variants/v2/V2Page';
import { V3Page } from './variants/v3/V3Page';
import { LoginPage } from './components/LoginPage';
import { MemberApp } from './app/member/MemberApp';
import { AdminApp } from './app/admin/AdminApp';
import { navigate, useLocation } from './router';
import { setLoggedIn } from './app/session';

/**
 * Routes
 *   /            landing (default v1; ?v=2 and ?v=3 for the other variants)
 *   /login       Google-only login (?buy=<productId> continues to the billing popup)
 *   /dashboard/* member area
 *   /admin/*     admin panel
 */
function getVariant(search) {
  const v = new URLSearchParams(search).get('v');
  if (v === '2' || v === 'v2') return 'v2';
  if (v === '3' || v === 'v3') return 'v3';
  return 'v1';
}

export default function App() {
  const { path, search } = useLocation();
  // The old landing page (now v3) keeps its splash intro, only on a direct first visit.
  const [showIntro] = useState(() => path === '/' && getVariant(search) === 'v3');

  const openLogin = () => navigate('/login');
  const logout = () => {
    setLoggedIn(false);
    navigate('/login');
  };

  if (path === '/admin' || path.startsWith('/admin/')) {
    return <AdminApp path={path} onLogout={logout} />;
  }
  if (path === '/dashboard' || path.startsWith('/dashboard/')) {
    return <MemberApp path={path} search={search} onLogout={logout} />;
  }
  if (path === '/login') {
    const buy = new URLSearchParams(search).get('buy');
    return (
      <LoginPage
        buyProductId={buy}
        onBackHome={() => navigate('/')}
        onSeeProducts={() => navigate('/#produk')}
        onLoginSuccess={() => {
          setLoggedIn(true);
          navigate(buy ? `/dashboard?buy=${encodeURIComponent(buy)}` : '/dashboard');
        }}
      />
    );
  }

  const variant = getVariant(search);
  if (variant === 'v2') return <V2Page onOpenLogin={openLogin} />;
  if (variant === 'v3') return <V3Page showIntro={showIntro} onOpenLogin={openLogin} />;
  return <V1Page onOpenLogin={openLogin} />;
}
