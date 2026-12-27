import { shell, film, illustration, sea, tracePaths } from './plates.mjs';
import { makeNacre } from './nacre.mjs?material=whole-shore';
import { koala } from './koala-drift.mjs?grain=3';
import { oceanScore } from './solo-ocean-host.mjs?score=nacre';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width: 800px)');
const clamp = value => Math.max(0, Math.min(value, 1));
const ease = value => { const x = clamp(value); return x * x * (3 - 2 * x); };
const number = n => String(n).padStart(2, '0');
const go = node => {
  node.focus({ preventScroll: true });
  node.scrollIntoView({ block: 'start' });
};
function el(tag, text, className) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}
const part = n => `
  <section class="pair" data-part="${n}">
    <div class="lead prose"></div>${illustration(n-1)}<div class="tail prose"></div>
  </section>`;
const comparison = `
  <section class="comparison" data-part="2">
    <div class="lead prose"></div>
    <div class="responses prose"></div>
    <div class="tail prose"></div>
  </section>`;

const template = `
  <nav class="ribbon">
    <button type="button" id="contents" aria-expanded="false" aria-controls="index">
      <svg width="18" height="16" stroke="currentColor" aria-hidden="true"><path d="M1 4H17M1 9H12M1 14H17"/></svg>
      <span>01 / 06</span>
    </button>
    <div id="index" hidden></div>
    <button type="button" id="language"></button>
    <button type="button" id="lock" data-ui="lock"></button>
    <div id="progress"></div>
  </nav>
  ${sea}
  <main>
    <article>
      <section data-part="0">
        <div class="opening pair">
          ${shell}
          <div class="voice">
            <header tabindex="-1">
              <h1></h1>
              <p class="deck"></p>
              <p class="byline"></p>
              <button id="start" data-label="start" type="button">
                <svg width="24" height="44" stroke="currentColor" fill="none" stroke-width="1.4" aria-hidden="true">
                  <path d="M12 1V41M2 31L12 41L22 31"/>
                </svg>
              </button>
            </header>
            <div class="lead prose"></div>
          </div>
        </div>
        <figure class="interval">${film}<figcaption class="caption" data-caption="koala"></figcaption></figure>
        <div class="tail prose"></div>
      </section>
      <section data-part="1">
        <div class="pair">
          <div class="lead prose"></div>${illustration(0)}<div class="run prose"></div>
        </div>
        <div class="pair">
          <div class="cue prose"></div>${illustration(1)}<div class="tail prose"></div>
        </div>
      </section>
      ${comparison}
      <div data-explore>${part(3)}${part(4)}</div>
      <section class="end" data-part="5">
        <div class="lead prose"></div>
        <ol class="timeline prose"></ol>
        <div id="ocean-ending">
          <p class="shoreline" aria-hidden="true"></p>
          <figure class="ocean-finale">
            <img src="./solo-ocean.png" width="810" height="1080" alt="" loading="lazy">
            <figcaption class="caption" data-caption="ocean"></figcaption>
          </figure>
        </div>
        <div class="tail prose"></div>
      </section>
    </article>
    <footer>
      <details><summary data-ui="sources"></summary><ol id="sources"></ol></details>
      <button type="button" id="return" data-ui="return"></button>
    </footer>
  </main>`;

