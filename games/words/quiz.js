// שאלות הבנה אחרי הסיפור: שאלה למעלה, תשובות על שלטים בחצר – סוחבים את הנכונה לעיגול
import * as THREE from 'three';
import { QUESTIONS } from './questions.js';

const $ = (id) => document.getElementById(id);
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const NIKUD = /[֑-ׇ]/;

let C = null, Q = null, scene = null, held = null;
export const questionsFor = (story) => story.qs || QUESTIONS[story.id] || [];

function tex(text, bg, nik) {
  const c = document.createElement('canvas'); c.width = 768; c.height = 300;
  const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 768, 300);
  x.strokeStyle = '#1c2540'; x.lineWidth = 12; x.strokeRect(6, 6, 756, 288);
  x.fillStyle = '#1c2540'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
  const fam = nik ? '"Noto Sans Hebrew", Rubik, sans-serif' : 'Rubik, "Noto Sans Hebrew", sans-serif';
  // בכיתה א' – אותיות גדולות יותר, כדי שהניקוד ייראה טוב
  for (let s = nik ? 104 : 78; s >= 26; s -= 4) {
    x.font = `800 ${s}px ${fam}`;
    const words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (x.measureText(t).width > 700 && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    if (lines.length * s * (nik ? 1.4 : 1.25) <= 270) { lines.forEach((l, i) => x.fillText(l, 384, 150 + (i - (lines.length - 1) / 2) * s * (nik ? 1.4 : 1.25))); break; }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function board(text, nik) {
  const g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.98), new THREE.MeshStandardMaterial({ map: tex(text, '#fffdf3', nik), roughness: 0.8 }));
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.56, 1.04, 0.04), new THREE.MeshStandardMaterial({ color: '#8d5a32' })); back.castShadow = true;
  const tilt = new THREE.Group(); tilt.add(back); face.position.z = 0.025; tilt.add(face);
  tilt.rotation.x = -0.95; tilt.position.y = 0.4; g.add(tilt);
  g.userData.face = face;
  return g;
}
function recolor(cd, bg) { const f = cd.group.userData.face; f.material.map.dispose(); f.material.map = tex(cd.text, bg, Q.nik); f.material.needsUpdate = true; }

// מתחילים: onDone(mistakes) נקרא בסוף כל השאלות
export function startQuiz(core, story, onDone) {
  C = core;
  const qs = questionsFor(story);
  if (!qs.length) { onDone(0); return; }
  Q = { story, qs, i: 0, mistakes: 0, onDone, nik: NIKUD.test(story.title), phase: 'play' };
  $('q-hud').classList.remove('hidden');
  $('q-hud').classList.toggle('nikud', Q.nik);
  show();
}
export const quizActive = () => !!Q;
export function stopQuiz() { clear(); Q = null; $('q-hud').classList.add('hidden'); }
function clear() { if (scene) for (const o of scene.objs) C.R.scene.remove(o); scene = null; held = null; }

