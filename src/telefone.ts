/**
 * Verificação de plausibilidade de celular brasileiro.
 * Não confirma titularidade nem se o número tem WhatsApp.
 * Repetida no SQL de modo que chamadas diretas à API também sejam verificadas.
 */
const VALID_DDDS = new Set([
  '11','12','13','14','15','16','17','18','19',
  '21','22','24','27','28',
  '31','32','33','34','35','37','38',
  '41','42','43','44','45','46','47','48','49',
  '51','53','54','55',
  '61','62','63','64','65','66','67','68','69',
  '71','73','74','75','77','79',
  '81','82','83','84','85','86','87','88','89',
  '91','92','93','94','95','96','97','98','99'
]);

export function normalizeBrazilianMobile(value: string): string {
  const digits = value.replace(/\D/g, '');
  // Aceita números colados no padrão internacional +55 (DDD) 9XXXX-XXXX.
  return digits.length === 13 && digits.startsWith('55') ? digits.slice(2) : digits;
}

export function validateBrazilianMobile(value: string): { valid: boolean; message: string } {
  const digits = normalizeBrazilianMobile(value);
  if (digits.length !== 11) {
    return { valid: false, message: 'Digite 11 números: DDD + 9 dígitos do celular.' };
  }
  if (!VALID_DDDS.has(digits.slice(0, 2))) {
    return { valid: false, message: 'DDD inválido. Confira os dois primeiros números.' };
  }
  if (digits[2] !== '9') {
    return { valid: false, message: 'Informe um número de celular: após o DDD deve começar com 9.' };
  }
  const suffix = digits.slice(3);
  // Descarta sequências usadas como testes (sem reprovar repetições curtas legítimas).
  const repeated = /^(\d)\1{7}$/.test(suffix);
  const alternating = /^(\d{2})\1{3}$/.test(suffix);
  const repeatedBlocks = suffix.slice(0, 4) === suffix.slice(4);
  const obviousSequence = ['01234567', '12345678', '23456789', '98765432', '87654321', '76543210'].includes(suffix);
  if (repeated || alternating || repeatedBlocks || obviousSequence) {
    return { valid: false, message: 'Esse número parece fictício. Informe seu WhatsApp verdadeiro.' };
  }
  return { valid: true, message: '' };
}
