// עושים שיעורים בכיף – כל דף שיעורי בית הופך למשחק בחצר (הדפים עצמם נמצאים ב-sets.js)
// גם כאן הילד עושה בידיים: סוחב שלטים, מוריד ופורט קוביות, קופץ על ציר מספרים ובונה תרגילים מכרטיסים.
import * as THREE from 'three';
import { SETS } from './sets.js';

const store = {
  get(k, d) { try { const v = localStorage.getItem('stanga-hw-' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('stanga-hw-' + k, JSON.stringify(v)); } catch {} },
};
const $ = (id) => document.getElementById(id);
const wait = (s) => new Promise((r) => setTimeout(r, s * 1000));

let C = null;
let built = false;
const S = { phase: 'menu', set: null, ai: 0, act: null, i: 0, n: 1, mistakes: 0 };
let scene = null;   // { objs: [], ... } – הכול מה שבנינו לפעילות הנוכחית
let held = null;    // שלט/כרטיס שהדמות מחזיקה

export const HOMEWORK = {
  id: 'homework', title: 'עושים שיעורים בכיף', emoji: '📝', color: '#e65100',
  station: { x: 0, z: 5.0 },
  desc: 'שיעורי הבית מהמחברת הופכים למשחק בחצר',
  enter(core) {
    C = core;
    if (!built) { setupUI(); built = true; }
    toMenu();
  },
  exit() { closeReader(); clearScene(); S.phase = 'menu'; for (const id of ['hw-menu', 'hw-acts', 'hw-hud', 'hw-over']) $(id).classList.add('hidden'); },
  canMove: () => S.phase === 'play' && S.act && S.act.type !== 'borrow' && !readerOpen(),
  onTap, onAction, update, camera,
};

// ---------- עזרים לציור ----------
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
function mesh(g, m, x = 0, y = 0, z = 0) { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; return o; }
const minus = (a, b) => `${a} − ${b}`;
function tex(lines, { w = 512, h = 256, bg = '#fffdf3', fg = '#1c2540', border = '#1c2540', size = 92, dir = 'ltr' } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  if (border) { x.strokeStyle = border; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12); }
  x.fillStyle = fg; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = dir;
  if (arguments[1] && arguments[1].wrap) { wrapText(x, [].concat(lines)[0], w, h, size, fg); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
  const L = [].concat(lines);
  L.forEach((t, i) => {
    const s = i === 0 ? size : size * 0.62;
    x.font = `900 ${s}px Rubik, "Noto Sans Hebrew", sans-serif`;
    x.fillStyle = i === 0 ? fg : '#16703c';
    x.fillText(t, w / 2, h / 2 + (i - (L.length - 1) / 2) * size * 0.95);
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// טקסט ארוך בעברית: שוברים לשורות ומקטינים עד שנכנס
function wrapText(x, text, w, h, size, fg) {
  x.direction = 'rtl'; x.fillStyle = fg;
  for (let s = size; s >= 22; s -= 3) {
    x.font = `800 ${s}px "Noto Sans Hebrew", Rubik, sans-serif`;
    const words = String(text).split(' '), lines = [];
    let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (x.measureText(t).width > w - 44 && cur) { lines.push(cur); cur = wd; } else cur = t; }
    if (cur) lines.push(cur);
    if (lines.length * s * 1.22 <= h - 30) {
      lines.forEach((l, i) => x.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * s * 1.22));
      return;
    }
  }
}
// שלט שאפשר לסחוב: לוח מוטה כלפי המצלמה
function board(lines, opts = {}) {
  const g = new THREE.Group();
  const w = opts.bw || 1.25, h = opts.bh || 0.62;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex(lines, opts), roughness: 0.8 }));
  const back = mesh(new THREE.BoxGeometry(w + 0.06, h + 0.06, 0.04), M(opts.frame || '#8d5a32'));
  const tilt = new THREE.Group(); tilt.add(back); face.position.z = 0.025; tilt.add(face);
  tilt.rotation.x = -0.95; tilt.position.y = 0.35;
  g.add(tilt);
  g.userData.face = face; g.userData.opts = { ...opts };
  return g;
}
function setBoard(g, lines, extra = {}) {
  const f = g.userData.face; f.material.map.dispose();
  f.material.map = tex(lines, { ...g.userData.opts, ...extra }); f.material.needsUpdate = true;
}
// אזור על הרצפה + שלט כותרת
function zone(label, color, x, z, r = 1.35) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.12, r, 48), new THREE.MeshBasicMaterial({ color }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; g.add(ring);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(r - 0.12, 48), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16 }));
  fill.rotation.x = -Math.PI / 2; fill.position.y = 0.025; g.add(fill);
  if (label) {
    const long = String(label).length > 14;
    const sw = r < 1 ? 1.85 : 2.3; const s = new THREE.Mesh(new THREE.PlaneGeometry(long ? sw : Math.min(2.2, sw), long ? 0.8 : 0.55), new THREE.MeshStandardMaterial({ map: long ? tex(label, { w: 720, h: 250, size: 62, wrap: true, bg: '#fff3c4', border: color }) : tex(label, { w: 640, h: 160, size: 74, dir: 'rtl', bg: '#fff3c4', border: color }), roughness: 0.8 }));
    s.position.set(0, long ? 1.0 : 0.9, -r - 0.05); s.rotation.x = -0.35; g.add(s);
    g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 6), M('#666'), 0, 0.32, -r - 0.1));
  }
  g.position.set(x, 0, z);
  return g;
}
function add(o) { C.R.scene.add(o); scene.objs.push(o); return o; }
function clearScene() {
  if (scene) for (const o of scene.objs) C.R.scene.remove(o);
  if (held) held = null;
  scene = null;
}
function pickHit(e, list) {
  const hits = C.rayFrom(e).intersectObjects(list, true);
  for (const h of hits) { let o = h.object; while (o) { if (list.includes(o)) return o; o = o.parent; } }
  return null;
}

// =====================================================================
// סוגי הפעילויות
// =====================================================================
const ENGINES = {};

