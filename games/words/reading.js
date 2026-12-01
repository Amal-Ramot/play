// 📖 קריאה חופשית + שאלון אמריקאי
// קוראים את הסיפור, ואז עונים על שאלות: לוחצים על התשובה – וזהו.
// טועים? התשובה נצבעת באדום ואפשר לנסות שוב. אפשר תמיד לחזור לקרוא את הסיפור.
const $ = (id) => document.getElementById(id);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LETTERS = ['א', 'ב', 'ג', 'ד'];

let R = null;

export function openReading(story, opts) {
  R = { ...opts, story, i: 0, mistakes: 0, wrongNow: 0, firstTry: 0, order: null };
  $('r-screen').classList.remove('hidden');
  $('r-screen').classList.toggle('nikud', !!opts.nikud);
  $('r-title').textContent = `${story.emoji} ${story.title}`;
  showText();
}
export function closeReading() { R = null; $('r-screen').classList.add('hidden'); }

function textHtml() { return R.story.text.map((p) => `<p>${esc(p)}</p>`).join(''); }

function showText() {
  $('r-stage').textContent = R.nikud ? 'קוֹרְאִים אֶת הַסִּפּוּר' : 'קוראים את הסיפור';
  $('r-body').innerHTML = `<div class="r-text">${textHtml()}</div>
    <button id="r-go" type="button" class="big r-go">${R.nikud ? 'סִיַּמְתִּי לִקְרֹא – לַשְּׁאֵלוֹת ▶' : 'סיימתי לקרוא – לשאלות ▶'}</button>`;
  $('r-body').scrollTop = 0;
  $('r-go').addEventListener('click', () => { R.sfxGo?.(); showQ(); });
}

function showQ() {
  const qq = R.story.qs[R.i];
  R.wrongNow = 0;
  if (!R.order || R.order.i !== R.i) R.order = { i: R.i, list: shuffle(qq.a.map((t, j) => ({ t, ok: j === 0 }))) };
  $('r-stage').textContent = `${R.nikud ? 'שְׁאֵלָה' : 'שאלה'} ${R.i + 1} / ${R.story.qs.length}`;
  $('r-body').innerHTML = `
    <div class="r-q">${esc(qq.q)}</div>
    <div class="r-opts">${R.order.list.map((o, k) => `<button type="button" class="r-opt" data-k="${k}"><span class="r-letter">${LETTERS[k]}</span><span>${esc(o.t)}</span></button>`).join('')}</div>
    <div id="r-msg" class="r-msg"></div>
    <div class="r-row"><button id="r-reread" type="button" class="link">📖 ${R.nikud ? 'לִקְרֹא שׁוּב אֶת הַסִּפּוּר' : 'לקרוא שוב את הסיפור'}</button></div>
    <div id="r-again" class="r-text r-again hidden">${textHtml()}</div>`;
  $('r-body').scrollTop = 0;
  $('r-reread').addEventListener('click', () => $('r-again').classList.toggle('hidden'));
  $('r-body').querySelectorAll('.r-opt').forEach((b) => b.addEventListener('click', () => answer(b)));
}

function answer(btn) {
  if (btn.disabled) return;
  const o = R.order.list[+btn.dataset.k];
  if (!o.ok) {
    btn.classList.add('bad'); btn.disabled = true;
    R.mistakes++; R.wrongNow++;
    R.sfxBad?.();
    $('r-msg').textContent = R.nikud ? 'לֹא בְּדִיּוּק... נַסּוּ שׁוּב 🧐' : 'לא בדיוק... נסו שוב 🧐';
    return;
  }
  if (R.wrongNow === 0) R.firstTry++;
  btn.classList.add('good');
  $('r-body').querySelectorAll('.r-opt').forEach((b) => { b.disabled = true; });
  R.sfxGood?.();
  const last = R.i + 1 >= R.story.qs.length;
  $('r-msg').innerHTML = `<b class="r-ok">${R.nikud ? 'נָכוֹן! ✔' : 'נכון! ✔'}</b> <button id="r-next" type="button" class="big r-next">${last ? (R.nikud ? 'סִיּוּם ✓' : 'סיום ✓') : (R.nikud ? 'לַשְּׁאֵלָה הַבָּאָה ▶' : 'לשאלה הבאה ▶')}</button>`;
  $('r-next').addEventListener('click', () => { R.i++; if (R.i < R.story.qs.length) showQ(); else end(); });
}

function end() {
  const n = R.story.qs.length;
  const st = R.mistakes === 0 ? 3 : R.mistakes <= 2 ? 2 : 1;
  R.onDone?.(st);
  const next = R.nextStory?.();
  $('r-stage').textContent = R.nikud ? 'סִיַּמְתֶּם!' : 'סיימתם!';
  $('r-body').innerHTML = `
    <div class="r-end">
      <div class="over-stars">${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}</div>
      <p class="r-sum">${R.nikud ? `עֲנִיתֶם נָכוֹן מִיָּד עַל ${R.firstTry} מִתּוֹךְ ${n} שְׁאֵלוֹת` : `עניתם נכון בניסיון הראשון על ${R.firstTry} מתוך ${n} שאלות`}</p>
      ${next ? `<button id="r-nextstory" type="button" class="big">${R.nikud ? 'לַסִּפּוּר הַבָּא' : 'לסיפור הבא'}: ${esc(next.emoji)} ${esc(next.title)} ▶</button>` : ''}
      <button id="r-again-btn" type="button" class="link">${R.nikud ? 'עוֹד פַּעַם' : 'עוד פעם'}</button>
      <button id="r-list" type="button" class="link">${R.nikud ? 'לְכָל הַסִּפּוּרִים' : 'לכל הסיפורים'}</button>
    </div>`;
  if (next) $('r-nextstory').addEventListener('click', () => R.openNext(next));
  $('r-again-btn').addEventListener('click', () => openReading(R.story, R));
  $('r-list').addEventListener('click', () => R.onMenu());
}
window.__read = { get R() { return R; }, answer: (ok) => { const k = R.order.list.findIndex((o) => o.ok === ok); answer($('r-body').querySelector(`.r-opt[data-k="${k}"]`)); }, next: () => $('r-next') && $('r-next').click(), go: () => $('r-go') && $('r-go').click() };
