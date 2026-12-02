import { expect, it } from 'vitest';
import { shouldResetQuotationEntry } from './quotationNavigation';

it.each([
  ['old', 'new', 'PUSH', '', true],
  ['old', 'new', 'REPLACE', '', false],
  ['old', 'new', 'POP', '', false],
  ['same', 'same', 'PUSH', '', false],
  ['old', 'new', 'PUSH', 'new=quotation', false],
  ['old', 'new', 'PUSH', 'new=proforma', false],
  ['old', 'new', 'PUSH', 'edit_quotation=42', false],
] as const)('navigation %s → %s %s ?%s resets restriction: %s', (previous, current, action, query, expected) => {
  expect(shouldResetQuotationEntry(previous, current, action, new URLSearchParams(query))).toBe(expected);
});