// ---------- sort / odd: סוחבים שלטים לאזורים ----------
function carryBuild(cards, zones) {
  // cards: [{lines, data}], zones: [{key,label,color,x,z,cap}]
  scene.cards = [];
  scene.zones = zones.map((zd) => { const g = add(zone(zd.label, zd.color, zd.x, zd.z, zd.r || 1.35)); g.traverse((o) => { o.userData.zone = zd; }); zd.group = g; zd.items = []; return zd; });
  const n = cards.length, cw = (cards[0] && cards[0].opts && cards[0].opts.bw) || 1.25;
  const perRow = Math.max(1, Math.min(n, Math.floor(10.6 / (cw + 0.15)))), rows = Math.ceil(n / perRow);
  cards.forEach((cd, i) => {
    const b = add(board(cd.lines, cd.opts));
    const r = Math.floor(i / perRow), inRow = r < rows - 1 ? perRow : n - perRow * (rows - 1), j = i % perRow;
    const gap = Math.min(cw + 0.15, 10.6 / inRow);
    b.userData.card = cd; cd.group = b; cd.home = new THREE.Vector3((j - (inRow - 1) / 2) * gap, 0, rows > 1 ? -4.5 + r * 1.12 : -4.1);
    b.position.copy(cd.home); cd.zone = null;
    scene.cards.push(cd);
  });
}
function carryLayout(zd) {
  // שלט רחב בעיגול צר (למשל בסידור אירועים) – מקטינים קצת שלא יעלה על השכן
  const bw = (zd.items[0] && zd.items[0].opts && zd.items[0].opts.bw) || 1.25;
  zd.items.forEach((cd) => cd.group.scale.setScalar(zd.gap && bw > zd.gap - 0.1 ? (zd.gap - 0.12) / bw : 1));
  zd.items.forEach((cd, i) => { const cols = 2; cd.group.position.set(zd.x + ((i % cols) - (Math.min(zd.items.length, cols) - 1) / 2) * 1.3, 0, zd.z - 0.45 + Math.floor(i / cols) * 0.75); });
}
function carryTap(e) {
  const cardObjs = scene.cards.map((c) => c.group);
  const hitCard = held ? null : pickHit(e, cardObjs);
  if (hitCard) {
    const cd = hitCard.userData.card;
    C.walkTo(hitCard.position.clone().add(new THREE.Vector3(0, 0, 0.9)), () => {
      if (held) return;
      if (cd.zone) { cd.zone.items.splice(cd.zone.items.indexOf(cd), 1); carryLayout(cd.zone); cd.zone = null; }
      held = cd; cd.group.scale.setScalar(1); C.SFX.sfxKick(0.2); C.kid.play('lob');
    });
    return true;
  }
  const zh = pickHit(e, scene.zones.map((z) => z.group));
  if (zh && held) {
    const zd = zh.userData.zone;
    C.walkTo(new THREE.Vector3(zd.x, 0, zd.z + 1.2), () => dropIn(zd));
    return true;
  }
  return false;
}
function dropIn(zd) {
  if (!held) return;
  if (zd.cap && zd.items.length >= zd.cap) { // ארגז של יוצא דופן – מחליפים
    const old = zd.items.pop(); old.zone = null; old.group.position.copy(old.home);
  }
  zd.items.push(held); held.zone = zd; held = null; carryLayout(zd);
  C.SFX.sfxBounce(0.35); C.kid.play('kick');
}
function carryAction() {
  if (held) { let best = null, bd = 2.2; for (const z of scene.zones) { const d = Math.hypot(z.x - C.kid.pos.x, z.z + 1.2 - C.kid.pos.z); if (d < bd) { bd = d; best = z; } } if (best) dropIn(best); return; }
  let best = null, bd = 1.4; for (const cd of scene.cards) { const p = cd.group.position; const d = Math.hypot(p.x - C.kid.pos.x, p.z + 0.9 - C.kid.pos.z); if (d < bd) { bd = d; best = cd; } }
  if (best) { if (best.zone) { best.zone.items.splice(best.zone.items.indexOf(best), 1); carryLayout(best.zone); best.zone = null; } held = best; C.kid.play('lob'); }
}

ENGINES.sort = {
  count: () => 1,
  build(act) {
    carryBuild(act.items.map((it) => (Array.isArray(it) ? { lines: minus(it[0], it[1]), a: it[0], b: it[1], want: act.rule(it[0], it[1]) } : { lines: it.t, t: it.t, want: it.z, opts: TXT })),
      [{ key: 0, label: act.zones[0], color: '#43a047', x: -3.1, z: -0.7 }, { key: 1, label: act.zones[1], color: '#e53935', x: 3.1, z: -0.7 }]);
    return { q: act.q, big: '' };
  },
  tap: carryTap, action: carryAction,
  async check() {
    if (held) return 'קודם הניחו את השלט שבידיים 🙂';
    const left = scene.cards.filter((c) => !c.zone).length;
    if (left) return `עוד ${left} שלטים לא במקום 🙂`;
    const wrong = scene.cards.filter((c) => c.zone.key !== c.want);
    if (wrong.length) { for (const c of wrong) setBoard(c.group, c.t ? c.t : [minus(c.a, c.b), '🤔'], { bg: '#ffe0e0' }); return `${wrong.length} שלטים לא באזור הנכון (סימנתי אותם באדום). ${c0(wrong).t ? 'חשבו שוב על הסיפור 🧐' : 'חשבו שוב – בערך!'}`; }
    for (const c of scene.cards) { setBoard(c.group, c.t ? c.t : [minus(c.a, c.b), `= ${c.a - c.b}`], { bg: '#e7f8ec' }); C.SFX.sfxBounce(0.4); await wait(0.25); }
    return null;
  },
  eq: (act) => ({ html: `<div dir="rtl" class="hw-small">${act.done || 'בדקנו – כל ההערכות נכונות! 👏'}</div>`, text: 'הכול במקום!' }),
};
const c0 = (a) => a[0];
const TXT = { bw: 2.3, bh: 0.95, w: 760, h: 310, size: 70, wrap: true };

