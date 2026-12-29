import type { MouseEvent } from 'react';

export function isHistoryTraversal() {
  const navigation = performance.getEntriesByType('navigation')[0] as
    PerformanceNavigationTiming | undefined;
  return navigation?.type === 'back_forward';
}

// Only positions in public catalogs belong in history. Never persist the query or snippets.
export type SearchPosition = {
  selected: number;
  category: number;
  limit: number;
  order?: number[];
  partial?: boolean;
};

export function previousSearch(): SearchPosition | undefined {
  if (isHistoryTraversal()) return history.state?.searchPosition;
}

export function rememberSearch(event: MouseEvent<HTMLAnchorElement>, position: SearchPosition) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented)
    return;
  history.replaceState({ ...history.state, searchPosition: position }, '');
}

// A history entry can be revisited more than once. Invalidate it only on a new selection or edit.
export function forgetSearch() {
  if (!history.state?.searchPosition) return;
  const state = { ...history.state };
  delete state.searchPosition;
  history.replaceState(state, '');
}

export function focusSearchResult(link?: HTMLAnchorElement) {
  if (!link || !history.state?.searchPosition) return;
  link.scrollIntoView({ block: 'center', behavior: 'instant' });
  link.focus({ preventScroll: true });
}
