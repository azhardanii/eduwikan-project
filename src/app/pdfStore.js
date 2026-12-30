import { api } from './session';
export const MAX_PDF_BYTES = 25 * 1024 * 1024;
export async function saveFile(file) {
  const { fileId } = await api('/admin/files', 'POST', file);
  return { fileId, name: file.name, size: file.size };
}
export const loadPdf = (fileId) => api('/files/' + fileId);
export function formatBytes(n) {
  if (!n) return '';
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}
