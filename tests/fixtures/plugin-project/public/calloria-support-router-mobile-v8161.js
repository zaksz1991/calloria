/* CALLORIA / FLOORSHIFT 3D v8.16.1 — accessible guest support navigation and mobile flow. */
(() => {
  const shell=document.querySelector('.shell');
  const topbar=document.querySelector('.topbar');
  const nav=topbar?.querySelector('nav');
  const hero=document.querySelector('.hero');
  const formPanel=document.querySelector('.form-panel');
  const trackingPanel=document.querySelector('.tracking-panel');
  const platformBox=document.querySelector('#platform-options');
  if(!shell||!topbar||!nav||!hero||!formPanel||!trackingPanel||!platformBox||shell.dataset.calloriaSupportMobile==='ready')return;
  shell.classList.add('calloria-support-shell');
  topbar.classList.add('calloria-support-topbar');
  document.querySelector('footer')?.classList.add('calloria-support-footer');
  shell.dataset.calloriaSupportMobile='ready';
  nav.classList.add('calloria-support-nav');
  nav.id=nav.id||'calloria-support-navigation';
  nav.dataset.calloriaSupportMenu='closed';
  const menu=document.createElement('button');
  menu.type='button';menu.className='calloria-support-menu-toggle';menu.textContent='Menu';
  menu.setAttribute('aria-controls',nav.id);menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open site navigation');
  nav.parentElement.insertBefore(menu,nav);
  const closeMenu=({restoreFocus=false}={})=>{
    nav.classList.remove('is-calloria-support-open');nav.dataset.calloriaSupportMenu='closed';
    menu.setAttribute('aria-expanded','false');menu.textContent='Menu';menu.setAttribute('aria-label','Open site navigation');
    if(restoreFocus)menu.focus();
  };
  const openMenu=()=>{
    nav.classList.add('is-calloria-support-open');nav.dataset.calloriaSupportMenu='open';
    menu.setAttribute('aria-expanded','true');menu.textContent='Close';menu.setAttribute('aria-label','Close site navigation');
  };
  menu.addEventListener('click',()=>nav.dataset.calloriaSupportMenu==='open'?closeMenu():openMenu());
  document.addEventListener('click',event=>{
    if(nav.dataset.calloriaSupportMenu==='open'&&!nav.contains(event.target)&&!menu.contains(event.target))closeMenu();
  });
  nav.addEventListener('click',event=>{if(event.target.closest('a,button'))closeMenu();});
  const quick=document.createElement('div');quick.className='calloria-support-quick-actions';quick.setAttribute('aria-label','Support portal shortcuts');
  const start=document.createElement('button');start.type='button';start.textContent='Submit a support request';
  const track=document.createElement('button');track.type='button';track.textContent='Track an existing request';
  quick.append(start,track);hero.append(quick);
  const jump=(target,focusTarget)=>{
    closeMenu();target.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    window.setTimeout(()=>focusTarget?.focus?.({preventScroll:true}),120);
  };
  start.addEventListener('click',()=>jump(formPanel,platformBox.querySelector('.platform-card')||document.querySelector('#intent')));
  track.addEventListener('click',()=>jump(trackingPanel,document.querySelector('#track-reference')));
  // renderPlatforms() replaces its buttons after each selection. Return keyboard
  // focus to the same product card after the original click handler has rerendered it.
  platformBox.addEventListener('click',event=>{
    const oldButton=event.target.closest('.platform-card');
    const name=oldButton?.querySelector('strong')?.textContent?.trim();
    if(!name)return;
    window.requestAnimationFrame(()=>{
      const replacement=[...platformBox.querySelectorAll('.platform-card')].find(button=>button.querySelector('strong')?.textContent?.trim()===name);
      replacement?.focus?.({preventScroll:true});
    });
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&nav.dataset.calloriaSupportMenu==='open')closeMenu({restoreFocus:true});
  });
  const resize=window.matchMedia('(min-width: 901px)');
  resize.addEventListener?.('change',event=>{if(event.matches)closeMenu();});
  window.__CALLORIA_SUPPORT_MOBILE__=Object.freeze({closeMenu,openMenu,getMenuState:()=>nav.dataset.calloriaSupportMenu});
})();
