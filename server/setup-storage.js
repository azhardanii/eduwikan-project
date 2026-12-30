import { createClient } from '@supabase/supabase-js';
import { url, env } from './common.js';
if (env.SUPABASE_SERVICE_ROLE_KEY) {
  const bucket = 'eduwikan-private';
  const { storage } = createClient(url, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data } = await storage.getBucket(bucket);
  if (!data || (data.public === false && data.allowed_mime_types && !data.allowed_mime_types.includes('text/html'))) {
    const { error } = await storage[data ? 'updateBucket' : 'createBucket'](bucket, {
      public: false,
      allowedMimeTypes: [...(data?.allowed_mime_types || ['application/pdf']), 'text/html'],
      fileSizeLimit: data?.file_size_limit || 25 * 1024 * 1024,
    });
    if (error) throw Error('Tidak dapat menyiapkan bucket privat. Periksa kredensial Storage.');
  }
  const verified = await storage.getBucket(bucket);
  if (!verified.data || verified.data.public !== false) throw Error('Bucket eduwikan-private harus privat.');
  console.log('Private material bucket ready');
} else {
  console.warn('SUPABASE_SERVICE_ROLE_KEY belum diatur. Upload dan akses materi belum tersedia.');
}
