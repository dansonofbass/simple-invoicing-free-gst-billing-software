import { opensQuotationComposer } from './getStarted';

/** A consumed quotation URL is a REPLACE; a sidebar destination is a new PUSH. */
export function shouldResetQuotationEntry(
  previousKey: string,
  currentKey: string,
  action: string,
  params: URLSearchParams,
): boolean {
  return previousKey !== currentKey && action === 'PUSH' && !opensQuotationComposer(params);
}
