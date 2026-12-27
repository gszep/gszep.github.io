// All copy, including the descriptions of the plates, arrives with the reading.
export const shell = `
  <figure id="plate" class="stage" role="img" data-label="shell">
    <div class="fold">
      <img src="./shore-torus.webp" width="900" height="900" alt="">
      <canvas hidden></canvas>
      <svg class="etching" viewBox="0 0 440 440" aria-hidden="true" fill="none" stroke-linecap="round">
        <g class="contact" stroke="#fdf8e8">
          <ellipse cx="188" cy="219" rx="39" ry="15" stroke-width="1.4"/>
          <ellipse cx="188" cy="219" rx="59" ry="23" stroke-dasharray="2 4"/>
        </g>
        <g class="hand" stroke="#623d2f" stroke-width="1.6" stroke-linejoin="round">
          <path fill="url(#umber)" d="M327 443 C296 400 279 383 251 368
            Q224 354 210 333 L184 317 C176 311 158 310 146 302
            C141 298 148 291 159 292 Q181 290 202 299
            Q222 305 221 297 C217 285 202 262 195 245
            C190 236 184 224 188 219 C193 212 202 220 207 230
            L229 262 L245 281 C237 269 228 252 230 244
            Q235 234 246 246 L263 267 C255 254 255 247 263 246
            Q270 244 283 260 L292 271 C289 264 294 258 301 262
            Q314 269 325 292 Q335 310 339 333
            C344 354 380 384 433 423 L451 449Z"/>
          <defs><linearGradient id="umber" x1="0" y1="0" x2=".55" y2=".84">
            <stop stop-color="#ffd4a3"/><stop offset=".44" stop-color="#f4cca5"/>
            <stop offset="1" stop-color="#f6f3ea" stop-opacity=".8"/>
          </linearGradient></defs>
          <path d="M192 222 Q199 221 202 231 L197 234 Q192 229 192 222
            M197 246 Q202 247 207 241 M201 249 L208 245
            M214 265 L222 260 M216 268 L224 263 M234 281 Q249 287 252 294
            M245 281 Q255 295 267 313 M263 267 Q272 277 280 295
            M292 271 L303 290 M217 304 Q232 318 235 331
            M147 298 Q156 298 160 294 M182 307 L186 301 M185 308 L189 302
            M238 324 Q262 332 274 350 M255 301 Q274 311 289 340
            M280 298 Q296 309 303 328 M304 293 Q318 305 323 326
            M261 368 Q277 370 285 365 M266 371 Q280 375 291 368" opacity=".68"/>
          <path d="M158 303 L167 299 M165 306 L174 302 M172 307 L180 303
            M203 256 L213 246 M206 261 L214 253 M210 265 L216 259
            M223 292 L231 280 M224 298 L233 285 M224 303 L235 289
            M212 330 L224 320 M215 335 L227 323 M219 339 L230 328
            M223 343 L234 332 M228 347 L240 337 M233 350 L244 342
            M241 355 L252 346 M248 359 L257 351 M254 362 L261 356
            M284 379 L296 368 M288 382 L300 372 M292 385 L304 375
            M297 390 L309 378 M302 395 L312 384 M306 399 L316 390
            M312 405 L320 397 M319 412 L326 404" opacity=".46" stroke-width=".9"/>
        </g>
      </svg>
    </div>
  </figure>`;

export const film = `
  <div class="koala-film">
    <div class="koala-wash" aria-hidden="true"><canvas hidden></canvas></div>
    <video muted playsinline controls preload="none" width="1248" height="702"
      poster="./koala.jpg" src="./koala.mp4?cut=190" data-label="film"></video>
    <button type="button" hidden>
      <svg width="18" height="18" viewBox="0 0 18 18" fill="currentColor" aria-hidden="true">
        <path class="play" d="M4 2L16 9L4 16Z"/>
        <path class="pause" d="M4 2H7V16H4ZM11 2H14V16H11Z"/>
      </svg>
    </button>
  </div>`;

