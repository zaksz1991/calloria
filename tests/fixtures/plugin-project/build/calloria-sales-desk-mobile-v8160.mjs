/**
 * CALLORIA / FLOORSHIFT 3D v8.16.0 — Sales Desk responsive workflow.
 * Entry-only stylesheet/runtime injection for sales-desk.html. This plugin
 * validates the existing Sales Desk render and permission-aware workflow;
 * it does not replace Auth, Edge Function calls, consent checks or pipeline logic.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-sales-desk-mobile-v8160';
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
  PLUGIN_NAME
];
const ENTRY_KEY='salesDesk';
const ENTRY_FILE='sales-desk.html';
const HTML_CONTRACTS=[
  'id="login-panel"','id="login-form"','id="workspace"','id="sign-out"',
  'class="page-heading"','class="metric-grid"','class="main-grid"',
  'class="panel create-panel"','class="panel pipeline-panel"','class="panel detail-panel"',
  'id="opportunity-form"','id="opportunity-list"','id="opportunity-detail"',
  'id="stage-filter"','id="recommendation-options"','id="stage-actions"',
  'id="followup-form"','id="event-list"','id="portfolio-grid"'
];
const WORKBENCH_CONTRACTS=[
  'function renderList()',
  'function renderDetail()',
  'async function loadQueue()',
  'async function selectOpportunity(id',
  'detail.hidden = false',
  "button.addEventListener('click', () => selectOpportunity(item.id))",
  "$('#opportunity-form').addEventListener('submit',createOpportunity)",
  "api('present_recommendations'",
  "api('schedule_followup'",
  'validateFollowUp({ purpose:'
];
const CSS_FILE='calloria-sales-desk-mobile-v8160.css';
const JS_FILE='calloria-sales-desk-mobile-v8160.js';
const MARKER='data-calloria-sales-desk-mobile-v8160';
function uniqueIndex(plugins,name){const ix=[];plugins.forEach((p,i)=>{if(p?.name===name)ix.push(i)});if(ix.length!==1)throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${ix.length}.`);return ix[0];}
function resolveFile(root,value){return path.isAbsolute(value)?value:path.resolve(root,value);}
export function calloriaSalesDeskMobileV8160Plugin(){
  return {
    name:PLUGIN_NAME,
    enforce:'post',
    configResolved(config){
      const plugins=Array.isArray(config.plugins)?config.plugins:[];
      const indexes=REQUIRED_ORDER.map(n=>uniqueIndex(plugins,n));
      if(!indexes.every((v,i)=>i===0||indexes[i-1]<v)) throw new Error(`[${PLUGIN_NAME}] Required plugin order through Omnichannel Inbox must be preserved.`);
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
      if(!html.includes('<nav')||!html.includes('id="opportunity-list"')||!html.includes('portfolio-panel'))throw new Error(`[${PLUGIN_NAME}] Sales Desk navigation, pipeline or portfolio structure is missing.`);
      const css=path.resolve(root,'styles/sales-desk.css');
      const js=path.resolve(root,'js/sales-desk-workbench.js');
      for(const p of [css,js])if(!fs.existsSync(p)||!fs.statSync(p).isFile())throw new Error(`[${PLUGIN_NAME}] Required original source file is missing: ${p}.`);
      const workbench=fs.readFileSync(js,'utf8');
      for(const c of WORKBENCH_CONTRACTS)if(!workbench.includes(c))throw new Error(`[${PLUGIN_NAME}] Existing workbench no longer satisfies workflow contract: ${c}.`);
      console.info(`[${PLUGIN_NAME}] Sales Desk mobile layer validated against existing authenticated opportunity workflow.`);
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
export const CALLORIA_SALES_DESK_MOBILE_V8160=Object.freeze({version:'8.16.0',pluginName:PLUGIN_NAME,entry:ENTRY_FILE,cssFile:CSS_FILE,runtimeFile:JS_FILE,marker:MARKER});
