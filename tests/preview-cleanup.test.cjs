'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {discover, remove} = require('../.github/scripts/preview-cleanup.cjs');

function fixture() {
  const repo = {id: 42};
  const pr = number => ({number, state:'closed', base:{ref:'main',repo}, head:{repo}});
  const prs = new Map([1,2,3,4,5,11].map(n=>[n,pr(n)]));
  prs.get(2).state = 'open';
  prs.get(3).head.repo = {id:99};
  prs.get(4).base.ref = 'other';
  prs.get(5).base.repo = {id:99};
  const args = {context:{repo:{owner:'owner',repo:'demo'},payload:{repository:repo}},
    core:{notice(){}, info(){}}, github:{rest:{pulls:{async get({pull_number}) {
      if (!prs.has(pull_number)) throw Object.assign(new Error('unknown PR'), {status:404});
      return {data:prs.get(pull_number)};
    }}}}};
  return {args, prs};
}

test('only closed PRs in the exact repository namespace are eligible across all pages', async () => {
  process.env.CLOUDFLARE_ACCOUNT_ID = 'a'.repeat(32);
  process.env.CLOUDFLARE_API_TOKEN = 'fixture';
  const {args} = fixture();
  const page1 = Array.from({length:100},()=>({name:'r999-pr-1'}));
  const page2 = ['r42-pr-1','r42-pr-2','r42-pr-3','r42-pr-4','r42-pr-5','r42-pr-11','r42-pr-999','r42-pr-01','r42-pr-11-more','bk-previews'];
  const pages = [];
  const result = await discover(args, async query => {
    const page = Number(new URLSearchParams(query).get('page'));
    pages.push(page);
    return {result:page === 1 ? page1 : page2.map(name=>({name})), result_info:{total_pages:2}};
  });
  assert.deepEqual(pages,[1,2]);
  assert.deepEqual(result,[1,11]);
});

test('deletion rechecks the PR after acquiring the deployment lock', async () => {
  const {args,prs} = fixture();
  const calls = [];
  const request = async (...args) => calls.push(args);
  prs.get(11).state = 'open';
  await remove(args,11,request);
  await remove(args,3,request);
  await remove(args,999,request);
  await assert.rejects(remove(args,-1,request), /Invalid PR/);
  assert.deepEqual(calls,[]);
  prs.get(11).state = 'closed';
  await remove(args,11,request);
  assert.deepEqual(calls,[['/r42-pr-11','DELETE']]);
});

test('repeated deletion accepts a missing preview but exposes provider and authorization errors', async t => {
  process.env.CLOUDFLARE_ACCOUNT_ID = 'a'.repeat(32);
  process.env.CLOUDFLARE_API_TOKEN = 'fixture';
  const {args} = fixture();
  const mocks = t.mock.method(globalThis,'fetch', async (url, options) => {
    assert.equal(new URL(url).pathname,'/client/v4/accounts/'+'a'.repeat(32)+'/workers/workers/bk-previews/previews/r42-pr-11');
    assert.equal(options.method,'DELETE');
    return {status:404};
  });
  await remove(args,11);
  mocks.mock.mockImplementation(async()=>({status:403,ok:false}));
  await assert.rejects(remove(args,11), /403/);
  mocks.mock.mockImplementation(async()=>({status:200,ok:true,json:async()=>({success:false})}));
  await assert.rejects(remove(args,11), /failed/);
});
