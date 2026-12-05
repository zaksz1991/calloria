/* CALLORIA / FLOORSHIFT 3D v8.16.0 — Sales Desk mobile navigation and workspace views. */
(() => {
  const shell=document.querySelector('.app-shell');
  const nav=document.querySelector('.topnav');
  const workspace=document.querySelector('#workspace');
  const heading=workspace?.querySelector('.page-heading');
  const mainGrid=workspace?.querySelector('.main-grid');
  const createPanel=workspace?.querySelector('.create-panel');
  const pipelinePanel=workspace?.querySelector('.pipeline-panel');
  const detailPanel=workspace?.querySelector('.detail-panel');
  const detail=workspace?.querySelector('#opportunity-detail');
  const portfolio=workspace?.querySelector('.portfolio-panel');
  if(!shell||!nav||!workspace||!heading||!mainGrid||!createPanel||!pipelinePanel||!detailPanel||!detail||shell.dataset.calloriaSalesMobile==='ready')return;
  shell.classList.add('calloria-sales-shell');
  shell.dataset.calloriaSalesMobile='ready';
  shell.dataset.calloriaSalesView='pipeline';
  nav.id=nav.id||'calloria-sales-staff-nav';
  nav.dataset.calloriaSalesMenu='closed';
  const menu=document.createElement('button');
  menu.type='button';menu.className='calloria-sales-menu-toggle';menu.textContent='Menu';
  menu.setAttribute('aria-controls',nav.id);menu.setAttribute('aria-expanded','false');
  nav.parentElement.insertBefore(menu,nav);
  const closeMenu=({restoreFocus=false}={})=>{
    nav.classList.remove('is-calloria-sales-open');nav.dataset.calloriaSalesMenu='closed';menu.setAttribute('aria-expanded','false');menu.textContent='Menu';
    if(restoreFocus)menu.focus();
  };
  const openMenu=()=>{
    nav.classList.add('is-calloria-sales-open');nav.dataset.calloriaSalesMenu='open';menu.setAttribute('aria-expanded','true');menu.textContent='Close';
  };
  menu.addEventListener('click',()=>nav.dataset.calloriaSalesMenu==='open'?closeMenu():openMenu());
  document.addEventListener('click',event=>{if(nav.dataset.calloriaSalesMenu==='open'&&!nav.contains(event.target)&&!menu.contains(event.target))closeMenu();});
  nav.addEventListener('click',event=>{if(event.target.closest('a,button'))closeMenu();});
  const actions=document.createElement('div');actions.className='calloria-sales-mobile-actions';actions.setAttribute('aria-label','Sales Desk workspace views');
  const makeViewButton=(view,label)=>{const b=document.createElement('button');b.type='button';b.dataset.salesViewTarget=view;b.textContent=label;b.setAttribute('aria-pressed',view==='pipeline'?'true':'false');return b;};
  const pipelineButton=makeViewButton('pipeline','Pipeline');
  const createButton=makeViewButton('create','New opportunity');
  actions.append(pipelineButton,createButton);
  heading.insertAdjacentElement('afterend',actions);
  const createBack=document.createElement('button');createBack.type='button';createBack.className='calloria-sales-back';createBack.textContent='← Back to pipeline';
  createPanel.insertBefore(createBack,createPanel.firstChild);
  const detailBack=document.createElement('button');detailBack.type='button';detailBack.className='calloria-sales-back';detailBack.textContent='← Back to opportunities';
  detail.insertBefore(detailBack,detail.firstChild);
  const list=document.querySelector('#opportunity-list');
  const stageFilter=document.querySelector('#stage-filter');
  const setView=(view,{focus=true}={})=>{
    if(!['pipeline','create','detail'].includes(view))return;
    shell.dataset.calloriaSalesView=view;
    for(const b of actions.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.salesViewTarget===view));
    if(view==='pipeline'&&focus){const selected=list?.querySelector('.opportunity-card.selected');(selected||stageFilter)?.focus?.();}
    if(view==='create'&&focus){const first=createPanel.querySelector('select,input,textarea');first?.focus?.();}
    if(view==='detail'&&focus){const first=detail.querySelector('.calloria-sales-back');first?.focus?.();}
    closeMenu();
  };
  actions.addEventListener('click',event=>{const b=event.target.closest('button[data-sales-view-target]');if(b)setView(b.dataset.salesViewTarget);});
  createBack.addEventListener('click',()=>setView('pipeline'));
  detailBack.addEventListener('click',()=>setView('pipeline'));
  // renderDetail() changes the native hidden property only after the existing
  // authenticated selection call succeeds. Observe that state; do not shadow it.
  const detailObserver=new MutationObserver(()=>{
    if(!detail.hidden&&window.matchMedia('(max-width: 900px)').matches)setView('detail',{focus:false});
    if(detail.hidden&&shell.dataset.calloriaSalesView==='detail'&&window.matchMedia('(max-width: 900px)').matches)setView('pipeline',{focus:false});
  });
  detailObserver.observe(detail,{attributes:true,attributeFilter:['hidden']});
  // Subsequent selections happen while the detail remains unhidden. Observe the
  // original workbench's rendered opportunity identifier so a second selection
  // still returns the user from Pipeline to Detail after the API response.
  const detailIdentity=workspace.querySelector('#opp-id');
  let lastIdentity=detailIdentity?.textContent||'';
  if(detailIdentity){
    const identityObserver=new MutationObserver(()=>{
      const current=detailIdentity.textContent||'';
      if(current&&current!==lastIdentity){lastIdentity=current;if(!detail.hidden&&window.matchMedia('(max-width: 900px)').matches)setView('detail',{focus:false});}
    });
    identityObserver.observe(detailIdentity,{childList:true,characterData:true,subtree:true});
  }
  // The workbench rebuilds the queue after a selected opportunity is fetched.
  // A user can reselect the same row after Back, in which case the id text can
  // remain identical and the detail's hidden attribute is already false.
  // Observe a queue rebuild only when an actual opportunity card was clicked.
  let queueSelectionPending=false;
  let queueSelectionTimer=0;
  list?.addEventListener('click',event=>{
    if(!event.target.closest('.opportunity-card'))return;
    queueSelectionPending=true;
    window.clearTimeout(queueSelectionTimer);
    queueSelectionTimer=window.setTimeout(()=>{queueSelectionPending=false;},30000);
  });
  if(list){
    const queueObserver=new MutationObserver(()=>{
      if(queueSelectionPending&&!detail.hidden&&window.matchMedia('(max-width: 900px)').matches){
        queueSelectionPending=false;window.clearTimeout(queueSelectionTimer);setView('detail',{focus:false});
      }
    });
    queueObserver.observe(list,{childList:true,subtree:true});
  }
  // Provide a compact expandable portfolio on phones; desktop always shows it.
  if(portfolio){
    const portfolioHead=portfolio.querySelector('.panel-heading');
    const note=portfolioHead?.querySelector('.small');
    if(note)note.classList.add('portfolio-heading-note');
    portfolio.dataset.calloriaSalesPortfolio='closed';
    const portfolioToggle=document.createElement('button');portfolioToggle.type='button';portfolioToggle.className='button outline calloria-sales-portfolio-toggle';portfolioToggle.textContent='Show product reference';portfolioToggle.setAttribute('aria-expanded','false');
    portfolioHead?.append(portfolioToggle);
    portfolioToggle.addEventListener('click',()=>{
      const open=portfolio.dataset.calloriaSalesPortfolio!=='open';
      portfolio.dataset.calloriaSalesPortfolio=open?'open':'closed';
      portfolioToggle.textContent=open?'Hide product reference':'Show product reference';
      portfolioToggle.setAttribute('aria-expanded',String(open));
      if(open)portfolio.scrollIntoView({block:'start',behavior:'smooth'});
    });
  }
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      if(nav.dataset.calloriaSalesMenu==='open'){closeMenu({restoreFocus:true});return;}
      if(window.matchMedia('(max-width: 900px)').matches&&shell.dataset.calloriaSalesView!=='pipeline'){
        const previous=shell.dataset.calloriaSalesView;setView('pipeline');
      }
    }
  });
  const workspaceObserver=new MutationObserver(()=>{
    if(workspace.hidden){closeMenu();shell.dataset.calloriaSalesView='pipeline';}
  });
  workspaceObserver.observe(workspace,{attributes:true,attributeFilter:['hidden']});
  const query=window.matchMedia('(min-width: 901px)');
  query.addEventListener?.('change',event=>{if(event.matches)closeMenu();});
  // Expose only the presentation controller for deterministic acceptance tests.
  window.__CALLORIA_SALES_MOBILE__=Object.freeze({setView,closeMenu,getView:()=>shell.dataset.calloriaSalesView});
})();
