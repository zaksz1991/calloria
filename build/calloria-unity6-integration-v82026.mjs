import fs from 'node:fs';
import path from 'node:path';

const ENTER_PATTERN = /function enter3dFloor\(\)\s*\{\s*if\s*\(productionWorld\)\s*\{[\s\S]*?productionWorld\.enter\(\);\s*\}\s*\}/;
const EXIT_PATTERN = /function exit3dFloor\(\)\s*\{\s*close3dStationPanel\(\);\s*productionWorld\?\.exit\(\);\s*document\.body\.classList\.remove\('calloria-game-playing'\);\s*\}/;
const CLOSE_PANEL_ANCHOR = "function close3dStationPanel(){ $('#stationPanel')?.classList.add('hidden'); }";

export function transformCalloriaMainSource(source) {
  if (typeof source !== 'string') throw new TypeError('CALLORIA Unity 6 integration expects JavaScript source text.');
  const enterMatches = source.match(ENTER_PATTERN);
  const exitMatches = source.match(EXIT_PATTERN);
  if (!enterMatches || !exitMatches) {
    throw new Error('[CALLORIA Unity 6] main.js integration anchors changed. Refusing to apply a partial simulation bridge.');
  }
  let code = source.replace(ENTER_PATTERN, `async function enter3dFloor(){
  if(!productionWorld)return;
  document.body.classList.remove('calloria-assessment-mode');
  startPublicGameServices();
  $('#mouseLookNote')?.classList.add('hidden');
  const playerContext={displayName:String(state.applicantName||'Applicant').slice(0,80),hired:Boolean(state.hired),role:String(state.hired?(state.roleTitle||'Employee'):'Candidate').slice(0,80),level:Number(state.level||1)};
  try{
    const unityAvailable=Boolean(window.CalloriaUnity6&&await window.CalloriaUnity6.isAvailable());
    if(unityAvailable){
      productionWorld.exit();
      if($('#assetStatus'))$('#assetStatus').textContent='LOADING UNITY 6 SIMULATION…';
      const launched=await window.CalloriaUnity6.enter({container:$('#worldCanvas'),player:playerContext});
      if(launched){
        document.body.classList.add('calloria-game-launch','calloria-game-playing','calloria-unity-active');
        $('#headerStatus').textContent='UNITY 6 · LIVE WORKPLACE';
        $('#assetStatus').textContent='UNITY 6 SIMULATION READY';
        $('#immersiveHud')?.classList.remove('hidden');
        $('#stationHint')?.classList.add('hidden');
        return;
      }
    }
  }catch(error){
    console.warn('CALLORIA Unity 6 simulation unavailable; restoring the existing Three.js world.',error);
    toast('Unity simulation could not start. The standard 3D workplace will open instead.','warning');
  }
  document.body.classList.remove('calloria-unity-active');
  document.body.classList.add('calloria-game-launch','calloria-game-playing');
  if($('#assetStatus'))$('#assetStatus').textContent='THREE.JS WORKPLACE · FALLBACK MODE';
  productionWorld.enter();
}`);
  code = code.replace(EXIT_PATTERN, `function exit3dFloor(){
  close3dStationPanel();
  window.CalloriaUnity6?.exit?.();
  document.body.classList.remove('calloria-unity-active');
  productionWorld?.exit();
  document.body.classList.remove('calloria-game-playing');
  $('#immersiveHud')?.classList.add('hidden');
  $('#enterFloorButton')?.classList.remove('hidden');
  $('#headerStatus').textContent=state.hired?'EMPLOYEE WORKSPACE':'RECRUITMENT PORTAL';
  $('#assetStatus').textContent='3D WORKPLACE READY';
}`);
  if (!code.includes(CLOSE_PANEL_ANCHOR)) {
    throw new Error('[CALLORIA Unity 6] station-panel integration anchor changed. Refusing a partial bridge.');
  }
  code = code.replace(CLOSE_PANEL_ANCHOR, `${CLOSE_PANEL_ANCHOR}
window.addEventListener('calloria:unity-progress',event=>{
  const progress=Math.round(Math.max(0,Math.min(1,Number(event.detail?.progress)||0))*100);
  const status=$('#assetStatus');
  if(status)status.textContent='UNITY 6 SIMULATION · '+progress+'%';
});
window.addEventListener('calloria:unity-message',event=>{
  const detail=event.detail||{};
  if(detail.type==='stationSelected'){
    const stationId=Number(detail.stationId)||1;
    const label=String(detail.label||'CALLORIA workstation').slice(0,80);
    if(stationId===3){
      window.dispatchEvent(new CustomEvent('calloria:unity-practice-requested',{detail:{scenarioId:'inbound-delayed-delivery-v1'}}));
      return;
    }
    if(stationId===4){
      window.dispatchEvent(new CustomEvent('calloria:unity-practice-requested',{detail:{scenarioId:'outbound-service-followup-v1'}}));
      return;
    }
    if(stationId===5){
      window.dispatchEvent(new CustomEvent('calloria:unity-practice-requested',{detail:{scenarioId:'digital-support-account-access-v1'}}));
      return;
    }
    if(stationId===6){
      window.dispatchEvent(new CustomEvent('calloria:unity-practice-requested',{detail:{scenarioId:'supervisor-escalation-coaching-v1'}}));
      return;
    }
    if(stationId===8){
      window.dispatchEvent(new CustomEvent('calloria:unity-practice-requested',{detail:{scenarioId:'workforce-planning-shift-control-v1'}}));
      return;
    }
    if(!state.hired&&stationId===2){
      const panel=$('#stationPanel');
      if(panel){
        panel.innerHTML = '<div class="station-panel-top"><div><span class="panel-kicker">TRAINING PATHWAY PREVIEW</span><h3>Training &amp; OJT</h3></div><button type="button" class="station-close" data-station-close aria-label="Close">×</button></div><p>New employees complete product knowledge, CRM practice, call shadowing and supervised customer-care exercises here. Training records and trainer sign-off unlock only after an employment offer is accepted.</p><div class="station-panel-actions"><button class="station-action primary" type="button" data-station-action="recruitment">Continue recruitment</button><button class="station-action" type="button" data-station-close>Return to floor</button></div>';
        panel.classList.remove('hidden');
      }
      return;
    }
    open3dStationPanel({id:Number(detail.stationId)||1,label});
    const heading=$('#stationPanel h3');
    if(heading&&state.hired)heading.textContent=label;
  }
  if(detail.type==='simulationEvent'){
    window.dispatchEvent(new CustomEvent('calloria:unity-simulation-event',{detail}));
    if(detail.event==='orientation_completed'){
      const status=$('#assetStatus');
      if(status)status.textContent='UNITY 6 · FLOOR ORIENTATION COMPLETE';
      if(typeof toast==='function')toast('Floor orientation completed. This does not replace OJT evidence or trainer sign-off.','success');
    }
  }
  if(detail.type==='practiceCompleted'){
    window.dispatchEvent(new CustomEvent('calloria:unity-practice-completed',{detail}));
    const destinations={
      'inbound-delayed-delivery-v1':{stationId:3,area:'Inbound customer care',channel:'INBOUND'},
      'outbound-service-followup-v1':{stationId:4,area:'Outbound campaigns',channel:'OUTBOUND'},
      'digital-support-account-access-v1':{stationId:5,area:'Digital support',channel:'DIGITAL'},
      'voice-inbound-roleplay-v1':{stationId:12,area:'Voice practice booth',channel:'VOICE'},
      'qa-call-calibration-v1':{stationId:7,area:'Quality assurance',channel:'QA'},
      'supervisor-escalation-coaching-v1':{stationId:6,area:'Supervisor command',channel:'SUPERVISOR'},
      'workforce-planning-shift-control-v1':{stationId:8,area:'Workforce & career',channel:'WORKFORCE'}
    };
    const destination=destinations[detail.scenarioId];
    if(!destination)return;
    const status=$('#assetStatus');
    if(status)status.textContent='UNITY 6 · '+destination.channel+' PRACTICE REVIEW COMPLETE';
    const outcome=detail.passed?'Practice threshold met':'More practice recommended';
    if(typeof toast==='function')toast(destination.area+' practice: '+outcome+' · '+detail.score+'/'+detail.maxScore+'. This is not a live contact, CRM case, OJT sign-off or certification.','success');
    open3dStationPanel({id:destination.stationId,label:destination.area});
  }
});`);
  return code;
}

