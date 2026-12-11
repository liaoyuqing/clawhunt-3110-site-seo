#!/usr/bin/env node
// 对生产构建做一次独立的 SEO 断言：不依赖 Playwright，直接抓 HTML 校验。
import { spawn, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const samplesDir = path.resolve(root, '..', 'docs', 'seo-samples');
const port = Number(process.env.CHECK_PORT || 3110);
const base = 'http://127.0.0.1:' + port;

function readEnvFile() {
  const file = path.join(root, '.env.example');
  const parsed = {};
  if (!existsSync(file)) return parsed;
  const lines = readFileSync(file, 'utf8').split('\r\n').join('\n').split('\n');
  for (const line of lines) {
    const match = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (match) parsed[match[1]] = match[2];
  }
  return parsed;
}

const env = readEnvFile();
const SITE_URL = (env.NEXT_PUBLIC_SITE_URL || 'https://www.member-space.example').replace(/\/+$/, '');
const SITE_NAME = env.NEXT_PUBLIC_SITE_NAME || '云栖会员空间';
const DEFAULT_OG = env.NEXT_PUBLIC_DEFAULT_OG_IMAGE || '/og-default.png';
const seed = JSON.parse(readFileSync(path.join(root, 'data', 'seed.json'), 'utf8'));

const DAY_MS = 86400000;
const anchor = new Date();
anchor.setUTCHours(0, 0, 0, 0);

function shiftMonths(date, months) {
  const shifted = new Date(date.getTime());
  const day = shifted.getUTCDate();
  shifted.setUTCDate(1);
  shifted.setUTCMonth(shifted.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth() + 1, 0)).getUTCDate();
  shifted.setUTCDate(Math.min(day, lastDay));
  return shifted;
}

function startMs(event) {
  return anchor.getTime() + event.starts_in_days * DAY_MS;
}

const now = new Date();
const windowFrom = shiftMonths(now, -6).getTime();
const windowTo = shiftMonths(now, 12).getTime();
const inWindow = seed.events.filter((event) => {
  return event.is_public === true && startMs(event) >= windowFrom && startMs(event) <= windowTo;
});

let passed = 0;
const failed = [];

function check(name, ok, detail) {
  if (ok) {
    passed += 1;
    process.stdout.write('PASS ' + name + ' | ' + detail + '\n');
  } else {
    failed.push(name);
    process.stdout.write('FAIL ' + name + ' | ' + detail + '\n');
  }
}

function absolute(pathname) {
  if (pathname === '/' || pathname === '') return SITE_URL;
  return SITE_URL + (pathname.startsWith('/') ? pathname : '/' + pathname);
}

async function fetchPage(pathname) {
  const response = await fetch(base + pathname);
  const body = await response.text();
  return { status: response.status, body, contentType: response.headers.get('content-type') || '' };
}

function metaTags(html) {
  const tags = [];
  const tagRe = /<meta\b[^>]*>/gi;
  const attrRe = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)="([^"]*)"/g;
  let tagMatch;
  while ((tagMatch = tagRe.exec(html))) {
    const attrs = {};
    let attrMatch;
    attrRe.lastIndex = 0;
    while ((attrMatch = attrRe.exec(tagMatch[0]))) attrs[attrMatch[1].toLowerCase()] = attrMatch[2];
    tags.push(attrs);
  }
  return tags;
}

function metaContent(html, key, value) {
  for (const tag of metaTags(html)) {
    if (tag[key] === value) return tag.content || '';
  }
  return '';
}

function canonicalHrefs(html) {
  const hrefs = [];
  const tagRe = /<link\b[^>]*>/gi;
  let match;
  while ((match = tagRe.exec(html))) {
    const tag = match[0];
    if (!/rel="canonical"/i.test(tag)) continue;
    const href = /href="([^"]*)"/i.exec(tag);
    if (href) hrefs.push(href[1]);
  }
  return hrefs;
}

function jsonLdBlocks(html) {
  const blocks = [];
  const re = /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = re.exec(html))) blocks.push(match[1]);
  return blocks;
}

function writeSample(name, node) {
  mkdirSync(samplesDir, { recursive: true });
  const file = path.join(samplesDir, name);
  writeFileSync(file, JSON.stringify(node, null, 2) + '\n');
  process.stdout.write('SAMPLE ' + name + ' | ' + file + '\n');
}

