import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { windows, replay } from '../src/components/interactive/response-queue.ts';
import { proofWindows } from '../src/components/interactive/cyber-lifetime.ts';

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
  assert(sources.includes('https://epoch.ai/benchmarks/frontiermath-erdos#solved-problems'));
  assert(sources.includes('https://agentic.tracebit.com/factory/'));
  assert(sources.includes('https://www2.ninjal.ac.jp/cojads/content/cojads_datamanual.pdf#page=2'));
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

test('the 15 December snapshot counts repeat solutions but only the earliest report for each conjecture', () => {
  assert.deepEqual(proofWindows.map(w => [w.end, w.solutions, w.firsts]), [
    ['2026-09-22', 6, 5], ['2026-10-20', 19, 12],
    ['2026-11-17', 12, 1], ['2026-12-15', 37, 6],
  ]);
});

test('each edition labels the two different security clocks and the two four-week counts in its charts', () => {
  for (const lang of ['en', 'ja']) {
    const html = body(lang);
    assert.doesNotMatch(html, /\*\*|<strong>[^<]*<strong>/);
    const charts = [...html.matchAll(/<svg\b[^>]*aria-label="([^"]+)"[^>]*>([\s\S]*?)<\/svg>/g)];
    assert.deepEqual(charts.map(([, label]) => [...label.matchAll(/: (\d+)/g)].map(m => +m[1])), [
      [98, 84, 62, 48, 29], [21, 16, 10, 11, 14], [6, 19, 12, 37], [5, 12, 1, 6],
    ]);
    assert.match(charts[0][1], lang === 'en' ? /Mean minutes/ : /平均時間（分）/);
    assert.match(charts[1][1], lang === 'en' ? /Median days/ : /中央値（日）/);
    for (const [, label, svg] of charts) {
      const visible = Array.from(svg.matchAll(/<text\b[^>]*class="value"[^>]*>(\d+)<\/text>/g), m => +m[1]);
      assert.deepEqual(visible, Array.from(label.matchAll(/: (\d+)/g), m => +m[1]));
    }
  }
});
