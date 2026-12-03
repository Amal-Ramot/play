// 📚 אוצר מילים מהספר – לומדים, מקשיבים, קוראים וזוכרים
// 1) לומדים: כרטיסי מילים (תמונה + מילה + תרגום + קול)
// 2) משחקים בחצר: סוחבים את השלט הנכון לארגז –
//    👂 שומעים מילה ובוחרים תמונה · 📖 קוראים מילה ובוחרים תמונה · 🖼️ רואים תמונה ובוחרים מילה
// 3) זוכרים: כל מילה מקבלת ניקוד (0–5). מילים חלשות חוזרות יותר. 3 ומעלה = "יודעת".
import * as THREE from 'three';
import { PARTS } from './book.js';

const $ = (id) => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem('stanga-eng-' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('stanga-eng-' + k, JSON.stringify(v)); } catch {} },
};
const ROUND = 10;
const KNOW = 3;
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ALL = PARTS.flatMap((p) => p.words.map((w) => ({ ...w, part: p.id })));

// ---------- קול ----------
let voice = null;
function pickVoice() {
  if (!('speechSynthesis' in window)) return null;
  const vs = speechSynthesis.getVoices();
  if (!vs.length) return null;
  const en = vs.filter((v) => /^en[-_]/i.test(v.lang));
  return vs.find((v) => v.name === 'Google US English')                       // הקול הנשי של גוגל (כרום)
    || en.find((v) => /google/i.test(v.name) && /us/i.test(v.lang))           // אנדרואיד
    || en.find((v) => /samantha|zira|aria|jenny|female/i.test(v.name))       // אייפון / ווינדוס
    || en.find((v) => /en[-_]US/i.test(v.lang)) || en[0] || null;
}
if ('speechSynthesis' in window) { voice = pickVoice(); speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); }; }
export function say(text, slow = false) {
  if (!('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (!voice) voice = pickVoice();
    if (voice) u.voice = voice;
    u.lang = (voice && voice.lang) || 'en-US';
    u.rate = slow ? 0.55 : 0.85; u.pitch = 1.05;
    speechSynthesis.speak(u);
  } catch {}
}

// ---------- ציור תמונה / מילה על קנבס ----------
const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
export function drawPic(x, w, h, it, withHe = true) {
  const cx = w / 2, cy = withHe ? h * 0.42 : h / 2, R = Math.min(w, h) * (withHe ? 0.3 : 0.38);
  x.save();
  const d = it.draw;
  if (d && d.color) {
    x.fillStyle = d.color; x.strokeStyle = '#333'; x.lineWidth = 6;
    x.beginPath(); x.arc(cx - R * 0.55, cy + R * 0.1, R * 0.75, 0, Math.PI * 2); x.fill(); x.stroke();
    x.fillRect(cx + R * 0.05, cy - R * 0.6, R * 1.2, R * 1.2); x.strokeRect(cx + R * 0.05, cy - R * 0.6, R * 1.2, R * 1.2);
  } else if (d && d.num != null) {
    x.fillStyle = '#1d2a55'; x.font = `900 ${R * 1.6}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(String(d.num), cx, cy + R * 0.08);
  } else if (d && d.shape === 'big') {
    x.fillStyle = '#ff7043'; x.beginPath(); x.arc(cx + R * 0.25, cy, R * 0.95, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#bbb'; x.beginPath(); x.arc(cx - R * 1.05, cy + R * 0.7, R * 0.18, 0, Math.PI * 2); x.fill();
  } else if (d && d.shape === 'small') {
    x.fillStyle = '#ddd'; x.beginPath(); x.arc(cx + R * 0.35, cy, R * 0.9, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#ff7043'; x.beginPath(); x.arc(cx - R * 0.95, cy + R * 0.6, R * 0.22, 0, Math.PI * 2); x.fill();
  } else if (d && d.shape === 'plus') {
    x.fillStyle = '#1d2a55'; x.font = `900 ${R * 1.1}px Rubik, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('2 + 3', cx, cy);
  } else if (d && (d.shape === 'in' || d.shape === 'on')) {
    // קופסה וכדור: בתוך הקופסה / על הקופסה
    const bw = R * 1.7, bh = R * 0.95, bx = cx - bw / 2, by = cy - bh / 2 + R * 0.35;
    x.fillStyle = '#c58b4f'; x.strokeStyle = '#6b4a2b'; x.lineWidth = 6;
    if (d.shape === 'in') {
      x.fillStyle = '#8d6e63'; x.fillRect(bx, by, bw, bh);
      x.fillStyle = '#e53935'; x.beginPath(); x.arc(cx, by + bh * 0.55, R * 0.32, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(197,139,79,.92)'; x.fillRect(bx, by + bh * 0.45, bw, bh * 0.55); x.strokeRect(bx, by, bw, bh);
    } else {
      x.fillRect(bx, by, bw, bh); x.strokeRect(bx, by, bw, bh);
      x.fillStyle = '#e53935'; x.beginPath(); x.arc(cx, by - R * 0.34, R * 0.34, 0, Math.PI * 2); x.fill();
    }
  } else {
    x.font = `${R * 1.55}px ${EMOJI_FONT}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(it.e || '❓', cx, cy + R * 0.08);
  }
  x.restore();
  if (withHe) {
    x.fillStyle = '#7a3b00'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
    let s = h * 0.13; x.font = `800 ${s}px "Noto Sans Hebrew", Rubik, sans-serif`;
    while (x.measureText(it.he).width > w - 30 && s > 14) { s -= 2; x.font = `800 ${s}px "Noto Sans Hebrew", Rubik, sans-serif`; }
    x.fillText(it.he, cx, h * 0.86);
  }
}
function drawWord(x, w, h, text) {
  x.fillStyle = '#1d2a55'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'ltr';
  let s = h * 0.42; x.font = `900 ${s}px Rubik, sans-serif`;
  while (x.measureText(text).width > w - 40 && s > 20) { s -= 3; x.font = `900 ${s}px Rubik, sans-serif`; }
  x.fillText(text, w / 2, h / 2 + 4);
}
function cardTex(kind, it, bg = '#fffdf3', border = '#1c2540') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 320;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 512, 320);
  x.strokeStyle = border; x.lineWidth = 12; x.strokeRect(6, 6, 500, 308);
  if (kind === 'pic') drawPic(x, 512, 320, it); else drawWord(x, 512, 320, it.w);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// ---------- 3D: שלטים וארגז ----------
const M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 });
function board(kind, it) {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.31), new THREE.MeshStandardMaterial({ map: cardTex(kind, it), roughness: 0.8 }));
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.16, 1.37, 0.04), M('#8d5a32')); back.castShadow = true;
  const tilt = new THREE.Group(); tilt.add(back); face.position.z = 0.025; tilt.add(face);
  tilt.rotation.x = -0.95; tilt.position.y = 0.42; g.add(tilt);
  g.userData.face = face;
  return g;
}
function recolor(card, bg) { const f = card.group.userData.face; f.material.map.dispose(); f.material.map = cardTex(card.kind, card.it, bg); f.material.needsUpdate = true; }

// ---------- מצב ----------
let C = null;
const V = { how: store.get('how', 'pick'), active: false, phase: 'menu', words: [], list: [], i: 0, wrongs: 0, part: null, learnI: 0, task: null };
let scene = null, held = null;
// ---------- מעקב: לכל מילה – כמה פעמים תרגלה (a), כמה טעויות (e), כמה נכונות ברצף (s), מתי לאחרונה (t) ----------
// "שולטת" = 3 תשובות נכונות ברצף בניסיון הראשון. טעות מאפסת את הרצף.
const stats = () => store.get('vstat', {});
const scores = () => { const st = stats(), old = store.get('vocab', {}), out = {}; for (const w of ALL) out[w.w] = st[w.w] ? st[w.w].s : Math.min(old[w.w] || 0, KNOW - 1); return out; };
function bump(w, d) {
  const all = stats(), x = all[w] || { a: 0, e: 0, s: 0, t: 0 };
  x.a++; x.t = Date.now();
  if (d > 0) x.s = Math.min(9, x.s + 1); else { x.e++; x.s = 0; }
  all[w] = x; store.set('vstat', all);
}
export function statusOf(w) {
  const x = stats()[w];
  if (!x || !x.a) return 'new';
  if (x.s >= KNOW) return 'master';
  if (x.e >= 2 && x.e / x.a >= 0.3) return 'hard';
  return 'learning';
}
const STATUS = { new: ['⚪', 'עוֹד לֹא תֻּרְגְּלָה'], learning: ['🟡', 'בַּתַּהֲלִיךְ'], hard: ['🔴', 'מִתְקַשָּׁה'], master: ['✅', 'שׁוֹלֶטֶת'] };

export const VOCAB = {
  get active() { return V.active; },
  setup(core) { C = core; setupUI(); },
  open() { V.active = true; showMenu(); },
  close() { closeAll(); V.active = false; },
  onTap, onAction, update, camera,
  canMove: () => V.phase === 'play',
};

function closeAll() {
  clearScene();
  for (const id of ['v-menu', 'v-learn', 'v-hud', 'v-over', 'p-screen', 'v-track']) $(id).classList.add('hidden');
  P = null;
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}
function clearScene() { if (scene) for (const o of scene.objs) C.R.scene.remove(o); scene = null; held = null; }

// ---------- תפריט החלקים ----------
function showMenu() {
  closeAll(); V.phase = 'menu';
  $('v-menu').classList.remove('hidden');
  const sc = scores();
  let html = '', lastUnit = '';
  for (const p of PARTS) {
    if (p.unit !== lastUnit) { html += `<div class="v-unit" dir="ltr">${p.unit}</div>`; lastUnit = p.unit; }
    const known = p.words.filter((w) => (sc[w.w] || 0) >= KNOW).length;
    html += `<button type="button" class="v-part${known === p.words.length ? ' done' : ''}" data-part="${p.id}"><b dir="ltr">${p.name}</b><span class="v-words" dir="ltr">${p.words.map((w) => w.w).join(', ')}</span><span class="v-know">${known}/${p.words.length} ✓</span></button>`;
  }
  $('v-parts').innerHTML = html;
  document.querySelectorAll('[data-vhow]').forEach((x) => x.classList.toggle('on', x.dataset.vhow === V.how));
  const weak = ALL.filter((w) => (sc[w.w] || 0) < KNOW).length;
  $('v-all').querySelector('small').textContent = `${ALL.length} מִלִּים, כָּל מִלָּה פַּעַם אַחַת`;
  { const c = { hard: 0, learning: 0, master: 0 }; for (const w of ALL) { const k = statusOf(w.w); if (k in c) c[k]++; } $('v-review').querySelector('small').textContent = c.hard + c.learning ? `🔴 ${c.hard} מִתְקַשָּׁה · 🟡 ${c.learning} בַּתַּהֲלִיךְ · ✅ ${c.master} שׁוֹלֶטֶת` : `✅ ${c.master} מִלִּים בִּשְׁלִיטָה`; }
}
function setupUI() {
  $('v-parts').addEventListener('click', (e) => { const b = e.target.closest('[data-part]'); if (!b) return; const p = PARTS.find((x) => x.id === b.dataset.part); if (V.how === 'pick') startPick(ALL.filter((w) => w.part === p.id), p); else startPart(p); });
  $('v-all').addEventListener('click', () => (V.how === 'pick' ? startPick(ALL.slice(), { unit: 'כל המילים', name: `${ALL.length}` }) : startPlayAll()));
  $('v-review').addEventListener('click', () => (V.how === 'pick' ? startMastery() : startReview()));
  $('v-trackbtn').addEventListener('click', showTrack);
  $('t-back').addEventListener('click', showMenu);
  $('t-practice').addEventListener('click', startMastery);
  document.querySelectorAll('[data-vhow]').forEach((b) => b.addEventListener('click', () => { V.how = b.dataset.vhow; store.set('how', V.how); showMenu(); }));
  $('p-say').addEventListener('click', () => P && say(P.list[P.i].w));
  $('p-slow').addEventListener('click', () => P && say(P.list[P.i].w, true));
  $('p-home').addEventListener('click', showMenu);
  $('v-back').addEventListener('click', () => { closeAll(); V.active = false; $('e-menu').classList.remove('hidden'); });
  $('v-l-say').addEventListener('click', () => say(V.words[V.learnI].w));
  $('v-l-slow').addEventListener('click', () => say(V.words[V.learnI].w, true));
  $('v-l-prev').addEventListener('click', () => { if (V.learnI > 0) { V.learnI--; showLearn(); } });
  $('v-l-next').addEventListener('click', () => { if (V.learnI < V.words.length - 1) { V.learnI++; showLearn(); } else startPlay(); });
  $('v-l-play').addEventListener('click', startPlay);
  $('v-l-menu').addEventListener('click', showMenu);
  $('v-say').addEventListener('click', () => say(V.task.sayText || V.task.it.w));
  $('v-slow').addEventListener('click', () => say(V.task.sayText || V.task.it.w, true));
  $('v-done').addEventListener('click', check);
  $('v-next').addEventListener('click', next);
  $('v-home').addEventListener('click', showMenu);
  $('v-again').addEventListener('click', () => (V.letters ? startLetters() : V.part ? startPart(V.part) : startReview()));
  $('v-letters').addEventListener('click', () => startLetters());
  $('v-learn-again').addEventListener('click', () => { if (V.part) { V.words = ALL.filter((w) => w.part === V.part.id); V.learnI = 0; closeAll(); V.phase = 'learn'; $('v-learn').classList.remove('hidden'); showLearn(); } });
  $('v-other').addEventListener('click', showMenu);
}

// ---------- 👆 בוחרים תמונה: מילה למעלה, 4 תמונות – לוחצים על הנכונה ----------
let P = null;
function startPick(words, part, master = false) {
  closeAll(); V.phase = 'pick'; V.part = part;
  P = { list: master ? words.slice() : shuffle(words.slice()), i: 0, wrongs: 0, firstTry: 0, part, master, need: master ? Object.fromEntries(words.map((w) => [w.w, 2])) : null, words: words.slice() };
  $('p-screen').classList.remove('hidden');
  $('p-part').textContent = master ? '🧠 חזרה עד שליטה' : part ? `${part.unit} · ${part.name}` : 'חזרה על המילים הקשות';
  showPick();
}
function picCanvas(it) {
  const c = document.createElement('canvas'); c.width = 360; c.height = 260;
  const x = c.getContext('2d'); x.fillStyle = '#fffdf3'; x.fillRect(0, 0, 360, 260);
  drawPic(x, 360, 260, it, true);
  return c;
}
function showPick() {
  const it = P.list[P.i];
  P.wrongNow = 0;
  $('p-count').textContent = `${P.i + 1}/${P.list.length}`;
  $('p-say').classList.remove('hidden'); $('p-slow').classList.remove('hidden'); document.querySelector('.p-q').classList.remove('hidden');
  $('p-word').textContent = it.w;
  $('p-msg').innerHTML = '';
  const box = $('p-opts'); box.innerHTML = '';
  for (const o of shuffle([it, ...distractors(it, 3)])) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'p-opt'; b.dataset.w = o.w;
    b.appendChild(picCanvas(o));
    b.addEventListener('click', () => pickAnswer(b, o, it));
    box.appendChild(b);
  }
  // לא משמיעים מעצמנו – רק כשלוחצים על 🔊
}
function pickAnswer(btn, o, it) {
  if (btn.disabled || !P) return;
  if (o.w !== it.w) {
    btn.classList.add('bad'); btn.disabled = true;
    P.wrongs++; P.wrongNow++;
    if (P.wrongNow === 1) {
      bump(it.w, -1);
      // המילה תחזור שוב בהמשך הסבב, עד שתענה נכון בפעם הראשונה
      P.list.splice(Math.min(P.list.length, P.i + 3), 0, it);
      if (P.need) P.need[it.w] = 2;
    }
    C.SFX.sfxBuzz();
    $('p-msg').innerHTML = `זֹאת <b dir="ltr">${o.w}</b> – ${o.he}. נַסִּי שׁוּב 🙂`;
    return;
  }
  if (P.wrongNow === 0) {
    P.firstTry++; bump(it.w, +1);
    // בחזרה עד שליטה: כל מילה צריכה 2 תשובות נכונות ברצף בסבב; עד אז היא חוזרת
    if (P.need) { P.need[it.w] = (P.need[it.w] ?? 2) - 1; if (P.need[it.w] > 0 && !P.list.slice(P.i + 1).some((x) => x.w === it.w)) P.list.splice(Math.min(P.list.length, P.i + 4), 0, it); }
  }
  btn.classList.add('good');
  $('p-opts').querySelectorAll('.p-opt').forEach((b) => { b.disabled = true; });
  C.SFX.sfxBounce(0.5); say(it.w);
  const last = P.i + 1 >= P.list.length;
  $('p-msg').innerHTML = `<b class="p-ok">✔ <span dir="ltr">${it.w}</span> = ${it.he}</b> <button id="p-next" type="button" class="big p-next">${last ? 'סִיּוּם ✓' : 'הַבָּא ▶'}</button>`;
  $('p-next').addEventListener('click', () => { P.i++; if (P.i < P.list.length) showPick(); else pickEnd(); });
}
function pickEnd() {
  const st = P.wrongs === 0 ? 3 : P.wrongs <= 3 ? 2 : 1;
  const sc = scores(), ws = P.words;
  const weak = ws.filter((w) => (sc[w.w] || 0) < KNOW).map((w) => w.w);
  const part = P.part;
  $('p-msg').innerHTML = '';
  $('p-word').textContent = 'Well done! 🎉';
  $('p-say').classList.add('hidden'); $('p-slow').classList.add('hidden'); document.querySelector('.p-q').classList.add('hidden');
  $('p-opts').innerHTML = `<div class="p-end"><div class="over-stars">${'⭐'.repeat(st)}${'☆'.repeat(3 - st)}</div>
    <p>בְּחַרְתְּ נָכוֹן בַּפַּעַם הָרִאשׁוֹנָה ${P.firstTry} מִתּוֹךְ ${ws.length}</p>
    <p class="v-over-weak">${weak.length ? 'עוֹד לְתַרְגֵּל: <span dir="ltr">' + weak.join(', ') + '</span>' : 'כָּל הַמִּלִּים יְדוּעוֹת! 🎉'}</p>
    ${P.master ? `<p>${hardWords().length ? 'נִשְׁאֲרוּ עוֹד ' + hardWords().length + ' מִלִּים לְחִזּוּק' : 'אֵין יוֹתֵר מִלִּים קָשׁוֹת! 🏆'}</p>` : ''}
    <button id="p-again" type="button" class="big">${P.master ? 'עוֹד סִבּוּב חִזּוּק ▶' : 'עוֹד סִבּוּב ▶'}</button>
    <button id="p-track" type="button" class="link">📊 מַעֲקָב הִתְקַדְּמוּת</button>
    <button id="p-menu" type="button" class="link">לְכָל הַחֲלָקִים</button></div>`;
  C.SFX.sfxCheer(true);
  const wasMaster = P.master;
  $('p-again').addEventListener('click', () => (wasMaster ? startMastery() : startPick(ws, part)));
  $('p-track').addEventListener('click', showTrack);
  $('p-menu').addEventListener('click', showMenu);
}

// 🧠 חזרה עד שליטה: קודם המילים שהיא מתקשה בהן, אחר כך אלה שבתהליך (עד 10 מילים בכל פעם)
function hardWords() {
  const st = stats();
  const rank = (w) => ({ hard: 0, learning: 1, new: 2, master: 3 }[statusOf(w.w)]);
  return ALL.filter((w) => statusOf(w.w) === 'hard' || statusOf(w.w) === 'learning')
    .sort((a, b) => rank(a) - rank(b) || (st[b.w]?.e || 0) - (st[a.w]?.e || 0));
}
function startMastery() {
  const ws = hardWords().slice(0, 10);
  if (!ws.length) { C.message('אֵין מִלִּים קָשׁוֹת כָּרֶגַע! 🎉 תַּרְגְּלִי חֵלֶק חָדָשׁ', 3000); return; }
  startPick(shuffle(ws), null, true);
}

// ---------- 📊 מעקב התקדמות ----------
function showTrack() {
  closeAll(); V.phase = 'track';
  $('v-track').classList.remove('hidden');
  const st = stats();
  const cnt = { new: 0, learning: 0, hard: 0, master: 0 };
  for (const w of ALL) cnt[statusOf(w.w)]++;
  $('t-sum').innerHTML = ['master', 'learning', 'hard', 'new'].map((k) => `<span class="t-chip t-${k}">${STATUS[k][0]} ${STATUS[k][1]}: <b>${cnt[k]}</b></span>`).join('');
  let html = '', lastUnit = '';
  for (const p of PARTS) {
    if (p.unit !== lastUnit) { html += `<div class="v-unit" dir="ltr">${p.unit}</div>`; lastUnit = p.unit; }
    html += `<div class="t-part"><b dir="ltr">${p.name}</b><div class="t-words">` + p.words.map((w) => {
      const k = statusOf(w.w), x = st[w.w];
      const info = x && x.a ? `${x.e} טָעֻיּוֹת · ${x.a} פְּעָמִים` : '';
      return `<span class="t-w t-${k}" title="${info}"><span dir="ltr">${w.w}</span> <small>${STATUS[k][0]}${x && x.e ? ' ' + x.e + '✗' : ''}</small></span>`;
    }).join('') + '</div></div>';
  }
  $('t-list').innerHTML = html;
  const n = hardWords().length;
  $('t-practice').textContent = n ? `🧠 לְתַרְגֵּל עַכְשָׁו ${Math.min(n, 10)} מִלִּים קָשׁוֹת ▶` : 'אֵין מִלִּים קָשׁוֹת כָּרֶגַע 🎉';
  $('t-practice').disabled = !n;
}

// ---------- 1) לומדים ----------
function startPart(p) {
  V.part = p; V.words = ALL.filter((w) => w.part === p.id); V.learnI = 0;
  closeAll(); V.phase = 'learn';
  $('v-learn').classList.remove('hidden');
  showLearn();
}
// כל המילים במשחק בחצר: לומדים קודם את כולן
function startPlayAll() { V.part = null; V.words = ALL.slice(); V.learnI = 0; closeAll(); V.phase = 'learn'; $('v-learn').classList.remove('hidden'); showLearn(); }
function startReview() {
  V.part = null;
  const sc = scores();
  // קודם החלשות, ואחר כך קצת אקראיות
  V.words = shuffle(ALL.slice()).sort((a, b) => (sc[a.w] || 0) - (sc[b.w] || 0)).slice(0, ROUND);
  startPlay();
}
function showLearn() {
  const it = V.words[V.learnI];
  const c = $('v-l-pic'), x = c.getContext('2d');
  x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#fffdf3'; x.fillRect(0, 0, c.width, c.height);
  drawPic(x, c.width, c.height, it, false);
  $('v-l-word').textContent = it.w;
  $('v-l-he').textContent = it.he;
  $('v-l-count').textContent = `${V.learnI + 1}/${V.words.length}`;
  $('v-l-part').textContent = V.part ? `${V.part.unit} · ${V.part.name}` : '';
  $('v-l-next').textContent = V.learnI < V.words.length - 1 ? 'הַבָּא ▶' : '🎮 בּוֹאִי נְשַׂחֵק!';
  // לא משמיעים מעצמנו – רק כשלוחצים על 🔊
}

// ---------- 2) משחקים ----------
function makeTasks() {
  const sc = scores();
  // מילים חלשות פעמיים, חזקות פעם אחת
  let pool = V.words.flatMap((w) => ((sc[w.w] || 0) < KNOW ? [w, w] : [w]));
  pool = shuffle(pool);
  const list = [];
  for (const it of pool) { if (list.length >= ROUND) break; if (list.length && list[list.length - 1].it.w === it.w) continue; list.push({ it }); }
  while (list.length < Math.min(ROUND, V.words.length * 2)) list.push({ it: V.words[list.length % V.words.length] });
  const kinds = ['listen', 'read', 'pic'];
  list.forEach((t, i) => { t.kind = kinds[i % 3]; });
  return shuffle(list);
}
function distractors(it, n) {
  // מאותו חלק קודם; אם חסר – משאר הספר
  const same = ALL.filter((w) => w.part === it.part && w.w !== it.w);
  const rest = ALL.filter((w) => w.part !== it.part && w.w !== it.w);
  return [...shuffle(same), ...shuffle(rest)].slice(0, n);
}
// ---------- 🔠 אותיות למבחן ----------
// יחידה 1: Bb Aa Gg Dd Nn · יחידה 2: Ee Tt Ii · אותיות ניקוד (תנועות): Aa Ee Ii
const LETTERS = ['b', 'a', 'g', 'd', 'n', 'e', 't', 'i'];
const L = (ch) => ({ w: ch, he: '', say: ch.toUpperCase() + '.' });
const VOWEL_WORDS = [
  ['bag', 'a'], ['bad', 'a'], ['dad', 'a'], ['hat', 'a'], ['man', 'a'], ['cat', 'a'], ['sad', 'a'],
  ['big', 'i'], ['gift', 'i'], ['six', 'i'], ['in', 'i'],
  ['bed', 'e'], ['ten', 'e'], ['pen', 'e'], ['desk', 'e'], ['test', 'e'], ['help', 'e'], ['red', 'e'], ['egg', 'e'],
  // רק מילים מאוצר המילים שלה
];
const HE_OF = (w) => (ALL.find((x) => x.w === w) || {}).he || '';
function makeLetterTasks() {
  const out = [];
  const pickN = (arr, n) => shuffle(arr.slice()).slice(0, n);
  // אותיות גדולות וקטנות
  for (const ch of pickN(LETTERS, 4)) {
    const up = Math.random() < 0.5, others = pickN(LETTERS.filter((x) => x !== ch), 3);
    out.push({ custom: true, noScore: true, cardKind: 'word', big: up ? ch.toUpperCase() : ch,
      kindText: up ? '🔠 מָה הָאוֹת הַקְּטַנָּה שֶׁל הָאוֹת הַזֹּאת? סַחְבִי לָעִגּוּל' : '🔠 מָה הָאוֹת הַגְּדוֹלָה שֶׁל הָאוֹת הַזֹּאת? סַחְבִי לָעִגּוּל',
      cards: [ch, ...others].map((x) => ({ ...L(x), w: up ? x : x.toUpperCase() })), okW: up ? ch : ch.toUpperCase(),
      sayText: ch.toUpperCase() + '.', res: `${ch.toUpperCase()} ${ch}` });
  }
  // מילים שמתחילות באות
  const starts = ALL.filter((w) => LETTERS.includes(w.w[0]) && !w.w.includes(' '));
  for (const ch of pickN(['b', 'a', 'g', 'd', 'n', 'e', 't'], 4)) {
    const good = pickN(starts.filter((w) => w.w[0] === ch), 1)[0];
    const bad = pickN(starts.filter((w) => w.w[0] !== ch), 3);
    out.push({ custom: true, noScore: true, cardKind: 'word', big: `${ch.toUpperCase()} ${ch}`,
      kindText: `🔤 אֵיזוֹ מִלָּה מַתְחִילָה בָּאוֹת ${ch.toUpperCase()}? סַחְבִי אוֹתָהּ לָעִגּוּל`,
      cards: [good, ...bad], okW: good.w, sayText: good.w, res: `<b dir="ltr">${good.w}</b> = ${good.he}` });
  }
  // איזו אות ניקוד שומעים? (a / e / i)
  for (const [w, v] of pickN(VOWEL_WORDS, 4)) {
    const masked = w.replace(v, '_');
    out.push({ custom: true, noScore: true, cardKind: 'word', big: masked.split('').join(' '), listen: true,
      kindText: '👂 הַקְשִׁיבִי לַמִּלָּה – אֵיזוֹ אוֹת חֲסֵרָה: a, e אוֹ i?',
      cards: ['a', 'e', 'i'].map(L), okW: v, sayText: w, res: `<b dir="ltr">${w}</b>${HE_OF(w) ? ' = ' + HE_OF(w) : ''}` });
  }
  return shuffle(out);
}
function startLetters() {
  V.part = null; V.letters = true;
  closeAll(); V.phase = 'play';
  V.list = makeLetterTasks(); V.i = 0; V.wrongs = 0;
  $('v-hud').classList.remove('hidden');
  showTask();
}
function startPlay() {
  V.letters = false;
  closeAll(); V.phase = 'play';
  V.list = makeTasks(); V.i = 0; V.wrongs = 0;
  $('v-hud').classList.remove('hidden');
  showTask();
}
function showTask() {
  clearScene();
  scene = { objs: [], cards: [] };
  const t = V.task = V.list[V.i];
  t.tries = 0;
  C.kid.pos.set(0, 0, 1.5); C.kid.facing = -Math.PI / 2; C.kid.vel.set(0, 0, 0);
  // השלטים: מה מראים על השלטים ומה מראים למעלה
  const cardKind = t.custom ? t.cardKind : t.kind === 'pic' ? 'word' : 'pic';
  const opts = t.custom ? shuffle(t.cards.slice()) : shuffle([t.it, ...distractors(t.it, 3)]);
  const okW = t.custom ? t.okW : t.it.w;
  opts.forEach((it, i) => {
    const g = board(cardKind, it);
    const home = new THREE.Vector3((i - (opts.length - 1) / 2) * 2.35, 0, -3.8);
    g.position.copy(home); C.R.scene.add(g); scene.objs.push(g);
    const cd = { it, kind: cardKind, group: g, home, ok: it.w === okW, inBox: false };
    g.userData.card = cd; scene.cards.push(cd);
  });
  // ארגז התשובה
  const zg = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.13, 48), new THREE.MeshBasicMaterial({ color: '#43a047' })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; zg.add(ring);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(1.0, 48), new THREE.MeshBasicMaterial({ color: '#43a047', transparent: true, opacity: 0.16 })); fill.rotation.x = -Math.PI / 2; fill.position.y = 0.025; zg.add(fill);
  zg.position.set(0, 0, -0.7); zg.traverse((o) => { o.userData.zone = true; });
  C.R.scene.add(zg); scene.objs.push(zg); scene.zone = { group: zg, card: null };
  // מה כתוב למעלה
  const big = $('v-big'), pic = $('v-pic');
  if (t.custom) {
    $('v-kind').textContent = t.kindText;
    big.textContent = t.big; big.classList.remove('hidden'); pic.classList.add('hidden');
    $('v-sounds').classList.toggle('hidden', !t.listen);
    $('v-res').classList.add('hidden');
    $('v-done').classList.remove('hidden'); $('v-next').classList.add('hidden');
    $('v-count').textContent = `${V.i + 1}/${V.list.length}`;
    return;
  }
  $('v-kind').textContent = t.kind === 'listen' ? '👂 הַקְשִׁיבִי – אֵיזוֹ תְּמוּנָה? סַחְבִי אוֹתָהּ לָעִגּוּל' : t.kind === 'read' ? '📖 קִרְאִי – אֵיזוֹ תְּמוּנָה? סַחְבִי אוֹתָהּ לָעִגּוּל' : '🖼️ מָה כָּתוּב? סַחְבִי אֶת הַמִּלָּה הַנְּכוֹנָה לָעִגּוּל';
  big.textContent = t.kind === 'read' ? t.it.w : t.kind === 'listen' ? '🔊 ?' : '';
  big.classList.toggle('hidden', t.kind === 'pic');
  pic.classList.toggle('hidden', t.kind !== 'pic');
  if (t.kind === 'pic') { const x = pic.getContext('2d'); x.fillStyle = '#fffdf3'; x.fillRect(0, 0, pic.width, pic.height); drawPic(x, pic.width, pic.height, t.it, true); }
  $('v-sounds').classList.toggle('hidden', t.kind !== 'listen');
  $('v-res').classList.add('hidden');
  $('v-done').classList.remove('hidden'); $('v-next').classList.add('hidden');
  $('v-count').textContent = `${V.i + 1}/${V.list.length}`;
}
function pick(e, list) {
  const hits = C.rayFrom(e).intersectObjects(list, true);
  for (const h of hits) { let o = h.object; while (o) { if (list.includes(o)) return o; o = o.parent; } }
  return null;
}
function onTap(e) {
  if (V.phase !== 'play' || !scene) return true;
  if (!held) {
    const g = pick(e, scene.cards.map((c) => c.group));
    if (g) { const cd = g.userData.card; C.walkTo(g.position.clone().add(new THREE.Vector3(0, 0, 1.0)), () => take(cd)); return true; }
  } else if (pick(e, [scene.zone.group])) { C.walkTo(new THREE.Vector3(0, 0, 0.6), drop); return true; }
  return false;
}
function take(cd) {
  if (held) return;
  if (scene.zone.card === cd) scene.zone.card = null;
  held = cd; cd.group.scale.setScalar(1);
  C.SFX.sfxKick(0.2); C.kid.play('lob');
  // כשמרימים שלט עם מילה – שומעים אותה (עוזר לחבר בין הכתוב לצליל)
  if (cd.kind === 'word' && V.task.custom && !V.task.listen) say(cd.it.say || cd.it.w);
  else if (cd.kind === 'word' && !V.task.custom && V.task.kind !== 'pic') say(cd.it.w);
}
function drop() {
  if (!held) return;
  const z = scene.zone;
  if (z.card) { z.card.group.position.copy(z.card.home); }
  z.card = held; held = null;
  z.card.group.position.set(0, 0, -0.95);
  C.SFX.sfxBounce(0.35); C.kid.play('kick');
}
function onAction() {
  if (V.phase !== 'play' || !scene) return;
  if (held) { if (Math.hypot(C.kid.pos.x, C.kid.pos.z + 0.7) < 2) drop(); return; }
  let best = null, bd = 1.5;
  for (const cd of scene.cards) { const d = Math.hypot(cd.group.position.x - C.kid.pos.x, cd.group.position.z + 1 - C.kid.pos.z); if (d < bd) { bd = d; best = cd; } }
  if (best) take(best);
}
function check() {
  if (V.phase !== 'play') return;
  if (held) { C.message('קֹדֶם שִׂימִי אֶת הַשֶּׁלֶט בָּעִגּוּל 🙂'); return; }
  const z = scene.zone, t = V.task;
  if (!z.card) { C.message('סַחְבִי שֶׁלֶט אֶחָד לָעִגּוּל הַיָּרֹק 🙂'); return; }
  if (!z.card.ok) {
    t.tries++; V.wrongs++;
    recolor(z.card, '#ffe0e0');
    C.SFX.sfxBuzz(); C.kid.play('sad');
    const it = z.card.it;
    if (t.custom) { C.message(it.he ? `זֶה ${it.w} – ${it.he}. נַסִּי שׁוּב 🙂` : `לֹא ${it.w}... נַסִּי שׁוּב 🙂`, 3000); if (t.listen) say(t.sayText); else say(it.say || it.w); return; }
    C.message(`זֶה ${it.w} – ${it.he}. נַסִּי שׁוּב 🙂`, 3200);
    say(it.w);
    if (t.tries === 1) bump(t.it.w, -1);
    return;
  }
  if (t.custom) {
    recolor(z.card, '#e7f8ec'); V.phase = 'solved';
    C.SFX.sfxCheer(false); C.kid.play('cheer'); say(t.sayText);
    $('v-res').innerHTML = t.res; $('v-res').classList.remove('hidden');
    $('v-done').classList.add('hidden'); $('v-next').classList.remove('hidden');
    C.pop('Great!', '', '#7ee08a');
    return;
  }
  // נכון!
  if (t.tries === 0) bump(t.it.w, +1);
  recolor(z.card, '#e7f8ec');
  V.phase = 'solved';
  C.SFX.sfxCheer(false); C.kid.play('cheer');
  say(t.it.w);
  $('v-res').innerHTML = `<b dir="ltr">${t.it.w}</b> = ${t.it.he}`;
  $('v-res').classList.remove('hidden');
  $('v-done').classList.add('hidden'); $('v-next').classList.remove('hidden');
  C.pop('Great!', `${t.it.w} = ${t.it.he}`, '#7ee08a');
}
function next() {
  V.i++;
  if (V.i < V.list.length) { V.phase = 'play'; return showTask(); }
  clearScene(); V.phase = 'over';
  $('v-hud').classList.add('hidden'); $('v-over').classList.remove('hidden');
  const st = V.wrongs === 0 ? 3 : V.wrongs <= 3 ? 2 : 1;
  $('v-over-stars').textContent = '⭐'.repeat(st) + '☆'.repeat(3 - st);
  if (V.letters) {
    $('v-over-sub').textContent = V.wrongs === 0 ? 'כָּל הָאוֹתִיּוֹת נְכוֹנוֹת! 🎉' : `${V.wrongs} טָעֻיּוֹת – נְתַרְגֵּל עוֹד סִבּוּב?`;
    $('v-over-weak').textContent = 'Aa Bb Gg Dd Nn Ee Tt Ii';
    $('v-learn-again').classList.add('hidden');
    C.kid.play('cheer'); C.SFX.sfxCheer(true);
    return;
  }
  const sc = scores(), ws = V.part ? V.part.words : V.words;
  const known = ws.filter((w) => (sc[w.w] || 0) >= KNOW);
  $('v-over-sub').textContent = `אַתְּ יוֹדַעַת ${known.length} מִתּוֹךְ ${ws.length} מִלִּים${V.part ? ' בַּחֵלֶק הַזֶּה' : ''}.`;
  const weak = ws.filter((w) => (sc[w.w] || 0) < KNOW).map((w) => w.w);
  $('v-over-weak').textContent = weak.length ? `מִלָּה "יְדוּעָה" אַחֲרֵי 3 תְּשׁוּבוֹת נְכוֹנוֹת. עוֹד לְתַרְגֵּל: ${weak.join(', ')}` : 'כָּל הַמִּלִּים יְדוּעוֹת! 🎉';
  $('v-learn-again').classList.toggle('hidden', !V.part);
  C.kid.play('cheer'); C.SFX.sfxCheer(true);
}

// ---------- בכל פריים ומצלמה ----------
function update(dt) {
  if (held) held.group.position.lerp(new THREE.Vector3(C.kid.pos.x, 1.45, C.kid.pos.z), Math.min(1, dt * 14));
}
function camera(core, vt, aspect) {
  if (V.phase !== 'play' && V.phase !== 'solved') return null;
  const tilt = THREE.MathUtils.degToRad(52);
  const look = new THREE.Vector3(0, 0, -2.4);
  const dist = Math.max(5.6 / (vt * aspect), 4.6 * Math.sin(tilt) / vt);
  return { pos: look.clone().add(new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt)).multiplyScalar(dist)), look, speed: 2.5 };
}

window.__vocab = { startMastery, showTrack, statusOf, stats, startPick, get P() { return P; }, startLetters, V, get scene() { return scene; }, take, drop, check, next, startPart, PARTS, say, scores }; // לבדיקות
