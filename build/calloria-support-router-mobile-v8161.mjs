/**
 * CALLORIA / FLOORSHIFT 3D v8.16.1 — public Support Router responsive experience.
 * Entry-only CSS/runtime injection for support-router.html. It validates the
 * original guest request and private status-check contracts; it does not
 * replace request validation, redaction, consent, routing or Edge Function logic.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-support-router-mobile-v8161';
const REQUIRED_ORDER = [
  'calloria-production-integration-gate-v8',
  'calloria-mobile-first-rebuild-v814',
  'calloria-assessment-mobile-v8144',
  'calloria-agent-desk-mobile-v8150',
  'calloria-agent-desk-mobile-v8151',
  'calloria-case-crm-mobile-v8152',
  'calloria-knowledge-operations-mobile-v8154',
  'calloria-workforce-control-mobile-v8155',
  'calloria-performance-career-mobile-v8156',
  'calloria-routing-control-mobile-v8157',
  'calloria-voice-practice-mobile-v8158',
  'calloria-omnichannel-inbox-mobile-v8159',
  'calloria-sales-desk-mobile-v8160',
  PLUGIN_NAME
];
const ENTRY_KEY='supportRouter';
const ENTRY_FILE='support-router.html';
const HTML_CONTRACTS=[
  'class="topbar"','class="shell"','class="hero"','class="trust-row"',
  'class="content-grid"','class="panel form-panel"','id="platform-options"',
  'id="route-form"','id="intent"','id="language"','id="subject"','id="summary"',
  'id="storage-consent"','id="submit-status"','class="side-column"',
  'class="panel self-service"','class="panel safety-panel"',
  'class="panel tracking-panel"','id="track-form"','id="track-reference"',
  'id="track-token"','id="track-result"'
];
const WORKBENCH_CONTRACTS=[
  'function renderPlatforms()',
  'function renderSelectedHelp()',
  'function renderCreated(result)',
  'validateCustomerRequest({',
  "api('submit_request'",
  "api('request_status'",
  "$('#route-form').addEventListener('submit'",
  "$('#track-form').addEventListener('submit'",
  'navigator.clipboard.writeText(result.accessToken)',
  'renderPlatforms(); renderSelectedHelp();'
];
const ENGINE_CONTRACTS=[
  'export const PLATFORMS = Object.freeze([',
  'export function validateCustomerRequest(input = {})',
  'export function redactSensitive(value)',
  'Choose the type of help you need.',
  'Choose a valid RuffNeck platform or game.'
];
const CSS_FILE='calloria-support-router-mobile-v8161.css';
const JS_FILE='calloria-support-router-mobile-v8161.js';
const MARKER='data-calloria-support-router-mobile-v8161';
function uniqueIndex(plugins,name){const ix=[];plugins.forEach((p,i)=>{if(p?.name===name)ix.push(i)});if(ix.length!==1)throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${ix.length}.`);return ix[0];}
function resolveFile(root,value){return path.isAbsolute(value)?value:path.resolve(root,value);}
export function calloriaSupportRouterMobileV8161Plugin(){
  return {
    name:PLUGIN_NAME,
    enforce:'post',
    configResolved(config){
      const plugins=Array.isArray(config.plugins)?config.plugins:[];
      const indexes=REQUIRED_ORDER.map(n=>uniqueIndex(plugins,n));
      if(!indexes.every((v,i)=>i===0||indexes[i-1]<v)) throw new Error(`[${PLUGIN_NAME}] Required integration order through Sales Desk must be preserved.`);
      if(config.base!=='/') throw new Error(`[${PLUGIN_NAME}] Public-root asset URLs require Vite base '/'.`);
      const root=config.root||process.cwd();
      const input=config.build?.rollupOptions?.input||{};
      if(typeof input[ENTRY_KEY]!=='string'||path.basename(input[ENTRY_KEY])!==ENTRY_FILE) throw new Error(`[${PLUGIN_NAME}] ${ENTRY_KEY} must point to ${ENTRY_FILE}.`);
      const htmlPath=resolveFile(root,input[ENTRY_KEY]);
      const publicDir=config.publicDir?(path.isAbsolute(config.publicDir)?config.publicDir:path.resolve(root,config.publicDir)):path.resolve(root,'public');
      for(const f of [CSS_FILE,JS_FILE]){const p=path.join(publicDir,f);if(!fs.existsSync(p)||!fs.statSync(p).isFile())throw new Error(`[${PLUGIN_NAME}] Required asset is missing: ${p}.`);}
      if(!fs.existsSync(htmlPath)||!fs.statSync(htmlPath).isFile())throw new Error(`[${PLUGIN_NAME}] Required page is missing: ${htmlPath}.`);
      const html=fs.readFileSync(htmlPath,'utf8');
      for(const c of HTML_CONTRACTS)if(!html.includes(c))throw new Error(`[${PLUGIN_NAME}] ${ENTRY_FILE} is missing required markup: ${c}.`);
      const sourceFiles=['styles/support-router.css','js/support-router-workbench.js','js/routing-engine.js'];
      const sources=sourceFiles.map(f=>resolveFile(root,f));
      for(const p of sources)if(!fs.existsSync(p)||!fs.statSync(p).isFile())throw new Error(`[${PLUGIN_NAME}] Required original source file is missing: ${p}.`);
      const workbench=fs.readFileSync(sources[1],'utf8');
      for(const c of WORKBENCH_CONTRACTS)if(!workbench.includes(c))throw new Error(`[${PLUGIN_NAME}] Existing request workflow no longer satisfies contract: ${c}.`);
      const engine=fs.readFileSync(sources[2],'utf8');
      for(const c of ENGINE_CONTRACTS)if(!engine.includes(c))throw new Error(`[${PLUGIN_NAME}] Existing validation/privacy engine no longer satisfies contract: ${c}.`);
      console.info(`[${PLUGIN_NAME}] Guest Support Router and private status workflow validated; request, consent and redaction logic remain authoritative.`);
    },
    transformIndexHtml:{order:'post',handler(html,context={}){
      const filename=typeof context.filename==='string'?context.filename.replaceAll('\\','/') : '';
      if(path.posix.basename(filename)!==ENTRY_FILE)return {html,tags:[]};
      const tags=[];
      if(!html.includes(`${MARKER}="css"`))tags.push({tag:'link',attrs:{rel:'stylesheet',href:`/${CSS_FILE}`,[MARKER]:'css'},injectTo:'head'});
      if(!html.includes(`${MARKER}="runtime"`))tags.push({tag:'script',attrs:{type:'module',src:`/${JS_FILE}`,[MARKER]:'runtime'},injectTo:'body'});
      return {html,tags};
    }}
  };
}
export const CALLORIA_SUPPORT_ROUTER_MOBILE_V8161=Object.freeze({version:'8.16.1',pluginName:PLUGIN_NAME,entry:ENTRY_FILE,cssFile:CSS_FILE,runtimeFile:JS_FILE,marker:MARKER});
