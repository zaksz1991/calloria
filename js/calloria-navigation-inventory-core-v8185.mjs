/** Pure helpers for reconciling the mobile dock with the live desktop navigation. */
export function normaliseNavigationInventory(records) {
  if (!Array.isArray(records)) return [];
  const seen = new Set();
  const inventory = [];

  for (const record of records) {
    if (!record || typeof record !== 'object') continue;
    const view = typeof record.view === 'string' ? record.view.trim() : '';
    if (!view || seen.has(view) || record.hidden === true || record.ariaHidden === true) continue;
    seen.add(view);
    inventory.push({
      view,
      label: String(record.label ?? '').trim(),
      text: String(record.text ?? '').trim(),
      disabled: Boolean(record.disabled || record.ariaDisabled)
    });
  }

  return inventory;
}

export function navigationInventorySignature(records) {
  return JSON.stringify(normaliseNavigationInventory(records).map(({ view }) => view));
}

export function hasNavigationInventoryChanged(previousRecords, nextRecords) {
  return navigationInventorySignature(previousRecords) !== navigationInventorySignature(nextRecords);
}

export function buildNavigationInventoryStatus(count) {
  const safeCount = Number.isFinite(Number(count)) ? Math.max(0, Math.floor(Number(count))) : 0;
  if (!safeCount) return 'No additional workspaces are currently available.';
  return `${safeCount} ${safeCount === 1 ? 'workspace is' : 'workspaces are'} available.`;
}
