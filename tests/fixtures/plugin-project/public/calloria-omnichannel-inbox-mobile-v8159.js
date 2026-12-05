/* CALLORIA / FLOORSHIFT 3D v8.15.9 — accessible mobile shell and inbox list/detail switch. */
(() => {
  const configs = {
    'sms-inbox.html': { page:'sms', list:'#thread-list', detail:'#thread-detail', listPanel:'.thread-panel', detailPanel:'.conversation-panel', search:'#thread-search', refresh:'#refresh-inbox' },
    'email-inbox.html': { page:'email', list:'#thread-list', detail:'#thread-detail', listPanel:'.thread-panel', detailPanel:'.message-panel', search:'#thread-search', refresh:'#refresh' },
    'whatsapp-inbox.html': { page:'whatsapp', list:'#conversation-list', detail:'#conversation-detail', listPanel:'aside.conversation-panel', detailPanel:'section.message-panel', search:'#conversation-search', refresh:'#refresh' },
    'live-chat-inbox.html': { page:'live-chat', list:'#conversation-list', detail:'#conversation-detail', listPanel:'aside.conversation-panel', detailPanel:'section.message-panel', search:'#conversation-search', refresh:'#refresh' },
    'social-inbox.html': { page:'social', list:'#conversation-list', detail:'#conversation-detail', listPanel:'aside.conversation-panel', detailPanel:'section.message-panel', search:'#conversation-search', refresh:'#refresh' }
  };
  const entry = window.__CALLORIA_INBOX_FIXTURE_ROUTE__ || location.pathname.split('/').pop() || 'email-inbox.html';
  const cfg = configs[entry];
  if (!cfg || document.body.dataset.calloriaInboxMobile === 'ready') return;
  const init = () => {
    const body = document.body;
    const header = document.querySelector('header.topbar,header.wa-topbar');
    const nav = header?.querySelector('nav');
    const brand = header?.querySelector('.brand');
    const list = document.querySelector(cfg.list);
    const detail = document.querySelector(cfg.detail);
    const listPanel = document.querySelector(cfg.listPanel);
    const detailPanel = document.querySelector(cfg.detailPanel);
    const workspace = document.querySelector('#workspace');
    if (!header || !nav || !brand || !list || !detail || !listPanel || !detailPanel || !workspace) return;
    body.classList.add('calloria-inbox-page');
    body.dataset.calloriaPage = cfg.page;
    body.dataset.calloriaInboxView = 'list';
    body.dataset.calloriaInboxMobile = 'ready';
    listPanel.classList.add('calloria-inbox-list-panel');
    detailPanel.classList.add('calloria-inbox-detail-panel');
    nav.id ||= 'calloria-inbox-staff-navigation';
    nav.setAttribute('aria-label', nav.getAttribute('aria-label') || 'Staff navigation');
    const menu = document.createElement('button');
    menu.type = 'button'; menu.className = 'calloria-inbox-menu-toggle'; menu.textContent = 'Menu';
    menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-controls',nav.id); menu.setAttribute('aria-label','Open staff navigation');
    brand.insertAdjacentElement('afterend',menu);
    const back = document.createElement('button');
    back.type = 'button'; back.className = 'calloria-inbox-back'; back.textContent = '← Back to conversations';
    back.setAttribute('aria-label','Back to conversations list');
    detailPanel.insertBefore(back,detailPanel.firstChild);
    let lastItem = null;
    const isMobile = () => window.matchMedia('(max-width: 760px)').matches;
    const closeMenu = ({restoreFocus=false}={}) => {
      nav.classList.remove('is-calloria-inbox-open'); menu.setAttribute('aria-expanded','false'); menu.setAttribute('aria-label','Open staff navigation'); menu.textContent='Menu';
      if (restoreFocus) menu.focus();
    };
    const openMenu = () => {
      nav.classList.add('is-calloria-inbox-open'); menu.setAttribute('aria-expanded','true'); menu.setAttribute('aria-label','Close staff navigation'); menu.textContent='Close';
      const first = nav.querySelector('a[href],button:not([hidden])'); first?.focus({preventScroll:true});
    };
    menu.addEventListener('click',()=>menu.getAttribute('aria-expanded')==='true'?closeMenu({restoreFocus:true}):openMenu());
    nav.addEventListener('click',event=>{ if(event.target.closest('a,button')) closeMenu(); });
    document.addEventListener('pointerdown',event=>{ if(!header.contains(event.target)&&menu.getAttribute('aria-expanded')==='true') closeMenu(); });
    const setView = view => {
      body.dataset.calloriaInboxView = view;
      if (view === 'detail' && isMobile()) {
        window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
        back.focus({preventScroll:true});
      }
    };
    const detailIsOpen = () => !detail.hidden;
    back.addEventListener('click',()=>{
      setView('list');
      const selected = list.querySelector('.thread-item.selected,.conversation-item.selected');
      const target = selected || document.querySelector(cfg.search);
      target?.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    });
    list.addEventListener('click',event=>{
      const item = event.target.closest('.thread-item,.conversation-item');
      if (item) lastItem = item;
      window.setTimeout(()=>{ if(detailIsOpen()) setView('detail'); },0);
    },true);
    const observer = new MutationObserver(()=>{
      if(detailIsOpen()) { if(isMobile()) setView('detail'); }
      else if(body.dataset.calloriaInboxView==='detail') setView('list');
    });
    observer.observe(detail,{attributes:true,attributeFilter:['hidden']});
    const workspaceObserver = new MutationObserver(()=>{
      if(workspace.hidden) { setView('list'); closeMenu(); }
    });
    workspaceObserver.observe(workspace,{attributes:true,attributeFilter:['hidden']});
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape') {
        if(menu.getAttribute('aria-expanded')==='true') { event.preventDefault(); closeMenu({restoreFocus:true}); return; }
        if(body.dataset.calloriaInboxView==='detail' && isMobile()) { event.preventDefault(); back.click(); return; }
      }
      if(event.key==='Tab' && menu.getAttribute('aria-expanded')==='true') {
        const nodes=[...nav.querySelectorAll('a[href],button:not([hidden]):not(:disabled)')];
        if(!nodes.length) { event.preventDefault(); menu.focus(); return; }
        const first=nodes[0],last=nodes[nodes.length-1];
        if(event.shiftKey && document.activeElement===first) { event.preventDefault(); menu.focus(); }
        else if(!event.shiftKey && document.activeElement===last) { event.preventDefault(); menu.focus(); }
      }
    });
    const desktop=window.matchMedia('(min-width: 761px)');
    desktop.addEventListener?.('change',event=>{ if(event.matches){ closeMenu(); setView('list'); } else if(detailIsOpen()) setView('detail'); });
    if(detailIsOpen() && isMobile()) setView('detail');
    // Keep the selection reference useful after workbench list re-renders.
    const listObserver = new MutationObserver(()=>{
      if(body.dataset.calloriaInboxView==='detail' && !detailIsOpen()) setView('list');
      if(lastItem && !lastItem.isConnected) lastItem = list.querySelector('.thread-item.selected,.conversation-item.selected');
    });
    listObserver.observe(list,{childList:true,subtree:true});
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init,{once:true}); else init();
})();
