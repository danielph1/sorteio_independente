// Pixel oficial Meta 1095628273514721.
// Os eventos só são enviados quando o visitante autorizar rastreamento opcional.
const PIXEL_ID = '1095628273514721';
const CONSENT_KEY = 'sorteio_meta_pixel_consent_v1';
declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    installMetaPixel?: () => void;
  }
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
  window.installMetaPixel?.();
  initialized = typeof window.fbq === 'function';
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