export function read(payload, lock) {
  const page = document.createElement('div');
  page.id = 'reading';
  // Only static, authored geometry and layout are parsed as markup. The
  // manuscript is plain text, including all captions, headings and dates.
  page.innerHTML = template;
  const $ = selector => page.querySelector(selector);
  const parts = [...page.querySelectorAll('[data-part]')];
  const plates = [...page.querySelectorAll('[data-print]')];
  const contents = $('#contents'), index = $('#index'), language = $('#language');
  const play = $('.koala-film button');
  let copy;

  function select(figure, choice, animate = true) {
    const labels = copy.ui.figures[figure.dataset.print];
    figure.dataset.mode = String(choice);
    figure.querySelectorAll('button').forEach((button, i) =>
      button.setAttribute('aria-pressed', String(i === choice)));
    figure.querySelector('.reaction').textContent = labels.notes[choice];
    if (animate && !reduce.matches) {
      figure.querySelectorAll(`${choice ? '.together' : '.apart'} animateMotion`).forEach(motion => {
        if (!motion.beginElement) return;
        motion.parentElement.style.visibility = 'visible';
        motion.beginElement();
      });
    }
  }
  function menu(open) {
    index.hidden = !open;
    contents.setAttribute('aria-expanded', String(open));
  }
  function render(lang) {
    copy = payload[lang];
    language.lang = lang === 'en' ? 'ja' : 'en';
    language.textContent = lang === 'en' ? '日本語' : 'English';
    $('h1').textContent = copy.title;
    $('.deck').textContent = copy.deck ?? '';
    $('.byline').textContent = copy.byline ?? '';
    $('.ocean-finale img').alt = copy.ui.sea;
    page.querySelectorAll('[data-caption]').forEach(node => {
      node.textContent = copy.captions[node.dataset.caption] ?? '';
      node.hidden = !node.textContent;
    });
    page.querySelectorAll('[data-ui]').forEach(node => { node.textContent = copy.ui[node.dataset.ui]; });
    page.querySelectorAll('[data-label]').forEach(node => node.setAttribute('aria-label', copy.ui[node.dataset.label]));
    play.dataset.play = copy.ui.play;
    play.dataset.pause = copy.ui.pause;
    play.setAttribute('aria-label', $('video').paused ? copy.ui.play : copy.ui.pause);
    contents.setAttribute('aria-label', copy.ui.contents);
    $('.ribbon').setAttribute('aria-label', copy.ui.contents);
    index.replaceChildren();
    parts.forEach((section, i) => {
      const { heading, before, after } = copy.sections[i];
      const headingNode = el('h2', heading);
      headingNode.tabIndex = -1;
      const link = el('button', heading);
      link.prepend(el('span', number(i + 1)));
      link.addEventListener('click', () => { menu(false); go(headingNode); });
      index.append(link);
      const paragraphs = list => list.map(text => el('p', text));
      section.querySelector('.lead').replaceChildren(el('span', number(i + 1), 'folio'),
        headingNode, ...paragraphs(before));
      section.querySelector('.tail').replaceChildren(...paragraphs(after));
    });
    const dance = copy.sections[1];
    $('.run').replaceChildren(...dance.run.map(text => el('p', text)));
    $('.cue').replaceChildren(...dance.cue.map(text => el('p', text)));
    $('.responses').replaceChildren(...copy.sections[2].loops.map(text => el('p', text)));
    $('.timeline').replaceChildren(...copy.timeline.map(({ prefix, when, suffix }) => {
      const entry = document.createElement('li');
      entry.append(prefix, el('strong', when), suffix);
      return entry;
    }));
    $('#sources').replaceChildren(...copy.sources.map(({ label, url }) => {
      const item = document.createElement('li');
      const link = el('a', label);
      if (new URL(url).protocol !== 'https:') throw Error('Invalid link');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noreferrer noopener nofollow';
      link.referrerPolicy = 'no-referrer';
      item.append(link);
      return item;
    }));
    plates.forEach((figure, i) => {
      const labels = copy.ui.figures[i];
      figure.querySelector('.picture').setAttribute('aria-label', labels.alt);
      const choices = figure.querySelector('.choices');
      choices.setAttribute('aria-label', labels.label);
      choices.replaceChildren(...labels.buttons.map((text, j) => {
        const button = el('button', text);
        button.addEventListener('click', () => select(figure, j));
        return button;
      }));
      select(figure, Number(figure.dataset.mode), false);
    });
  }
  render(document.documentElement.lang);
  $('#lock').addEventListener('click', lock);
  $('#start').addEventListener('click', () => go($('h2')));
  $('#return').addEventListener('click', () => {
    $('header').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });
  contents.addEventListener('click', () => menu(index.hidden));
  page.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !index.hidden) { menu(false); contents.focus(); }
  });
  const outside = event => { if (!event.target.closest('#contents, #index')) menu(false); };
  page.addEventListener('pointerdown', outside);
  page.addEventListener('focusin', outside);
  language.addEventListener('click', () => {
    // Reflow the translations around the same reading position, not the same
    // number of pixels from the top. Keep the controls and GPU surfaces alive.
    const y = window.innerHeight * .36;
    const atCover = scrollY < 4;
    const anchor = [...page.querySelectorAll('header,.prose,.koala-film,.ocean-finale')]
      .filter(node => node.clientHeight && node.getBoundingClientRect().top <= y).at(-1) || $('header');
    const fraction = (y - anchor.getBoundingClientRect().top) / anchor.offsetHeight;
    const lang = language.lang;
    document.documentElement.lang = lang;
    history.replaceState(null, '', lang === 'ja' ? './ja.html' : './');
    render(lang);
    if (atCover) window.scrollTo(0, 0);
    else window.scrollBy(0, anchor.getBoundingClientRect().top + fraction * anchor.offsetHeight - y);
  });
  for (const figure of plates) {
    figure.querySelector('.picture').addEventListener('click', () => {
      const count = figure.querySelectorAll('button').length;
      select(figure, (Number(figure.dataset.mode) + 1) % count);
    });
  }
  document.body.replaceChildren(page);
  addEventListener('pagehide', () => {
    payload = copy = null;
    page.replaceChildren();
  }, { once: true });
  window.scrollTo(0, 0);
  $('header').focus({ preventScroll: true });
  tracePaths(page).catch(() => { page.dataset.noPaths = ''; });
  score(page, parts);
}

