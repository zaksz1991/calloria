import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { calloriaOmnichannelInboxMobileV8159Plugin } from '../build/calloria-omnichannel-inbox-mobile-v8159.mjs';

const root=path.resolve('tests/fixtures/plugin-project');
const channels=[['smsInbox','sms-inbox.html'],['emailInbox','email-inbox.html'],['whatsappInbox','whatsapp-inbox.html'],['liveChatInbox','live-chat-inbox.html'],['socialInbox','social-inbox.html']];
const prior=['calloria-production-integration-gate-v8','calloria-mobile-first-rebuild-v814','calloria-assessment-mobile-v8144','calloria-agent-desk-mobile-v8150','calloria-agent-desk-mobile-v8151','calloria-case-crm-mobile-v8152','calloria-knowledge-operations-mobile-v8154','calloria-workforce-control-mobile-v8155','calloria-performance-career-mobile-v8156','calloria-routing-control-mobile-v8157','calloria-voice-practice-mobile-v8158','calloria-omnichannel-inbox-mobile-v8159'];
function makePlugins(names=prior){return names.map(name=>({name}));}
function makeInput(){return Object.fromEntries(channels.map(([key,entry])=>[key,entry]));}
function config({names=prior,base='/',input=makeInput()}={}){return {name:'fixture',plugins:makePlugins(names),base,root,publicDir:'public',build:{rollupOptions:{input}}};}

test('v8.15.9 plugin validates all five inbox pages and earlier integration order',()=>{const p=calloriaOmnichannelInboxMobileV8159Plugin();assert.doesNotThrow(()=>p.configResolved(config()));});
test('plugin rejects missing SMS entry',()=>{const input=makeInput();delete input.smsInbox;assert.throws(()=>calloriaOmnichannelInboxMobileV8159Plugin().configResolved(config({input})),/smsInbox must point to sms-inbox.html/);});
test('plugin rejects incorrect Email entry',()=>{const input=makeInput();input.emailInbox='agent-desk.html';assert.throws(()=>calloriaOmnichannelInboxMobileV8159Plugin().configResolved(config({input})),/emailInbox must point to email-inbox.html/);});
test('plugin rejects out-of-order Voice Practice layer',()=>{const names=[...prior];[names[10],names[11]]=[names[11],names[10]];assert.throws(()=>calloriaOmnichannelInboxMobileV8159Plugin().configResolved(config({names})),/Required plugin order/);});
test('plugin rejects non-root Vite base',()=>assert.throws(()=>calloriaOmnichannelInboxMobileV8159Plugin().configResolved(config({base:'/app/'})),/Vite base/));
test('plugin validates live chat workbench workflow contract',()=>{const file=path.join(root,'js/live-chat-inbox-workbench.js');const original=fs.readFileSync(file,'utf8');try{fs.writeFileSync(file,original.replace('async function openConversation(id)','async function openThread(id)'));assert.throws(()=>calloriaOmnichannelInboxMobileV8159Plugin().configResolved(config()),/no longer matches required workbench contract/);}finally{fs.writeFileSync(file,original);}});
test('plugin validates CSS and runtime assets exist',()=>{const p=calloriaOmnichannelInboxMobileV8159Plugin();assert.doesNotThrow(()=>p.configResolved(config()));});
test('injects mobile layer only on SMS page',()=>{const p=calloriaOmnichannelInboxMobileV8159Plugin();const r=p.transformIndexHtml.handler('<html></html>',{filename:'/repo/sms-inbox.html'});assert.equal(r.tags.length,2);assert.ok(r.tags.some(t=>t.attrs.href?.includes('calloria-omnichannel')));});
test('injects mobile layer only on Email page',()=>{const p=calloriaOmnichannelInboxMobileV8159Plugin();assert.equal(p.transformIndexHtml.handler('<html></html>',{filename:'/repo/email-inbox.html'}).tags.length,2);});
test('injects mobile layer only on WhatsApp page',()=>{const p=calloriaOmnichannelInboxMobileV8159Plugin();assert.equal(p.transformIndexHtml.handler('<html></html>',{filename:'/repo/whatsapp-inbox.html'}).tags.length,2);});
test('injects mobile layer only on Live Chat page',()=>{const p=calloriaOmnichannelInboxMobileV8159Plugin();assert.equal(p.transformIndexHtml.handler('<html></html>',{filename:'/repo/live-chat-inbox.html'}).tags.length,2);});
test('injects mobile layer only on Social page',()=>{const p=calloriaOmnichannelInboxMobileV8159Plugin();assert.equal(p.transformIndexHtml.handler('<html></html>',{filename:'/repo/social-inbox.html'}).tags.length,2);});
test('does not inject on unrelated entry',()=>{const p=calloriaOmnichannelInboxMobileV8159Plugin();assert.deepEqual(p.transformIndexHtml.handler('<html></html>',{filename:'/repo/index.html'}).tags,[]);});
test('injection is idempotent when markers already exist',()=>{const p=calloriaOmnichannelInboxMobileV8159Plugin();const html='<html><head><link data-calloria-omnichannel-inbox-mobile-v8159="css"></head><body><script data-calloria-omnichannel-inbox-mobile-v8159="runtime"></script></body></html>';assert.equal(p.transformIndexHtml.handler(html,{filename:'/repo/social-inbox.html'}).tags.length,0);});
test('SMS fixture contains detail queue and reply fields',()=>{const html=fs.readFileSync(path.join(root,'sms-inbox.html'),'utf8');for(const id of ['thread-list','thread-detail','reply-form','message-history'])assert.ok(html.includes(`id="${id}"`));});
test('Email fixture contains detail queue and reply fields',()=>{const html=fs.readFileSync(path.join(root,'email-inbox.html'),'utf8');for(const id of ['thread-list','thread-detail','reply-form','message-history'])assert.ok(html.includes(`id="${id}"`));});
test('WhatsApp fixture contains detail queue and reply fields',()=>{const html=fs.readFileSync(path.join(root,'whatsapp-inbox.html'),'utf8');for(const id of ['conversation-list','conversation-detail','reply-form','message-history'])assert.ok(html.includes(`id="${id}"`));});
test('Live Chat fixture contains detail queue and reply fields',()=>{const html=fs.readFileSync(path.join(root,'live-chat-inbox.html'),'utf8');for(const id of ['conversation-list','conversation-detail','reply-form','message-history'])assert.ok(html.includes(`id="${id}"`));});
test('Social fixture contains detail queue and reply fields',()=>{const html=fs.readFileSync(path.join(root,'social-inbox.html'),'utf8');for(const id of ['conversation-list','conversation-detail','reply-form','message-history'])assert.ok(html.includes(`id="${id}"`));});
