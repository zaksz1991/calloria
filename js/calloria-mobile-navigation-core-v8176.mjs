export const PRIMARY_VIEWS = Object.freeze([
  'overview',
  'inbound',
  'digital',
  'crm',
  'career'
]);

export const SECONDARY_GROUPS = Object.freeze([
  Object.freeze({
    title: 'Work',
    views: Object.freeze([
      'queue',
      'outbound',
      'commitments',
      'agentHandover',
      'customerIntel'
    ])
  }),
  Object.freeze({
    title: 'Knowledge & performance',
    views: Object.freeze(['knowledge', 'performance'])
  }),
  Object.freeze({
    title: 'Management',
    views: Object.freeze([
      'qa',
      'supervisor',
      'promiseControl',
      'workforce',
      'organization'
    ])
  })
]);

/**
 * Creates a deterministic mobile navigation plan from the existing desktop
 * navigation. Unknown future destinations are retained under "More" rather
 * than becoming unreachable.
 */
export function createMobileNavigationPlan(views) {
  const uniqueViews = [...new Set(
    (Array.isArray(views) ? views : [])
      .map((item) => typeof item === 'string' ? item : item?.view)
      .filter((view) => typeof view === 'string' && view.trim())
      .map((view) => view.trim())
  )];

  const available = new Set(uniqueViews);
  const primary = PRIMARY_VIEWS.filter((view) => available.has(view));
  const secondaryGroups = SECONDARY_GROUPS
    .map((group) => ({
      title: group.title,
      views: group.views.filter((view) => available.has(view))
    }))
    .filter((group) => group.views.length > 0);

  const assigned = new Set([
    ...primary,
    ...secondaryGroups.flatMap((group) => group.views)
  ]);
  const overflow = uniqueViews.filter((view) => !assigned.has(view));

  if (overflow.length) {
    secondaryGroups.push({ title: 'Other', views: overflow });
  }

  return {
    primary,
    secondaryGroups,
    secondary: secondaryGroups.flatMap((group) => group.views),
    all: uniqueViews
  };
}
