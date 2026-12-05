/**
 * CALLORIA / FLOORSHIFT 3D v8.16.2 — Operations Intelligence responsive layer.
 * Injects layout CSS + progressive enhancement only into operations-intelligence.html.
 * Authentication, RLS/Edge Function aggregation, privacy scope, report calculations
 * and refresh behavior remain owned by the original workbench and server function.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME='calloria-operations-intelligence-mobile-v8162';
const REQUIRED_ORDER=[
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
  'calloria-support-router-mobile-v8161',
  PLUGIN_NAME
];
const ENTRY_KEY='operationsIntelligence';
const ENTRY_FILE='operations-intelligence.html';
const HTML_CONTRACTS=[
  'class="oi-topbar"','class="oi-brand"','aria-label="Staff navigation"',
  'class="oi-shell"','id="oi-login"','id="oi-login-form"','id="oi-workspace"',
  'class="oi-heading-row"','class="oi-toolbar"','class="oi-range"',
  'class="oi-metric-grid"','class="oi-grid two"','class="oi-risk-grid"',
  'class="oi-staff-grid"','id="oi-channel-chart"','id="oi-department-table"',
  'id="oi-daily-chart"','class="oi-quality-grid"','id="oi-delivery-table"',
  'class="oi-voice-grid"','id="oi-personal-banner"'
];
const WORKBENCH_CONTRACTS=[
  "function renderChannels(rows)",
  'function renderTable(containerId,headers,rows,empty)',
  'function renderDaily(rows)',
  "renderTable('oi-department-table'",
  "renderTable('oi-delivery-table'",
  "supabase.auth.signInWithPassword",
  "functions/v1/calloria-operations-intelligence",
  "$('oi-personal-banner').hidden=access.view!=='personal'",
  "setInterval(()=>{if(!document.hidden)refresh();},60000)",
  'Customer message content is excluded.'
];
// Accept valid JavaScript object-property spellings: Authorization, 'Authorization', or "Authorization".
// The token must still come from the authenticated Supabase session.
const SESSION_BEARER_AUTHORIZATION = /(?:[\"']Authorization[\"']|Authorization)\s*:\s*`Bearer\s*\$\{\s*session\.access_token\s*\}`/;
export function hasSessionBearerAuthorization(workbench){
  return SESSION_BEARER_AUTHORIZATION.test(String(workbench));
}
const ENGINE_CONTRACTS=[
  'export function normaliseSnapshot',
  'export function formatCount',
  'export function formatPercent',
  'export function formatMinutes',
  'export function formatSeconds'
];
const CSS_FILE='calloria-operations-intelligence-mobile-v8162.css';
const JS_FILE='calloria-operations-intelligence-mobile-v8162.js';
const MARKER='data-calloria-operations-intelligence-mobile-v8162';
function uniqueIndex(plugins,name){const ix=[];plugins.forEach((p,i)=>{if(p?.name===name)ix.push(i)});if(ix.length!==1)throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${ix.length}.`);return ix[0];}
function resolveFile(root,value){return path.isAbsolute(value)?value:path.resolve(root,value);}
export function calloriaOperationsIntelligenceMobileV8162Plugin(){
  return {
    name:PLUGIN_NAME,
    enforce:'post',
    configResolved(config){
      const plugins=Array.isArray(config.plugins)?config.plugins:[];
      const indexes=REQUIRED_ORDER.map(n=>uniqueIndex(plugins,n));
      if(!indexes.every((v,i)=>i===0||indexes[i-1]<v))throw new Error(`[${PLUGIN_NAME}] The cumulative workforce/mobile plugin order through Support Router must be preserved.`);
      if(config.base!=='/')throw new Error(`[${PLUGIN_NAME}] Public-root asset URLs require Vite base '/'.`);
      const root=config.root||process.cwd();
      const input=config.build?.rollupOptions?.input||{};
      if(typeof input[ENTRY_KEY]!=='string'||path.basename(input[ENTRY_KEY])!==ENTRY_FILE)throw new Error(`[${PLUGIN_NAME}] ${ENTRY_KEY} must point to ${ENTRY_FILE}.`);
      const htmlPath=resolveFile(root,input[ENTRY_KEY]);
      const publicDir=config.publicDir?(path.isAbsolute(config.publicDir)?config.publicDir:path.resolve(root,config.publicDir)):path.resolve(root,'public');
      for(const f of [CSS_FILE,JS_FILE]){const p=path.join(publicDir,f);if(!fs.existsSync(p)||!fs.statSync(p).isFile())throw new Error(`[${PLUGIN_NAME}] Required asset is missing: ${p}.`);}
      if(!fs.existsSync(htmlPath)||!fs.statSync(htmlPath).isFile())throw new Error(`[${PLUGIN_NAME}] Required page is missing: ${htmlPath}.`);
      const html=fs.readFileSync(htmlPath,'utf8');
      for(const c of HTML_CONTRACTS)if(!html.includes(c))throw new Error(`[${PLUGIN_NAME}] ${ENTRY_FILE} is missing required markup: ${c}.`);
      const sources=['styles/operations-intelligence.css','js/operations-intelligence-workbench.js','js/operations-intelligence-engine.js'].map(f=>resolveFile(root,f));
      for(const p of sources)if(!fs.existsSync(p)||!fs.statSync(p).isFile())throw new Error(`[${PLUGIN_NAME}] Required original source file is missing: ${p}.`);
      const workbench=fs.readFileSync(sources[1],'utf8');
      for(const c of WORKBENCH_CONTRACTS)if(!workbench.includes(c))throw new Error(`[${PLUGIN_NAME}] Existing aggregate reporting/auth workflow no longer satisfies contract: ${c}.`);
      if(!hasSessionBearerAuthorization(workbench))throw new Error(`[${PLUGIN_NAME}] Existing aggregate reporting/auth workflow must send the signed-in session access token as an Authorization Bearer token (quoted or unquoted header key).`);
      const engine=fs.readFileSync(sources[2],'utf8');
      for(const c of ENGINE_CONTRACTS)if(!engine.includes(c))throw new Error(`[${PLUGIN_NAME}] Existing metrics engine no longer satisfies contract: ${c}.`);
      console.info(`[${PLUGIN_NAME}] Aggregate command centre, authentication, personal/team scope and privacy boundaries validated.`);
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
export const CALLORIA_OPERATIONS_INTELLIGENCE_MOBILE_V8162=Object.freeze({version:'8.16.2',pluginName:PLUGIN_NAME,entry:ENTRY_FILE,cssFile:CSS_FILE,runtimeFile:JS_FILE,marker:MARKER});
