/** Pure search helpers for the CALLORIA mobile More destinations sheet. */
export function normaliseNavigationSearchText(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('en')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function filterNavigationDestinations(items, query) {
  if (!Array.isArray(items)) return [];
  const needle = normaliseNavigationSearchText(query);
  return items.filter((item) => {
    if (!item || typeof item !== 'object' || typeof item.view !== 'string') return false;
    if (!needle) return true;
    const searchable = normaliseNavigationSearchText([
      item.view,
      item.label,
      item.text,
      item.description
    ].filter(Boolean).join(' '));
    return searchable.includes(needle);
  }).map((item) => item.view);
}

export function buildNavigationSearchStatus(matchCount, totalCount, query) {
  const total = Math.max(0, Number.isFinite(Number(totalCount)) ? Math.floor(Number(totalCount)) : 0);
  const matches = Math.max(0, Math.min(total, Number.isFinite(Number(matchCount)) ? Math.floor(Number(matchCount)) : 0));
  const term = String(query ?? '').trim();
  if (!total) return 'No destinations are available.';
  if (!term) return `Showing all ${total} ${total === 1 ? 'destination' : 'destinations'}.`;
  if (!matches) return `No destinations match “${term}”. Try another search.`;
  return matches === 1
    ? `Showing 1 of ${total} destinations. One match found.`
    : `Showing ${matches} of ${total} destinations.`;
}