function show() {
  clear();
  scene = { objs: [], cards: [] };
  const qq = Q.qs[Q.i];
  const opts = shuffle(qq.a.map((t, j) => ({ text: t, ok: j === 0 })));
  opts.forEach((o, i) => {
    const g = board(o.text, Q.nik);
    const home = new THREE.Vector3((i - (opts.length - 1) / 2) * 2.75, 0, -3.6);
    g.position.copy(home); C.R.scene.add(g); scene.objs.push(g);
    const cd = { ...o, group: g, home };
    g.userData.card = cd; scene.cards.push(cd);
  });
  const zg = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.28, 48), new THREE.MeshBasicMaterial({ color: '#43a047' })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; zg.add(ring);
  const fill = new THREE.Mesh(new THREE.CircleGeometry(1.15, 48), new THREE.MeshBasicMaterial({ color: '#43a047', transparent: true, opacity: 0.16 })); fill.rotation.x = -Math.PI / 2; fill.position.y = 0.025; zg.add(fill);
  zg.position.set(0, 0, -0.5); zg.traverse((o) => { o.userData.zone = true; });
  C.R.scene.add(zg); scene.objs.push(zg); scene.zone = { group: zg, card: null };
  C.kid.pos.set(0, 0, 1.6); C.kid.facing = -Math.PI / 2; C.kid.vel.set(0, 0, 0);
  $('q-count').textContent = `${Q.i + 1}/${Q.qs.length}`;
  $('q-text').textContent = qq.q;
  $('q-res').classList.add('hidden');
  $('q-done').classList.remove('hidden'); $('q-next').classList.add('hidden');
  Q.phase = 'play';
}
function pick(e, list) {
  const hits = C.rayFrom(e).intersectObjects(list, true);
  for (const h of hits) { let o = h.object; while (o) { if (list.includes(o)) return o; o = o.parent; } }
  return null;
}
export function quizTap(e) {
  if (!Q || Q.phase !== 'play' || !scene) return true;
  if (!held) {
    const g = pick(e, scene.cards.map((c) => c.group));
    if (g) { const cd = g.userData.card; C.walkTo(g.position.clone().add(new THREE.Vector3(0, 0, 1.0)), () => take(cd)); return true; }
  } else if (pick(e, [scene.zone.group])) { C.walkTo(new THREE.Vector3(0, 0, 0.9), drop); return true; }
  return false;
}
function take(cd) {
  if (held || !scene) return;
  if (scene.zone.card === cd) scene.zone.card = null;
  held = cd; C.SFX.sfxKick(0.2); C.kid.play('lob');
}
function drop() {
  if (!held || !scene) return;
  const z = scene.zone;
  if (z.card) z.card.group.position.copy(z.card.home);
  z.card = held; held = null;
  z.card.group.position.set(0, 0, -0.75);
  C.SFX.sfxBounce(0.35); C.kid.play('kick');
}
export function quizAction() {
  if (!Q || Q.phase !== 'play' || !scene) return;
  if (held) { if (Math.hypot(C.kid.pos.x, C.kid.pos.z + 0.5) < 2.2) drop(); return; }
  let best = null, bd = 1.6;
  for (const cd of scene.cards) { const d = Math.hypot(cd.group.position.x - C.kid.pos.x, cd.group.position.z + 1 - C.kid.pos.z); if (d < bd) { bd = d; best = cd; } }
  if (best) take(best);
}
export function quizCheck() {
  if (!Q || Q.phase !== 'play') return;
  if (held) { C.message(Q.nik ? 'קֹדֶם שִׂימוּ אֶת הַשֶּׁלֶט בָּעִגּוּל 🙂' : 'קודם שימו את השלט בעיגול 🙂'); return; }
  const z = scene.zone;
  if (!z.card) { C.message(Q.nik ? 'סַחְבוּ תְּשׁוּבָה לָעִגּוּל הַיָּרֹק 🙂' : 'סחבו תשובה לעיגול הירוק 🙂'); return; }
  if (!z.card.ok) {
    Q.mistakes++; recolor(z.card, '#ffe0e0');
    C.SFX.sfxBuzz(); C.kid.play('sad');
    C.message(Q.nik ? 'לֹא בְּדִיּוּק... נַסּוּ לִזְכֹּר מָה קָרָה בַּסִּפּוּר 🧐' : 'לא בדיוק... נסו להיזכר מה קרה בסיפור 🧐', 3200);
    return;
  }
  recolor(z.card, '#e7f8ec');
  Q.phase = 'solved';
  C.SFX.sfxCheer(false); C.kid.play('cheer');
  $('q-res').textContent = '✔ ' + z.card.text; $('q-res').classList.remove('hidden');
  $('q-done').classList.add('hidden'); $('q-next').classList.remove('hidden');
  $('q-next').textContent = Q.i + 1 < Q.qs.length ? (Q.nik ? 'לַשְּׁאֵלָה הַבָּאָה ▶' : 'לשאלה הבאה ▶') : (Q.nik ? 'סִיּוּם ✓' : 'סיום ✓');
}
export function quizNext() {
  if (!Q) return;
  Q.i++;
  if (Q.i < Q.qs.length) return show();
  const { mistakes, onDone } = Q;
  stopQuiz();
  onDone(mistakes);
}
export function quizUpdate(dt) {
  if (held) held.group.position.lerp(new THREE.Vector3(C.kid.pos.x, 1.45, C.kid.pos.z), Math.min(1, dt * 14));
}
export function quizCamera(vt, aspect) {
  const tilt = THREE.MathUtils.degToRad(52);
  const look = new THREE.Vector3(0, 0, -2.3);
  const dist = Math.max(6.2 / (vt * aspect), 4.6 * Math.sin(tilt) / vt);
  return { pos: look.clone().add(new THREE.Vector3(0, Math.sin(tilt), Math.cos(tilt)).multiplyScalar(dist)), look, speed: 2.5 };
}
window.__quiz = { get Q() { return Q; }, get scene() { return scene; }, take, drop, quizCheck, quizNext };
