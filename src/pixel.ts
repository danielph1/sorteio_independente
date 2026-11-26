// Pixel oficial Meta 1095628273514721.
// Os eventos só são enviados quando o visitante autorizar rastreamento opcional.
const PIXEL_ID = '1095628273514721';
const CONSENT_KEY = 'sorteio_meta_pixel_consent_v1';
type FBQ = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  loaded?: boolean;
  version?: string;
};
declare global {
  interface Window { fbq?: FBQ; _fbq?: FBQ; }
}
let initialized = false;

export function getPixelConsentChoice(): 'granted' | 'denied' | null {
  if (typeof window === 'undefined') return null;
  try {
    const choice = window.localStorage.getItem(CONSENT_KEY);
    return choice === 'granted' || choice === 'denied' ? choice : null;
  } catch { return null; }
}

export function hasPixelConsent(): boolean {
  return getPixelConsentChoice() === 'granted';
}

export function enableMetaPixel(): void {
  if (typeof window === 'undefined' || !hasPixelConsent() || initialized) return;
  initialized = true;
  const fbq: FBQ = (...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue?.push(args);
  };
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = '2.0';
  window.fbq = fbq;
  window._fbq = fbq;
  // Sem <noscript>: ele dispararia mesmo sem consentimento.
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);
  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');
}

export function setPixelConsent(granted: boolean): void {
  try { window.localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied'); }
  catch { /* Sem armazenamento, não iniciar o Pixel. */ }
  if (granted) {
    if (!initialized) enableMetaPixel();
    else { window.fbq?.('consent', 'grant'); window.fbq?.('track', 'PageView'); }
  } else if (initialized) {
    window.fbq?.('consent', 'revoke');
  }
}

export function trackConfirmedLead(): void {
  if (!hasPixelConsent()) return;
  enableMetaPixel();
  if (initialized) window.fbq?.('track', 'Lead');
}
