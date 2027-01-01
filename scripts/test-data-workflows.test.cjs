'use strict';
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {createApp} = require('./test-data-harness.cjs');
const target = process.argv[2] || 'src/index.template.html';
const app = createApp(target);
function setup(schema) {
  const json = JSON.stringify({version:2,app:'test-data-generator',generator:'xmur3-mulberry32-v1',rows:3,seed:'workflow',...schema});
  app.run(`state = parseSchemaFile(${JSON.stringify(json)}); renderColumns()`);
  app.input(app.el('rowCount'),String(schema.rows ?? 3));
  app.input(app.el('seedInput'),'workflow');
}
function generate() {
  app.el('generateButton').click();
  const messages = app.complete();
  assert.ok(!messages.some(m=>m.type === 'error'),JSON.stringify(messages.at(-1)));
  return JSON.parse(app.run('JSON.stringify(generatedPreviewRows)'));
}
async function save(format) {
  if (format === 'cases') app.el('caseFile').click();
  else { app.el('exportFormat').value=format; app.el('saveOutputButton').click(); }
  const messages = app.complete();
  assert.equal(messages.at(-1).type,'complete',JSON.stringify(messages.at(-1)));
  return app.downloads.at(-1).blob;
}
const time = {id:'stamp',name:'at',type:'datetime',settings:{mode:'sequence',start:'2026-12-08T23:59:30',step:30,unit:'second',clock:'local'},parquetType:'timestamp_local_ms'};
const email = {id:'email',name:'email',type:'email',settings:{}};
async function check() {
  setup({rows:10,columns:[time,email],testPlan:{mode:'cases',cases:[{columnId:'email',code:'missing',count:1},{columnId:'email',code:'email.invalid_format',count:1}]}});
  const rows = generate();
  assert.equal(rows[0].at,'2026-12-08T23:59:30.000');
  assert.equal(rows[1].at,'2026-12-09T00:00:00.000');
  assert.ok(rows.slice(0,8).every(r=>r.email.includes('@example.com')));
  assert.equal(rows[8].email,null);
  assert.deepEqual(JSON.parse(await (await save('json')).text()), rows);
  const report = await save('cases');
  const lines = (await report.text()).split('\r\n');
  assert.equal(lines.length,3);
  assert.match(lines[1],/^9,email,missing,missing,null,/);
  assert.match(lines[2],/^10,email,invalid,email.invalid_format,/);
  assert.equal(app.downloads.at(-1).name,'test-data-cases.csv');
  assert.deepEqual([...new Uint8Array(await report.arrayBuffer()).slice(0,3)],[239,187,191]);
  assert.equal(app.run('parseSchemaFile(JSON.stringify(schemaPayload())).testPlan.cases.length'),2);

  const qty = {id:'qty',name:'quantity',type:'integer',settings:{min:3,max:3}};
  const price = {id:'price',name:'price',type:'money',settings:{min:0.1,max:0.1,step:0.1}};
  const total = {id:'total',name:'subtotal',type:'money',settings:{},relation:{kind:'subtotal',quantityId:'qty',unitPriceId:'price',scale:2}};
  const end = {id:'end',name:'end',type:'datetime',settings:{clock:'local'},relation:{kind:'endAfterStart',sourceId:'stamp',min:1,max:1,unit:'millisecond'}};
  setup({columns:[total,end,qty,price,time],testPlan:{mode:'cases',cases:[{columnId:'total',code:'relation.subtotal_mismatch',count:1},{columnId:'end',code:'relation.end_before_start',count:1}]}});
  const calculated=generate();
  assert.deepEqual(calculated.map(r=>r.subtotal),[0.3,0.31,0.3]);
  assert.equal(calculated[0].end,'2026-12-08T23:59:30.001');
  assert.equal(calculated[2].end,'2026-12-09T00:00:29.999');
  assert.throws(()=>setup({columns:[{...end,relation:{...end.relation,sourceId:'end'}}]}));
  assert.throws(()=>setup({rows:1,columns:[email],testPlan:{mode:'cases',cases:[{columnId:'email',code:'missing',count:2}]}}));
  setup({columns:[total,{...qty,test:{missing:100}},price]});
  assert.ok(generate().every(r=>r.subtotal === null));
  assert.match(await (await save('cases')).text(),/subtotal,missing,dependency\.missing,null,/);

  // The same null can mean either a missing input or an unusable input, even through a chain.
  const next = {...end,id:'next',name:'next',relation:{...end.relation,sourceId:'end'}};
  const malformed = {...time,test:{invalid:100}};
  setup({rows:8,columns:[malformed,end,next]});
  const mixed = generate();
  assert.deepEqual(mixed[0],{at:'not-a-datetime',end:null,next:null});
  const unavailable = mixed.filter(row=>row.at === 'not-a-datetime').length;
  assert.ok(unavailable < mixed.length, 'out-of-range but usable timestamps still produce end times');
  assert.ok(mixed.every(row => (row.at === 'not-a-datetime') === (row.end === null && row.next === null)));
  assert.equal(app.run('generatedTestCounts.missing'),0);
  assert.equal(app.run('generatedTestCounts.invalid'),mixed.length + 2*unavailable);
  assert.equal(app.el('previewBodyRows').children[0].querySelectorAll('.value-status.invalid').length,3);
  app.el('testSummary').querySelector('[data-example-mode="invalid"]').click();
  assert.deepEqual(app.el('testExampleRows').querySelectorAll('td').slice(3,9).map(td=>td.textContent),['1','end','null','1','next','null']);
  const dependencies = (await (await save('cases')).text()).split('\r\n').filter(line=>line.includes('dependency.'));
  assert.equal(dependencies.length,2*unavailable);
  for (const line of dependencies) assert.match(line,/^\d+,(end|next),invalid,dependency\.invalid,null,Source value cannot be used$/);
  assert.deepEqual(JSON.parse(await (await save('json')).text()),mixed);

  setup({columns:[malformed,{...end,test:{missing:100}},next]});
  assert.ok(generate().every(row=>row.end === null && row.next === null));
  const overrides = await (await save('cases')).text();
  assert.match(overrides,/end,missing,missing,null,/);
  assert.match(overrides,/next,missing,dependency\.missing,null,/);
  assert.doesNotMatch(overrides,/dependency\.invalid/);

  setup({columns:[{...time,parquetType:'timestamp_utc_ms',settings:{...time.settings,start:'2024-03-01T00:00:00',clock:'utc',offsetMinutes:540,step:-1,unit:'millisecond'}}]});
  assert.equal(generate()[1].at,'2024-02-29T14:59:59.999Z');
  setup({columns:[time],testPlan:{mode:'cases',cases:[{columnId:'stamp',code:'datetime.malformed',count:1}]}});
  generate(); app.el('exportFormat').value='parquet';
  const before = app.downloads.length;
  app.el('saveOutputButton').click();
  assert.match(app.complete().at(-1).message,/^parquet-type:0:3/);
  assert.equal(app.downloads.length,before);
  app.el('asString').click(); assert.equal(app.complete().at(-1).type,'complete');
  assert.equal(app.run("state.columns[0].parquetType"),'string');

  // A wide step can exceed double precision even though every generated value is safe.
  const wide = {id:'wide',name:'n',type:'sequence',settings:{start:-9007199254740991,step:5000000000000001}};
  const expected = [-9007199254740991,-4007199254740990,992800745259011,5992800745259012];
  setup({rows:4,columns:[wide]});
  assert.deepEqual(generate().map(r=>r.n),expected);
  assert.deepEqual(JSON.parse(await (await save('json')).text()).map(r=>r.n),expected);
  setup({rows:4,columns:[wide],testPlan:{mode:'cases',cases:[{columnId:'wide',code:'sequence.at_max',count:1}]}});
  assert.equal(generate().at(-1).n,expected.at(-1));

  function field(index, selector, value) {
    const input = app.el('columnList').children[index].querySelector(selector);
    assert.ok(input,selector);
    input.value = value; input.dispatch('change');
  }
  setup({columns:[{...time,id:'start'}, {...time,id:'middle',name:'middle'}, {...time,id:'finish',name:'finish'}]});
  for (const [index,source] of [[2,'middle'],[1,'start']]) {
    field(index,'[data-relation="kind"]','endAfterStart');
    field(index,'[data-relation="sourceId"]',source);
  }
  field(0,'[data-setting="clock"]','utc');
  assert.deepEqual(JSON.parse(app.run('JSON.stringify(parseSchemaFile(JSON.stringify(schemaPayload())).columns.map(c=>[c.settings.clock,c.parquetType]))')),
    Array.from({length:3},()=>['utc','timestamp_utc_ms']));
  assert.ok(generate()[0].finish.endsWith('Z'));
  assert.equal(app.run('loadSettings().columns[2].settings.clock'),'utc');

  setup({columns:[email],testPlan:{mode:'cases',cases:[{columnId:'email',code:'email.invalid_format',count:1},{columnId:'email',code:'missing',count:1}]}});
  field(0,'[data-role="type"]','integer');
  assert.deepEqual(JSON.parse(app.run('JSON.stringify(state.testPlan.cases.map(c=>c.code))')),['missing']);
  const caseMode = app.el('caseMode');
  caseMode.value='mix'; caseMode.dispatch('change');
  assert.equal(typeof generate()[0].email,'number');
  field(0,'[data-test-setting="invalid"]','65');
  field(0,'[data-test-setting="missing"]','65');
  caseMode.value='cases'; caseMode.dispatch('change');
  assert.equal(generate().at(-1).email,null);
  assert.equal(app.run('loadSettings().testPlan.mode'),'cases');
  app.input(app.el('caseRows').querySelector('[data-case="count"]'),'');
  caseMode.value='mix'; caseMode.dispatch('change');
  field(0,'[data-test-setting="invalid"]','0'); field(0,'[data-test-setting="missing"]','0');
  generate();
  assert.equal(app.run("loadSettings().testPlan.cases[0].count"),'');
  caseMode.value='cases'; caseMode.dispatch('change');
  const caseColumn = app.el('caseRows').querySelector('[data-case="columnId"]');
  caseColumn.value=''; caseColumn.dispatch('change');
  caseMode.value='mix'; caseMode.dispatch('change');
  generate();
  assert.equal(app.run("loadSettings().testPlan.cases[0].columnId"),'');

  setup({columns:[{id:'start',name:'start',type:'datetime',settings:{format:'space',start:'1969-12-31T23:59',end:'1970-01-01T00:00'}},
    {id:'end',name:'end',type:'datetime',settings:{},relation:{kind:'endAfterStart',sourceId:'start',min:0,max:0,unit:'millisecond'}}]});
  for (const r of generate()) assert.equal(r.end,r.start.replace(' ','T')+'.000Z');

  // A settings file can finish reading after another selection or an editor change.
  const payload = app.run('JSON.stringify(schemaPayload())');
  let finishFirst;
  const first = app.run('loadSchemaFile')({size:10,text:()=>new Promise(resolve=>{finishFirst=resolve;})});
  const later = app.run('loadSchemaFile')({size:10,text:async()=>payload});
  await app.settle(); app.el('appConfirmOk').click(); await later;
  finishFirst(payload); await first;
  assert.equal(app.el('appConfirmDialog').open,false);
  let finishOld;
  const stale = app.run('loadSchemaFile')({size:10,text:()=>new Promise(resolve=>{finishOld=resolve;})});
  app.input(app.el('seedInput'),'new seed'); finishOld(payload); await stale;
  assert.equal(app.el('appConfirmDialog').open,false);
  assert.equal(app.el('seedInput').value,'new seed');

  const input = '\uFEFFcode,"label,ja",when\r\n00123,"two\r\nlines",2024-02-29\r\n00345,"A ""quote""",2024-03-01';
  const samples = JSON.parse(app.run(`JSON.stringify(sampleCsv(${JSON.stringify(input)}))`));
  assert.deepEqual(samples[0],['code','label,ja','when']);
  assert.equal(samples[1][1],'two\r\nlines');
  assert.equal(app.run("inferCsvType('code',['00123'])"),'string');
  assert.equal(app.run("inferCsvType('date',['2024-02-29'])"),'date');
  assert.throws(()=>app.run(`sampleCsv('A,B\\n"unfinished')`));
  assert.throws(()=>app.run(`sampleCsv('A,B\\n1,2,3')`));

  // Golden bytes generated with the released v1.2.0 implementation.
  const hashes = {csv:'f97380cdccefe86c528cf8afaf75077aa3e27fe677b03c101feabd89005deb7c',tsv:'b7b2b90c09135114245b6ba5312452c8bc5c769318ed11b5d874018d1a4a36e1',json:'d54003eb414db8039210a2ac4ef525e9035f986a1d7a2a81bd49256db01c89e8',jsonl:'710128c91407082f6e0e48c9ac3af8fea06e072c7203c2eab5babe958c124721',parquet:'8fae28bf269f0192cf24c45c3b8fcd02c377915958d1c9ffcc29c97ec8769952'};
  app.run("state = createInitialState(); state.columns = supportedTypes.map(type=>newColumn(type,type,'light')); state.columns.find(c=>c.type==='ja_kana').sourceColumnId=state.columns.find(c=>c.type==='ja_name').id; renderColumns()");
  app.input(app.el('rowCount'),'129'); app.input(app.el('seedInput'),'v120-compat'); generate();
  assert.equal(app.run('schemaPayload().version'),1);
  for (const [format,hash] of Object.entries(hashes)) {
    const bytes = await (await save(format)).arrayBuffer();
    assert.equal(createHash('sha256').update(Buffer.from(bytes)).digest('hex'),hash,format);
  }
  console.log('PASS v2 generation, relation rules, case report, CSV input, Parquet recovery and all five v1.2.0 golden files');
}
check().catch(error=>{console.error(error);process.exitCode=1;});
