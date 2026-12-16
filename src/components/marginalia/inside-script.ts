// A fictional marginal hand. The first three dots sprout a fork; later hands
// reuse its branches to ask about a choice, a loop, a rise or a reversal.
// The figures and the margins share the same small alphabet.
const letters = {
  therefore: 'M10 5l.3.35M4 16l.4.3M16 16l.35.4',
  grows: 'M10 4l.2.3M3 17l.3.35M17 16l.4.2 M5 14Q10 8 10 7Q12 11 15 13',
  fork: 'M1 16Q6 13 10 4Q14 14 19 13 M10 4Q9 13 7 21 M11 1l.3.25M3 20l.1.2M17 18l.2.1',
  arrow: 'M1 12Q8 11 18 10M13 6L18 10L12 16',
  paths: 'M0 15Q7 14 10 5C12 -2 6 5 9 10Q12 16 19 12 M2 8Q11 13 18 4 M8 12L6 21 M15 17l.3.3',
  loop: 'M0 15C13 12 19 -2 11 1C5 3 5 21 12 18Q18 15 16 9L13 13 M16 9L19 12 M3 7l.3.2',
  eye: 'M0 13Q10 1 19 10Q8 22 0 13M10 8Q6 11 10 14Q14 10 10 8M11 3l.35.2 M4 18l.3.1 M15 17l.35.1',
  lost: 'M2 6Q11 3 16 5L13 18Q8 16 2 19L5 12 M3 21L19 1 M9 10l.2.2',
  climb: 'M0 15L7 10L6 16Q13 12 18 2L12 4M18 2L18 9 M2 9l.3.3 M12 18l.2.3',
  turn: 'M0 15C8 12 7 -2 11 1Q15 3 6 8Q13 8 16 18L10 15 M16 18L19 12 M4 20l.3.3',
  split: 'M0 14Q10 15 17 2L12 3 M17 2L18 7 M8 12Q9 17 16 20L12 21 M16 20L18 16 M5 6l.3.15',
  knot: 'M0 15C6 11 11 1 14 4C20 10 1 23 4 15Q6 10 18 13 M8 2L12 21 M18 6l.3.2',
  watch: 'M0 14Q7 3 16 9Q9 18 5 12Q2 8 13 2L12 16L19 13 M4 4l.3.2M9 20l.3.2',
  hinge: 'M0 15Q8 12 9 2L5 6 M9 2Q5 21 12 19L17 13L12 11L18 7 M15 3l.2.4',
  hush: 'M0 15L6 5Q3 18 8 16Q11 14 14 4L11 21L19 13 M1 10Q8 8 17 10 M9 1l.3.2',
  ask: 'M0 14C7 11 8 1 3 6C19 -5 19 9 12 11Q7 12 9 16 M8 20l.45.3 M15 17l.3.2',
};

const phrases = {
  seed: 'therefore grows fork arrow paths',
  both: 'fork paths knot  eye ask',
  turns: 'paths loop loop  hinge arrow fork',
  hint: 'eye hinge lost  hush ask',
  window: 'watch lost hinge knot  eye hush ask',
  rules: 'eye paths hush  watch hinge lost  turn',
  safety: 'watch loop knot hush  hinge lost fork eye ask',
  c1: 'therefore paths climb climb',
  c2: 'climb turn  loop ask',
  c3: 'eye watch  split climb ask',
  c4: 'turn lost  knot split climb ask',
  // The last question, in the same hand as the notes.
  offer: 'paths hinge loop',
  guest: 'watch knot',
  play: 'fork turn paths',
  deal: 'split loop',
  address: 'eye ask',
};
export type Phrase = keyof typeof phrases;

export function lettering(phrase: Phrase) {
  let x = 4;
  const glyphs = phrases[phrase].split(' ').map((letter, i, line) => {
    if (!letter) { x += 10; return ''; }
    const y = [4, 3, 5, 3, 4, 2, 3][i % 7];
    const tilt = [-4, 3, 1, -5, 4][i % 5];
    const d = letters[letter as keyof typeof letters];
    const link = line[i - 1] && phrase !== 'seed' ? '<path d="M-5 13 Q-3 14 0 15" opacity=".72"/>' : '';
    const out = `<g transform="translate(${x} ${y}) rotate(${tilt} 9 12) skewX(-7)">${link}<path d="${d}" stroke-width="${letter === 'therefore' ? 3 : 1.65}"/></g>`;
    x += phrase === 'seed' ? 25 : 21;
    return out;
  });
  return { width: x, strokes: glyphs.join('') };
}

export function inscription(phrase: Phrase) {
  const { width, strokes } = lettering(phrase);
  return `<svg class="mn-script" aria-hidden="true" focusable="false" viewBox="0 0 ${width} 29" width="${width}" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round">${strokes}</svg>`;
}