export function transformCalloriaIndexHtml(html) {
  if (typeof html !== 'string') throw new TypeError('CALLORIA Unity 6 integration expects HTML text.');
  if (!html.includes('id="worldCanvas"')) return html;
  const voiceRuntimeTag = '<script type="module" src="/js/calloria-unity6-voice-runtime-v82028.js"></script>';
  const hostTag = '<script type="module" src="/js/calloria-unity6-host.js"></script>';
  if (html.includes('/js/calloria-unity6-host.js')) {
    if (html.includes('/js/calloria-unity6-voice-runtime-v82028.js')) return html;
    if (!html.includes(hostTag)) throw new Error('[CALLORIA Unity 6] Existing Unity host tag changed. Refusing to insert the voice runtime out of order.');
    return html.replace(hostTag, `${voiceRuntimeTag}\n  ${hostTag}`);
  }
  const mainTag = '<script type="module" src="/js/main.js"></script>';
  if (!html.includes(mainTag)) {
    throw new Error('[CALLORIA Unity 6] index.html main.js script anchor changed. Refusing to omit the runtime host.');
  }
  const hostTags = '<link rel="stylesheet" href="/js/calloria-unity6-host.css" />\n  <script type="module" src="/js/calloria-unity6-voice-runtime-v82028.js"></script>\n  <script type="module" src="/js/calloria-unity6-host.js"></script>\n  ';
  return html.replace(mainTag, `${hostTags}${mainTag}`);
}

