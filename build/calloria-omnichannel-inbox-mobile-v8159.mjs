/**
 * CALLORIA / FLOORSHIFT 3D v8.15.9 — Omnichannel inbox mobile workspace.
 * Injects a shared responsive layer into SMS, Email, WhatsApp, Live Chat and
 * Social inbox pages. It does not modify auth, routing, provider APIs, reply
 * eligibility, message delivery, customer consent, or workbench data logic.
 */
import fs from 'node:fs';
import path from 'node:path';

const PLUGIN_NAME = 'calloria-omnichannel-inbox-mobile-v8159';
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
  PLUGIN_NAME
];
const CHANNELS = [
  { key:'smsInbox', entry:'sms-inbox.html', page:'sms', list:'#thread-list', detail:'#thread-detail', listPanel:'.thread-panel', detailPanel:'.conversation-panel', source:'js/sms-inbox-workbench.js', css:'styles/sms-inbox.css', contracts:['function renderThreadList()', 'async function openThread(id)', "$('#thread-detail').hidden = false", "$('#message-history').replaceChildren()"] },
  { key:'emailInbox', entry:'email-inbox.html', page:'email', list:'#thread-list', detail:'#thread-detail', listPanel:'.thread-panel', detailPanel:'.message-panel', source:'js/email-inbox-workbench.js', css:'styles/email-inbox.css', contracts:['function renderThreadList()', 'async function openThread(id)', "$('#thread-detail').hidden = false", "$('#message-history').replaceChildren()"] },
  { key:'whatsappInbox', entry:'whatsapp-inbox.html', page:'whatsapp', list:'#conversation-list', detail:'#conversation-detail', listPanel:'aside.conversation-panel', detailPanel:'section.message-panel', source:'js/whatsapp-inbox-workbench.js', css:'styles/whatsapp-inbox.css', contracts:['function renderConversationList()', 'async function openConversation(id)', 'renderSelected(result)', 'setReplyAvailability(result.conversation)'] },
  { key:'liveChatInbox', entry:'live-chat-inbox.html', page:'live-chat', list:'#conversation-list', detail:'#conversation-detail', listPanel:'aside.conversation-panel', detailPanel:'section.message-panel', source:'js/live-chat-inbox-workbench.js', css:'styles/live-chat-inbox.css', contracts:['function renderList()', 'async function openConversation(id)', "$('#conversation-detail').hidden = false", "$('#message-history').replaceChildren()"] },
  { key:'socialInbox', entry:'social-inbox.html', page:'social', list:'#conversation-list', detail:'#conversation-detail', listPanel:'aside.conversation-panel', detailPanel:'section.message-panel', source:'js/social-inbox-workbench.js', css:'styles/social-inbox.css', contracts:['function renderConversationList()', 'async function openConversation(id)', "$('#conversation-detail').hidden = false", 'setReplyAvailability(result.conversation)'] }
];
const CSS_FILE = 'calloria-omnichannel-inbox-mobile-v8159.css';
const RUNTIME_FILE = 'calloria-omnichannel-inbox-mobile-v8159.js';
const MARKER = 'data-calloria-omnichannel-inbox-mobile-v8159';
function uniqueIndex(plugins, name) {
  const indices=[]; plugins.forEach((p,i)=>{ if(p?.name===name) indices.push(i); });
  if(indices.length!==1) throw new Error(`[${PLUGIN_NAME}] Expected ${name} exactly once; found ${indices.length}.`);
  return indices[0];
}
function resolveFile(root, value) { return path.isAbsolute(value) ? value : path.resolve(root,value); }
function entryFor(input,key) { return typeof input?.[key] === 'string' ? input[key] : null; }
export function calloriaOmnichannelInboxMobileV8159Plugin() {
  return {
    name:PLUGIN_NAME,
    enforce:'post',
    configResolved(config) {
      const plugins=Array.isArray(config.plugins)?config.plugins:[];
      const indexes=REQUIRED_ORDER.map(name=>uniqueIndex(plugins,name));
      if(!indexes.every((v,i)=>i===0||indexes[i-1]<v)) throw new Error(`[${PLUGIN_NAME}] Required plugin order through Voice Practice must be preserved.`);
      if(config.base!=='/') throw new Error(`[${PLUGIN_NAME}] Public-root URLs require Vite base '/'.`);
      const root=config.root||process.cwd();
      const input=config.build?.rollupOptions?.input||{};
      const publicDir=config.publicDir?(path.isAbsolute(config.publicDir)?config.publicDir:path.resolve(root,config.publicDir)):path.resolve(root,'public');
      for(const asset of [CSS_FILE,RUNTIME_FILE]) { const p=path.join(publicDir,asset); if(!fs.existsSync(p)||!fs.statSync(p).isFile()) throw new Error(`[${PLUGIN_NAME}] Required mobile asset is missing: ${p}.`); }
      for(const channel of CHANNELS) {
        const entry=entryFor(input,channel.key);
        if(!entry||path.basename(entry)!==channel.entry) throw new Error(`[${PLUGIN_NAME}] ${channel.key} must point to ${channel.entry}.`);
        const htmlPath=resolveFile(root,entry);
        if(!fs.existsSync(htmlPath)||!fs.statSync(htmlPath).isFile()) throw new Error(`[${PLUGIN_NAME}] Required page is missing: ${htmlPath}.`);
        const html=fs.readFileSync(htmlPath,'utf8');
        const staticContracts=['id="login-panel"','id="login-form"','id="workspace"','id="sign-out"',`id="${channel.list.slice(1)}"`,`id="${channel.detail.slice(1)}"`,'id="message-history"','id="reply-form"'];
        for(const contract of staticContracts) if(!html.includes(contract)) throw new Error(`[${PLUGIN_NAME}] ${channel.entry} is missing required markup: ${contract}.`);
        if(!html.includes('<nav')) throw new Error(`[${PLUGIN_NAME}] ${channel.entry} is missing staff navigation.`);
        const cssPath=path.resolve(root,channel.css), jsPath=path.resolve(root,channel.source);
        for(const source of [cssPath,jsPath]) if(!fs.existsSync(source)||!fs.statSync(source).isFile()) throw new Error(`[${PLUGIN_NAME}] Required existing source file is missing: ${source}.`);
        const workbench=fs.readFileSync(jsPath,'utf8');
        for(const contract of channel.contracts) if(!workbench.includes(contract)) throw new Error(`[${PLUGIN_NAME}] ${channel.source} no longer matches required workbench contract: ${contract}.`);
      }
      console.info(`[${PLUGIN_NAME}] Mobile inbox layer validated for ${CHANNELS.length} channel pages.`);
    },
    transformIndexHtml: {
      order:'post',
      handler(html,context={}) {
        const filename=typeof context.filename==='string'?context.filename.replaceAll('\\','/'):'';
        const channel=CHANNELS.find(item=>path.posix.basename(filename)===item.entry);
        if(!channel) return {html,tags:[]};
        const tags=[];
        if(!html.includes(`${MARKER}="css"`)) tags.push({tag:'link',attrs:{rel:'stylesheet',href:`/${CSS_FILE}`,[MARKER]:'css'},injectTo:'head'});
        if(!html.includes(`${MARKER}="runtime"`)) tags.push({tag:'script',attrs:{type:'module',src:`/${RUNTIME_FILE}`,[MARKER]:'runtime'},injectTo:'body'});
        return {html,tags};
      }
    }
  };
}
export const CALLORIA_OMNICHANNEL_INBOX_MOBILE_V8159=Object.freeze({version:'8.15.9',pluginName:PLUGIN_NAME,channels:CHANNELS.map(({entry,page})=>({entry,page})),cssFile:CSS_FILE,runtimeFile:RUNTIME_FILE,marker:MARKER});
