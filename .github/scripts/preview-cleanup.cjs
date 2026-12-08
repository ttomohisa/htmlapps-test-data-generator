'use strict';

async function cloudflare(suffix, method = 'GET') {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const token = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!/^[a-f0-9]{32}$/i.test(account || '') || !token) throw new Error('Missing or invalid Cloudflare configuration');
  const url = 'https://api.cloudflare.com/client/v4/accounts/' + account + '/workers/workers/bk-previews/previews' + suffix;
  const response = await fetch(url, { method, redirect: 'error', headers: {Authorization: 'Bearer ' + token} });
  if (response.status === 404 && method === 'DELETE') return;
  if (!response.ok) throw new Error('Cloudflare preview ' + method + ' failed with HTTP ' + response.status);
  const body = await response.json();
  if (body.success !== true) throw new Error('Cloudflare preview ' + method + ' failed');
  return body;
}

async function isClosed({github, context}, number) {
  const repo = context.payload.repository;
  let pr;
  try {
    ({data: pr} = await github.rest.pulls.get({...context.repo, pull_number: number}));
  } catch (err) {
    if (err.status === 404) return false;
    throw err;
  }
  return pr.number === number && pr.state === 'closed' && pr.base.ref === 'main' &&
    pr.base.repo.id === repo.id && pr.head.repo?.id === repo.id;
}

async function discover(args, request = cloudflare) {
  if (!process.env.CLOUDFLARE_API_TOKEN?.trim() && !process.env.CLOUDFLARE_ACCOUNT_ID?.trim()) {
    args.core.notice('Cloudflare previews are not configured');
    return [];
  }
  const repoId = args.context.payload.repository.id;
  const prefix = 'r' + repoId + '-pr-';
  const numbers = new Set();
  for (let page = 1; ; page++) {
    const data = await request('?order_by=name&order=asc&per_page=100&page=' + page);
    if (!Array.isArray(data.result)) throw new Error('Unexpected Cloudflare preview list');
    for (const preview of data.result) {
      if (typeof preview.name !== 'string' || !preview.name.startsWith(prefix)) continue;
      const number = Number(preview.name.slice(prefix.length));
      if (Number.isSafeInteger(number) && number > 0 && preview.name === prefix + number) numbers.add(number);
    }
    const totalPages = data.result_info?.total_pages;
    if (Number.isInteger(totalPages) ? page >= totalPages : data.result.length < 100) break;
  }
  const closed = [];
  for (const number of numbers) {
    if (await isClosed(args, number)) closed.push(number);
    // GitHub limits a matrix to 256 jobs. Remaining previews are picked up next run.
    if (closed.length === 256) break;
  }
  return closed;
}

async function remove(args, number, request = cloudflare) {
  if (!Number.isSafeInteger(number) || number < 1) throw new Error('Invalid PR number');
  if (!await isClosed(args, number)) {
    args.core.notice('Skipping PR #' + number + ' after rechecking its state');
    return;
  }
  const name = 'r' + args.context.payload.repository.id + '-pr-' + number;
  await request('/' + name, 'DELETE');
  args.core.info('Preview removed or already absent: ' + name);
}

module.exports = {discover, remove};
