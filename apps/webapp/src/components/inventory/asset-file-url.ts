export function assetFileUrl(key: string) {
  if (/^https?:\/\//i.test(key)) return key;
  const base = import.meta.env.VITE_PUBLIC_CDN_URL ?? '';

  return `${base.replace(/\/$/, '')}/${key.replace(/^\//, '')}`;
}
