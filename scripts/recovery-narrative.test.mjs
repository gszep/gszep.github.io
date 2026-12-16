import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { windows, replay } from '../src/components/interactive/response-queue.ts';

const article = lang => readFileSync(new URL(`../src/content/blog/${lang}/measured-responses-to-cybersecurity-warnings.mdx`, import.meta.url), 'utf8');
const en = article('en'), ja = article('ja');
const urls = text => [...text.matchAll(/href="(https?:[^"]+)"/g)].map(m => m[1].replaceAll('&amp;', '&')).sort();
const body = lang => readFileSync(new URL(`../dist/${lang}/blog/measured-responses-to-cybersecurity-warnings/index.html`, import.meta.url), 'utf8').split('<article')[1].split('</article>')[0];

test('the two editions keep only the current narrative and matching primary links', () => {
  for (const text of [en, ja]) {
    assert.match(text, /date: 2026-10-24/);
    assert.match(text, /image: "\/images\/recovery-city\.jpg"/);
    assert.match(text, /imagePosition: "50% 50%"/);
    assert.match(text, /draft: false/);
    assert.doesNotMatch(text, /<\/?(?:details|summary)\b|IncidentResponseHero|JapanResponseAnalysis|JapanContainmentMap|PhpResponseTimeline|Original PHP and Japan reconstruction/);
    assert.doesNotMatch(text, /tail\w*\.ts\.net|henkaku@|Supporting documentation for purchasing card usage|operator-monitor-consultation|\/Users\//);
  }
  const sources = urls(body('en'));
  assert.deepEqual(sources, urls(body('ja')));
  assert(sources.includes('https://manifold.markets/IsaacKing/does-p-np'));
  assert(sources.includes('https://manifold.markets/Jack1/how-will-p-vs-np-be-resolved-before'));
  assert(sources.some(url => url.includes('cisagov/kev-data/blob/1f882a9b12d36d6d3d0d29e6b0a02ddba7b501cb/')));
});

test('generated cover is optimized and used by both listing cards and sharing metadata', () => {
  const image = new URL('../public/images/recovery-city.jpg', import.meta.url);
  assert(statSync(image).size > 1000 && statSync(image).size < 150_000);
  assert.equal(readFileSync(image).subarray(0, 2).toString('hex'), 'ffd8');
  for (const lang of ['en', 'ja']) {
    const listing = readFileSync(new URL(`../dist/${lang}/blog/index.html`, import.meta.url), 'utf8');
    const post = readFileSync(new URL(`../dist/${lang}/blog/measured-responses-to-cybersecurity-warnings/index.html`, import.meta.url), 'utf8');
    assert(listing.includes('src="/images/recovery-city.jpg"'));
    assert.match(post, /property="og:image"[^>]+recovery-city\.jpg/);
  }
});

test('four disjoint 30-day catalogue windows reproduce the snapshot totals and November burst', () => {
  for (const [i, window] of windows.entries()) {
    assert.equal(Date.parse(window.start), Date.UTC(2026, 7, 16 + 30 * i));
    assert.equal(window.arrivals.length, 30);
  }
  const sum = xs => xs.reduce((a, b) => a + b, 0);
  assert.deepEqual(windows.map(w => sum(w.arrivals)), [29, 34, 23, 36]);
  assert.deepEqual(windows.at(-1).arrivals.slice(9, 12), [2, 3, 8]);
});

test('idle slots expire, work can finish on its due date or past the window, older work goes first', () => {
  assert.deepEqual(replay([0, 0, 4], 1), [0, 0, 0]);
  assert.deepEqual(replay([0, 0, 5], 1), [0, 0, 1]);
  assert.deepEqual(replay([2, 3, 8], 2), [0, 0, 1]);
  assert.deepEqual(replay([2, 3, 8], 3), [0, 0, 0]);
});

test('both editions preserve reported times separately from the simulated queue', () => {
  for (const lang of ['en', 'ja']) {
    const figures = body(lang).match(/<figure\b[^>]*>[\s\S]*?<\/figure>/g);
    const clocks = figures.find(f => f.includes('id="incident-clocks"'));
    const queue = figures.find(f => f.includes('id="response-queue"'));
    const times = Array.from(clocks.matchAll(/datetime="2026-11-16T(\d\d:\d\d)Z"/g), m => m[1]);
    assert.deepEqual(times, ['13:34', '13:43', '16:10', '16:52', '22:24']);
    assert(clocks.includes(lang === 'en' ? '8h 50m' : '8時間50分'));
    assert(queue.includes(lang === 'en' ? '1 of 36 late' : '36件中1件超過'));
    assert(queue.includes(lang === 'en' ? 'imaginary' : '架空'));
    assert.equal((queue.match(/class="day"/g) || []).length, 120);
  }
});