function step(line, color, duration) {
  return `<circle class="step" r="9" fill="${color}" stroke="#fff9e8" stroke-width="2">
    <animateMotion begin="indefinite" dur="${duration}s" fill="freeze">
      <mpath href="#${line}"/>
    </animateMotion>
  </circle>`;
}
const duet = `
  <svg viewBox="0 0 440 300" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <defs>
      <path id="slow" d="M34 223 C78 226 99 121 122 169 S85 227 101 179
        C121 120 197 100 201 160 S120 159 175 130 S259 158 296 117"/>
      <path id="quick" d="M34 105 C97 112 86 85 79 72 S43 102 95 102
        C149 102 146 65 129 67 S108 99 150 97 C214 95 199 55 180 59
        S172 104 218 94 S266 57 243 55 S234 98 276 83
        S326 50 309 47 S290 92 338 74 Q374 61 403 41"/>
      <path id="first" d="M34 223 C100 224 131 98 170 104 S200 191 158 178
        C126 165 167 98 231 136 S306 214 326 166 S283 97 273 147
        Q263 201 403 109"/>
      <path id="second" d="M34 105 C90 77 142 195 183 175 S210 95 163 103
        C115 113 180 200 224 161 S306 68 326 118 S281 196 273 147
        Q263 93 403 187"/>
    </defs>
    <g stroke="#957d59" opacity=".52" stroke-dasharray="1 5">
      <path d="M35 35V255M96 35V255M157 35V255M218 35V255M279 35V255M340 35V255M402 35V255"/>
    </g>
    <g class="apart">
      <use class="ochre" href="#quick"/><use class="blue" href="#slow"/>
      <g fill="#ba5427"><circle cx="79" cy="72" r="4"/><circle cx="129" cy="67" r="5"/>
        <circle cx="180" cy="59" r="5"/><circle cx="243" cy="55" r="6"/>
        <circle cx="309" cy="47" r="6"/><circle cx="403" cy="41" r="8"/></g>
      <g fill="#155665"><circle cx="122" cy="169" r="5"/><circle cx="201" cy="160" r="6"/><circle cx="296" cy="117" r="8"/></g>
      ${step('slow', '#155665', 3)}${step('quick', '#ba5427', 1.65)}
    </g>
    <g class="together">
      <use class="blue" href="#first"/><use class="ochre" href="#second"/>
      <g stroke="#916038" stroke-width="1.2" stroke-dasharray="3 4">
        <path d="M34 105V223M170 104L158 178M231 136L224 161M326 118V166M403 109V187"/>
      </g>
      <g fill="#155665"><circle cx="170" cy="104" r="6"/><circle cx="231" cy="136" r="5"/>
        <circle cx="326" cy="166" r="6"/><circle cx="403" cy="109" r="8"/></g>
      <g fill="#ba5427"><circle cx="158" cy="178" r="6"/><circle cx="224" cy="161" r="5"/>
        <circle cx="326" cy="118" r="6"/><circle cx="403" cy="187" r="8"/></g>
      ${step('first', '#155665', 3)}${step('second', '#ba5427', 3)}
    </g>
    <circle cx="34" cy="105" r="7" fill="#ba5427"/><circle cx="34" cy="223" r="7" fill="#155665"/>
  </svg>`;

const mime = `
  <svg viewBox="0 0 440 370" fill="none" stroke="#153b42" stroke-width="2.4"
       stroke-linejoin="round" stroke-linecap="round">
    <defs>
      <pattern id="stripes" width="18" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(-6)">
        <path fill="#103943" stroke="none" d="M0 0h18v11H0z"/>
      </pattern>
      <linearGradient id="light" x2=".9" y2=".7">
        <stop stop-color="#fff8db"/><stop offset="1" stop-color="#ffb362"/>
      </linearGradient>
      <path id="palm" d="M0 0 C-16-15-16-27-15-34 L-26-55 Q-26-62-19-60 L-10-50
        L-16-78 Q-14-84-9-82 L0-56 L-1-90 Q2-97 8-91 L11-56 L17-86
        Q25-93 25-83 L22-51 L30-70 Q37-75 37-66 L30-29 Q30-13 20-1Z"/>
    </defs>
    <circle cx="221" cy="177" r="143" stroke="none" fill="url(#light)" opacity=".67"/>
    <path class="wall" d="M312 32V317" stroke-width="1.3" stroke-dasharray="3 6"/>
    <path d="M36 324Q203 320 398 324" opacity=".45" stroke-width="1.3"/>
    <g class="player">
      <path fill="#fdf6e7" d="M88 324L95 237Q103 189 149 182L193 177
        Q217 178 234 220L263 251L269 202L300 207Q311 312 266 300
        L213 262L220 323Z"/>
      <path fill="url(#stripes)" d="M88 324L95 237Q103 189 149 182L193 177
        Q217 178 234 220L263 251L269 202L300 207Q311 312 266 300
        L213 262L220 323Z"/>
      <path d="M113 208Q128 218 123 256L117 324M209 223L213 262M263 251L264 267"/>
      <path fill="#fff7e2" d="M146 143L144 188 Q175 212 193 179L181 137Z"/>
      <g class="glove" fill="#fffdf1">
        <use href="#palm" transform="translate(276 202) rotate(-8)"/>
        <path d="M264 193L306 199L302 216L260 211ZM280 159Q295 174 287 187"/>
      </g>
      <g class="face">
        <path fill="#143843" d="M132 74Q95 94 118 139Q130 166 159 164L188 131L201 82Z"/>
        <path fill="#fffdf2" d="M132 94Q161 65 202 85L211 116Q231 155 196 173
          Q166 188 141 151C116 158 114 124 137 129Z"/>
        <path d="M130 137L137 142M156 107Q164 101 174 105M190 100Q197 97 201 103"/>
        <g class="look" fill="#132f34" stroke="none">
          <ellipse cx="172" cy="121" rx="4" ry="7"/><ellipse cx="201" cy="116" rx="3.5" ry="6.5"/>
        </g>
        <circle cx="194" cy="132" r="9.4" fill="#b94524" stroke="none"/>
        <path class="flat" d="M178 154L197 151"/><path class="smile" d="M171 147Q183 164 201 148"/>
        <g transform="rotate(-10 140 80)">
          <path fill="#10343e" d="M108 82Q100 27 152 26Q202 26 203 82Z"/>
          <path stroke="#ec9751" stroke-width="7" d="M111 69Q154 64 201 68"/>
          <ellipse cx="155" cy="83" rx="77" ry="8" fill="#10343e"/>
        </g>
      </g>
      <path fill="#b94524" stroke="none" d="M130 179L174 189L202 174L201 197L172 196L136 207Z"/>
    </g>
    <g class="audience" fill="#165e66" stroke="#12414c">
      <path d="M356 204Q368 264 436 279V324H408Q342 294 328 212Z"/>
      <use href="#palm" transform="translate(354 205) scale(-1 1) rotate(-8)"/>
      <path fill="#efaa60" d="M320 200L361 192L366 211L323 219Z"/>
    </g>
    <path class="spark" d="M302 74L298 56M317 76L324 55M332 87L347 77" stroke="#b74a20" stroke-width="3"/>
  </svg>`;