// ---------- match: כל שלט לעיגול שלו (מילה ← פירוש, או אירוע ← מספר בסדר) ----------
function gridZones(labels, color) {
  // עיגולים בשורה אחת, מתחת לשלטים
  const n = labels.length, gap = Math.min(2.0, 11.6 / n);
  return labels.map((label, i) => ({ key: i, label, color, x: (i - (n - 1) / 2) * gap, z: -0.9, cap: 1, r: Math.min(0.85, gap * 0.44), gap }));
}
ENGINES.match = {
  count: () => 1,
  build(act) {
    const zl = act.order ? act.items.map((_, i) => String(i + 1)) : act.items.map((p) => p[1]);
    const cards = act.items.map((p, i) => ({ lines: p[0], t: p[0], want: i, opts: act.order ? TXT : { bw: 1.7, bh: 0.66, w: 600, h: 240, size: 92, wrap: true } }));
    // הסדר על השטיח מעורבב
    for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; }
    const zs = gridZones(zl, act.order ? '#1e88e5' : '#8e24aa');
    // בסדר הפעולות – הימני הוא 1 (קוראים מימין לשמאל)
    if (act.order) zs.forEach((z) => { z.x = -z.x; });
    carryBuild(cards, zs);
    return { q: act.q, big: '' };
  },
  tap: carryTap, action: carryAction,
  async check() {
    if (held) return 'קודם הניחו את השלט שבידיים 🙂';
    const left = scene.cards.filter((c) => !c.zone).length;
    if (left) return `עוד ${left} שלטים לא במקום 🙂`;
    const wrong = scene.cards.filter((c) => c.zone.key !== c.want);
    if (wrong.length) { for (const c of wrong) setBoard(c.group, c.t, { bg: '#ffe0e0' }); for (const c of scene.cards.filter((d) => !wrong.includes(d))) setBoard(c.group, c.t, { bg: '#e7f8ec' }); return `${wrong.length} שלטים לא במקום הנכון – סימנתי אותם באדום. נסו להזיז אותם 🧐`; }
    for (const c of scene.cards) { setBoard(c.group, c.t, { bg: '#e7f8ec' }); C.SFX.sfxBounce(0.4); await wait(0.2); }
    return null;
  },
  eq: (act) => ({ html: `<div dir="rtl" class="hw-small">${act.done || 'הכול במקום! 👏'}</div>`, text: 'הכול במקום!' }),
};

// ---------- choose: שאלה, ותשובות על שלטים – סוחבים את הנכונה לארגז ----------
ENGINES.choose = {
  count: (act) => act.list.length,
  build(act, i) {
    const qq = act.list[i];
    const cards = qq.a.map((t, j) => ({ lines: t, t, ok: j === 0, opts: TXT }));
    for (let k = cards.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [cards[k], cards[j]] = [cards[j], cards[k]]; }
    carryBuild(cards, [{ key: 'ans', label: 'התשובה שלי', color: '#43a047', x: 0, z: -0.5, cap: 1, r: 1.25 }]);
    return { q: qq.q, big: '' };
  },
  tap: carryTap, action: carryAction,
  async check(act, i) {
    if (held) return 'קודם הניחו את השלט שבידיים 🙂';
    const z = scene.zones[0];
    if (!z.items.length) return 'סחבו לארגז את התשובה שנראית לכם נכונה 🙂';
    const c = z.items[0];
    if (!c.ok) { setBoard(c.group, c.t, { bg: '#ffe0e0' }); return `לא בדיוק... ${act.list[i].hint || 'חזרו לסיפור ונסו תשובה אחרת 🧐'}`; }
    setBoard(c.group, c.t, { bg: '#e7f8ec' });
    return null;
  },
  eq: (act, i) => ({ html: `<div dir="rtl" class="hw-small">✔ ${act.list[i].a[0]}</div>${act.list[i].why ? `<div dir="rtl" class="hw-why">${act.list[i].why}</div>` : ''}`, text: 'נכון!' }),
};

ENGINES.odd = {
  count: () => 1,
  build(act) {
    const vals = act.items.map(([a, b]) => a - b);
    const odd = vals.findIndex((v) => vals.filter((w) => w === v).length === 1);
    carryBuild(act.items.map(([a, b], i) => ({ lines: minus(a, b), a, b, odd: i === odd })), [{ key: 'odd', label: 'יוצא דופן', color: '#8e24aa', x: 0, z: -0.6, cap: 1, r: 1.2 }]);
    return { q: act.q, big: '' };
  },
  tap: carryTap, action: carryAction,
  async check() {
    if (held) return 'קודם הניחו את השלט שבידיים 🙂';
    const z = scene.zones[0];
    if (!z.items.length) return 'סחבו לארגז את התרגיל שהוא יוצא דופן 🙂';
    const c = z.items[0];
    if (!c.odd) { setBoard(c.group, [minus(c.a, c.b), `= ${c.a - c.b}`], { bg: '#ffe0e0' }); return `התשובה של ${minus(c.a, c.b)} היא ${c.a - c.b}. יש עוד תרגילים עם אותה תשובה? 🧐`; }
    for (const d of scene.cards) { setBoard(d.group, [minus(d.a, d.b), `= ${d.a - d.b}`], { bg: d.odd ? '#f3e5f5' : '#e7f8ec' }); C.SFX.sfxBounce(0.4); await wait(0.25); }
    return null;
  },
  eq: () => { const c = scene.zones[0].items[0], o = scene.cards.find((d) => !d.odd); return { html: `<div dir="ltr">${minus(c.a, c.b)} = ${c.a - c.b}</div><div class="hw-small">בכל השאר התשובה היא ${o.a - o.b}</div>`, text: `${minus(c.a, c.b)} = ${c.a - c.b}` }; },
};

