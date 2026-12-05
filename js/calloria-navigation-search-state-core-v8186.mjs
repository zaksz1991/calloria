/** Search-result and focus-state helpers for CALLORIA's mobile More sheet. */
export function buildNavigationEmptyState(matchCount, totalCount, query = '') {
  const matches = Number.isFinite(Number(matchCount)) ? Math.max(0, Math.floor(Number(matchCount))) : 0;
  const total = Number.isFinite(Number(totalCount)) ? Math.max(0, Math.floor(Number(totalCount))) : 0;
  const hasQuery = String(query ?? '').trim().length > 0;

  if (matches > 0) return { hidden: true, text: '' };
  if (hasQuery && total > 0) {
    return { hidden: false, text: 'No workspaces match your search.' };
  }
  return { hidden: false, text: 'No additional workspaces are currently available.' };
}

/** Move focus to the search control when a live filter hides the focused item. */
export function shouldRestoreNavigationSearchFocus(activeView, matchedViews) {
  const view = typeof activeView === 'string' ? activeView.trim() : '';
  if (!view) return false;
  const matches = matchedViews instanceof Set
    ? matchedViews
    : new Set(Array.isArray(matchedViews) ? matchedViews : []);
  return !matches.has(view);
}
