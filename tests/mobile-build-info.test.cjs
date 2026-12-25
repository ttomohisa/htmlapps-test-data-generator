const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../src/index.template.html'),'utf8');
test('About this app is the final Help item and includes the complete app license',()=>{
 const {createApp}=require('../scripts/test-data-harness.cjs');
 for(const language of ['ja','en']) {
  const app=createApp(path.join(__dirname,'../src/index.template.html'),{language});
  const body=app.el('helpBody'),about=body.children.at(-1);
  assert.ok(about.classList.contains('build-details'));
  assert.equal(about.querySelector('[data-i18n="buildInfo"]').textContent,language==='ja'?'アプリ情報':'About this app');
  assert.equal(about.querySelector('[data-i18n="appLicense"]').textContent,language==='ja'?'本体ライセンス':'App license');
  assert.equal(about.querySelector('#appLicenseText').textContent.trim(),fs.readFileSync(path.join(__dirname,'../LICENSE'),'utf8').trim());
  assert.equal(app.document.querySelector('#dependencyCount'),null);
  assert.equal(app.el('footerVersion').textContent,'v'+JSON.parse(fs.readFileSync(path.join(__dirname,'../app.config.json'),'utf8')).version);
 }
});
test('informational footer and local-processing badge are hidden at the phone breakpoint',()=>{
 const css=html.match(/<style>([\s\S]*?)<\/style>/)[1];
 const start=css.search(/@media\s*\(max-width:\s*520px\)\s*\{/);assert.ok(start>=0);
 const open=css.indexOf('{',start);let depth=1,end=open+1;for(;end<css.length&&depth;end++){if(css[end]==='{')depth++;if(css[end]==='}')depth--;}
 assert.match(css.slice(open+1,end-1),/(?:^|})\s*footer\s*,\s*\.local-badge\s*\{\s*display:\s*none\s*;?\s*\}/);
});
test('keyboard disclosure clicks do not close Help; genuine backdrop clicks still do',()=>{
 const handler=html.match(/helpDialog\.addEventListener\('click',\s*event\s*=>\s*\{(.*?)\}\);/)[1];
 const dialog={closed:0,getBoundingClientRect(){return{left:20,right:300,top:20,bottom:400}},close(){this.closed++}};
 const run=new Function('helpDialog','event','closeHelp',handler);
 run(dialog,{target:{},clientX:0,clientY:0},()=>dialog.close());assert.equal(dialog.closed,0);
 run(dialog,{target:dialog,clientX:0,clientY:0},()=>dialog.close());assert.equal(dialog.closed,1);
});