// ---------- cards: בונים תרגיל משני כרטיסים ----------
ENGINES.cards = {
  count: (act) => act.tasks.length,
  build(act, i) {
    const t = act.tasks[i];
    carryBuild(act.cards.map((v) => ({ lines: String(v), v, opts: { bw: 0.95, bh: 0.62, size: 120, bg: '#fff3e0', frame: '#e65100' } })),
      [{ key: 0, label: 'מספר ראשון', color: '#1e88e5', x: -2.3, z: -0.6, cap: 1, r: 1.0 }, { key: 1, label: 'מספר שני', color: '#1e88e5', x: 2.3, z: -0.6, cap: 1, r: 1.0 }]);
    // סימן הפעולה באמצע
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: tex(t.op, { w: 256, h: 256, size: 200, border: null, bg: '#fff3c4' }) }));
    s.rotation.x = -Math.PI / 2; s.position.set(0, 0.04, -0.6); add(s);
    return { q: `${t.q} – כל כרטיס פעם אחת. הניחו כרטיס בכל עיגול.`, big: '' };
  },
  tap: carryTap, action: carryAction,
  async check(act, i) {
    if (held) return 'קודם הניחו את הכרטיס שבידיים 🙂';
    const t = act.tasks[i], [z0, z1] = scene.zones;
    if (!z0.items.length || !z1.items.length) return 'צריך כרטיס בכל אחד משני העיגולים 🙂';
    const a = z0.items[0].v, b = z1.items[0].v;
    if (t.op === '−' && a < b) return `${a} − ${b}? אי אפשר להחסיר מספר גדול ממספר קטן יותר. החליפו מקומות 🙂`;
    const val = (x, y) => (t.op === '+' ? x + y : x - y);
    const all = [];
    for (const x of act.cards) for (const y of act.cards) if (x !== y && (t.op === '+' || x >= y)) all.push(val(x, y));
    const best = t.goal === 'max' ? Math.max(...all) : Math.min(...all);
    const got = val(a, b);
    if (got !== best) return `${a} ${t.op} ${b} = ${got}. אפשר ${t.goal === 'max' ? 'יותר גדול' : 'יותר קטן'}! 🧐`;
    scene.res = `${a} ${t.op} ${b} = ${got}`;
    return null;
  },
  eq: () => scene.res,
};

// ---------- borrow: מאות, עשרות ואחדות – מורידים ופורטים ----------
const COLS = [{ k: 'h', he: 'מאות', x: -3.1, val: 100 }, { k: 't', he: 'עשרות', x: 0, val: 10 }, { k: 'o', he: 'אחדות', x: 3.1, val: 1 }];
let hundredTex = null;
function blockMesh(k) {
  if (k === 'h') {
    if (!hundredTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#42a5f5'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#1565c0'; x.lineWidth = 2; for (let i = 0; i <= 10; i++) { x.beginPath(); x.moveTo(i * 12.8, 0); x.lineTo(i * 12.8, 128); x.stroke(); x.beginPath(); x.moveTo(0, i * 12.8); x.lineTo(128, i * 12.8); x.stroke(); } hundredTex = new THREE.CanvasTexture(c); hundredTex.colorSpace = THREE.SRGBColorSpace; }
    return mesh(new THREE.BoxGeometry(0.62, 0.07, 0.62), [M('#1e88e5'), M('#1e88e5'), new THREE.MeshStandardMaterial({ map: hundredTex }), M('#1e88e5'), M('#1e88e5'), M('#1e88e5')]);
  }
  if (k === 't') { const g = new THREE.Group(); for (let i = 0; i < 10; i++) g.add(mesh(new THREE.BoxGeometry(0.058, 0.07, 0.07), M(i % 2 ? '#ff9800' : '#fb8c00'), (i - 4.5) * 0.062, 0, 0)); return g; }
  return mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), M('#fdd835'));
}
function borrowLayout() {
  for (const col of COLS) {
    const L = scene.blocks[col.k];
    L.forEach((b, i) => {
      if (col.k === 'h') b.position.set(col.x + ((i % 3) - 1) * 0.75, 0.05, -4.0 + Math.floor(i / 3) * 0.75);
      else if (col.k === 't') b.position.set(col.x + (i % 2 ? 0.4 : -0.4), 0.05, -4.2 + Math.floor(i / 2) * 0.2);
      else b.position.set(col.x + ((i % 4) - 1.5) * 0.3, 0.08, -4.1 + Math.floor(i / 4) * 0.32);
    });
  }
}
ENGINES.borrow = {
  count: (act) => act.list.length,
  build(act, i) {
    const [a, b] = act.list[i];
    scene.ab = [a, b];
    scene.tool = 'remove';
    scene.blocks = { h: [], t: [], o: [] };
    scene.removed = { h: 0, t: 0, o: 0 };
    scene.broke = 0;
    scene.need = { h: Math.floor(b / 100), t: Math.floor(b / 10) % 10, o: b % 10 };
    // רצפת עמודות + כותרות
    for (const col of COLS) {
      const pad = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3.6), new THREE.MeshStandardMaterial({ color: col.k === 'h' ? '#d6eaff' : col.k === 't' ? '#ffe7cc' : '#fff8c4', roughness: 0.95 }));
      pad.rotation.x = -Math.PI / 2; pad.position.set(col.x, 0.02, -3.0); pad.receiveShadow = true; add(pad);
      const s = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5), new THREE.MeshStandardMaterial({ map: tex(col.he, { w: 512, h: 128, size: 80, dir: 'rtl', bg: '#fff', border: '#1c2540' }) }));
      s.rotation.x = -Math.PI / 2; s.position.set(col.x, 0.03, -1.0); add(s);
    }
    const mk = (k, n) => { for (let j = 0; j < n; j++) { const bl = add(blockMesh(k)); bl.userData.block = k; scene.blocks[k].push(bl); } };
    mk('h', Math.floor(a / 100)); mk('t', Math.floor(a / 10) % 10); mk('o', a % 10);
    borrowLayout();
    C.kid.pos.set(-5.6, 0, -1.0); C.kid.facing = 0;
    showTools('borrow');
    updateBorrowNeed();
    return { q: `יש ${a}. הורידו ${b}: לחצו על קובייה כדי להוריד אותה. אין מספיק בטור? פורטים ✂️ קובייה מהטור הגדול יותר!`, big: minus(a, b) };
  },
  tap(e) {
    const all = [...scene.blocks.h, ...scene.blocks.t, ...scene.blocks.o];
    const hit = pickHit(e, all);
    if (!hit) return true;
    const k = hit.userData.block, col = COLS.find((c) => c.k === k);
    const L = scene.blocks[k];
    if (scene.tool === 'break') {
      if (k === 'o') { C.message('אחדות אי אפשר לפרוט – הן הכי קטנות 🙂'); return true; }
      const nk = k === 'h' ? 't' : 'o';
      L.splice(L.indexOf(hit), 1); C.R.scene.remove(hit);
      for (let j = 0; j < 10; j++) { const bl = add(blockMesh(nk)); bl.userData.block = nk; scene.blocks[nk].push(bl); }
      scene.broke++;
      borrowLayout(); C.SFX.sfxClang(); C.pop('✂️', k === 'h' ? '1 מאה = 10 עשרות' : '1 עשרת = 10 אחדות', '#ffd23f');
      setTool('remove');
      updateBorrowNeed();
      return true;
    }
    if (scene.removed[k] >= scene.need[k]) {
      S.mistakes++; C.SFX.sfxBuzz();
      C.message(`ב${col.he} צריך להוריד רק ${scene.need[k]}. מה עוד חסר להוריד? 🧐`, 3200);
      return true;
    }
    L.splice(L.indexOf(hit), 1); C.R.scene.remove(hit);
    scene.removed[k]++;
    borrowLayout(); C.SFX.sfxBounce(0.3); C.kid.play('kick');
    updateBorrowNeed();
    return true;
  },
  action() {},
  async check() {
    const { need, removed } = scene;
    for (const col of COLS) if (removed[col.k] < need[col.k]) {
      const left = scene.blocks[col.k].length;
      return left < need[col.k] - removed[col.k]
        ? `ב${col.he} צריך להוריד עוד ${need[col.k] - removed[col.k]}, ויש רק ${left}. מה עושים? פורטים ✂️ קובייה מהטור הגדול!`
        : `ב${col.he} צריך להוריד עוד ${need[col.k] - removed[col.k]} 🙂`;
    }
    return null;
  },
  eq() {
    const [a, b] = scene.ab, r = a - b, pad = (n) => String(n).padStart(3, ' ');
    return { html: `<pre class="vert">  ${pad(a)}\n− ${pad(b)}\n─────\n  ${pad(r)}</pre>`, text: `${minus(a, b)} = ${r}` };
  },
};
function updateBorrowNeed() {
  const { need, removed } = scene;
  $('hw-need').innerHTML = COLS.map((c) => `<span class="${removed[c.k] === need[c.k] ? 'ok' : ''}">${c.he}: ${removed[c.k]}/${need[c.k]}</span>`).join('');
}
function setTool(t) { if (!scene) return; scene.tool = t; document.querySelectorAll('[data-hwtool]').forEach((b) => b.classList.toggle('on', b.dataset.hwtool === t)); }

