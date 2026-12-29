export function cx(...parts) {
  return parts.filter(Boolean).join(' ');
}

/** Dérive une vignette plus légère à partir d'une photo du dossier /images/photos. */
export function thumb(url, size = '480') {
  if (!url) return '';
  return String(url).replace(/-(1600|900)\.webp(\?.*)?$/, `-${size}.webp$2`);
}

/** N'autorise que des URL sûres (http(s), mailto, tel, chemins internes). */
export function safeUrl(url, fallback = '#') {
  if (!url) return fallback;
  const u = String(url).trim();
  if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
  if (u.startsWith('/') && !u.startsWith('//')) return u;
  if (u.startsWith('#')) return u;
  return fallback;
}

export function isExternal(url) {
  return /^https?:\/\//i.test(String(url || ''));
}

export function waLink(number, text = '') {
  const digits = String(number || '').replace(/\D/g, '');
  const base = `https://wa.me/${digits}`;
  if (!text) return base;
  // Sur mobile, wa.me/xxx?text=... ouvre WhatsApp avec le message prérempli.
  if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }
  return `https://api.whatsapp.com/send?phone=${digits}&text=${encodeURIComponent(text)}`;
}

export function telHref(raw) {
  return `tel:${String(raw || '').replace(/[^0-9+]/g, '')}`;
}

/** Formate une date SQLite (UTC "YYYY-MM-DD HH:MM:SS") en français lisible. */
export function formatDate(sqlDate) {
  if (!sqlDate) return '';
  let s = String(sqlDate);
  let d;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(s)) {
    d = new Date(s.replace(' ', 'T') + 'Z');
  } else {
    d = new Date(s);
  }
  if (Number.isNaN(d.getTime())) return s;
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return d.toLocaleString('fr-FR');
  }
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

export function pad2(n) {
  return String(n).padStart(2, '0');
}

export function cleanPhone(raw) {
  return String(raw || '').replace(/[^0-9+]/g, '');
}