function score(page, parts) {
  const $ = selector => page.querySelector(selector);
  const fold = $('.fold'), canvas = fold.querySelector('canvas'), still = fold.querySelector('img');
  const opening = $('.opening'), ribbon = $('.ribbon'), finale = $('.ocean-finale');
  const sea = $('#ocean-understory'), progress = $('#progress'), counter = $('#contents span');
  const ocean = oceanScore(schedule);
  const film = koala($('.koala-film'), sea, reduce, scheduleFilm);
  let frame = 0, layout = false, renderer, tried = false, stopped = false;
  let last = 0, previousPose = -1, deadline = 0, timer = 0, previousSize = '';

  function scheduleFilm() {
    if (!frame && !document.hidden && !stopped) frame = requestAnimationFrame(now => {
      frame = 0;
      if (!layout) { film.draw(now); return; }
      layout = false;
      draw(now);
    });
  }
  function schedule() {
    layout = true;
    scheduleFilm();
  }
  function rest() {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = timer = last = 0;
    film.suspend();
  }
  function print() {
    canvas.hidden = true;
    still.hidden = false;
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    renderer = null;
    print();
  });
  canvas.addEventListener('webglcontextrestored', () => {
    tried = false; previousPose = -1; schedule();
  });
  function turn(now, pose) {
    const spread = ease((pose - .49) / .4);
    fold.style.setProperty('--touch', ease((pose - .57) / .37));
    if (reduce.matches || navigator.connection?.saveData) return print();
    if (!tried) {
      tried = true;
      try { renderer = makeNacre(canvas); } catch { renderer = null; }
    }
    if (!renderer) {
      const face = spread < .65 ? './shore-torus.webp' : './shore-unfold.webp';
      if (still.getAttribute('src') !== face) still.src = face;
      return print();
    }
    if (renderer.busy()) { schedule(); return; }
    const side = Math.round(Math.min(1100, fold.clientWidth * Math.min(devicePixelRatio, 2)));
    if (side < 1) return;
    if (side !== canvas.width) canvas.width = canvas.height = side;
    const moving = previousPose >= 0 && Math.abs(pose - previousPose) > .002;
    if (pose !== previousPose || previousSize !== side) deadline = now + 3900;
    previousSize = side;
    previousPose = pose;
    // The cells and wave front stay on the GPU. Stop after the tide settles,
    // or immediately as the reader leaves the opening.
    if (last) renderer.advance(Math.min(8, Math.floor((now - last) * .06)));
    last = now;
    renderer.draw(pose, spread, side, side, moving);
    canvas.hidden = false;
    still.hidden = true;
    if (!timer && now < deadline) timer = setTimeout(() => { timer = 0; schedule(); }, 95);
  }
  function draw(now) {
    const h = window.innerHeight;
    const start = opening.getBoundingClientRect();
    if (start.bottom > 0) turn(now, clamp(-start.top / Math.max(1, start.height - .85 * h)));
    else last = 0;
    const starts = parts.map(section => section.getBoundingClientRect().top);
    let current = 0;
    starts.forEach((top, i) => { if (top < .42 * h) current = i; });
    const label = `${number(current + 1)} / 06`;
    if (counter.textContent !== label) counter.textContent = label;
    progress.style.transform = `scaleX(${clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - h))})`;
    film.place($('.koala-film').offsetHeight, now);

    const exit = starts[3] - ribbon.offsetHeight;
    const handoff = ease(1 - exit / h);
    const clear = finale.getBoundingClientRect().top;
    if (handoff > 0 && clear > 0 && !reduce.matches) {
      ocean.show({ exit, clear, h, mobile: phone.matches,
        stillLife: reduce.matches || !!navigator.connection?.saveData, handoff });
    } else ocean.hide();
  }
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  reduce.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', () => document.hidden ? rest() : schedule());
  addEventListener('pagehide', () => {
    stopped = true;
    rest();
    ocean.dispose();
  }, { once: true });
  new ResizeObserver(schedule).observe(page);
  schedule();
}