// ---------- jump: ציר מספרים ענק ----------
const LINE_Z = -1.2, X0 = -11, X1 = 11;
function lineX(v) { const [a, b] = scene.ab; return X0 + ((v - b) / (a - b)) * (X1 - X0); }
function lineLabel(text, x, color = '#1c2540', big = false) {
  const s = new THREE.Mesh(new THREE.PlaneGeometry(big ? 1.3 : 1.0, big ? 0.55 : 0.42), new THREE.MeshBasicMaterial({ map: tex(text, { w: 320, h: 128, size: 86, border: null, bg: '#fffdf3', fg: color }), transparent: false }));
  s.rotation.x = -Math.PI / 2; s.position.set(x, 0.035, LINE_Z + (big ? 0.75 : 0.62)); return add(s);
}
function tick(x, h = 0.5, color = '#1c2540') { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.06, h), new THREE.MeshBasicMaterial({ color })); t.rotation.x = -Math.PI / 2; t.position.set(x, 0.03, LINE_Z); return add(t); }
ENGINES.jump = {
  count: (act) => act.list.length,
  build(act, i) {
    const [a, b] = act.list[i];
    scene.ab = [a, b]; scene.pos = b; scene.jumps = []; scene.arcs = [];
    const line = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0 + 1.6, 0.09), new THREE.MeshBasicMaterial({ color: '#1c2540' }));
    line.rotation.x = -Math.PI / 2; line.position.set(0, 0.028, LINE_Z); add(line);
    const arrow = new THREE.Mesh(new THREE.CircleGeometry(0.22, 3), new THREE.MeshBasicMaterial({ color: '#1c2540' })); arrow.rotation.x = -Math.PI / 2; arrow.position.set(X1 + 0.85, 0.028, LINE_Z); add(arrow);
    // שנתות במספרים עגולים
    const d = a - b, step = d <= 30 ? 5 : d <= 120 ? 10 : 100;
    for (let v = Math.ceil(b / step) * step; v <= a; v += step) if (v !== a && v !== b) { tick(lineX(v), 0.32, '#6b7a99'); }
    tick(lineX(b), 0.7, '#1e88e5'); lineLabel(String(b), lineX(b), '#1e88e5', true);
    tick(lineX(a), 0.7, '#e53935'); lineLabel(String(a), lineX(a), '#e53935', true);
    C.kid.pos.set(lineX(b), 0, LINE_Z - 0.05); C.kid.facing = 0;
    showTools('jump');
    $('hw-sum').textContent = 'קפצנו: 0';
    return { q: `${act.note} מתחילים ב-${b} ומגיעים ל-${a}.`, big: `${minus(a, b)} = ?` };
  },
  tap() { return true; },
  action() {},
  check() { return scene.pos === scene.ab[0] ? null : `עוד לא הגענו ל-${scene.ab[0]} – אנחנו ב-${scene.pos} 🙂`; },
  eq() {
    const [a, b] = scene.ab, d = a - b;
    const path = [b, ...scene.jumps.reduce((acc, j) => { acc.push((acc.length ? acc[acc.length - 1] : b) + j); return acc; }, [])].join(' → ');
    return { html: `<div>${minus(a, b)} = ${d}</div><div class="hw-small">${b} + ${d} = ${a}</div><div class="hw-path">${path}</div>`, text: `${minus(a, b)} = ${d}` };
  },
};
function jump(n) {
  if (S.phase !== 'play' || S.act.type !== 'jump' || scene.busy) return;
  const [a] = scene.ab, to = scene.pos + n;
  if (to > a) { S.mistakes++; C.SFX.sfxBuzz(); C.message(`קפיצה של ${n} תעבור את ${a}! נסו קפיצה קטנה יותר 🙂`, 2600); return; }
  const x1 = lineX(scene.pos), x2 = lineX(to);
  // קשת של הקפיצה + כמה קפצנו
  const hgt = Math.min(2.2, 0.5 + Math.abs(x2 - x1) * 0.25);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(x1, 0.05, LINE_Z), new THREE.Vector3((x1 + x2) / 2, hgt * 1.6, LINE_Z - 0.2), new THREE.Vector3(x2, 0.05, LINE_Z));
  const arc = add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.035, 6), new THREE.MeshBasicMaterial({ color: '#ff7eb6' })));
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.4), new THREE.MeshBasicMaterial({ map: tex(`+${n}`, { w: 256, h: 112, size: 84, border: null, bg: '#ffe3f0', fg: '#ad1457' }) }));
  lab.position.set((x1 + x2) / 2, hgt * 0.8 + 0.35, LINE_Z - 0.2); lab.rotation.x = -0.6; add(lab);
  scene.arcs.push([arc, lab]);
  scene.jumps.push(n); scene.pos = to;
  if (to !== a) { tick(x2, 0.5, '#ad1457'); scene.arcs[scene.arcs.length - 1].push(lineLabel(String(to), x2, '#ad1457')); }
  scene.busy = true;
  C.walkTo(new THREE.Vector3(x2, 0, LINE_Z - 0.05), () => { scene.busy = false; });
  setTimeout(() => { if (scene) scene.busy = false; }, 1600);
  C.kid.play('lob'); C.SFX.sfxBounce(0.3 + Math.min(n, 100) / 300);
  $('hw-sum').textContent = `קפצנו: ${to - scene.ab[1]}`;
  if (to === a) setTimeout(() => { if (S.phase === 'play') doCheck(); }, 900);
}
function undoJump() {
  if (!scene || !scene.jumps.length) return;
  const n = scene.jumps.pop(); scene.pos -= n;
  for (const o of scene.arcs.pop()) C.R.scene.remove(o);
  C.kid.pos.x = lineX(scene.pos);
  $('hw-sum').textContent = `קפצנו: ${scene.pos - scene.ab[1]}`;
}

