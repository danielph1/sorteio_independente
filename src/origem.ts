/**
 * Identificação técnica de origem da inscrição.
 * Este identificador é fixo por projeto/site, não editável pelo visitante.
 * A função register_entry(p jsonb) do Supabase já persiste p.source em entries.source.
 */
export const SITE_ID = 'sorteio_independente';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'] as const;
const MAX_SOURCE_LENGTH = 300; // mesmo limite aplicado pela RPC atual

function cleanTrackingValue(raw: string): string {
  // Não coletar URLs completas nem valores que pareçam dados pessoais.
  return raw.trim().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_.-]/g, '_')
    .replace(/_+/g, '_').slice(0, 45);
}

/**
 * Exemplo: sorteio_independente|utm_source=instagram|utm_medium=paid
 * O prefixo é fixo, mesmo se algum parâmetro UTM for alterado na URL.
 */
export function buildCadastroSource(queryString: string): string {
  const params = new URLSearchParams(queryString);
  let result: string = SITE_ID;
  for (const key of UTM_KEYS) {
    const raw = params.get(key);
    if (!raw) continue;
    const value = cleanTrackingValue(raw);
    if (!value) continue;
    const part = `|${key}=${value}`;
    if (result.length + part.length > MAX_SOURCE_LENGTH) break;
    result += part;
  }
  return result;
}

export function getCadastroSource(): string {
  return typeof window === 'undefined'
    ? SITE_ID
    : buildCadastroSource(window.location.search);
}