function isSafeUnityPath(value) {
  return typeof value === 'string'
    && value.startsWith('/unity/calloria/')
    && !value.includes('..')
    && !value.includes('\\');
}

function readManifest(root) {
  const manifestPath = path.join(root, 'public', 'unity', 'calloria', 'calloria-unity-config.json');
  if (!fs.existsSync(manifestPath)) return null;
  let config;
  try { config = JSON.parse(fs.readFileSync(manifestPath, 'utf8')); }
  catch (error) { throw new Error(`[CALLORIA Unity 6] Invalid Unity build manifest: ${error.message}`); }
  if (config.schemaVersion !== 1 || !String(config.unityVersion || '').startsWith('6000.3.') || config.buildTarget !== 'WebGL') {
    throw new Error('[CALLORIA Unity 6] Unity manifest must use schema 1, WebGL and the Unity 6.3 LTS (6000.3.x) line.');
  }
  if (config.compression !== 'disabled') {
    throw new Error('[CALLORIA Unity 6] This deployment contract expects an uncompressed Web player. Configure Vercel MIME/encoding headers before changing compression.');
  }
  for (const key of ['loaderUrl', 'dataUrl', 'frameworkUrl', 'codeUrl', 'streamingAssetsUrl']) {
    const value = config[key];
    if (!isSafeUnityPath(value)) {
      throw new Error(`[CALLORIA Unity 6] ${key} must be a safe same-origin /unity/calloria/ path.`);
    }
    if (key === 'streamingAssetsUrl') continue;
    const filePath = path.join(root, 'public', value.replace(/^\//, ''));
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      throw new Error(`[CALLORIA Unity 6] Referenced Web player file is missing: ${value}`);
    }
  }
  return config;
}

export function calloriaUnity6IntegrationPlugin() {
  let root = process.cwd();
  let outputDir = path.resolve(process.cwd(), 'dist');
  return {
    name: 'calloria-unity6-integration-v82026',
    enforce: 'post',
    configResolved(config) {
      root = config.root || process.cwd();
      outputDir = path.resolve(root, config.build?.outDir || 'dist');
    },
    transform(source, id) {
      const normalized = String(id || '').split('?')[0].replaceAll('\\', '/');
      if (!normalized.endsWith('/js/main.js')) return null;
      return { code: transformCalloriaMainSource(source), map: null };
    },
    transformIndexHtml(html, context) {
      const pagePath = String(context?.path || '');
      if (pagePath && !['/', '/index.html', 'index.html'].includes(pagePath)) return html;
      return transformCalloriaIndexHtml(html);
    },
    closeBundle() {
      const config = readManifest(root);
      if (!config) {
        if (process.env.CALLORIA_REQUIRE_UNITY6_WEB === '1') {
          throw new Error('[CALLORIA Unity 6] Unity Web build is required but public/unity/calloria/calloria-unity-config.json is absent.');
        }
        console.warn('[CALLORIA Unity 6] No compiled Unity Web player found. The existing Three.js workplace remains the active fallback.');
        return;
      }
      for (const key of ['loaderUrl', 'dataUrl', 'frameworkUrl', 'codeUrl']) {
        const bundledPath = path.join(outputDir, config[key].replace(/^\//, ''));
        if (!fs.existsSync(bundledPath)) {
          throw new Error(`[CALLORIA Unity 6] Vite output is missing ${config[key]}.`);
        }
      }
      const bundledManifest = path.join(outputDir, 'unity', 'calloria', 'calloria-unity-config.json');
      if (!fs.existsSync(bundledManifest)) {
        throw new Error('[CALLORIA Unity 6] Unity manifest was not copied into the production build.');
      }
      console.info(`[CALLORIA Unity 6] Verified Unity ${config.unityVersion} Web player in ${outputDir}.`);
    }
  };
}

export const __calloriaUnity6Test = Object.freeze({ ENTER_PATTERN, EXIT_PATTERN, CLOSE_PANEL_ANCHOR, isSafeUnityPath, readManifest });