// ---------- read: קוראים חלק מהסיפור, ואז עונים על שאלה קטנה בחצר ----------
const qOf = (act, i) => ({ list: [act.qs[i]] });
ENGINES.read = {
  count: (act) => act.qs.length,
  build(act, i) {
    ENGINES.choose.build(qOf(act, i), 0);
    openReader(i);
    return { q: act.qs[i].q, big: '', nikud: true };
  },
  tap: (e) => carryTap(e),
  action: carryAction,
  check: (act, i) => ENGINES.choose.check(qOf(act, i), 0),
  eq: (act, i) => ENGINES.choose.eq(qOf(act, i), 0),
};

// ---------- חלון הקריאה ----------
// [[מילה|פירוש]] הופך לכפתור: לוחצים ורואים מה המילה אומרת
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// אותיות שצמודות למילה (וְ, מֵהַ...) נשארות איתה באותה שורה
function markup(t) { return esc(t).replace(/([^\s\[]*)\[\[([^|\]]+)\|([^\]]+)\]\]([^\s\[]*)/g, (_, pre, w, m, post) => `<span class="nw">${pre}<button type="button" class="hw-word" data-m="${m}">${w}</button>${post}</span>`); }
function openReader(part) {
  const set = S.set, all = part == null;
  $('hw-read-title').textContent = set.storyTitle || set.title;
  $('hw-read-part').textContent = all ? 'כָּל הַסִּפּוּר' : `חֵלֶק ${part + 1} מִתּוֹךְ ${set.story.length}`;
  $('hw-read-text').innerHTML = (all ? set.story : [set.story[part]]).map((t) => `<p>${markup(t)}</p>`).join('');
  $('hw-read-note').textContent = all && set.storyNote ? set.storyNote : '';
  $('hw-read-go').textContent = all ? 'סְגִירָה ✕' : 'קָרָאתִי – לַשְּׁאֵלָה ▶';
  setTab(false);
  $('hw-read').classList.remove('hidden');
  $('hw-read-text').scrollTop = 0;
}
// ---------- הדפים מהספר – נשמרים רק במכשיר (IndexedDB), לא עולים לשום מקום ----------
const DB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      const r = indexedDB.open('stanga-hw-pages', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('pages', { keyPath: 'id', autoIncrement: true });
      r.onsuccess = () => { this.db = r.result; res(this.db); };
      r.onerror = () => rej(r.error);
    });
  },
  async tx(mode, fn) { const db = await this.open(); return new Promise((res, rej) => { const t = db.transaction('pages', mode); const out = fn(t.objectStore('pages')); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); }); },
  list(set) { return this.tx('readonly', (st) => st.getAll()).then((all) => all.filter((p) => p.set === set).sort((a, b) => a.id - b.id)); },
  add(rec) { return this.tx('readwrite', (st) => st.add(rec)); },
  put(rec) { return this.tx('readwrite', (st) => st.put(rec)); },
  del(id) { return this.tx('readwrite', (st) => st.delete(id)); },
};
// מקטינים את הצילום (וגם מסובבים אם צריך) – כדי שלא יתפוס הרבה מקום
async function shrink(blob, rot = 0) {
  const img = await createImageBitmap(blob);
  const k = Math.min(1, 1800 / Math.max(img.width, img.height));
  const w = Math.round(img.width * k), h = Math.round(img.height * k);
  const c = document.createElement('canvas');
  const side = rot % 180 !== 0; c.width = side ? h : w; c.height = side ? w : h;
  const x = c.getContext('2d'); x.translate(c.width / 2, c.height / 2); x.rotate((rot * Math.PI) / 180); x.drawImage(img, -w / 2, -h / 2, w, h);
  return new Promise((r) => c.toBlob(r, 'image/jpeg', 0.85));
}
let pageUrls = [];
async function showPages() {
  for (const u of pageUrls) URL.revokeObjectURL(u); pageUrls = [];
  let list = [];
  try { list = await DB.list(S.set.id); } catch (e) { $('hw-pages-list').innerHTML = '<p>אִי אֶפְשָׁר לִשְׁמֹר צִלּוּמִים בַּדַּפְדְּפָן הַזֶּה 😕</p>'; return; }
  $('hw-pages-list').innerHTML = list.length ? '' : '<p class="hw-pages-empty">עוֹד אֵין כָּאן דַּפִּים. צַלְּמוּ אֶת דַּפֵּי הַסִּפּוּר מֵהַסֵּפֶר 👇</p>';
  for (const pg of list) {
    const u = URL.createObjectURL(pg.blob); pageUrls.push(u);
    const d = document.createElement('div'); d.className = 'hw-page';
    d.innerHTML = `<img src="${u}" alt="דף מהספר"><div class="hw-page-tools"><button type="button" data-rot="${pg.id}" title="סיבוב">⟳ סִבּוּב</button><button type="button" data-del="${pg.id}" title="מחיקה">🗑️</button></div>`;
    $('hw-pages-list').appendChild(d);
  }
}
function setTab(book) {
  $('hw-tab-ours').classList.toggle('on', !book); $('hw-tab-book').classList.toggle('on', book);
  $('hw-read-text').classList.toggle('hidden', book); $('hw-pages').classList.toggle('hidden', !book);
  $('hw-tip').classList.add('hidden');
  if (book) showPages();
}
function setupPages() {
  $('hw-tab-ours').addEventListener('click', () => setTab(false));
  $('hw-tab-book').addEventListener('click', () => setTab(true));
  $('hw-file').addEventListener('change', async (e) => {
    for (const f of e.target.files) { try { await DB.add({ set: S.set.id, blob: await shrink(f) }); } catch (err) { C.message('לא הצלחתי לשמור את הצילום 😕'); } }
    e.target.value = ''; showPages();
  });
  $('hw-pages-list').addEventListener('click', async (e) => {
    const r = e.target.closest('[data-rot]'), d = e.target.closest('[data-del]');
    if (r) { const all = await DB.list(S.set.id); const pg = all.find((p) => p.id === +r.dataset.rot); pg.blob = await shrink(pg.blob, 90); await DB.put(pg); showPages(); }
    if (d && confirm('למחוק את הדף הזה?')) { await DB.del(+d.dataset.del); showPages(); }
  });
}
function closeReader() { $('hw-read').classList.add('hidden'); $('hw-tip').classList.add('hidden'); }
const readerOpen = () => !$('hw-read').classList.contains('hidden');


