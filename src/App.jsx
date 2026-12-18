import { useEffect, useState } from 'react';
import { V1Page } from './variants/v1/V1Page';
import { V2Page } from './variants/v2/V2Page';
import { LoginPage } from './components/LoginPage';
import { MemberDashboard } from './components/MemberDashboard';

const BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

function getSubPath() {
  if (typeof window === 'undefined') return '/';
  const pathname = window.location.pathname || '/';
  if (BASE_PATH && pathname.startsWith(BASE_PATH)) {
    return pathname.slice(BASE_PATH.length) || '/';
  }
  return pathname;
}

function getInitialRoute() {
  if (typeof window === 'undefined') return 'home';
  const subPath = getSubPath();
  if (subPath === '/dashboard' || window.location.hash === '#/dashboard') {
    return 'dashboard';
  }
  if (subPath === '/login' || window.location.hash === '#/login') {
    return 'login';
  }
  return 'home';
}

function getInitialVariant() {
  if (typeof window === 'undefined') return 'v1';
  const params = new URLSearchParams(window.location.search);
  const v = params.get('v');
  if (v === '2' || v === 'v2') return 'v2';
  return 'v1';
}

function buildAppUrl(subPath, search = '') {
  const cleanSub = subPath.startsWith('/') ? subPath : `/${subPath}`;
  return `${BASE_PATH}${cleanSub}${search}`;
}

export default function App() {
  const [route, setRoute] = useState(getInitialRoute);
  const [variant, setVariant] = useState(getInitialVariant);
  const [hasSeenIntro, setHasSeenIntro] = useState(
    () => getInitialRoute() !== 'home' || getInitialVariant() !== 'v1'
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(getInitialRoute());
      setVariant(getInitialVariant());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = (target, nextVariant = variant) => {
    if (target === 'login') {
      setHasSeenIntro(true);
      window.history.pushState({}, '', buildAppUrl('/login'));
      setRoute('login');
      window.scrollTo(0, 0);
    } else if (target === 'dashboard') {
      setHasSeenIntro(true);
      window.history.pushState({}, '', buildAppUrl('/dashboard'));
      setRoute('dashboard');
      window.scrollTo(0, 0);
    } else {
      const search = nextVariant === 'v2' ? '?v=2' : '';
      window.history.pushState({}, '', buildAppUrl('/', search));
      setVariant(nextVariant);
      setRoute('home');
      window.scrollTo(0, 0);
    }
  };

  if (route === 'login') {
    return (
      <LoginPage
        onBackHome={() => navigateTo('home', variant)}
        onLoginSuccess={() => navigateTo('dashboard')}
      />
    );
  }

  if (route === 'dashboard') {
    return (
      <MemberDashboard
        onLogout={() => navigateTo('login')}
        onBackHome={() => navigateTo('home', variant)}
      />
    );
  }

  return variant === 'v2' ? (
    <V2Page onOpenLogin={() => navigateTo('login')} />
  ) : (
    <V1Page
      showIntro={!hasSeenIntro}
      onOpenLogin={() => navigateTo('login')}
    />
  );
}
