const gate = document.querySelector('#gate');
const form = gate.querySelector('form');
const password = form.querySelector('input');
const button = form.querySelector('button');
const status = form.querySelector('[role=status]');
const messages = document.documentElement.lang === 'ja' ? {
  wait: '確認しています…',
  retry: 'パスワードが違います。もう一度お試しください。',
  later: 'しばらく待ってから、もう一度お試しください。',
  unavailable: 'ページを開けませんでした。接続を確認してもう一度お試しください。',
  browser: '安全なブラウザでこのページを直接開いてください。'
} : {
  wait: 'Checking…',
  retry: 'That password didn’t match. Please try again.',
  later: 'Too many attempts. Please try again in a minute.',
  unavailable: 'Couldn’t open the essay. Check your connection and try again.',
  browser: 'Please open this page directly in a secure browser.'
};

// The salt is public. Neither a verifier nor the sealed text is served by this site.
async function open(signal) {
  const raw = new TextEncoder().encode(password.value);
  password.value = '';
  const key = await crypto.subtle.importKey('raw', raw, 'PBKDF2', false, ['deriveBits']);
  raw.fill(0);
  const salt = Uint8Array.from(atob('zj7UZ7jHJBmIE1/cWsu70KLf7AsC9NxX'), c => c.charCodeAt(0));
  const body = await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 1_000_000
  }, key, 256);
  try {
    return await fetch('https://gszep-reader-7a41.wandering-sky-fcce.workers.dev/', {
      method: 'POST', body, headers: { 'Content-Type': 'application/octet-stream' },
      cache: 'no-store', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer', signal
    });
  } finally {
    new Uint8Array(body).fill(0);
  }
}

let pending;
function clear() {
  pending?.abort();
  password.value = '';
  document.body.replaceChildren();
}
function lock() {
  clear();
  location.replace(document.documentElement.lang === 'ja' ? './ja.html' : './');
}

history.scrollRestoration = 'manual';
addEventListener('pagehide', clear);
addEventListener('pageshow', event => { if (event.persisted) lock(); });
if (top !== self || !globalThis.crypto?.subtle) {
  status.textContent = messages.browser;
  password.disabled = true;
} else {
  button.disabled = false;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;
    pending = new AbortController();
    const timer = setTimeout(() => pending?.abort(), 20000);
    button.disabled = password.readOnly = true;
    password.removeAttribute('aria-invalid');
    status.textContent = messages.wait;
    try {
      const result = await open(pending.signal);
      if (!result.ok) {
        if (result.status === 401) password.setAttribute('aria-invalid', 'true');
        status.textContent = result.status === 401 ? messages.retry :
          result.status === 429 ? messages.later : messages.unavailable;
        return;
      }
      const [payload, { read }] = await Promise.all([result.json(), import('./reader.mjs')]);
      if (gate.isConnected) read(payload, lock);
    } catch {
      status.textContent = messages.unavailable;
    } finally {
      clearTimeout(timer);
      pending = null;
      button.disabled = password.readOnly = false;
      if (gate.isConnected) password.focus();
    }
  });
}