// =====================================================================
function setupUI() {
  $('hw-back').addEventListener('click', () => C.exitGame());
  $('hw-acts-back').addEventListener('click', toMenu);
  $('hw-home').addEventListener('click', () => openSet(S.set));
  $('hw-done').addEventListener('click', doCheck);
  $('hw-next').addEventListener('click', next);
  $('hw-again').addEventListener('click', () => startAct(S.ai));
  $('hw-nextact').addEventListener('click', () => startAct(S.ai + 1));
  $('hw-list').addEventListener('click', () => openSet(S.set));
  document.querySelectorAll('[data-hwjump]').forEach((b) => b.addEventListener('click', () => jump(+b.dataset.hwjump)));
  $('hw-undo').addEventListener('click', undoJump);
  document.querySelectorAll('[data-hwtool]').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.hwtool)));
  $('hw-reset').addEventListener('click', () => { if (S.phase === 'play') showTask(); });
  $('hw-read-go').addEventListener('click', closeReader);
  setupPages();
  $('hw-story').addEventListener('click', () => openReader(S.act && S.act.type === 'read' && S.phase === 'play' ? S.i : null));
  $('hw-read-text').addEventListener('click', (e) => {
    const b = e.target.closest('.hw-word'); if (!b) return;
    $('hw-tip').textContent = `${b.textContent} = ${b.dataset.m}`;
    $('hw-tip').classList.remove('hidden');
  });
}
const bestOf = () => store.get('best', {});
function toMenu() {
  clearScene(); S.phase = 'menu';
  for (const id of ['hw-acts', 'hw-hud', 'hw-over']) $(id).classList.add('hidden');
  $('hw-menu').classList.remove('hidden');
  const best = bestOf();
  $('hw-sets').innerHTML = SETS.map((s, i) => {
    const b = best[s.id] || {}, done = s.acts.filter((_, j) => b[j]).length;
    return `<button type="button" class="hw-set" data-set="${i}"><span class="hw-date">${s.date}</span><b>${s.title}</b><small>${s.sub}</small><span class="hw-prog">${done}/${s.acts.length} ✓</span></button>`;
  }).join('');
  $('hw-sets').querySelectorAll('[data-set]').forEach((b) => b.addEventListener('click', () => { C.SFX.initAudio(); openSet(SETS[+b.dataset.set]); }));
}
function openSet(set) {
  closeReader();
  clearScene(); S.set = set; S.phase = 'acts';
  for (const id of ['hw-menu', 'hw-hud', 'hw-over']) $(id).classList.add('hidden');
  $('hw-acts').classList.remove('hidden');
  $('hw-acts-title').textContent = `${set.title} · ${set.date}`;
  const b = bestOf()[set.id] || {};
  $('hw-acts-list').innerHTML = set.acts.map((a, j) => `<button type="button" class="m-mode" data-act="${j}"><span class="em">${a.emoji}</span><b>${a.title}</b><span class="best">${b[j] ? '⭐'.repeat(b[j]) : ''}</span></button>`).join('');
  $('hw-acts-list').querySelectorAll('[data-act]').forEach((x) => x.addEventListener('click', () => startAct(+x.dataset.act)));
}
function startAct(ai) {
  if (ai >= S.set.acts.length) return openSet(S.set);
  S.ai = ai; S.act = S.set.acts[ai]; S.i = 0; S.mistakes = 0; S.n = ENGINES[S.act.type].count(S.act);
  for (const id of ['hw-menu', 'hw-acts', 'hw-over']) $(id).classList.add('hidden');
  $('hw-hud').classList.remove('hidden');
  showTask();
}
function showTools(kind) {
  $('hw-tools-jump').classList.toggle('hidden', kind !== 'jump');
  $('hw-tools-borrow').classList.toggle('hidden', kind !== 'borrow');
  if (kind === 'borrow') setTool('remove');
}
function showTask() {
  closeReader();
  clearScene();
  scene = { objs: [] };
  held = null;
  showTools(null);
  C.kid.pos.set(0, 0, 1.6); C.kid.facing = -Math.PI / 2; C.kid.vel.set(0, 0, 0);
  const r = ENGINES[S.act.type].build(S.act, S.i);
  $('hw-count').textContent = `${S.i + 1}/${S.n}`;
  $('hw-q').textContent = r.q;
  $('hw-q').classList.toggle('nikud', !!r.nikud);
  $('hw-story').classList.toggle('hidden', !S.set.story);
  $('hw-big').textContent = r.big || '';
  $('hw-big').classList.toggle('hidden', !r.big);
  $('hw-eq').classList.add('hidden');
  $('hw-done').classList.toggle('hidden', S.act.type === 'jump');
  $('hw-next').classList.add('hidden');
  $('hw-help').textContent = {
    sort: 'לוחצים על שלט – הדמות לוקחת אותו · לוחצים על אזור – מניחה אותו שם',
    match: 'לוחצים על שלט – הדמות לוקחת אותו · לוחצים על עיגול – מניחה אותו שם · אפשר להזיז',
    read: 'קוראים את החלק, ואז סוחבים את התשובה הנכונה לארגז · 📖 – לקרוא שוב',
    choose: 'לוחצים על תשובה – הדמות לוקחת אותה · לוחצים על הארגז – מניחה אותה שם',
    odd: 'לוחצים על שלט – הדמות לוקחת אותו · לוחצים על הארגז – מניחה אותו שם',
    cards: 'לוחצים על כרטיס – לוקחים · לוחצים על עיגול – מניחים · אפשר להחליף',
    borrow: 'בחרו כלי: 🗑️ מורידים קובייה, או ✂️ פורטים קובייה גדולה ל-10 קטנות',
    jump: 'בחרו גודל קפיצה – הדמות קופצת על הציר. עברתם? ↩ מבטלים',
  }[S.act.type];
  S.phase = 'play';
}
async function doCheck() {
  if (S.phase !== 'play') return;
  const err = await ENGINES[S.act.type].check(S.act, S.i);
  if (err) {
    if (!/^קודם|^עוד \d+ שלטים|^צריך כרטיס|^סחבו|^עוד לא הגענו/.test(err)) S.mistakes++;
    C.SFX.sfxBuzz(); C.kid.play('sad'); C.message(err, 4200);
    return;
  }
  S.phase = 'solved';
  C.SFX.sfxCheer(false); C.kid.play('cheer');
  const e = ENGINES[S.act.type].eq(S.act, S.i);
  if (e && typeof e === 'object') $('hw-eq').innerHTML = e.html; else $('hw-eq').textContent = e || '';
  $('hw-eq').classList.remove('hidden');
  showTools(null);
  $('hw-done').classList.add('hidden'); $('hw-next').classList.remove('hidden');
  $('hw-next').textContent = S.i + 1 < S.n ? 'הבא ▶' : 'סיום ✓';
  C.pop('כל הכבוד!', typeof e === 'object' ? e.text : e, '#7ee08a');
}
function next() {
  S.i++;
  if (S.i < S.n) return showTask();
  clearScene();
  S.phase = 'over';
  const st = S.mistakes === 0 ? 3 : S.mistakes <= 2 ? 2 : 1;
  const best = bestOf(); best[S.set.id] = best[S.set.id] || {}; best[S.set.id][S.ai] = Math.max(best[S.set.id][S.ai] || 0, st); store.set('best', best);
  $('hw-hud').classList.add('hidden'); $('hw-over').classList.remove('hidden');
  $('hw-over-title').textContent = `${S.act.emoji} ${S.act.title} – סיימתם!`;
  $('hw-over-stars').textContent = '⭐'.repeat(st) + '☆'.repeat(3 - st);
  $('hw-over-sub').textContent = S.mistakes === 0 ? 'בלי אף טעות!' : `${S.mistakes} טעויות בדרך – וזה בסדר, ככה לומדים.`;
  $('hw-nextact').classList.toggle('hidden', S.ai + 1 >= S.set.acts.length);
  C.kid.play('cheer'); C.SFX.sfxCheer(true);
}

