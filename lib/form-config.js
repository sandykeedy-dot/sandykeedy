export const DEFAULT_ORIGINS = [
  'https://sandrakeedy.com', 'https://www.sandrakeedy.com',
  'https://thevillageswechoose.com', 'https://www.thevillageswechoose.com'
];

export function formEnabled(kind, env) {
  const flag = kind === 'contact' ? 'ENABLE_CONTACT_FORM' : 'ENABLE_NEWSLETTER_FORM';
  return (env[flag] ?? env.ENABLE_LIVE_FORMS) === 'true';
}

export function allowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || DEFAULT_ORIGINS.join(',')).split(',').map(s => s.trim()).filter(Boolean);
}

export function publicFormConfig(config, env) {
  const contactEnabled = formEnabled('contact', env);
  const newsletterEnabled = formEnabled('subscribe', env);
  const turnstileSiteKey = env.TURNSTILE_SITE_KEY || config.turnstileSiteKey || '';
  const missing = [];
  if (contactEnabled || newsletterEnabled) {
    if (!turnstileSiteKey) missing.push('TURNSTILE_SITE_KEY');
    if (!env.TURNSTILE_SECRET_KEY) missing.push('TURNSTILE_SECRET_KEY');
    for (const origin of DEFAULT_ORIGINS.slice(0, 2)) {
      if (!allowedOrigins(env).includes(origin)) missing.push(`ALLOWED_ORIGINS must include ${origin}`);
    }
  }
  if (contactEnabled) {
    if (!env.RESEND_API_KEY) missing.push('RESEND_API_KEY');
    if (!/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(env.CONTACT_TO || '')) missing.push('CONTACT_TO');
    if (!env.CONTACT_FROM || /[\r\n]/.test(env.CONTACT_FROM)) missing.push('CONTACT_FROM');
  }
  if (newsletterEnabled) {
    if (!env.MAILERLITE_API_KEY) missing.push('MAILERLITE_API_KEY');
    if (!/^\d+$/.test(env.MAILERLITE_GROUP_ID || '')) missing.push('MAILERLITE_GROUP_ID');
    if (env.MAILERLITE_DOUBLE_OPT_IN_CONFIRMED !== 'true') missing.push('MAILERLITE_DOUBLE_OPT_IN_CONFIRMED');
  }
  if (missing.length) throw new Error(`Form activation is incomplete: ${missing.join(', ')}`);
  // Explicitly copy only public settings; provider credentials never enter browser assets.
  return { ...config, contactEnabled, newsletterEnabled, turnstileSiteKey };
}
