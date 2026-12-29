import { createClient } from '@supabase/supabase-js';
import { url, env } from './common.js';
if (env.SUPABASE_SERVICE_ROLE_KEY) {
  const bucket = 'eduwikan-private';
  const { storage } = createClient(url, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data } = await storage.getBucket(bucket);
  if (!data) {
    const { error } = await storage.createBucket(bucket, {
      public: false,
      allowedMimeTypes: ['application/pdf'],
      fileSizeLimit: 25 * 1024 * 1024,
    });
    if (error) throw Error('Tidak dapat membuat bucket privat. Periksa kredensial Storage.');
  }
  const verified = await storage.getBucket(bucket);
  if (!verified.data || verified.data.public !== false) throw Error('Bucket eduwikan-private harus privat.');
  console.log('Private PDF bucket ready');
} else {
  console.warn('SUPABASE_SERVICE_ROLE_KEY belum diatur. Upload dan akses PDF belum tersedia.');
}