function compass(steering) {
  return `<svg class="wheel" viewBox="0 0 312 312" fill="none" stroke-linecap="round">
    <circle cx="156" cy="156" r="135" stroke="#587473" stroke-width=".8"/>
    <g stroke="#446769" stroke-width=".75" stroke-dasharray="1 5">
      <circle cx="156" cy="156" r="97"/><circle cx="156" cy="156" r="54"/>
    </g>
    <g class="routes"></g>
    ${steering ? `
      <g stroke-width="1.8" stroke-dasharray="2 5">
        <path d="M156 156L259 69" stroke="#155665"/>
        <path class="second" d="M156 156L38 221" stroke="#b45129"/>
        <path class="third" d="M156 156L230 269" stroke="#226e5e"/>
      </g>
      <g stroke-width="2.7">
        <path class="second" d="M38 221A135 135 0 0 1 259 69" stroke="#b45129"/>
        <path class="third" d="M259 69A135 135 0 0 1 230 269A135 135 0 0 1 38 221" stroke="#226e5e"/>
      </g>
      <circle cx="259" cy="69" r="7" fill="#155665"/>
      <circle class="second" cx="38" cy="221" r="7" fill="#b45129"/>
      <circle class="third" cx="230" cy="269" r="7" fill="#226e5e"/>
      <g class="needle">
        <path d="M156 156Q190 110 259 69Q191 126 156 156Z" fill="#ba5427" stroke="#ba5427" stroke-width="1.5"/>
        <path d="M247 64L264 66L258 82L255 72Z" fill="#ba5427"/>
      </g>` : `
      <path class="dig" d="M244.61 82.46L252.91 73.81L258 68" stroke="#b45129" stroke-width="3"/>
      <circle class="dig" cx="258" cy="68" r="5" fill="#b45129"/>
      <g class="fork" stroke="#b45129" stroke-width="2.6">
        <path d="M156 156Q137 165 120 184T93 205"/>
        <circle cx="93" cy="205" r="4" fill="#b45129"/>
      </g>`}
    <circle cx="156" cy="156" r="5.5" fill="#15393c"/>
  </svg>`;
}

const plates = [duet, mime, compass(false), compass(true)];
export function illustration(index) {
  const captionKey = [null, 'mime', 'branches', null][index];
  return `<figure class="stage print" data-print="${index}" data-mode="0">
    <div class="picture" role="img">${plates[index]}</div>
    <div class="choices" role="group"></div>
    <figcaption>
      <span class="reaction" aria-live="polite" aria-atomic="true"></span>
      ${captionKey ? `<span class="caption" data-caption="${captionKey}"></span>` : ''}
    </figcaption>
  </figure>`;
}

// Reuse the original disk's sampled paths; don't insert markup from the file.
export async function tracePaths(root) {
  const res = await fetch('./paths.svg', { referrerPolicy: 'no-referrer' });
  if (!res.ok) return;
  const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml');
  const groups = root.querySelectorAll('.routes');
  for (const old of doc.querySelectorAll('path')) {
    const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    for (const attr of ['class', 'stroke-width', 'd']) line.setAttribute(attr, old.getAttribute(attr));
    line.setAttribute('pathLength', '1');
    for (const group of groups) group.append(line.cloneNode());
  }
}

export const sea = `
  <div id="ocean-understory" aria-hidden="true" hidden>
    <div class="painting"><img alt="" width="810" height="1080"><canvas hidden></canvas></div>
  </div>`;
