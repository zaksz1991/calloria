/* CALLORIA / FLOORSHIFT 3D v8.16.2 — Operations Intelligence mobile navigation + accessible responsive data. */
(() => {
  const header=document.querySelector('.oi-topbar');
  const brand=header?.querySelector('.oi-brand');
  const nav=header?.querySelector('nav[aria-label="Staff navigation"]');
  const shell=document.querySelector('.oi-shell');
  if(!header||!brand||!nav||!shell||document.documentElement.dataset.calloriaOiMobile==='ready')return;
  document.documentElement.dataset.calloriaOiMobile='ready';
  header.dataset.calloriaOiMobile='ready';
  nav.id=nav.id||'oi-staff-nav-mobile';
  nav.classList.add('oi-mobile-nav');
  const toggle=document.createElement('button');
  toggle.type='button';toggle.id='oi-mobile-menu-toggle';toggle.className='oi-mobile-menu-toggle';
  toggle.textContent='Menu';toggle.setAttribute('aria-label','Open staff navigation');
  toggle.setAttribute('aria-controls',nav.id);toggle.setAttribute('aria-expanded','false');
  brand.insertAdjacentElement('afterend',toggle);
  const scrim=document.createElement('button');
  scrim.type='button';scrim.className='oi-mobile-nav-scrim';scrim.setAttribute('aria-label','Close staff navigation');scrim.setAttribute('aria-hidden','true');
  document.body.append(scrim);
  const isOpen=()=>nav.classList.contains('is-oi-open');
  const close=(restore=true)=>{
    nav.classList.remove('is-oi-open');scrim.classList.remove('is-oi-visible');
    toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open staff navigation');toggle.textContent='Menu';
    if(restore&&window.matchMedia('(max-width: 900px)').matches)toggle.focus();
  };
  const open=()=>{
    nav.classList.add('is-oi-open');scrim.classList.add('is-oi-visible');
    toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Close staff navigation');toggle.textContent='Close';
    const first=nav.querySelector('a:not([hidden]),button:not([hidden])');first?.focus();
  };
  toggle.addEventListener('click',()=>isOpen()?close():open());
  scrim.addEventListener('click',()=>close(false));
  nav.addEventListener('click',event=>{if(event.target.closest('a,button'))close(false);});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&isOpen()){event.preventDefault();close(true);}});
  document.addEventListener('pointerdown',event=>{if(isOpen()&&!header.contains(event.target))close(false);});
  const desktop=window.matchMedia('(min-width: 901px)');
  const onDesktop=event=>{if(event.matches)close(false);};
  if(desktop.addEventListener)desktop.addEventListener('change',onDesktop);else desktop.addListener(onDesktop);

  const annotateTable=table=>{
    const headers=[...table.querySelectorAll('thead th')].map(th=>th.textContent.trim());
    table.querySelectorAll('tbody tr').forEach(row=>{
      [...row.cells].forEach((cell,index)=>{
        if(!cell.hasAttribute('data-label'))cell.setAttribute('data-label',headers[index]||`Column ${index+1}`);
      });
    });
  };
  const observeTableContainer=container=>{
    if(!container||container.dataset.oiTableObserver==='ready')return;
    container.dataset.oiTableObserver='ready';
    const scan=()=>container.querySelectorAll('table.oi-table').forEach(annotateTable);
    scan();
    new MutationObserver(scan).observe(container,{childList:true,subtree:true});
  };
  observeTableContainer(document.getElementById('oi-department-table'));
  observeTableContainer(document.getElementById('oi-delivery-table'));
  const daily=document.getElementById('oi-daily-chart');
  if(daily){daily.setAttribute('role','region');daily.setAttribute('aria-label','Scrollable daily received and resolved contacts chart');daily.setAttribute('tabindex','0');}
  const channel=document.getElementById('oi-channel-chart');
  if(channel){channel.setAttribute('role','region');channel.setAttribute('aria-label','Work item volume by channel');}
  const status=document.getElementById('oi-status');
  if(status){status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');}
  const generated=document.getElementById('oi-generated');
  if(generated){generated.setAttribute('aria-live','polite');generated.setAttribute('aria-atomic','true');}
})();
