const assert = require('node:assert/strict');
const { validateBrazilianMobile, normalizeBrazilianMobile } = require('../.phone-test-out/telefone.js');
const cases = [
  ['(21) 98765-4320', true],
  ['+55 (21) 98765-4320', true],
  ['(11) 91234-5679', true],
  ['(99) 91234-5690', true],
  ['(00) 98765-4320', false],
  ['(23) 98765-4320', false],
  ['(21) 12345-6789', false],
  ['(21) 99999-9999', false],
  ['(21) 91234-5678', false],
  ['(21) 98765-4321', false],
  ['(21) 91212-1212', false],
  ['(21) 91234-1234', false],
  ['2191234567', false],
  ['', false]
];
for (const [phone, expected] of cases) {
  assert.equal(validateBrazilianMobile(phone).valid, expected, `Caso ${phone}`);
}
assert.equal(normalizeBrazilianMobile('+55 (21) 98765-4320'),'21987654320');
console.log(`OK: ${cases.length} casos de validação + normalização`);
