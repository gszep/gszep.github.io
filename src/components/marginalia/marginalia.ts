// Hand-annotation layer: pen marks over the printed text and notes in the margins.
// The notes for a post live in a JSON file; the components in this folder draw them.
// Everything is drawn when the site is built, so the page reads the same with JavaScript off.
import data from './inside-language-notes.json';

export type Lang = 'en' | 'ja';
export interface NoteText { anchor: string; note: string | null; plain: string }
export interface Note {
  stage: number; mark: string; side: 'left' | 'right'; phone: 'below' | 'side' | 'left' | 'none'; rot: number; len?: number; dy?: number;
  practice?: boolean;
  scrawl?: { seed: number; lines: number; glyphs: number; digits: string };
  en: NoteText; ja: NoteText;
}

export const ORDER: string[] = data.order;
export const NOTES = data.notes as unknown as Record<string, Note>;
export const langOf = (pathname: string): Lang => (/^\/ja(\/|$)/.test(pathname) ? 'ja' : 'en');
export function getNote(id: string): Note {
  const n = NOTES[id];
  if (!n) throw new Error(`No margin note called "${id}"`);
  return n;
}
/** A note is decorative when it has nothing a reader could recover: scrawl, or a mark with no note. */
export const isLegible = (n: Note, lang: Lang) => n[lang].note !== null;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// A small repeatable random source, so the marks are the same on every build.
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);
const r1 = (v: number) => Math.round(v * 10) / 10;

/* ---------- marks over the text ---------- */

// Three loose ellipses that overshoot where the pen came round. Drawn in a 100 by 40 box and stretched over the phrase.
const CIRCLES = [
  'M14 9 C 32 1, 76 0, 91 11 C 103 21, 91 37, 53 38 C 19 39, -3 31, 4 17 C 8 7, 28 2, 63 4',
  'M88 30 C 70 40, 22 41, 7 28 C -5 17, 12 3, 48 2 C 80 1, 103 9, 96 23 C 92 32, 76 37, 58 37',
  'M8 14 C 20 2, 70 -1, 90 8 C 104 15, 99 33, 66 37 C 34 41, 2 36, 3 22 C 4 12, 18 6, 40 4',
];
export function circleSvg(id: string, index: number): string {
  const d = CIRCLES[(hash(id) + index) % CIRCLES.length];
  return `<svg class="mn-ring" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="mn-draw" d="${d}" vector-effect="non-scaling-stroke"/></svg>`;
}

const BRACE = 'M2 1 C 9 2, 8 18, 7 43 C 7 48, 11 50, 11 50 C 7 51, 7 53, 7 57 C 8 82, 9 98, 2 99';
export const braceSvg = () => `<svg class="mn-brace" viewBox="0 0 12 100" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="mn-draw" d="${BRACE}" vector-effect="non-scaling-stroke"/></svg>`;

