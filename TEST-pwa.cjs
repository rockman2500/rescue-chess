const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const scope = 'https://example.github.io/rescue-chess/';
const handlers = {};
const stores = new Map();
let online = true, claimed = false;
const asURL = value => typeof value === 'string' ? value : value.url;
const network = async value => {
  if (!online) throw Error('offline');
  const url = asURL(value);
  if (url.endsWith('Chase.png')) return new Response('sprite',{headers:{'content-type':'image/png'}});
  if (url.includes('/images/')) return new Response('not found',{status:404});
  return new Response('game shell or file',{headers:{'content-type':'text/html'}});
};
const makeCache = () => {
  const data = new Map();
  return {
    addAll: async urls => { for (const url of urls) { const res = await network(url); if (!res.ok) throw Error('missing shell'); data.set(asURL(url),res); }},
    put: async (url,res) => data.set(asURL(url),res.clone()),
    match: async url => data.get(asURL(url))?.clone()
  };
};
const caches = {
  open: async name => { if (!stores.has(name)) stores.set(name,makeCache()); return stores.get(name); },
  keys: async () => [...stores.keys()],
  delete: async name => stores.delete(name)
};
const self = {registration:{scope},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{claimed=true}}};
vm.runInNewContext(fs.readFileSync(__dirname+'/sw.js','utf8'),{self,caches,fetch:network,URL,Request,Response,Promise});
const life = async event => {let result;handlers[event]({waitUntil:p=>result=p});await result;};
const request = async (path,mode='cors') => {
 let result; handlers.fetch({request:{url:scope+path,method:'GET',mode},respondWith:p=>result=p}); return await result;
};
(async()=>{
 stores.set('unrelated-app',makeCache());
 stores.set('rescue-chess:'+scope+':v0',makeCache());
 await life('install'); await life('activate');
 assert(claimed);assert(stores.has('unrelated-app'));assert(!stores.has('rescue-chess:'+scope+':v0'));
 online=false;
 assert.equal((await request('','navigate')).status,200);
 assert.equal((await request('index.html','navigate')).status,200);
 assert.equal((await request('pwa.js')).status,200);
 assert.equal((await request('images/white/Chase.png')).status,200);
 assert.equal((await request('images/black/Zuma.png')).status,404);
 online=true; assert.equal((await request('','navigate')).status,200);
 console.log('PASS: cache install with missing optional sprites, scoped cleanup, offline navigation and script, cached image, missing image fallback, reconnection.');
})().catch(e=>{console.error(e);process.exitCode=1});
