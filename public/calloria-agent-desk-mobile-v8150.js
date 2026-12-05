/* CALLORIA / FLOORSHIFT 3D v8.15.0 — Agent Desk mobile focus navigation. */
(() => {
  'use strict';
  const shell = document.querySelector('.desk-shell');
  const queuePanel = shell?.querySelector('.queue-panel');
  const queueList = shell?.querySelector('#queue-list');
  const interaction = shell?.querySelector('.interaction-panel');
  const itemContent = shell?.querySelector('#item-content');
  if (!shell || !queuePanel || !queueList || !interaction || !itemContent) return;
  if (shell.dataset.calloriaAgentDeskMobile === '8.15.0') return;
  shell.dataset.calloriaAgentDeskMobile = '8.15.0';
  document.documentElement.dataset.calloriaAgentDeskMobile = '8.15.0';

  const mobile = window.matchMedia('(max-width: 900px)');
  const backToQueue = document.createElement('button');
  backToQueue.type = 'button';
  backToQueue.className = 'button outline calloria-agent-mobile-queue-back';
  backToQueue.textContent = '↑ Back to interaction queue';
  backToQueue.setAttribute('aria-label', 'Return to the interaction queue');
  backToQueue.hidden = true;
  interaction.insertBefore(backToQueue, interaction.firstChild);

  let selectionPending = false;
  let selectionTimer = 0;
  const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollTo = element => {
    if (!element || !mobile.matches) return;
    element.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
  };
  const syncSelectedState = () => {
    const selected = !itemContent.hidden;
    document.body.dataset.calloriaAgentMobileSelected = String(selected);
    backToQueue.hidden = !selected;
  };

  queueList.addEventListener('click', event => {
    if (!event.target.closest('.queue-card')) return;
    selectionPending = true;
    window.clearTimeout(selectionTimer);
    selectionTimer = window.setTimeout(() => { selectionPending = false; }, 12000);
  });

  const queueObserver = new MutationObserver(() => {
    if (!selectionPending || !queueList.querySelector('.queue-card.selected') || itemContent.hidden) return;
    selectionPending = false;
    window.clearTimeout(selectionTimer);
    syncSelectedState();
    requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(interaction)));
  });
  queueObserver.observe(queueList, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });

  const itemObserver = new MutationObserver(syncSelectedState);
  itemObserver.observe(itemContent, { attributes: true, attributeFilter: ['hidden'] });
  syncSelectedState();

  backToQueue.addEventListener('click', () => {
    scrollTo(queuePanel);
    requestAnimationFrame(() => {
      const selectedCard = queueList.querySelector('.queue-card.selected');
      if (!selectedCard) return;
      const listRect = queueList.getBoundingClientRect();
      const cardRect = selectedCard.getBoundingClientRect();
      const horizontalDelta = cardRect.left - listRect.left - 2;
      queueList.scrollTo({ left: queueList.scrollLeft + horizontalDelta, behavior: reducedMotion() ? 'auto' : 'smooth' });
      selectedCard.focus({ preventScroll: true });
    });
  });

  mobile.addEventListener?.('change', syncSelectedState);
})();
