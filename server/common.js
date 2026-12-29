import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
export const db = new PrismaClient();
export const env = process.env;
export const admins = (env.ADMIN_EMAILS || '')
  .toLowerCase()
  .split(',')
  .map((v) => v.trim())
  .filter(Boolean);
export const url = env.VITE_SUPABASE_URL?.replace(/\/$/, '');
export const anon = env.VITE_SUPABASE_ANON_KEY;
export const id = z.string().regex(/^[\w-]{1,100}$/);
export const title = z.string().trim().min(1).max(240);
export const mobile = z.string().regex(/^\+?[0-9]{9,15}$/);
export function check(ok, status = 403, message = 'Akses ditolak') {
  if (!ok) throw Object.assign(new Error(message), { publicStatus: status });
}
export const audit = (tx, actorId, type, text) =>
  tx.activity.create({ data: { actorId, action: type + '|' + text } });
export const admin = (req, res, next) => {
  check(req.user.role === 'ADMIN');
  next();
};
export async function authenticate(req, res, next) {
  const authorization = req.get('authorization');
  check(/^Bearer [^\s]+$/.test(authorization || ''), 401, 'Silakan login kembali');
  check(url && anon, 503, 'Konfigurasi login belum lengkap');
  const response = await fetch(url + '/auth/v1/user', {
    headers: { authorization, apikey: anon },
    signal: AbortSignal.timeout(8000),
  });
  check(response.ok, response.status >= 500 ? 503 : 401, 'Sesi tidak valid');
  const user = await response.json();
  const email = user.email?.trim().toLowerCase();
  const google = user.identities?.find(
    (i) =>
      i.provider === 'google' &&
      i.identity_data?.email_verified === true &&
      i.identity_data.email?.toLowerCase() === email,
  );
  check(user.id && email && user.email_confirmed_at && google, 403, 'Gunakan akun Google terverifikasi');
  const owner = admins.includes(email);
  const select = {
    id: true,
    email: true,
    name: true,
    role: true,
    active: true,
    createdAt: true,
    lastSeen: true,
  };
  let profile = await db.profile.findUnique({ where: { id: user.id }, select });
  if (!profile) {
    const name = google.identity_data.full_name?.trim().slice(0, 120) || email.split('@')[0];
    profile = await db.profile.upsert({
      where: { id: user.id },
      create: { id: user.id, email, name, role: owner ? 'ADMIN' : 'MEMBER' },
      update: {},
      select,
    });
  }
  check(
    profile.active && profile.email === email,
    403,
    'Akun dinonaktifkan atau email berubah. Hubungi Eduwikan.',
  );
  if (!profile.lastSeen || Date.now() - profile.lastSeen > 300000 || (owner && profile.role !== 'ADMIN')) {
    profile = await db.profile.update({
      where: { id: user.id, active: true },
      data: { lastSeen: new Date(), ...(owner && { role: 'ADMIN' }) },
      select,
    });
  }
  req.user = profile;
  req.owner = owner;
  next();
}