// ---------- קלט ומצלמה ----------
function onTap(e) {
  if (readerOpen()) return true;
  if (S.phase !== 'play' || !scene) return S.phase !== 'menu';
  return ENGINES[S.act.type].tap(e) || false;
}
function onAction() { if (S.phase === 'play' && scene) ENGINES[S.act.type].action(); }
let shownHand = null;
function update(dt) {
  // מה שבידיים – כתוב גדול בתחתית המסך, כדי שיהיה קל לקרוא
  const hand = held && held.t ? held.t : null;
  if (hand !== shownHand) { shownHand = hand; $('hw-hand').textContent = hand ? `בידיים: ${hand}` : ''; $('hw-hand').classList.toggle('hidden', !hand); }
  if (held) held.group.position.lerp(new THREE.Vector3(C.kid.pos.x, 1.45, C.kid.pos.z), Math.min(1, dt * 14));
}
function camera(core, vt, aspect) {
  if (!S.act || S.phase === 'menu' || S.phase === 'acts' || S.phase === 'over') return null;
  if (S.act.type === 'jump') {
    const tilt = THREE.MathUtils.degToRad(52);
    const look = new THREE.Vector3(THREE.MathUtils.clamp(C.kid.pos.x, -8, 8), 0, LINE_Z - 0.4);
    const dist = Math.max(7.5 / (vt * aspect), 4.2 * Math.sin(tilt) / vt);
    return { pos: look.clone().add(new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt)).multiplyScalar(dist)), look, speed: 3 };
  }
  // כרטיס המשימה מכסה את החלק העליון של המסך – מכוונים כך שהכול יופיע מתחתיו
  const tilt = THREE.MathUtils.degToRad(S.act.type === 'borrow' ? 62 : 52);
  const look = new THREE.Vector3(0, 0, S.act.type === 'borrow' ? -3.3 : S.act.type === 'match' || S.act.type === 'choose' || (S.act.type === 'sort' && !Array.isArray(S.act.items[0])) ? -2.7 : -2.6);
  const dist = Math.max(6.4 / (vt * aspect), 4.8 * Math.sin(tilt) / vt);
  return { pos: look.clone().add(new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt)).multiplyScalar(dist)), look, speed: 2.5 };
}

window.__hw = { get S() { return S; }, get scene() { return scene; }, SETS, startAct, openSet, doCheck, jump, undoJump, setTool, ENGINES, dropIn, get held() { return held; }, set held(v) { held = v; } }; // לבדיקות