/* ---------- small hand-drawn symbols the handwriting fonts do not have ---------- */
const SYMBOLS: Record<string, [number, string]> = {
  '→': [22, 'M2 9 C 8 7, 13 10, 20 8 M20 8 l -6 -4 M20 8 l -5 5'],
  '←': [22, 'M20 9 C 14 7, 9 10, 2 8 M2 8 l 6 -4 M2 8 l 5 5'],
  '↓': [14, 'M7 2 C 6 6, 8 10, 7 14 M7 14 l -4 -5 M7 14 l 4 -5'],
  '↑': [14, 'M7 14 C 6 10, 8 6, 7 2 M7 2 l -4 5 M7 2 l 4 5'],
  '↺': [16, 'M11 4 C 6 1, 2 5, 3 10 C 5 15, 12 15, 13 9 M11 4 l -5 0 M11 4 l -1 5'],
  '∴': [16, 'M8 3.5 l .4 .4 M3 12 l .4 .4 M13 12 l .4 .4'],
  '✓': [16, 'M2 9 l 4 5 C 8 9, 11 5, 15 2'],
  '∃': [13, 'M3 3 L10 2 L10 14 L3 14 M4 8 L10 8'],
};
function symbol(ch: string): string {
  const [w, d] = SYMBOLS[ch];
  return `<svg class="mn-sym${ch === '∴' ? ' mn-dots' : ''}" viewBox="0 0 ${w} 16" style="--w:${Math.round((w / 16) * 100) / 100}" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
}

/* ---------- the unreadable hand: scrawl, made-up glyphs and strings of numbers ---------- */
function scrawlLine(rand: () => number, width: number, y: number): string {
  let x = 2 + rand() * 6;
  let d = `M${r1(x)} ${r1(y)}`;
  while (x < width - 8) {
    const kind = rand();
    if (kind < 0.16) { // a gap between "words"
      x += 5 + rand() * 6;
      d += ` M${r1(x)} ${r1(y + (rand() - 0.5) * 2)}`;
      continue;
    }
    const w = 3 + rand() * 5;
    const up = kind > 0.82 ? 8 + rand() * 4 : 2 + rand() * 4;   // now and then a tall loop
    const down = kind > 0.9 ? 5 + rand() * 3 : rand() * 1.5;
    d += ` c ${r1(w * 0.3)} ${r1(-up)}, ${r1(w * 0.7)} ${r1(-up * (0.4 + rand() * 0.6))}, ${r1(w * 0.5)} ${r1(down)}`;
    d += ` s ${r1(w * 0.4)} ${r1(-down - rand() * 2)}, ${r1(w * 0.5)} ${r1(-down + (rand() - 0.5))}`;
    x += w;
  }
  return d;
}
function glyph(rand: () => number, x: number, y: number): string {
  let d = '';
  const strokes = 2 + Math.floor(rand() * 2);
  for (let i = 0; i < strokes; i++) {
    const x1 = x + rand() * 9, y1 = y - rand() * 12, x2 = x + rand() * 9, y2 = y - rand() * 12;
    d += rand() < 0.5
      ? ` M${r1(x1)} ${r1(y1)} L${r1(x2)} ${r1(y2)}`
      : ` M${r1(x1)} ${r1(y1)} Q${r1(x + rand() * 12 - 2)} ${r1(y - rand() * 14)} ${r1(x2)} ${r1(y2)}`;
  }
  return d;
}
/** Lines of fast, unreadable handwriting. */
export function scrawlSvg(spec: NonNullable<Note['scrawl']>, width = 150): string {
  const rand = rng(spec.seed);
  const height = spec.lines * 15 + 3;
  let d = '';
  for (let i = 0; i < spec.lines; i++) d += ' ' + scrawlLine(rand, width * (i === spec.lines - 1 ? 0.6 + rand() * 0.3 : 1), 13 + i * 15);
  return `<svg class="mn-scrawl" viewBox="0 0 ${width} ${height}" style="width:${width}px" aria-hidden="true" focusable="false"><path d="${d.trim()}"/></svg>`;
}
/** A row of made-up glyphs and a string of numbers that mean nothing. */
export function glyphsHtml(spec: NonNullable<Note['scrawl']>): string {
  if (!spec.glyphs && !spec.digits) return '';
  const rand = rng(spec.seed * 7 + 3);
  let d = '';
  for (let g = 0; g < spec.glyphs; g++) d += glyph(rand, 4 + g * 17 + rand() * 3, 15);
  const width = spec.glyphs * 17 + 8;
  return `<span class="mn-tail">` + (spec.glyphs ? `<svg class="mn-scrawl mn-glyphs" viewBox="0 0 ${width} 19" style="width:${width}px" aria-hidden="true" focusable="false"><path d="${d.trim()}"/></svg>` : '')
    + (spec.digits ? `<span class="mn-digits">${esc(spec.digits)}</span>` : '') + `</span>`;
}

/* ---------- a note's inside: handwriting, or scrawl ---------- */
export function noteInner(n: Note, lang: Lang): string {
  if (n.practice) return `<svg class="mn-practice-sheet" viewBox="0 0 42 83" aria-hidden="true" focusable="false">
    <g class="mn-practice-label"><text x="9" y="11">U</text><text x="31" y="11">0</text></g>
    <g class="mn-practice-pencil">
      <path d="M4 18 C4 23 2 35 8 35 Q15 35 16 17"/><path d="M33 18 C26 16 23 35 30 36 C37 37 40 17 33 18 Z"/>
      <path d="M7 41 C4 45 4 58 11 57 C15 56 17 46 13 40"/><path d="M29 41 C23 45 26 58 32 57 C39 56 36 39 29 41 Z"/>
      <path d="M11 63 C6 65 2 76 6 80 C11 84 20 66 14 63"/><path d="M34 63 C28 60 21 77 26 80 C32 84 40 66 34 63 Z"/>
    </g></svg>`;
  if (n.scrawl) return scrawlSvg(n.scrawl, n.len ?? 150) + glyphsHtml(n.scrawl);
  const text = n[lang].note;
  if (text === null) return '';
  const out = esc(text);
  // Japanese handwriting fonts carry their own arrows and signs, and those turn correctly in vertical writing.
  return lang === 'en' ? out.replace(/[→←↓↑↺∴✓∃]/g, (ch) => symbol(ch)) : out;
}

// The little arrow that leads from a note back to the text.
const POINTERS: Record<string, string> = {
  left: 'M30 10 C 22 3, 11 4, 3 9 M3 9 l 7 -4 M3 9 l 8 3',    // note in the right margin, pointing left at the text
  right: 'M2 10 C 10 3, 21 4, 29 9 M29 9 l -7 -4 M29 9 l -8 3', // note in the left margin
  up: 'M26 15 C 17 16, 7 12, 5 3 M5 3 l -3 6 M5 3 l 6 4',      // note under a paragraph, pointing back up
  down: 'M4 2 C 13 2, 20 7, 20 15 M20 15 l -5 -5 M20 15 l 4 -6', // cue in the phone margin, pointing down at the note
};
export const pointerSvg = (dir: keyof typeof POINTERS) =>
  `<svg class="mn-pointer mn-pointer-${dir}" viewBox="0 0 32 18" aria-hidden="true" focusable="false"><path class="mn-draw" d="${POINTERS[dir]}"/></svg>`;

export function noteClasses(n: Note): string {
  return `mn-s${n.stage} mn-${n.side} mn-ph-${n.phone}${n.practice ? ' mn-practice' : ''}${n.scrawl ? ' mn-is-scrawl' : ''}`;
}
export function noteStyle(n: Note): string {
  return `--mn-rot:${n.rot}deg;--mn-len:${n.len ?? 150}px;--mn-dy:${n.dy ?? 0}em`;
}

/** The note as it sits beside its line: in the side margin on a wide screen, or in the slim margin on a phone. */
export function sideNote(id: string, lang: Lang): string {
  const n = getNote(id);
  let html = '';
  if (n.scrawl || n[lang].note !== null) {
    html += `<span class="mn-note ${noteClasses(n)}" style="${noteStyle(n)}" aria-hidden="true" data-mn="${id}">${pointerSvg(n.side === 'left' ? 'right' : 'left')}<span class="mn-hand">${noteInner(n, lang)}</span></span>`;
  }
  const hasNote = n.scrawl || n[lang].note !== null;
  if (hasNote && (n.phone === 'below' || n.phone === 'side')) html += `<span class="mn-cue mn-ph-${n.phone}" aria-hidden="true" data-mn="${id}">${pointerSvg('down')}</span>`;
  return html;
}

/** What goes at the end of a paragraph: the phone copy of longer notes, and the words for screen readers. */
export function endNotes(ids: string[], lang: Lang): string {
  const label = lang === 'ja' ? '余白の書き込み：' : 'Margin note: ';
  return ids.map((id) => {
    const n = getNote(id);
    let html = '';
    // The copy that sits under the paragraph. A phone shows it for the longer, early notes; a tablet shows it for all of them.
    // On a phone the made-up glyphs and numbers of the last note also trail off here, where there is room for them.
    if ((n.phone === 'below' || n.phone === 'side') && (n.scrawl || n[lang].note !== null)) {
      const tail = n.scrawl && glyphsHtml(n.scrawl) ? ' mn-has-tail' : '';
      html += `<span class="mn-below ${noteClasses(n)}${tail}" style="${noteStyle(n)}" aria-hidden="true" data-mn="${id}">${pointerSvg('up')}<span class="mn-hand">${noteInner(n, lang)}</span></span>`;
    }
    if (isLegible(n, lang)) html += `<span class="mn-sr"> ${label}${esc(n[lang].plain)}</span>`;
    return html;
  }).join('');
}

export function markHtml(id: string, inner: string, index: number): string {
  const n = getNote(id);
  const kind = n.mark === 'bracket' ? 'underline' : n.mark;
  const ring = kind === 'circle' ? circleSvg(id, index) : '';
  return `<span class="mn-mark mn-${kind} mn-s${n.stage}" data-mn="${id}">${inner}${ring}</span>`;
}
