// Meta Pixel oficial: bootstrap no <head> de index.html.
// O visitante deve consentir antes de enviar PageView e Lead.
const CONSENT_KEY = 'sorteio_meta_pixel_consent_v1';

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
  }
}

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

// A biblioteca e o Pixel já são inicializados uma única vez no <head>.
// Não dispare PageView novamente ao atualizar ou montar o componente React.
export function enableMetaPixel(): void {
  if (typeof window === 'undefined' || !hasPixelConsent()) return;
  // O <head> já aplicou consent=grant para visitantes que retornaram.
  // A autorização nova é tratada por setPixelConsent.
}

export function setPixelConsent(granted: boolean): void {
  if (typeof window === 'undefined') return;
  const wasGranted = hasPixelConsent();
  try {
    window.localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied');
  } catch {
    // Sem persistência, não ative o rastreamento.
    if (granted) return;
  }
  window.fbq?.('consent', granted ? 'grant' : 'revoke');
  // Um PageView na aceitação; visitantes já autorizados foram registrados no HEAD.
  if (granted && !wasGranted) window.fbq?.('track', 'PageView');
}

export function trackConfirmedLead(): void {
  if (typeof window === 'undefined' || !hasPixelConsent()) return;
  window.fbq?.('track', 'Lead');
}
