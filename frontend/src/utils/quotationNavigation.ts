import { opensQuotationComposer } from './getStarted';

/** Only marked internal cleanup preserves entry mode on a new non-POP location. */
export function shouldResetQuotationEntry(
  previousKey: string,
  currentKey: string,
  action: string,
  params: URLSearchParams,
  state?: unknown,
): boolean {
  const keepQuoteEntry = state !== null && typeof state === 'object'
    && 'keepQuoteEntry' in state && state.keepQuoteEntry === true;
  return previousKey !== currentKey && action !== 'POP' && !keepQuoteEntry && !opensQuotationComposer(params);
}