const spaces = seed.spaces.filter((space) => space.published === true);
const routes = ['/', '/about', '/spaces', '/events', '/visit', '/apply'];
routes.push('/spaces/' + spaces[0].slug);
routes.push('/spaces/' + spaces[1].slug);
routes.push('/events/annual-member-summit');
routes.push('/events/city-chapter-mixer');

if (!existsSync(path.join(root, '.next', 'BUILD_ID'))) {
  process.stderr.write('missing .next/BUILD_ID, run npm run build first' + '\n');
  process.exit(2);
}

const server = spawn(
  process.execPath,
  [path.join(root, 'node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-p', String(port)],
  { cwd: root, env: process.env, stdio: ['ignore', 'ignore', 'pipe'] },
);
let serverLog = '';
server.stderr.on('data', (data) => {
  serverLog += String(data);
});

async function waitForServer() {
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try {
      const response = await fetch(base + '/robots.txt');
      if (response.ok) return;
    } catch (error) {
      // 端口尚未监听，继续等待
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error('server did not become ready: ' + serverLog.slice(-400));
}

function stopServer() {
  if (!server.pid) return;
  if (process.platform === 'win32') {
    spawnSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
  } else {
    server.kill('SIGTERM');
  }
}

function expectedOgImage(route) {
  const space = seed.spaces.find((item) => item.published === true && route === '/spaces/' + item.slug);
  if (space && space.og_image) return absolute(space.og_image);
  return absolute(DEFAULT_OG);
}

async function runChecks() {
  process.stdout.write('site=' + SITE_URL + ' name=' + SITE_NAME + ' base=' + base + '\n');

  for (const route of routes) {
    const page = await fetchPage(route);
    const hrefs = canonicalHrefs(page.body);
    const description = metaContent(page.body, 'name', 'description');
    const ogImage = metaContent(page.body, 'property', 'og:image');
    const title = (/<title>([\s\S]*?)<\/title>/i.exec(page.body) || [])[1] || '';

    check(
      'AC1 ' + route + ' canonical',
      page.status === 200 && hrefs.length === 1 && hrefs[0] === absolute(route),
      'status=' + page.status + ' count=' + hrefs.length + ' href=' + hrefs[0],
    );
    check(
      'AC1 ' + route + ' description',
      description.trim().length >= 30,
      description.trim().length + ' chars',
    );
    check('AC1 ' + route + ' title', title.endsWith(' | ' + SITE_NAME), 'title=' + title);
    check(
      'AC1 ' + route + ' og:image',
      ogImage === expectedOgImage(route),
      'og:image=' + ogImage,
    );
  }

  const sitemap = await fetchPage('/sitemap.xml');
  const locs = [];
  const locRe = /<loc>(.*?)<\/loc>/g;
  let locMatch;
  while ((locMatch = locRe.exec(sitemap.body))) locs.push(locMatch[1]);

  const expected = [];
  for (const page of seed.pages) expected.push(absolute(page.path));
  for (const space of spaces) expected.push(absolute('/spaces/' + space.slug));
  for (const event of inWindow) expected.push(absolute('/events/' + event.slug));

  const expectedSet = new Set(expected);
  const actualSet = new Set(locs);
  const missing = expected.filter((url) => !actualSet.has(url));
  const extra = locs.filter((url) => !expectedSet.has(url));
  const lastmods = (sitemap.body.match(/<lastmod>/g) || []).length;

  check(
    'AC2 sitemap set',
    sitemap.status === 200 && missing.length === 0 && extra.length === 0 && locs.length === expected.length,
    'status=' + sitemap.status + ' expected=' + expected.length + ' actual=' + locs.length + ' missing=' + missing.length + ' extra=' + extra.length,
  );
  check(
    'AC2 sitemap absolute urls',
    locs.every((url) => url === SITE_URL || url.startsWith(SITE_URL + '/')),
    'sample=' + locs[0],
  );
  check('AC2 sitemap lastmod', lastmods === locs.length, 'lastmod=' + lastmods + ' loc=' + locs.length);
  check(
    'AC2 sitemap excludes unpublished',
    locs.indexOf(absolute('/spaces/draft-atrium')) === -1 &&
      locs.indexOf(absolute('/events/legacy-founder-night')) === -1 &&
      locs.indexOf(absolute('/events/next-year-expo')) === -1 &&
      locs.indexOf(absolute('/events/internal-townhall')) === -1,
    'draft/window/non-public excluded',
  );

  const notFoundTargets = ['/spaces/not-exist-01', '/events/not-exist-01', '/spaces/draft-atrium'];
  for (const target of notFoundTargets) {
    const statuses = [];
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const response = await fetchPage(target);
      statuses.push(response.status);
    }
    check(
      'AC3 ' + target + ' 404',
      statuses.every((status) => status === 404),
      'statuses=' + statuses.join(','),
    );
  }

  const manage = await fetchPage('/visit/manage');
  const manageRobots = metaContent(manage.body, 'name', 'robots').toLowerCase();
  check(
    'AC4 manage noindex',
    manage.status === 200 && manageRobots.indexOf('noindex') !== -1,
    'status=' + manage.status + ' robots=' + manageRobots,
  );

  const preview = await fetchPage('/preview/draft-atrium?preview_token=pv-atrium-2f7c');
  const previewRobots = metaContent(preview.body, 'name', 'robots').toLowerCase();
  check(
    'AC4 preview noindex',
    preview.status === 200 && previewRobots.indexOf('noindex') !== -1,
    'status=' + preview.status + ' robots=' + previewRobots,
  );

  const tokenPreview = await fetchPage('/spaces/draft-atrium?preview_token=pv-atrium-2f7c');
  const tokenRobots = metaContent(tokenPreview.body, 'name', 'robots').toLowerCase();
  check(
    'AC4 tokenized draft noindex',
    tokenPreview.status === 200 && tokenRobots.indexOf('noindex') !== -1,
    'status=' + tokenPreview.status + ' robots=' + tokenRobots,
  );

  const robotsTxt = await fetchPage('/robots.txt');
  const hasManage = robotsTxt.body.indexOf('Disallow: /visit/manage') !== -1;
  const hasPreview = robotsTxt.body.indexOf('Disallow: /preview') !== -1;
  const hasSitemap = robotsTxt.body.indexOf('Sitemap: ' + SITE_URL + '/sitemap.xml') !== -1;
  check(
    'AC4 robots.txt disallow and sitemap',
    robotsTxt.status === 200 && hasManage && hasPreview && hasSitemap,
    'status=' + robotsTxt.status + ' manage=' + hasManage + ' preview=' + hasPreview + ' sitemap=' + hasSitemap,
  );

  const ogImage = await fetch(base + DEFAULT_OG);
  check(
    'AC1 default og image asset',
    ogImage.status === 200 && (ogImage.headers.get('content-type') || '').indexOf('image/png') !== -1,
    'status=' + ogImage.status + ' type=' + ogImage.headers.get('content-type'),
  );

  const structured = [
    { route: '/', type: 'Organization', sample: 'organization.json' },
    { route: '/about', type: 'AboutPage', sample: 'about-page.json' },
    { route: '/spaces/riverfront-hall', type: 'Place', sample: 'place.json' },
    { route: '/events/annual-member-summit', type: 'Event', sample: 'event.json' },
  ];

  for (const item of structured) {
    const page = await fetchPage(item.route);
    const blocks = jsonLdBlocks(page.body);
    let node = null;
    let parsed = false;
    if (blocks.length === 1) {
      try {
        node = JSON.parse(blocks[0]);
        parsed = true;
      } catch (error) {
        parsed = false;
      }
    }
    const typeOk = parsed && node && node['@type'] === item.type;
    const contextOk = parsed && node && node['@context'] === 'https://schema.org';
    check(
      'JSON-LD ' + item.route + ' ' + item.type,
      blocks.length === 1 && typeOk && contextOk,
      'blocks=' + blocks.length + ' type=' + (node && node['@type']),
    );
    if (typeOk) writeSample(item.sample, node);
    if (item.type === 'Event' && parsed && node) {
      check(
        'JSON-LD event fields',
        String(node.eventStatus).indexOf('https://schema.org/') === 0 &&
          String(node.eventAttendanceMode).indexOf('https://schema.org/') === 0 &&
          Boolean(node.startDate) && Boolean(node.endDate) && Boolean(node.location),
        'status=' + node.eventStatus + ' mode=' + node.eventAttendanceMode,
      );
    }
    if (item.type === 'Place' && parsed && node) {
      check(
        'JSON-LD place address',
        Boolean(node.address) && Boolean(node.url),
        'url=' + (node && node.url),
      );
    }
  }
}

try {
  await waitForServer();
  await runChecks();
} catch (error) {
  check('harness', false, String((error && error.message) || error));
} finally {
  stopServer();
}

process.stdout.write('\nRESULT: ' + passed + ' checks passed, ' + failed.length + ' failed\n');
if (failed.length > 0) {
  process.stdout.write('FAILED: ' + failed.join(', ') + '\n');
  process.exit(1);
}
