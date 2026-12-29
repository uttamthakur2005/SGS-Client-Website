if (process.env.NODE_ENV === 'production') {
  const required = ['SITE_URL', 'MONGODB_URI', 'ADMIN_PASSWORD_HASH', 'SESSION_SECRET'];
  const missing = required.filter(key => !process.env[key]?.trim());
  if (missing.length) throw new Error(`Missing required production environment variables: ${missing.join(', ')}`);

  let site;
  try { site = new URL(process.env.SITE_URL); }
  catch { throw new Error('SITE_URL must be a valid HTTPS origin'); }
  if (site.protocol !== 'https:' || site.username || site.password || site.pathname !== '/' || site.search || site.hash)
    throw new Error('SITE_URL must be an HTTPS origin without credentials, path, query, or fragment');

  if (!/^mongodb(?:\+srv)?:\/\//i.test(process.env.MONGODB_URI) ||
      (!/^mongodb\+srv:\/\//i.test(process.env.MONGODB_URI) && !/[?&](?:tls|ssl)=true(?:&|$)/i.test(process.env.MONGODB_URI)))
    throw new Error('MONGODB_URI must use mongodb+srv or explicitly enable TLS');
  if (process.env.SESSION_SECRET.length < 32)
    throw new Error('SESSION_SECRET must be at least 32 characters');
  if (!/^[a-f0-9]{32}:[a-f0-9]{128}$/i.test(process.env.ADMIN_PASSWORD_HASH))
    throw new Error('ADMIN_PASSWORD_HASH has an invalid format');
}

export const PORT = process.env.PORT || 3000;
export const SITE = (process.env.SITE_URL || process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
