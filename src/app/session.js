import {track} from './pending';
import { notify } from './popup';
import { createClient } from '@supabase/supabase-js';
let client;
export function auth() {
  return (client ??= fetch('/api/config').then(async (res) => {
    if (!res.ok) throw Error('Login belum tersedia.');
    const { url, anon } = await res.json();
    return createClient(url, anon, { auth: { flowType: 'pkce', detectSessionInUrl: false } }).auth;
  }));
}
export async function login(buy) {
  sessionStorage.setItem('buy', buy || '');
  const { error } = await (
    await auth()
  ).signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/auth/callback' } });
  if (error) throw error;
}
export async function logout() {
  const { error } = await (await auth()).signOut({ scope: 'local' });
  if (error) {
    notify({ title: 'Belum berhasil keluar', text: 'Periksa koneksi internetmu, lalu coba lagi.' });
    return;
  }
  location.replace('/');
}
let exchange;
export function callback() {
  return (exchange ??= (async () => {
    const code = new URLSearchParams(location.search).get('code');
    if (!code) throw Error('Login Google dibatalkan.');
    const { error } = await (await auth()).exchangeCodeForSession(code);
    if (error) throw Error('Sesi login kedaluwarsa. Coba lagi.');
    history.replaceState({}, '', '/auth/callback');
    await api('/login', 'POST');
    const buy = sessionStorage.getItem('buy');
    sessionStorage.removeItem('buy');
    location.replace('/dashboard' + (buy ? '?buy=' + encodeURIComponent(buy) : ''));
  })());
}
export function api(path, method = 'GET', data) {
  return track(()=>request(path,method,data));
}
async function request(path,method,data) {
  const {
    data: { session },
  } = await (await auth()).getSession();
  if (!session) throw Error('Silakan masuk kembali.');
  const headers = { Authorization: 'Bearer ' + session.access_token };
  const file = data instanceof Blob;
  if (data) headers['Content-Type'] = file ? data.type || 'application/pdf' : 'application/json';
  const res = await fetch('/api' + path, { method, headers, body: file ? data : JSON.stringify(data) });
  if (!res.ok) {
    const message = (await res.json().catch(() => null))?.error;
    throw Error(message || 'Permintaan gagal. Coba lagi.');
  }
  return ['application/pdf', 'application/octet-stream'].includes(res.headers.get('content-type')?.split(';')[0]) ? res.blob() : res.json();
}
