// תסריטים: איך כל סיפור "קורה" בשכונה אחרי שמשלימים אותו.
// כל תסריט מקבל T (ראו theater.js). T.beat(i, ...) מציג את פסקה i של הסיפור ומשחק אותה.
// המפתח הוא ה-id של הסיפור (stories.js / stories-a.js).
import * as THREE from 'three';
import { PROPS, addSplash } from './theater.js';

// פס מבריק (שביל של חילזון)
function THREE_PLANE(w, h) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: '#dfe8ee', roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.6 })); m.rotation.x = -Math.PI / 2; return m; }
function C_shake() {}
function C_kick(T) { T.music && 0; }

// ---------- דמויות השכונה ----------
const AVI = { model: 'Casual_Male', shirt: '#7fb2e0', pants: '#2f4a73', skin: '#e2b08a', hair: '#2a1a10' };
const YANIV = { model: 'Casual2_Male', shirt: '#e8e4da', pants: '#4a4d55', skin: '#c48e62', hair: '#140c07' };
const NOA = { model: 'Casual_Female', shirt: '#f29bb8', pants: '#3c5a86', skin: '#f0c9a8', hair: '#6b3e1f' };
const SASHA = { model: 'Casual3_Male', shirt: '#7fbf7a', pants: '#3a3a3a', skin: '#f3d2b5', hair: '#e0c27a' };
const MOTI = { model: 'Casual_Bald', shirt: '#9fc2df', pants: '#3a5a86', skin: '#d9a27a', hair: '#2a1a10' };
const DANA = { model: 'Casual2_Female', shirt: '#ffd166', pants: '#2f3f66', skin: '#e8bb94', hair: '#b8862e' };
const MOSHE = { model: 'Worker_Male', shirt: '#9ad1a0', pants: '#4a4a4a', skin: '#a8714a', hair: '#0f0905' };
const KID_SMALL = { model: 'Casual2_Male', shirt: '#ffd166', pants: '#3a5a86', skin: '#e8bb94', hair: '#3b2414', height: 1.12 };
const SISTER = { model: 'Casual2_Female', shirt: '#c98bd9', pants: '#5a4a6a', skin: '#f0c9a8', hair: '#6b3e1f', height: 1.1 };
// מבוגרים – אותן דמויות, גבוהות יותר ובבגדים של מבוגרים
const GRANDMA = { model: 'Casual_Female', shirt: '#8e6bb8', pants: '#5a4a6a', skin: '#e9c3a5', hair: '#d9d6d0', height: 1.62 };
const GRANDPA = { model: 'Casual_Bald', shirt: '#c9b48a', pants: '#5a5246', skin: '#e2b08a', hair: '#d9d6d0', height: 1.72 };
const MOM = { model: 'Casual3_Female', shirt: '#e07a5f', pants: '#3d405b', skin: '#e8bb94', hair: '#3b2414', height: 1.66 };
const WOMAN = { model: 'Casual2_Female', shirt: '#81b29a', pants: '#3d405b', skin: '#d9a27a', hair: '#1c1008', height: 1.66 };
const MAN = { model: 'Worker_Male', shirt: '#e6c34a', pants: '#4a4a4a', skin: '#c48e62', hair: '#140c07', height: 1.76 };
const SELLER = { model: 'Casual2_Male', shirt: '#ffffff', pants: '#3a3a3a', skin: '#c48e62', hair: '#2a1a10', height: 1.74 };

const W = (x, z) => [x, z];


// ---------- אביזרים קטנים לסיפורים החדשים ----------
const MS = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const mk = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };
const NP = {
  ring() { const m = mk(new THREE.TorusGeometry(0.06, 0.018, 8, 20), MS('#f2c230', { metalness: 0.9, roughness: 0.2 })); m.rotation.x = Math.PI / 2; return m; },
  sieve() { const g = new THREE.Group(); const r = mk(new THREE.TorusGeometry(0.16, 0.015, 6, 20), MS('#9aa0a6', { metalness: 0.7 })); r.rotation.x = Math.PI / 2; g.add(r); const n = mk(new THREE.CircleGeometry(0.16, 20), MS('#cfd6dc', { transparent: true, opacity: 0.6, side: THREE.DoubleSide })); n.rotation.x = -Math.PI / 2; g.add(n); { const _m = mk(new THREE.CylinderGeometry(0.012, 0.012, 0.25, 6), MS('#333'), 0.27, 0, 0); _m.rotation.z = Math.PI / 2; g.add(_m); } return g; },
  sandbox() { const g = new THREE.Group(); g.add(mk(new THREE.BoxGeometry(3, 0.1, 2.2), MS('#e8d39a'), 0, 0.05, 0)); for (const [w, d, x, z] of [[3.2, 0.12, 0, -1.15], [3.2, 0.12, 0, 1.15], [0.12, 2.4, -1.55, 0], [0.12, 2.4, 1.55, 0]]) g.add(mk(new THREE.BoxGeometry(w, 0.25, d), MS('#b07a43'), x, 0.12, z)); return g; },
  pitcher() { const g = new THREE.Group(); g.add(mk(new THREE.CylinderGeometry(0.09, 0.1, 0.24, 14), MS('#fff59d', { transparent: true, opacity: 0.85, roughness: 0.1 }), 0, 0.12, 0)); return g; },
  balloon(c = '#1e88e5') { const g = new THREE.Group(); const b = mk(new THREE.SphereGeometry(0.22, 16, 12), MS(c, { roughness: 0.3 }), 0, 0, 0); b.scale.y = 1.2; g.add(b); g.add(mk(new THREE.CylinderGeometry(0.004, 0.004, 0.9, 4), MS('#eee'), 0, -0.7, 0)); return g; },
  bag() { const m = mk(new THREE.SphereGeometry(0.22, 10, 8), MS('#263238', { roughness: 0.8 })); m.scale.set(1, 1.2, 1); return m; },
  umbrella(c = '#fdd835') { const g = new THREE.Group(); g.add(mk(new THREE.ConeGeometry(0.75, 0.32, 16, 1, true), MS(c, { side: THREE.DoubleSide }), 0, 0.16, 0)); g.add(mk(new THREE.CylinderGeometry(0.012, 0.012, 0.95, 6), MS('#555'), 0, -0.3, 0)); return g; },
  chalkArt() { const g = new THREE.Group(); const col = ['#ffd23f', '#4ecdc4', '#ff7eb6', '#a06cd5', '#ff9f43']; [[0, 0, 0.5], [1.4, 0.3, 0.35], [-1.3, -0.2, 0.4], [0.5, -0.9, 0.3], [-0.6, 0.9, 0.3]].forEach(([x, z, r], i) => { const m = new THREE.Mesh(new THREE.RingGeometry(r * 0.8, r, 24), new THREE.MeshBasicMaterial({ color: col[i], transparent: true, opacity: 0.9 })); m.rotation.x = -Math.PI / 2; m.position.set(x, 0.03, z); g.add(m); }); return g; },
  turtle() { const g = new THREE.Group(); const sh = mk(new THREE.SphereGeometry(0.16, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), MS('#5d7a3a')); g.add(sh); g.add(mk(new THREE.SphereGeometry(0.06, 10, 8), MS('#9bbf6a'), 0.19, 0.04, 0)); for (const [x, z] of [[0.1, 0.1], [-0.1, 0.1], [0.1, -0.1], [-0.1, -0.1]]) g.add(mk(new THREE.SphereGeometry(0.035, 8, 6), MS('#9bbf6a'), x, 0.01, z)); return g; },
  birdhouse() { const g = new THREE.Group(); g.add(mk(new THREE.BoxGeometry(0.4, 0.45, 0.35), MS('#43a047'), 0, 0, 0)); const r = mk(new THREE.ConeGeometry(0.36, 0.25, 4), MS('#8d5a32'), 0, 0.35, 0); r.rotation.y = Math.PI / 4; g.add(r); g.add(mk(new THREE.CircleGeometry(0.06, 14), MS('#1b1b1b'), 0, 0.05, 0.176)); return g; },
  bird() { const g = new THREE.Group(); g.add(mk(new THREE.SphereGeometry(0.07, 10, 8), MS('#8d6e63'), 0, 0, 0)); g.add(mk(new THREE.SphereGeometry(0.045, 10, 8), MS('#8d6e63'), 0.07, 0.04, 0)); { const _m = mk(new THREE.ConeGeometry(0.015, 0.04, 6), MS('#ffb300'), 0.12, 0.04, 0); _m.rotation.z = -Math.PI / 2; g.add(_m); } return g; },
  chest() { const g = new THREE.Group(); g.add(mk(new THREE.BoxGeometry(0.5, 0.3, 0.35), MS('#b0bec5', { metalness: 0.6, roughness: 0.4 }), 0, 0.15, 0)); return g; },
  note() { const m = mk(new THREE.PlaneGeometry(0.3, 0.22), MS('#fff8dc', { side: THREE.DoubleSide })); return m; },
  bubble() { return mk(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#cfe9ff', transparent: true, opacity: 0.45, roughness: 0.05, metalness: 0.3 })); },
  duck() { const g = new THREE.Group(); const b = mk(new THREE.SphereGeometry(0.16, 14, 10), MS('#ffffff')); b.scale.set(1.4, 0.8, 1); g.add(b); g.add(mk(new THREE.SphereGeometry(0.09, 12, 10), MS('#ffffff'), 0.17, 0.16, 0)); { const _m = mk(new THREE.ConeGeometry(0.03, 0.08, 6), MS('#ff9800'), 0.27, 0.15, 0); _m.rotation.z = -Math.PI / 2; g.add(_m); } return g; },
  carrot(s = 1) { const g = new THREE.Group(); const c = mk(new THREE.ConeGeometry(0.06 * s, 0.3 * s, 10), MS('#ff7f11')); c.rotation.x = Math.PI; c.position.y = 0.15 * s; g.add(c); g.add(mk(new THREE.ConeGeometry(0.05 * s, 0.16 * s, 6), MS('#43a047'), 0, 0.38 * s, 0)); return g; },
  pizza() { const g = new THREE.Group(); g.add(mk(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 24), MS('#e8b56a'), 0, 0, 0)); g.add(mk(new THREE.CylinderGeometry(0.27, 0.27, 0.035, 24), MS('#e53935'), 0, 0.004, 0)); for (let i = 0; i < 7; i++) g.add(mk(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 10), MS('#fff3c4'), Math.cos(i) * 0.15, 0.01, Math.sin(i) * 0.15)); return g; },
  oven() { const g = new THREE.Group(); g.add(mk(new THREE.BoxGeometry(0.9, 0.8, 0.7), MS('#d7ccc8'), 0, 0.4, 0)); g.add(mk(new THREE.BoxGeometry(0.6, 0.4, 0.02), MS('#3e2723'), 0, 0.42, 0.36)); return g; },
  drum() { const g = new THREE.Group(); g.add(mk(new THREE.CylinderGeometry(0.22, 0.22, 0.25, 18), MS('#e53935'), 0, 0.13, 0)); g.add(mk(new THREE.CylinderGeometry(0.225, 0.225, 0.02, 18), MS('#fafafa'), 0, 0.26, 0)); return g; },
  train() { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { g.add(mk(new THREE.BoxGeometry(0.3, 0.18, 0.18), MS(['#c62828', '#1565c0', '#2e7d32'][i]), -i * 0.34, 0.13, 0)); for (const s of [-1, 1]) { const _m = mk(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 10), MS('#222'), -i * 0.34, 0.05, s * 0.1); _m.rotation.x = Math.PI / 2; g.add(_m); } } g.add(mk(new THREE.CylinderGeometry(0.04, 0.04, 0.12, 8), MS('#333'), 0.08, 0.27, 0)); return g; },
  track() { const m = mk(new THREE.TorusGeometry(1.1, 0.03, 6, 48), MS('#795548')); m.rotation.x = Math.PI / 2; m.position.y = 0.02; return m; },
  book(c = '#43a047') { const m = mk(new THREE.BoxGeometry(0.22, 0.04, 0.3), MS(c)); return m; },
};

export const SCENES = {
  // ===================== כיתה ג' =====================

  // הכדור שנפל לגינה
  async garden(T) {
    const GX = -10.6, GZ = -6.2;
    T.add(PROPS.garden(GX, GZ));
    const avi = T.actor('אבי', { ...AVI, x: -2.6, z: 1.6, facing: 0 });
    const yaniv = T.actor('יניב', { ...YANIV, x: 2.6, z: 1.2, facing: Math.PI });
    const rachel = T.actor('סבתא רחל', { ...GRANDMA, x: -15.4, z: -7.6, facing: 0 });
    T.cam([0, 6.5, 11], [-1, 0.5, 0]);
    await T.beat(0, async () => {
      for (let i = 0; i < 2; i++) {
        T.anim(avi, 'kick'); await T.kick(-2.3, 1.6, 2.3, 1.2, 0.3, 0.8);
        T.anim(yaniv, 'kick'); await T.kick(2.3, 1.2, -2.3, 1.6, 0.3, 0.8);
      }
      T.anim(avi, 'kick'); await T.kick(-2.3, 1.6, 2.3, 1.2, 0.3, 0.8);
      T.face(yaniv, GX, GZ); await T.wait(0.3);
      T.anim(yaniv, 'lob');
      T.cam([-4.5, 4.5, 3.5], [-8.5, 0.5, -4.5]);
      await T.kick(2.3, 1.2, GX + 0.4, GZ - 0.2, 4.5, 1.6);
    });
    await T.beat(1, async () => {
      T.face(avi, GX, GZ); T.anim(avi, 'sad'); T.anim(yaniv, 'sad');
      T.cam([-1, 3.2, 6], [-1.5, 1, 0]);
      await T.wait(0.6);
      T.say(avi, 'עכשיו היא תכעס עלינו...', 3);
    });
    const tray = T.add(PROPS.tray());
    tray.visible = false;
    await T.beat(2, async () => {
      T.cam([-8, 4, 2], [-11, 0.8, -5.5]);
      await T.walk(rachel, GX - 0.6, GZ - 0.2, 1.4);
      T.holdBall(rachel); tray.visible = true; T.hold(tray, rachel);
      T.walk(avi, -5.2, -1.4, 1.6); T.walk(yaniv, -4.2, -1.9, 1.8);
      T.cam([-3, 3.4, 4.5], [-6, 1, -2.2]);
      await T.walk(rachel, -6.8, -2.6, 1.3);
      T.face(rachel, -4.7, -1.6); T.face(avi, -6.8, -2.6); T.face(yaniv, -6.8, -2.6);
    });
    await T.beat(3, async () => {
      T.say(rachel, 'אני לא כועסת 😊', 2.4); await T.wait(2.6);
      T.say(rachel, 'אולי תשחקו בצד השני של המגרש?', 3.4);
    });
    await T.beat(4, async () => {
      T.say(avi, 'תודה סבתא רחל!', 2.4); T.say(yaniv, 'תודה!', 2.4);
      T.anim(avi, 'cheer'); T.anim(yaniv, 'cheer');
      await T.wait(2.4);
      T.remove(tray); T.dropBall(-6.2, -2);
      const sign = T.add(PROPS.sign('זהירות!\nהגינה של סבתא רחל'));
      sign.position.set(GX, 0.85, GZ + 1.42);
      T.walk(rachel, -15.4, -7.6, 1.3);
      T.cam([-8.5, 2.2, -1], [GX, 0.8, GZ + 1.4]);
      await T.wait(3);
      T.walk(avi, 6, 1.6, 2.4); T.walk(yaniv, 10, 1.2, 2.4);
      T.cam([7, 6, 11], [7.5, 0.5, 0]);
      await T.kick(-6.2, -2, 6.3, 1.6, 0.6, 2.4);
      T.face(avi, 10, 1.2); T.face(yaniv, 6, 1.6);
      T.anim(avi, 'kick'); await T.kick(6.3, 1.6, 9.7, 1.2, 0.3, 0.7);
      T.say(yaniv, 'כאן העגבניות בטוחות!', 2.4);
    });
  },

  // החתול על הגג
  async cat(T) {
    const RX = -9, RZ = -8.6, RH = 2.6;
    const roof = T.add(PROPS.roof(3.4, RH, 2.2)); roof.position.set(RX, 0, RZ);
    const cat = T.add(PROPS.cat()); cat.position.set(RX + 0.6, RH, RZ + 0.9);
    const noa = T.actor('נועה', { ...NOA, x: -4, z: 0.5 });
    const avi = T.actor('אבי', { ...AVI, x: 2, z: 2 });
    const yaniv = T.actor('יניב', { ...YANIV, x: 3, z: 1 });
    const shimon = T.actor('שמעון', { ...MAN, x: 12, z: -6 });
    T.cam([-4.5, 2.6, 1.5], [-8.5, 1.8, -7.5]);
    await T.beat(0, async () => {
      await T.walk(noa, -6.5, -4.6, 1.6);
      T.face(noa, RX, RZ); T.say(noa, 'מיאו? 👀', 2);
    });
    await T.beat(1, async () => {
      T.say(noa, 'הוא לא יודע איך לרדת!', 2.6);
      T.walk(avi, -7.6, -4.3, 2.6); await T.walk(yaniv, -5.4, -5.4, 2.6);
      T.cam([-3.5, 3, 0.5], [-7.5, 1.4, -6.5]);
      await T.walk(yaniv, RX + 1.6, RZ + 1.3, 2);
      T.say(yaniv, 'אני אטפס!', 1.8); await T.wait(1.6);
      T.face(noa, yaniv.pos.x, yaniv.pos.z); T.say(noa, 'זה מסוכן! צריך לקרוא למבוגר', 2.8);
      await T.wait(1.4); T.anim(yaniv, 'sad'); await T.walk(yaniv, -5.6, -5.2, 1.5);
    });
    const ladder = T.add(PROPS.ladder(2.9)); ladder.visible = false;
    await T.beat(2, async () => {
      T.cam([-3, 3.4, 1.2], [-8.5, 1.4, -6.5]);
      await T.walk(shimon, RX + 0.6, RZ + 1.7, 2.2);
      ladder.visible = true; ladder.position.set(RX + 0.6, 0, RZ + 1.45); ladder.rotation.x = -0.18;
      T.face(shimon, RX + 0.6, RZ);
      await T.tween(shimon.root, { y: 1.1 }, 1); shimon.pos.y = 1.1;
      await T.tween(cat, { x: RX - 1.3, z: RZ - 0.7 }, 0.9);
      T.say(shimon, 'הוא ברח לפינה...', 2.4);
      await T.wait(1.2); await T.tween(shimon.root, { y: 0 }, 0.9); shimon.pos.y = 0;
      await T.walk(shimon, RX + 2.2, RZ + 2.4, 1.6);
    });
    const can = T.add(PROPS.can()); can.visible = false;
    await T.beat(3, async () => {
      await T.walk(noa, -12, -3, 3); T.hold(can, noa); can.visible = true; can.userData.holdY = 1;
      await T.walk(noa, RX + 1.4, RZ + 2.2, 3);
      T.say(noa, 'הנה טונה!', 1.6); T.remove(can); T.add(can); can.position.set(RX + 0.6, RH - 0.1, RZ + 1.2);
      T.say(avi, 'שששש...', 2); T.say(yaniv, 'שששש...', 2);
      T.cam([-6.2, 2.6, -3.5], [RX + 0.2, 2, RZ + 0.6]);
    });
    await T.beat(4, async () => {
      await T.tween(cat, { x: RX + 0.6, z: RZ + 1 }, 1.8);
      await T.wait(1);
      can.visible = false;
      await T.tween(cat, { y: 0.05, z: RZ + 1.9 }, 1.8);
      await T.tween(cat, { x: noa.pos.x - 0.3, z: noa.pos.z - 0.2 }, 1);
      T.anim(avi, 'cheer'); T.anim(yaniv, 'cheer'); T.anim(noa, 'cheer');
      T.say(noa, 'מעכשיו קוראים לך טונה! 🐱', 3);
      T.cam([-5.5, 2, 0.5], [-8, 0.6, -6]);
    });
  },

  // גשם ראשון ביום ההולדת
  async birthday(T) {
    const avi = T.actor('אבי', { ...AVI, x: -1, z: 2 });
    const mom = T.actor('אמא', { ...MOM, x: 1.2, z: 2.2, facing: Math.PI });
    const kids = [T.actor('נועה', { ...NOA, x: -5, z: -2 }), T.actor('יניב', { ...YANIV, x: 4, z: -2.5 }), T.actor('סשה', { ...SASHA, x: 6, z: 0 })];
    const grandpa = T.actor('סבא', { ...GRANDPA, x: 14, z: 7.5 });
    T.cam([0, 3.5, 8], [0, 1, 1]);
    await T.beat(0, async () => { T.say(avi, 'עוד מעט יום ההולדת שלי! 🎉', 3); T.anim(avi, 'cheer'); });
    await T.beat(1, async () => {
      T.rain(true); T.anim(avi, 'sad');
      await T.wait(1.2); T.say(avi, 'המסיבה התקלקלה...', 3);
    });
    await T.beat(2, async () => {
      T.face(mom, avi.pos.x, avi.pos.z); T.say(mom, 'אולי לא. יש לי רעיון!', 3);
      await T.wait(2);
      T.cam([10, 4, 9], [16, 1, 3.5]);
      T.walk(mom, 15.4, 4.6, 2); await T.walk(avi, 15, 3, 2.2);
    });
    let balloons, mat;
    await T.beat(3, async () => {
      T.walk(kids[0], 14.2, 2.2, 3); T.walk(kids[1], 15.6, 1.6, 3); await T.walk(kids[2], 13.6, 4, 3);
      balloons = T.add(PROPS.balloons()); balloons.position.set(16.8, 0, 3.5);
      mat = T.add(PROPS.mat()); mat.position.set(14.6, 0, 3); mat.rotation.y = 0.2;
      T.say(kids[0], 'בלונים!', 1.6);
      await T.walk(grandpa, 15.8, 4.6, 1.4); T.say(grandpa, 'הבאתי פנס 🔦', 2.2);
    });
    const cake = T.add(PROPS.cake(9)); cake.position.set(14.6, 0.05, 3);
    await T.beat(4, async () => {
      for (const k of [avi, ...kids]) T.face(k, 14.6, 3);
      T.say(kids[1], 'ארץ עיר! מתחילים באות ב׳', 2.6);
      await T.wait(2.6);
      T.night(true); T.lampAt(14.6, 1.6, 3);
      T.cam([12.3, 1.8, 5.6], [14.6, 0.6, 3]);
      await T.wait(1.6);
      T.say(avi, 'פוווו! 🎂', 1.6);
      for (const f of cake.userData.flames) f.visible = false;
      for (const k of [avi, ...kids]) T.anim(k, 'cheer');
    });
    await T.beat(5, async () => {
      T.night(false); T.rain(false);
      T.cam([13, 2.2, 6], [14.8, 1, 3]);
      T.face(avi, mom.pos.x, mom.pos.z);
      T.say(avi, 'זה היה יום ההולדת הכי טוב שהיה לי!', 3.4);
    });
  },

  // לאקי חוזר הביתה
  async lucky(T) {
    const board = T.add(PROPS.sign('אבד כלב!\nחום, קולר אדום\nעונה לשם לאקי', '#fff8dc', '#b02020', 1.5, 1)); board.position.set(-6.5, 1.5, -8.6);
    const stand = T.add(PROPS.stand('מכולת')); stand.position.set(-2.2, 0, -8);
    const dog = T.add(PROPS.dog()); dog.position.set(0.8, 0, -6.4); dog.rotation.y = -2.2;
    const yaniv = T.actor('יניב', { ...YANIV, x: 9, z: 1 });
    const seller = T.actor('אברהם', { ...SELLER, x: -2.2, z: -8.8, facing: Math.PI / 2 });
    const rina = T.actor('רינה', { ...WOMAN, x: 12, z: -14 });
    T.cam([-4.5, 2.2, -4], [-6.5, 1.4, -8.6]);
    await T.beat(0);
    await T.beat(1, async () => {
      T.cam([4, 3, 1.5], [0.5, 0.6, -5.5]);
      await T.walk(yaniv, 2.6, -4.6, 2);
      T.face(yaniv, 0.8, -6.4); T.say(yaniv, 'לאקי?', 1.8);
      for (let i = 0; i < 8; i++) { dog.rotation.y = -2.2 + Math.sin(i) * 0.15; dog.getObjectByName('tail').rotation.z = Math.sin(i * 2) * 0.8; await T.wait(0.2); }
    });
    await T.beat(2, async () => {
      T.cam([1.5, 2.6, -2.5], [-1.5, 0.8, -7]);
      T.say(yaniv, 'אברהם, אפשר עזרה?', 2.4);
      await T.walk(yaniv, -0.6, -6.6, 1.6);
      await T.tween(dog, { x: -1.4, z: -7.1 }, 1.2);
      const bowl = T.add(PROPS.bucket()); bowl.scale.setScalar(0.7); bowl.position.set(-1.6, 0, -6.8);
      T.say(seller, 'הנה מים לכלב 💧', 2.4);
    });
    await T.beat(3, async () => {
      T.cam([-14.5, 2.4, -4.5], [-17.6, 1.2, -7.5]);
      await T.walk(yaniv, -16.8, -7.3, 2.6);
      T.face(yaniv, -18.4, -7.5);
      T.say(yaniv, 'הלו? מצאתי את לאקי! 📞', 2.8); await T.wait(2.6);
      T.cam([4, 3, -6], [9, 1, -11]);
      T.say(rina, 'אני באה מיד!', 2.4);
    });
    await T.beat(4, async () => {
      T.cam([2, 3, -1], [-1, 0.8, -6]);
      T.walk(yaniv, 0.4, -5.6, 3);
      await T.walk(rina, -0.4, -5.8, 3.2);
      await T.tween(dog, { x: -0.6, z: -6.2 }, 0.6);
      T.anim(rina, 'cheer'); T.say(rina, 'לאקי! 🐶❤️', 2);
      await T.wait(2);
      T.face(rina, yaniv.pos.x, yaniv.pos.z); T.say(rina, 'קח עשרים שקלים', 2.2); await T.wait(2.2);
      T.say(yaniv, 'לא צריך. רק תשמרי עליו טוב 😊', 3);
    });
    await T.beat(5, async () => {
      T.cam([4, 4, 6], [6, 0.8, 0]);
      T.say(yaniv, 'אני מאחר לבית הספר!', 2.2);
      await T.walk(yaniv, 14, 6, 3.4);
    });
  },

  // הילד החדש מבניין 3
  async sasha(T) {
    const bench = T.add(PROPS.table(1.6, 0.45)); bench.scale.set(1, 0.6, 1); bench.position.set(-9, 0, 3);
    const sasha = T.actor('סשה', { ...SASHA, x: -9, z: 3.7, facing: 0 });
    const noa = T.actor('נועה', { ...NOA, x: 0, z: 1.5, facing: 0 });
    const avi = T.actor('אבי', { ...AVI, x: 3.5, z: 1, facing: Math.PI });
    T.cam([-4, 3.5, 8.5], [-4, 0.8, 2]);
    await T.beat(0, async () => {
      T.anim(noa, 'kick'); await T.kick(0.3, 1.5, 3.2, 1, 0.3, 0.8);
      T.anim(avi, 'kick'); await T.kick(3.2, 1, 0.3, 1.5, 0.3, 0.8);
      T.anim(sasha, 'sad');
    });
    await T.beat(1, async () => {
      T.face(noa, avi.pos.x, avi.pos.z); T.face(avi, noa.pos.x, noa.pos.z);
      T.cam([1.6, 2, 5], [1.6, 1, 1.2]);
      T.say(noa, 'אולי נזמין אותו?', 2.4); await T.wait(2.4);
      T.say(avi, 'אבל איך נדבר איתו?', 2.6);
    });
    await T.beat(2, async () => {
      T.holdBall(noa);
      T.cam([-6, 2.4, 7.5], [-8, 0.9, 3.2]);
      await T.walk(noa, -7.8, 4.3, 2);
      T.face(noa, sasha.pos.x, sasha.pos.z);
      T.say(noa, '⚽ ➡️ 🏟️ ?', 2.4); await T.wait(2);
      T.anim(sasha, 'cheer'); T.say(sasha, '😃!', 1.6);
    });
    await T.beat(3, async () => {
      T.walk(sasha, -1.2, 2.2, 2.4); T.walk(noa, 0.8, 3, 2.4); await T.walk(avi, 1.6, 0.8, 2.4);
      T.face(sasha, 0, 4); T.face(noa, sasha.pos.x, sasha.pos.z); T.face(avi, sasha.pos.x, sasha.pos.z);
      T.cam([-0.6, 1.8, 5.6], [-1, 1, 2]);
      const b = T.ball(-1.2, 2.5);
      for (let i = 1; i <= 10; i++) {
        T.anim(sasha, 'lob');
        await T.tween(b, { y: 0.9 }, 0.22); await T.tween(b, { y: 0.45 }, 0.22);
        T.say(i % 2 ? avi : noa, String(i), 0.5);
      }
      T.say(avi, 'עשר!!', 1.6); T.anim(avi, 'cheer'); T.anim(noa, 'cheer');
    });
    await T.beat(4, async () => {
      T.say(avi, 'גול!', 1.6); await T.wait(1.4);
      T.say(noa, 'תור שלי!', 1.6); await T.wait(1.4);
      T.say(sasha, 'ספסיבה! 🙂', 2);
    });
    await T.beat(5, async () => { T.anim(sasha, 'cheer'); T.anim(avi, 'cheer'); T.say(sasha, 'אני מדבר עברית!', 2.6); });
  },

  // הערב שבו כבה החשמל
  async blackout(T) {
    const kids = [T.actor('נועה', { ...NOA, x: -1, z: -11 }), T.actor('יניב', { ...YANIV, x: 4, z: -12 }), T.actor('אבי', { ...AVI, x: -6, z: -12 })];
    const grandpa = T.actor('סבא של נועה', { ...GRANDPA, x: -8, z: -14 });
    const neighbor = T.actor('שכן', { ...MAN, x: 9, z: -14 });
    T.cam([0, 6, 10], [0, 1, -3]);
    await T.beat(0, async () => { await T.wait(1.2); T.night(true); T.lampAt(0, 2, -1); });
    let melon;
    await T.beat(1, async () => {
      T.walk(kids[0], -1.2, -0.6, 1.8); T.walk(kids[1], 1.6, -1.2, 1.8); T.walk(kids[2], -2.4, -1.8, 1.8);
      await T.walk(neighbor, 2.4, -2.6, 1.6);
      for (const [x, z] of [W(-0.6, -2.2), W(0.6, -2.4), W(0, -1.6)]) { const c = T.add(PROPS.candle()); c.position.set(x, 0, z); }
      melon = T.add(PROPS.watermelon()); melon.position.set(1.4, 0, -2.6);
      T.say(neighbor, 'הבאתי אבטיח קר! 🍉', 2.6);
    });
    await T.beat(2, async () => {
      const chair = T.add(PROPS.chair(T.A)); chair.position.set(-2.4, 0, -3.4);
      await T.walk(grandpa, -2.4, -3.2, 1.3);
      T.face(grandpa, 0, 0); T.lampAt(-2.4, 1.9, -2.8);
      T.cam([-0.6, 1.8, 1.8], [-2.2, 1.2, -3]);
      T.say(grandpa, 'כשהייתי ילד, בערבים ספרנו כוכבים ✨', 3.6);
    });
    await T.beat(3, async () => {
      T.cam([0, 1.4, 3], [0, 9, -16]);
      await T.wait(1.6);
      T.say(kids[1], 'אף פעם לא ראיתי כל כך הרבה!', 3);
    });
    await T.beat(4, async () => { T.say(grandpa, 'הנה העגלה הגדולה!', 2.6); T.cam([0, 1.4, 3], [-6, 10, -16]); });
    await T.beat(5, async () => {
      T.night(false);
      T.cam([0, 3, 5], [0, 1, -1.8]);
      await T.wait(1);
      T.anim(kids[0], 'sad'); T.say(kids[0], 'אוף... דווקא היה כיף בחושך', 3);
    });
  },

  // המתנה מהקיוסק
  async kiosk(T) {
    const stand = T.add(PROPS.stand('הקיוסק של שלום', '#2f7de0')); stand.position.set(6, 0, -7);
    const shalom = T.actor('שלום', { ...SELLER, x: 6, z: -7.8, facing: Math.PI / 2 });
    const noa = T.actor('נועה', { ...NOA, x: -4, z: 2 });
    const dad = T.actor('אבא', { ...MAN, x: -5.2, z: 2.6, facing: 0 });
    const brother = T.actor('האח הקטן', { ...KID_SMALL, x: -9, z: -6 });
    T.cam([1, 3, 4], [2, 1, -3]);
    await T.beat(0, async () => {
      T.face(dad, noa.pos.x, noa.pos.z); T.say(dad, 'הנה חמישה שקלים 🪙', 2.4); await T.wait(2.2);
      T.cam([3.6, 2.2, -2.6], [6, 1.2, -6.8]);
      await T.walk(noa, 6, -5.9, 2.2);
      T.face(noa, 6, -7);
    });
    const gift = T.add(PROPS.smallBall()); gift.visible = false;
    await T.beat(1, async () => {
      T.say(noa, 'אני רוצה מתנה לאח שלי', 2.6); await T.wait(2.6);
      T.say(shalom, 'אולי כדור קטן וצבעוני?', 2.6); await T.wait(2.4);
      gift.visible = true; T.hold(gift, noa); gift.userData.holdY = 0.9;
      T.say(shalom, 'הוא ישמח מאוד 😊', 2.4); await T.wait(2);
      T.cam([-5.5, 2.4, -2.5], [-8.6, 0.8, -5.8]);
      await T.walk(noa, -8.2, -5.2, 2.4);
      T.face(noa, brother.pos.x, brother.pos.z); T.face(brother, noa.pos.x, noa.pos.z);
      T.hold(gift, brother); T.anim(brother, 'cheer'); T.say(brother, 'תודה נועה! 💛', 2.6);
    });
  },

  // מלחמת המים
  async water(T) {
    const yaniv = T.actor('יניב', { ...YANIV, x: -6, z: -9 });
    const kids = [T.actor('אבי', { ...AVI, x: -1, z: 1 }), T.actor('נועה', { ...NOA, x: 1.5, z: 2 }), T.actor('דנה', { ...SISTER, height: 1.4, x: 3, z: 0 })];
    const neighbor = T.actor('השכנה', { ...WOMAN, x: -9.5, y: 4.2, z: -13.6, facing: Math.PI / 2 });
    const bucket = T.add(PROPS.bucket()); bucket.visible = false;
    T.cam([0, 3.4, 7], [0, 0.8, -1]);
    await T.beat(0, async () => {
      bucket.visible = true; T.hold(bucket, yaniv); bucket.userData.holdY = 0.5;
      await T.walk(yaniv, -0.4, -1.2, 2.2);
      T.say(yaniv, 'מי רוצה להתקרר? 💦', 2.4);
      for (const k of kids) T.face(k, yaniv.pos.x, yaniv.pos.z);
    });
    await T.beat(1, async () => {
      const spots = [[-2, -2], [2, 1], [-1, 2.5], [3, -1.5], [0, 0]];
      for (let r = 0; r < 2; r++) for (let i = 0; i < kids.length; i++) {
        const [x, z] = spots[(i + r * 2) % spots.length];
        T.walk(kids[i], x, z, 3.4);
        addSplash(T, x, z);
        await T.wait(0.5);
      }
      T.anim(kids[0], 'sad'); T.say(kids[0], 'חחח! נפלתי על הדשא!', 2.2); await T.wait(2);
      T.cam([-6, 3, -7], [-9.5, 4, -13.6]);
      T.say(neighbor, 'היי, אל תבזבזו מים!', 3); await T.wait(2.8);
      T.cam([0, 3.4, 7], [0, 0.8, -1]);
      for (const k of [...kids, yaniv]) T.anim(k, 'sad');
      T.say(yaniv, 'צודקת... סוגרים את הברז', 2.8);
    });
  },

  // הספר שנעלם
  async library(T) {
    const book = T.add(PROPS.book()); book.visible = false;
    const sasha = T.actor('סשה', { ...SASHA, x: -8, z: 2 });
    const sister = T.actor('האחות הקטנה', { ...SISTER, x: 15, z: -6 });
    T.cam([-2, 3, 7], [-3, 1, 1]);
    await T.beat(0, async () => {
      book.visible = true; T.hold(book, sasha);
      await T.walk(sasha, -2, 1, 1.6);
      T.say(sasha, 'ספר על דינוזאורים! 🦖', 2.6);
      await T.wait(2); book.visible = false; T.remove(book);
    });
    await T.beat(1, async () => {
      T.cam([0, 5, 10], [0, 0.8, -1]);
      for (const [x, z] of [W(-6, -3), W(4, -4), W(8, 2)]) {
        await T.walk(sasha, x, z, 2.6);
        T.say(sasha, 'איפה הספר?! 😟', 1.4); await T.wait(1.2);
      }
      T.anim(sasha, 'sad');
      T.add(book); book.visible = true; T.hold(book, sister);
      T.cam([7, 2.6, 6], [9, 1, 1.6]);
      await T.walk(sister, 9.6, 1.6, 2);
      T.face(sister, sasha.pos.x, sasha.pos.z); T.face(sasha, sister.pos.x, sister.pos.z);
      T.say(sister, 'קראתי על הדינוזאורים!', 2.6); await T.wait(2.6);
      T.hold(book, sasha); T.anim(sasha, 'cheer'); T.say(sasha, 'פפפו... 😮‍💨', 2);
    });
  },

  // הרדיו של סבא
  async radio(T) {
    const table = T.add(PROPS.table()); table.position.set(-3, 0, -5);
    const radio = T.add(PROPS.radio()); radio.position.set(-3, 0.75, -5);
    const chair = T.add(PROPS.chair(T.A)); chair.position.set(-4.2, 0, -5);
    const grandpa = T.actor('סבא', { ...GRANDPA, x: -4.2, z: -4.6, facing: 0 });
    const avi = T.actor('אבי', { ...AVI, x: 4, z: 1 });
    const moti = T.actor('מוטי', { ...MOTI, x: 5, z: 2 });
    T.music(true);
    T.cam([-1.2, 2, -1.4], [-3.3, 1, -5]);
    await T.beat(0, async () => { T.say(grandpa, '♪ חדשות של הבוקר... ☕', 3); });
    await T.beat(1, async () => {
      T.music(false); await T.wait(0.6);
      T.anim(grandpa, 'sad'); T.say(grandpa, 'הרדיו שלי התקלקל...', 2.6); await T.wait(2.2);
      T.walk(avi, -2.6, -3.9, 2.6); await T.walk(moti, -1.8, -4.4, 2.6);
      T.face(avi, -3, -5); T.face(moti, -3, -5);
      T.say(avi, 'בוא נפתח אותו בזהירות', 2.4); await T.wait(2.4);
      const sp = T.add(PROPS.sparkle()); sp.position.set(-3, 1.15, -5);
      T.say(moti, 'מצאתי חוט קרוע!', 2.2); await T.wait(1.8);
      T.remove(sp);
      T.music(true);
      T.say(avi, '♪♪♪', 1.6);
      for (let i = 0; i < 4; i++) { T.anim(grandpa, 'cheer'); grandpa.facing += Math.PI / 2; await T.wait(0.7); }
      T.say(grandpa, 'אתם גאונים! 💃', 2.6);
    });
  },

  // העפיפון של דנה
  async kite(T) {
    const dana = T.actor('דנה', { ...DANA, x: -2, z: 2 });
    const avi = T.actor('אבי', { ...AVI, x: 6, z: 4 });
    const tree = T.add(PROPS.tree()); tree.position.set(9, 0, -6);
    const kite = T.add(PROPS.kite()); kite.position.set(-1.6, 1, 2.3); kite.rotation.x = -1.2;
    T.cam([-1.5, 2, 5.5], [-1.8, 0.8, 2]);
    await T.beat(0, async () => { T.say(dana, 'אדום וצהוב! 🪁', 2.4); await T.wait(1); T.anim(dana, 'cheer'); });
    await T.beat(1, async () => {
      T.cam([-2, 5, 12], [2, 3, -2]);
      kite.rotation.x = 0;
      const run = T.walk(dana, 6, 2, 2.6);
      await T.tween(kite, { x: 2, y: 7, z: -3 }, 3); await run;
      await T.tween(kite, { x: 6, y: 9, z: -5 }, 2);
      T.say(dana, 'הוא עף גבוה! 😃', 2);
      await T.wait(1.4);
      T.say(dana, 'אוי! החוט נקרע!', 2.2);
      await T.tween(kite, { x: 9, y: 3.6, z: -5.4 }, 2);
      T.cam([5, 3, 1], [8.5, 2.6, -5.5]);
      T.walk(dana, 8, -4, 2.4);
      const stick = T.add(PROPS.stick()); stick.visible = false;
      await T.walk(avi, 9.6, -4.2, 2.4);
      stick.visible = true; stick.position.set(9.4, 2, -4.6); stick.rotation.x = 0.5;
      T.say(avi, 'בזהירות...', 1.8);
      await T.tween(kite, { y: 1.2, z: -4.4 }, 2);
      T.remove(stick); T.anim(dana, 'cheer'); T.anim(avi, 'cheer'); T.say(dana, 'תודה אבי!', 2.2);
    });
  },

  // יום שישי בשוק
  async shuk(T) {
    const s1 = T.add(PROPS.stand('ירקות', '#43a047')); s1.position.set(-4, 0, -6); s1.add(PROPS.produce('#e53935'));
    const s2 = T.add(PROPS.stand('פירות', '#fb8c00')); s2.position.set(1, 0, -6); s2.add(PROPS.produce('#ff9800'));
    const s3 = T.add(PROPS.stand('פלאפל', '#8d6e63')); s3.position.set(6.5, 0, -6);
    const sel1 = T.actor('מוכר', { ...SELLER, x: -4, z: -6.8, facing: Math.PI / 2 });
    const sel2 = T.actor('מוכרת', { ...WOMAN, x: 1, z: -6.8, facing: Math.PI / 2 });
    const sel3 = T.actor('מוכר פלאפל', { ...MAN, x: 6.5, z: -6.8, facing: Math.PI / 2 });
    const noa = T.actor('נועה', { ...NOA, x: -10, z: 2 });
    const savta = T.actor('סבתא', { ...GRANDMA, x: -11, z: 2.6 });
    T.cam([-2, 4, 6], [0, 1, -4]);
    await T.beat(0, async () => {
      T.walk(savta, -4.6, -3.8, 1.6); await T.walk(noa, -3.4, -3.6, 1.6);
      T.say(sel1, 'עגבניות בזול!', 2); await T.wait(1.2); T.say(sel2, 'תפוזים מתוקים!', 2);
    });
    const basket = T.add(PROPS.basket()); basket.visible = false;
    await T.beat(1, async () => {
      await T.wait(1);
      basket.visible = true; T.hold(basket, noa); basket.userData.holdY = 0.7;
      T.say(noa, 'אוף, הסל כבד! 😅', 2.2);
      T.cam([4, 3, 0], [6, 1, -5]);
      T.walk(savta, 5.6, -4.2, 1.6); await T.walk(noa, 7, -4.4, 1.4);
      const pita = T.add(PROPS.pita()); T.hold(pita, noa); pita.userData.holdY = 1.15;
      T.say(sel3, 'פיתה חמה! 🥙', 2.2); await T.wait(2);
      T.say(noa, 'ממממ! טעים!', 2.2); T.anim(noa, 'cheer');
    });
  },

  // חילזון אחרי הגשם
  async snail(T) {
    T.rain(true);
    const yaniv = T.actor('יניב', { ...YANIV, x: -6, z: 4 });
    const snail = T.add(PROPS.snail()); snail.position.set(-1, 0.02, 1);
    const trail = T.add(THREE_PLANE(0.06, 1.2)); trail.position.set(-1, 0.07, 1.7);
    T.cam([0.6, 1.2, 3], [-0.8, 0.2, 1]);
    await T.beat(0, async () => {
      await T.wait(1.6); T.rain(false);
      T.walk(yaniv, -1.6, 2.2, 1.6);
      await T.tween(snail, { z: 0.4 }, 4);
    });
    const leaf = T.add(PROPS.leaf()); leaf.position.set(-8, 0.25, -5);
    await T.beat(1, async () => {
      T.face(yaniv, -1, 0.4); T.say(yaniv, 'מישהו עוד ידרוך עליך!', 2.4); await T.wait(2);
      T.hold(snail, yaniv); snail.userData.holdY = 0.9;
      T.cam([-3, 2.4, 1], [-6, 0.6, -3]);
      await T.walk(yaniv, -7.3, -4.2, 1.2);
      T.hold(snail, null); snail.position.set(-8, 0.32, -5);
      T.say(yaniv, 'כאן יהיה לך בטוח 🐌', 2.6); await T.wait(2.6);
      await T.walk(yaniv, -3, 1, 2.4);
      T.say(yaniv, 'למחרת...', 1.4);
      await T.walk(yaniv, -7.2, -4.2, 2.4);
      T.face(yaniv, -8, -5); T.anim(yaniv, 'cheer'); T.say(yaniv, 'הוא עדיין פה! 😊', 2.4);
    });
  },

  // האופניים האדומים
  async bike(T) {
    const avi = T.actor('אבי', { ...AVI, x: -6, z: 2, facing: 0 });
    const dad = T.actor('אבא', { ...MAN, x: 8, z: 6 });
    const mom = T.actor('אמא', { ...MOM, x: -9.5, y: 4.2, z: -13.6, facing: Math.PI / 2 });
    const bike = T.add(PROPS.bike()); T.hold(bike, avi); bike.userData.holdY = 0;
    T.cam([0, 4, 9], [0, 0.8, 0]);
    await T.beat(0, async () => {
      for (const [x, z] of [[4, 2], [5, -4], [-5, -4], [-5, 2]]) { await T.walk(avi, x, z, 3.6); T.say(avi, 'דינג דינג! 🔔', 0.9); }
    });
    await T.beat(1, async () => {
      await T.walk(avi, 1, 1, 3.6);
      T.hold(bike, null); bike.rotation.z = Math.PI / 2; bike.position.set(1.4, 0.05, 1);
      T.anim(avi, 'sad'); T.say(avi, 'אאוץ׳! הברך...', 2.2); await T.wait(2);
      T.say(avi, 'אני לא מוותר!', 2);
      await T.walk(dad, 2.2, 1.6, 2);
      T.say(dad, 'נוריד את המושב 🔧', 2.2); await T.wait(2);
      bike.rotation.z = 0; T.hold(bike, avi);
      T.cam([0, 5, 10], [0, 0.8, -1]);
      T.say(avi, 'אחרי שבוע... בלי ידיים! 🙌', 2.2);
      await T.walk(avi, 6, -2, 4);
      T.cam([-5, 3.4, -6], [-9.5, 4, -13.6]);
      T.say(mom, 'תחזיק את הכידון!', 2.8);
    });
  },

  // העוגיות של סבתא שושנה
  async cookies(T) {
    const shosh = T.actor('סבתא שושנה', { ...GRANDMA, shirt: '#d98b8b', x: -9.5, y: 4.2, z: -13.6, facing: Math.PI / 2 });
    const kids = [T.actor('אבי', { ...AVI, x: -2, z: 3 }), T.actor('נועה', { ...NOA, x: 0, z: 3.5 }), T.actor('יניב', { ...YANIV, x: 2, z: 3 })];
    const tray = T.add(PROPS.cookies()); T.hold(tray, shosh);
    T.cam([-6, 5, -5], [-9.5, 4, -13.6]);
    await T.beat(0, async () => {
      T.say(shosh, 'העוגיות מוכנות! 🍪', 2.4); await T.wait(2.2);
      T.cam([0, 2.2, 7], [0, 1, 2]);
      for (const k of kids) T.face(k, -9.5, -13);
      T.say(kids[1], 'מריחים את זה?!', 2);
    });
    await T.beat(1, async () => {
      T.cam([-5, 3, -6], [-9, 1.5, -12]);
      for (const k of kids) T.walk(k, -9.5 + Math.random(), -11.5, 3.6);
      await T.wait(2.4);
      T.say(kids[0], 'טוק טוק!', 1.4); await T.wait(1.2);
      T.say(shosh, 'רק אחרי שתשטפו ידיים!', 2.6); await T.wait(2.6);
      for (const k of kids) T.walk(k, -6 - Math.random(), -10.5, 3.6);
      T.say(kids[2], 'שוטפים! 🚰', 1.6); await T.wait(1.8);
      T.cam([-6.5, 4.4, -9], [-9.5, 4, -13.4]);
      T.say(kids[1], 'ממממ... 😋', 2); T.anim(kids[0], 'cheer');
    });
  },

  // המפתח בתעלה
  async key(T) {
    const moshe = T.actor('משה', { ...MOSHE, x: 2, z: 2 });
    const noa = T.actor('נועה', { ...NOA, x: 9, z: 3 });
    const drain = T.add(PROPS.drain()); drain.position.set(-2, 0.05, -3);
    const key = T.add(PROPS.key()); T.hold(key, moshe); key.userData.holdY = 1.05;
    T.cam([1, 2.4, 4], [-1, 0.8, -2]);
    await T.beat(0, async () => {
      await T.walk(moshe, -2, -2.2, 1.6);
      T.say(moshe, 'הדלת נעולה... יש לי מפתח 🔑', 2.6);
    });
    await T.beat(1, async () => {
      await T.wait(0.8);
      T.hold(key, null); await T.tween(key, { y: -0.4, z: -3 }, 0.6);
      T.say(moshe, 'לא! המפתח נפל!', 2);
      moshe.root.rotation.x = 0; T.anim(moshe, 'sad');
      await T.wait(1.6); T.say(moshe, 'היד שלי קצרה מדי...', 2.2); await T.wait(1.6);
      await T.walk(noa, -1.2, -2.2, 3);
      const mag = T.add(PROPS.magnet()); mag.position.set(-1.8, 0.8, -3);
      T.say(noa, 'מגנט מהמקרר! 🧲', 2.2);
      for (let i = 1; i <= 3; i++) { await T.tween(mag, { y: 0.1 }, 0.6); T.say(noa, `ניסיון ${i}`, 1); if (i === 3) key.position.set(-1.8, -0.05, -3); await T.tween(mag, { y: 0.8 }, 0.6); }
      key.position.set(-1.8, 0.7, -3);
      T.anim(moshe, 'cheer'); T.anim(noa, 'cheer'); T.say(moshe, 'הוא עלה! תודה! 🎉', 2.6);
    });
  },

  // היום הראשון בכיתה ג'
  async firstday(T) {
    const board = T.add(PROPS.chalkboard('רותי')); board.position.set(0, 1.6, -7.5);
    const desks = [[-2, -4], [0, -4], [2, -4], [-2, -2.2], [0, -2.2], [2, -2.2]];
    for (const [x, z] of desks) { const d = T.add(PROPS.table(1, 0.6)); d.position.set(x, 0, z); }
    const ruti = T.actor('המורה רותי', { ...MOM, shirt: '#5b8def', x: 1.6, z: -6.6, facing: Math.PI / 2 });
    const dana = T.actor('דנה', { ...DANA, x: -9, z: 6 });
    const others = [T.actor('אבי', { ...AVI, x: 2, z: -1.4, facing: -Math.PI / 2 }), T.actor('נועה', { ...NOA, x: -2, z: -3.2, facing: -Math.PI / 2 }), T.actor('יניב', { ...YANIV, x: 2, z: -3.2, facing: -Math.PI / 2 })];
    const bag = T.add(PROPS.book('#2f7de0')); T.hold(bag, dana);
    T.cam([-6, 2.4, 9], [-8, 1, 5]);
    await T.beat(0, async () => {
      T.anim(dana, 'cheer'); T.say(dana, 'היום הראשון בכיתה ג׳! 🎒', 2.6); await T.wait(2.4);
      T.cam([0, 4, 6], [0, 1, -3]);
      await T.walk(dana, 0, -1.4, 2.6); T.face(dana, 0, -7); T.remove(bag);
    });
    await T.beat(1, async () => {
      T.cam([0, 2.6, 3], [0, 1.4, -6]);
      T.say(ruti, 'השנה נקרא הרבה ספרים 📚', 2.8); await T.wait(2.8);
      T.anim(dana, 'lob'); T.say(dana, 'אפשר להתחיל כבר היום?', 2.6); await T.wait(2.4);
      for (const k of others) T.anim(k, 'cheer');
      T.say(others[0], 'חחח 😄', 1.4);
      T.say(ruti, 'בטח שאפשר! 😊', 2.4);
    });
  },

  // הגוזל שנפל מהקן
  async chick(T) {
    const tree = T.add(PROPS.tree()); tree.position.set(-6, 0, -5);
    const nest = T.add(PROPS.nest()); nest.position.set(-5.4, 2.8, -4.6);
    const chick = T.add(PROPS.chick()); chick.position.set(-4.6, 0.02, -3.4);
    const noa = T.actor('נועה', { ...NOA, x: 0, z: 2 });
    const shimon = T.actor('שמעון', { ...MAN, x: 10, z: 4 });
    T.cam([-2.6, 1.6, -0.4], [-4.6, 0.3, -3.4]);
    await T.beat(0, async () => {
      await T.walk(noa, -4, -2.6, 1.6);
      T.say(noa, 'גוזל קטן! 🐣', 2.2);
      for (let i = 0; i < 4; i++) { chick.rotation.y = Math.sin(i) * 0.6; await T.wait(0.4); }
    });
    await T.beat(1, async () => {
      T.cam([-1, 3, 2], [-5, 1.8, -4]);
      T.say(noa, 'הקן גבוה מדי... שמעון!', 2.4);
      await T.walk(shimon, -4.2, -3.8, 2.4);
      const ladder = T.add(PROPS.ladder(2.6)); ladder.position.set(-4.9, 0, -4.1); ladder.rotation.x = 0.12;
      T.hold(chick, shimon); chick.userData.holdY = 1.1;
      await T.tween(shimon.root, { y: 1.2 }, 1); shimon.pos.y = 1.2;
      T.hold(chick, null); chick.position.set(-5.4, 2.85, -4.6);
      await T.tween(shimon.root, { y: 0 }, 0.9); shimon.pos.y = 0;
      const bird = T.add(PROPS.chick()); bird.scale.setScalar(1.8); bird.position.set(-9, 5, -6);
      const worm = T.add(PROPS.worm()); worm.position.set(-9, 5.2, -5.8);
      T.cam([-2.4, 3.2, -1], [-5.4, 2.8, -4.6]);
      await Promise.all([T.tween(bird, { x: -5.6, y: 2.9, z: -4.4 }, 2), T.tween(worm, { x: -5.6, y: 3.15, z: -4.2 }, 2)]);
      T.anim(noa, 'cheer'); T.say(noa, 'אמא ציפור הגיעה! 👏', 2.6);
    });
  },

  // החלון השבור
  async window(T) {
    const win = T.add(PROPS.window()); win.position.set(-6, 1.6, -9.2);
    const yaniv = T.actor('יניב', { ...YANIV, x: -3, z: 1.5, facing: -Math.PI / 2 });
    const kids = [T.actor('אבי', { ...AVI, x: 1, z: 2 }), T.actor('נועה', { ...NOA, x: 2.5, z: 0.6 })];
    const cohen = T.actor('מר כהן', { ...GRANDPA, hair: '#555', x: -6, z: -10.6, facing: Math.PI / 2 });
    cohen.root.visible = false;
    T.cam([-1, 3, 6], [-4, 1.2, -3]);
    await T.beat(0, async () => {
      T.face(yaniv, -6, -9.2); T.anim(yaniv, 'lob');
      await T.kick(-3, 1, -6, -9, 2.2, 1);
      win.getObjectByName('glass').visible = false;
      T.add(PROPS.shards(-6, 0, -8.8));
      T.say(yaniv, 'אוי לא! 😱', 1.8); C_shake();
      for (const k of kids) T.walk(k, 14, 6, 4);
      await T.wait(1.2);
    });
    await T.beat(1, async () => {
      T.say(yaniv, 'אני לא בורח.', 2);
      await T.walk(yaniv, -6, -8.2, 1.6);
      cohen.root.visible = true; await T.walk(cohen, -6, -8.9, 1);
      T.cam([-4, 1.8, -5.2], [-6, 1.3, -8.6]);
      T.face(yaniv, -6, -9);
      T.say(yaniv, 'סליחה, זה אני ששברתי את החלון', 3); await T.wait(3);
      T.say(cohen, 'תודה שאמרת את האמת 🙂', 2.8); await T.wait(2.8);
      const broom = T.add(PROPS.broom()); T.hold(broom, yaniv); broom.userData.holdY = 0;
      T.say(yaniv, 'אני אעזור לנקות 🧹', 2.4); await T.wait(2);
      T.anim(cohen, 'cheer'); T.anim(yaniv, 'cheer');
    });
  },

  // המדבקה האחרונה
  async album(T) {
    const avi = T.actor('אבי', { ...AVI, x: -1, z: 1, facing: 0 });
    const sasha = T.actor('סשה', { ...SASHA, x: 1.2, z: 1, facing: Math.PI });
    const kids = [T.actor('נועה', { ...NOA, x: -4, z: -2 }), T.actor('יניב', { ...YANIV, x: 4, z: -2.5 })];
    const album = T.add(PROPS.book('#1f5fa8')); T.hold(album, avi);
    T.cam([0, 2, 4.5], [0, 1, 1]);
    await T.beat(0, async () => {
      T.say(kids[0], 'יש לי מדבקה של השוער!', 2.2); await T.wait(1.4);
      T.say(avi, 'חסרה לי רק מדבקה אחת... 😕', 2.6);
    });
    await T.beat(1, async () => {
      T.say(sasha, 'יש לי שתיים של אותו שחקן', 2.4); await T.wait(2.4);
      T.say(avi, 'אתה רוצה להחליף?', 2); await T.wait(2);
      T.say(sasha, '...כן! 🤝', 1.8); await T.wait(1.6);
      const st1 = T.add(PROPS.sign('⚽', '#fff', '#222', 0.18, 0.24)); st1.position.set(0.6, 1.2, 1); 
      await T.tween(st1, { x: -0.6 }, 0.8); T.remove(st1);
      T.say(avi, 'בזהירות...', 1.4); await T.wait(1.4);
      T.anim(avi, 'cheer'); T.say(avi, 'האלבום מלא!!! 🏆', 2.6);
      for (const k of kids) T.anim(k, 'cheer');
    });
  },

  // הקפיצה הגדולה
  async pool(T) {
    const pool = T.add(PROPS.pool()); pool.position.set(0, 0, -3);
    const dana = T.actor('דנה', { ...DANA, x: 3, z: 1 });
    const guard = T.actor('המציל', { ...MAN, shirt: '#e53935', x: -6, z: 1 });
    const kids = [T.actor('אבי', { ...AVI, x: -2, z: 1.6 }), T.actor('נועה', { ...NOA, x: 0, z: 1.8 })];
    T.cam([0, 4, 8], [0, 1, -3]);
    await T.beat(0, async () => {
      T.say(kids[0], 'המים קרים! 🥶', 2);
      dana.pos.set(2.8, 0, -6.6); T.walk(dana, 2.8, -6.2, 1);
      dana.pos.y = 2.4; T.face(dana, 2.8, -3);
      T.cam([6, 3.2, -1], [2.8, 2.4, -5.8]);
      T.anim(dana, 'sad'); T.say(dana, 'זה גבוה מדי... 😟', 2.4);
    });
    await T.beat(1, async () => {
      T.say(guard, 'אפשר להתחיל מהמקפצה הנמוכה!', 2.8); await T.wait(2.8);
      dana.pos.set(-2.8, 0.7, -5.8);
      T.cam([-6, 2.4, 0], [-2.8, 0.8, -4]);
      for (let i = 0; i < 2; i++) {
        await T.tween(dana.root, { z: -4.2, y: 1.2 }, 0.4); dana.root.visible = false;
        addSplash(T, -2.8, -4); await T.wait(1); dana.root.visible = true; dana.pos.set(-2.8, 0.7, -5.8); dana.root.position.copy(dana.pos);
      }
      T.say(dana, 'בסוף היום – מהגבוהה!', 2.2);
      dana.pos.set(2.8, 2.4, -5.8); dana.root.position.copy(dana.pos);
      T.cam([6, 3, 1], [2.8, 1.6, -4.5]);
      await T.wait(1.2);
      await T.tween(dana.root, { z: -3.8, y: 3 }, 0.4); await T.tween(dana.root, { y: 0.4 }, 0.5);
      dana.root.visible = false; addSplash(T, 2.8, -3.6);
      for (const k of [...kids, guard]) T.anim(k, 'cheer');
      T.say(kids[1], 'כל הכבוד דנה! 👏', 2.4);
      await T.wait(1.2); dana.root.visible = true; dana.pos.set(3, 0.3, -3.4); dana.root.position.copy(dana.pos); T.anim(dana, 'cheer');
    });
  },

  // החמניות של סשה ונועה
  async sunflowers(T) {
    const bed = T.add(PROPS.mat('#5a3d22')); bed.position.set(-1, 0.02, -3); bed.scale.set(1.2, 4, 1.2);
    const sasha = T.actor('סשה', { ...SASHA, x: -3, z: 0 });
    const noa = T.actor('נועה', { ...NOA, x: 1, z: 0 });
    const vaad = T.actor('ועד הבית', { ...MAN, x: 4, z: 1.5, facing: Math.PI });
    T.cam([0, 3, 5], [-0.5, 0.8, -2]);
    await T.beat(0, async () => { T.say(vaad, 'כל משפחה מקבלת ערוגה! 🌱', 2.8); await T.wait(2); T.anim(sasha, 'cheer'); T.anim(noa, 'cheer'); });
    const flowers = [];
    await T.beat(1, async () => {
      T.walk(sasha, -1.8, -1.8, 1.6); await T.walk(noa, 0, -1.8, 1.6);
      for (const k of [sasha, noa]) T.face(k, -1, -3);
      for (let i = 0; i < 4; i++) { const f = T.add(PROPS.stem()); f.position.set(-2 + i * 0.6, 0.05, -3); f.scale.set(1, 0.05, 1); flowers.push(f); }
      const can = T.add(PROPS.bucket()); T.hold(can, noa); can.userData.holdY = 0.7;
      T.say(noa, 'משקים כל יום 💧', 2); await T.wait(2);
      T.say(sasha, 'אחרי שבועיים...', 1.6);
      for (const f of flowers) f.scale.set(1, 0.4, 1);
      await T.wait(1.6);
      T.say(noa, 'סוף הקיץ!', 1.6);
      for (let i = 0; i < 20; i++) { for (const f of flowers) f.scale.y = Math.min(2.1, f.scale.y + 0.09); await T.wait(0.06); }
      const dad = T.actor('אבא של סשה', { ...MAN, shirt: '#7a9cc6', x: 1.2, z: -3 });
      T.cam([2, 2.4, 3], [-0.5, 1.6, -3]);
      T.say(dad, 'הן יותר גבוהות ממני! 🌻', 2.8); T.anim(sasha, 'cheer'); T.anim(noa, 'cheer');
    });
  },

  // ההצגה במקלט
  async play(T) {
    const stage = T.add(PROPS.curtain()); stage.position.set(14.5, 0, 3.5); stage.rotation.y = -Math.PI / 2;
    const avi = T.actor('אבי', { ...AVI, x: 4, z: 2 });
    const noa = T.actor('נועה', { ...NOA, x: 5, z: 3 });
    const dana = T.actor('דנה', { ...DANA, x: 3, z: 3.6 });
    T.cam([6, 3, 7], [8, 1, 3]);
    await T.beat(0, async () => {
      T.say(dana, 'בואו נעלה הצגה! 🎭', 2.4); await T.wait(2);
      T.say(avi, 'על מלך שאיבד את הכתר!', 2.4);
    });
    await T.beat(1, async () => {
      const crown = T.add(PROPS.crown()); T.hold(crown, avi); crown.userData.holdY = 1.5;
      T.say(noa, 'ואני המכשפה! 🧙‍♀️', 2); await T.wait(1.6);
      T.say(dana, 'תפרתי תחפושות מסדינים', 2.2); await T.wait(2);
      for (let i = 0; i < 4; i++) { const p = T.actor('הורה', { ...[MOM, MAN, WOMAN, GRANDPA][i], x: 10, z: 1.5 + i * 1, facing: 0 }); const ch = T.add(PROPS.chair(T.A)); ch.position.set(9.6, 0, 1.5 + i); ch.rotation.y = Math.PI / 2; }
      T.cam([7, 2.4, 3.5], [14, 1.2, 3.5]);
      T.walk(avi, 13.6, 3, 2); T.walk(noa, 13.6, 4.4, 2); await T.wait(2.4);
      T.face(avi, 9, 3); T.face(noa, 9, 3.5);
      T.say(avi, 'איפה הכתר שלי?! 👑', 2.2); await T.wait(2);
      T.say(noa, 'חה חה חה!', 1.8); await T.wait(1.8);
      T.anim(avi, 'cheer'); T.anim(noa, 'cheer'); T.say(dana, 'סוף! 👏👏👏', 2.4);
    });
  },

  // האוטו של הגלידה
  async icecream(T) {
    const truck = T.add(PROPS.truck()); truck.position.set(-3, 0, -6); truck.rotation.y = Math.PI / 2;
    const kids = [T.actor('נועה', { ...NOA, x: 6, z: 4 }), T.actor('אבי', { ...AVI, x: 8, z: 3 })];
    const dani = T.actor('דני', { ...KID_SMALL, x: 5, z: 6 });
    T.cam([3, 3.4, 6], [-1, 1, -4]);
    await T.beat(0, async () => {
      T.say(kids[1], '♪ האוטו של הגלידה! ♪', 2.4);
      T.walk(kids[0], -0.4, -4.2, 3.4); T.walk(kids[1], 0.6, -4.6, 3.4); await T.walk(dani, 0.6, -2.6, 2.6);
    });
    await T.beat(1, async () => {
      const ps = T.add(PROPS.popsicle()); T.hold(ps, kids[0]); ps.userData.holdY = 1.1;
      T.cam([2.2, 1.8, 0.5], [0, 1, -3]);
      T.say(dani, 'אין לי כסף... 😢', 2.4); T.anim(dani, 'sad');
      await T.walk(dani, 2.4, -1.8, 1); await T.wait(1.4);
      await T.walk(kids[0], 1.6, -2, 2);
      T.face(kids[0], dani.pos.x, dani.pos.z); T.face(dani, kids[0].pos.x, kids[0].pos.z);
      const half = T.add(PROPS.popsicle()); T.hold(half, dani); half.userData.holdY = 0.9;
      T.say(kids[0], 'חברים מתחלקים 😊', 2.6); await T.wait(2.4);
      T.anim(dani, 'cheer'); T.say(dani, 'הלשון שלי צהובה! 😛', 2.6);
    });
  },

  // שחמט עם סבא
  async chess(T) {
    const bench = T.add(PROPS.table(1.2, 0.6)); bench.scale.set(1, 0.65, 1); bench.position.set(-2, 0, -2);
    const board = T.add(PROPS.chessboard()); board.position.set(-2, 0.5, -2);
    const sasha = T.actor('סשה', { ...SASHA, x: -2, z: -1.1, facing: -Math.PI / 2 });
    const saba = T.actor('סבא', { ...GRANDPA, x: -2, z: -2.9, facing: Math.PI / 2 });
    T.cam([0.6, 1.8, 0.6], [-2, 0.6, -2]);
    await T.beat(0, async () => { T.say(saba, 'זה הפרש, הוא קופץ ככה ♞', 3); });
    await T.beat(1, async () => {
      T.say(saba, 'שח מט!', 1.6); await T.wait(1.4);
      T.anim(sasha, 'sad'); T.say(sasha, 'הפסדתי שוב... אני רוצה להפסיק 😤', 2.8); await T.wait(2.8);
      T.say(saba, 'גם אני הפסדתי הרבה כשהייתי קטן', 3); await T.wait(3);
      T.say(saba, 'כל הפסד מלמד משהו', 2.4); await T.wait(2.4);
      T.say(sasha, 'אחרי חודש...', 1.6); await T.wait(1.6);
      T.say(sasha, 'שח מט! ♚', 2); await T.wait(1.4);
      T.anim(sasha, 'cheer'); T.anim(saba, 'cheer');
      T.say(saba, 'כל הכבוד! 😄', 2.6);
    });
  },

  // ===================== כיתה א' (עם ניקוד) =====================

  // הַכַּדּוּר שֶׁל דָּנִי
  async 'a-ball'(T) {
    const dani = T.actor('דָּנִי', { ...KID_SMALL, height: 1.25, x: 0, z: 1 });
    const kids = [T.actor('נוֹעָה', { ...NOA, x: -3, z: -1 }), T.actor('אַבִּי', { ...AVI, x: 3, z: -1.4 })];
    const ball = T.add(PROPS.smallBall('#e53935')); ball.scale.setScalar(1.4); ball.position.set(0, 0.17, -0.1);
    T.cam([0, 1.8, 4.5], [0, 0.8, 0]);
    await T.beat(0, async () => { T.face(dani, 0, -1); T.say(dani, 'הַכַּדּוּר הָאָדֹם שֶׁלִּי! 🔴', 2.4); });
    await T.beat(1, async () => {
      T.anim(dani, 'lob'); C_kick(T);
      T.cam([0, 2, 6], [0, 4, -3]);
      await T.tween(ball, { y: 9, z: -3 }, 1.4); await T.tween(ball, { y: 0.17, z: -2 }, 1.2);
      for (const k of [...kids, dani]) T.anim(k, 'cheer');
      T.say(kids[0], 'חחח! 😄', 1.8); T.say(kids[1], 'עוֹד פַּעַם!', 1.8);
    });
  },

  // הֶחָתוּל מִיצִי
  async 'a-cat'(T) {
    const noa = T.actor('נוֹעָה', { ...NOA, x: -1, z: 1.5, facing: 0 });
    const cat = T.add(PROPS.cat('#9a9a9a')); cat.position.set(0.4, 0, 1.4); cat.rotation.y = -Math.PI / 2;
    const pillow = T.add(PROPS.pillow()); pillow.position.set(2, 0, 0);
    const milk = T.add(PROPS.bucket()); milk.scale.setScalar(0.6); milk.position.set(0.6, 0, 0.4);
    T.cam([0.4, 1.4, 3.6], [0.4, 0.4, 1]);
    await T.beat(0, async () => { T.say(noa, 'זֶה מִיצִי שֶׁלִּי 🐱', 2.4); });
    await T.beat(1, async () => {
      await T.tween(cat, { x: 0.6, z: 0.75 }, 1); T.say(noa, 'מִיצִי שׁוֹתֶה חָלָב 🥛', 2.2); await T.wait(2);
      await T.tween(cat, { x: 2, y: 0.16, z: 0 }, 1.2);
      cat.scale.y = 0.7; T.say(noa, 'לַיְלָה טוֹב, מִיצִי 😴', 2.6);
      T.cam([2, 1, 1.4], [2, 0.2, 0]);
    });
  },

  // גֶּשֶׁם
  async 'a-rain'(T) {
    T.rain(true);
    const avi = T.actor('אַבִּי', { ...AVI, shirt: '#f2c230', x: -3, z: 1 });
    const mom = T.actor('אִמָּא', { ...MOM, x: -9.5, y: 4.2, z: -13.6, facing: Math.PI / 2 });
    const puddle = T.add(PROPS.puddle()); puddle.position.set(0, 0.04, 0);
    T.cam([0, 2.2, 5], [0, 0.8, 0]);
    await T.beat(0, async () => { T.say(avi, 'יֵשׁ לִי מְעִיל צָהֹב! 🧥', 2.4); await T.walk(avi, -1.2, 0.4, 1.6); });
    await T.beat(1, async () => {
      for (let i = 0; i < 3; i++) {
        await T.tween(avi.root, { y: 0.5 }, 0.25); await T.tween(avi.root, { y: 0 }, 0.25);
        addSplash(T, avi.pos.x, avi.pos.z);
        if (i === 0) await T.walk(avi, 0, 0, 2);
      }
      T.say(avi, 'הַנַּעֲלַיִם רְטֻבּוֹת! 😄', 2);
      T.cam([-5, 3.4, -6], [-9.5, 4, -13.6]);
      T.say(mom, 'הַבַּיְתָה!', 2.4);
    });
  },

  // הַתַּפּוּחַ שֶׁל סָבָא
  async 'a-apple'(T) {
    const saba = T.actor('סָבָא', { ...GRANDPA, x: 1, z: 0.4, facing: Math.PI });
    const michal = T.actor('מִיכַל', { ...SISTER, height: 1.3, x: -0.6, z: 0.6, facing: 0 });
    const apple = T.add(PROPS.apple()); T.hold(apple, saba); apple.userData.holdY = 1.0;
    T.cam([0.2, 1.4, 3.2], [0.2, 0.9, 0.5]);
    await T.beat(0, async () => { T.say(saba, 'זֶה בִּשְׁבִילֵךְ 🍎', 2.4); await T.wait(1.6); T.hold(apple, michal); apple.userData.holdY = 0.85; });
    await T.beat(1, async () => {
      T.say(michal, 'גָּדוֹל וְאָדֹם!', 2); await T.wait(2);
      for (let i = 0; i < 3; i++) { apple.scale.setScalar(1 - i * 0.3); await T.wait(0.6); }
      apple.visible = false;
      T.anim(michal, 'cheer'); T.say(michal, 'תּוֹדָה, סָבָא! 💛', 2.6);
    });
  },

  // הַכֶּלֶב רֶקְסִי
  async 'a-dog'(T) {
    const dog = T.add(PROPS.dog('#3b2a1a', '#2f7de0')); dog.scale.setScalar(1.4); dog.position.set(0, 0, 0); dog.rotation.y = Math.PI / 2;
    const yoni = T.actor('יוֹנָתָן', { ...YANIV, x: -2, z: 1.5 });
    T.cam([0, 1.6, 4], [0, 0.6, 0]);
    await T.beat(0, async () => { for (let i = 0; i < 10; i++) { dog.getObjectByName('tail').rotation.z = Math.sin(i * 2) * 0.9; await T.wait(0.15); } });
    await T.beat(1, async () => {
      T.say(yoni, 'בֹּקֶר טוֹב, רֶקְסִי!', 2); await T.wait(1.2);
      const bark = T.actor('', { ...KID_SMALL, x: 0, z: 0 }); bark.root.visible = false;
      T.say(bark, 'הַב! הַב! 🐶', 2); await T.wait(2);
      T.cam([0, 4, 8], [2, 0.6, -1]);
      const walk = T.walk(yoni, 6, -2, 1.8);
      await T.tween(dog, { x: 5.4, z: -2.6 }, 3.4); await walk;
      T.say(yoni, 'יוֹצְאִים לְטַיֵּל!', 2.2);
    });
  },

  // לַיְלָה טוֹב, יָרֵחַ
  async 'a-moon'(T) {
    T.night(true);
    const noa = T.actor('נוֹעָה', { ...NOA, x: 0, z: 1, facing: -Math.PI / 2 });
    const frame = T.add(PROPS.windowFrame()); frame.position.set(0, 1.5, 0);
    const moon = T.add(PROPS.moon()); moon.position.set(-18, 24, -70);
    T.lampAt(0, 2, 2);
    T.cam([0, 1.5, 3.6], [0, 1.4, 0]);
    await T.beat(0, async () => { T.say(noa, '🌙 ✨', 2); });
    await T.beat(1, async () => {
      T.cam([0, 1.4, 2], [-6, 9, -30]);
      await T.wait(2.4);
      T.cam([0, 1.5, 3.6], [0, 1.4, 0]);
      T.say(noa, 'לַיְלָה טוֹב, יָרֵחַ!', 2.6); await T.wait(2.4);
      await T.walk(noa, 1.6, 3, 1);
      T.say(noa, '😴', 1.6);
    });
  },

  // יוֹם הֻלֶּדֶת לְתָמָר
  async 'a-birthday'(T) {
    const tamar = T.actor('תָּמָר', { ...SISTER, height: 1.3, shirt: '#ff8fb8', x: 0, z: 1.2, facing: -Math.PI / 2 });
    const mom = T.actor('אִמָּא', { ...MOM, x: 1.4, z: -0.8, facing: Math.PI });
    const kids = [T.actor('נוֹעָה', { ...NOA, x: -1.4, z: 0.8, facing: 0 }), T.actor('אַבִּי', { ...AVI, x: 1.6, z: 1, facing: Math.PI })];
    const table = T.add(PROPS.table()); table.position.set(0, 0, 0);
    const balloons = T.add(PROPS.balloons()); balloons.position.set(-1.8, 0, -1);
    T.cam([0, 1.8, 4.2], [0, 0.9, 0]);
    await T.beat(0, async () => { T.anim(tamar, 'cheer'); T.say(tamar, 'הַיּוֹם יוֹם הֻלֶּדֶת שֶׁלִּי! 🎉', 2.6); });
    await T.beat(1, async () => {
      const cake = T.add(PROPS.cake(6)); cake.position.set(0, 0.75, 0);
      T.say(mom, 'אָפִיתִי עוּגָה 🎂', 2.2); await T.wait(2.2);
      T.cam([0, 1.5, 2.2], [0, 1, 0]);
      T.say(tamar, 'פּוּוּוּ!', 1.4); await T.wait(0.8);
      for (const f of cake.userData.flames) f.visible = false;
      for (const k of [...kids, tamar, mom]) T.anim(k, 'cheer');
      T.say(kids[0], '♪ הַיּוֹם יוֹם הֻלֶּדֶת ♪', 2.6); T.say(kids[1], '♪♪♪', 2.6);
    });
  },

  // בָּאוֹטוֹבּוּס
  async 'a-bus'(T) {
    const bus = T.add(PROPS.bus()); bus.position.set(-8, 0, 0); bus.rotation.y = Math.PI / 2;
    const ori = T.actor('אוֹרִי', { ...KID_SMALL, x: -8, y: 0.6, z: 0.6, facing: Math.PI / 2 });
    const cow = T.add(PROPS.cow()); cow.position.set(4, 0, 4); cow.rotation.y = -Math.PI / 2;
    for (const [x, z] of [[-2, 4.5], [8, 5]]) { const t = T.add(PROPS.tree()); t.position.set(x, 0, z); }
    T.cam([-4, 2.4, 7], [-6, 1, 1]);
    await T.beat(0, async () => { T.say(ori, 'נוֹסְעִים! 🚌', 2); });
    await T.beat(1, async () => {
      T.cam([2, 3, 10], [3, 1, 3]);
      const drive = T.tween(bus, { x: 6 }, 6);
      for (let i = 0; i < 24; i++) { ori.pos.x = bus.position.x; await T.wait(0.25); }
      await drive; ori.pos.x = bus.position.x;
      T.say(ori, 'פָּרָה! 🐄', 1.8); await T.wait(1.6);
      const moo = T.actor('', { ...KID_SMALL, x: 4, z: 4 }); moo.root.visible = false;
      T.say(moo, 'מוּ!', 2); await T.wait(1.4);
      T.anim(ori, 'cheer'); T.say(ori, 'חחח! 😆', 2);
    });
  },

  // פֶּרַח בַּגִּנָּה
  async 'a-flower'(T) {
    const idan = T.actor('עִדָּן', { ...KID_SMALL, height: 1.3, shirt: '#7fbf7a', x: -1, z: 1.2, facing: -0.6 });
    const bed = T.add(PROPS.mat('#5a3d22')); bed.position.set(0, 0.02, 0); bed.scale.set(0.6, 1, 0.8);
    const seed = T.add(PROPS.seed()); T.hold(seed, idan); seed.userData.holdY = 0.8;
    T.cam([0.4, 1.4, 3], [0, 0.4, 0]);
    await T.beat(0, async () => { await T.wait(1); T.hold(seed, null); await T.tween(seed, { x: 0, y: 0.03, z: 0 }, 0.8); T.say(idan, 'שָׁתַלְתִּי זֶרַע 🌱', 2.2); });
    await T.beat(1, async () => {
      const can = T.add(PROPS.bucket()); T.hold(can, idan); can.userData.holdY = 0.6;
      T.say(idan, 'מַיִם 💧', 1.6); await T.wait(1.8);
      const fl = T.add(PROPS.stem()); fl.position.set(0, 0.03, 0); fl.scale.set(0.6, 0.02, 0.6);
      for (let i = 0; i < 25; i++) { fl.scale.y = Math.min(0.8, fl.scale.y + 0.035); await T.wait(0.08); }
      T.say(idan, 'פֶּרַח צָהֹב! 🌼', 2); T.anim(idan, 'cheer');
      for (let i = 0; i < 3; i++) { await T.tween(idan.root, { y: 0.45 }, 0.22); await T.tween(idan.root, { y: 0 }, 0.22); }
    });
  },

  // אַרְמוֹן בַּחוֹל
  async 'a-sand'(T) {
    const sand = T.add(PROPS.sand(14, 8)); sand.position.set(0, 0, 0);
    const sea = T.add(PROPS.sea(30, 10)); sea.position.set(0, 0, -9);
    const roni = T.actor('רוֹנִי', { ...KID_SMALL, height: 1.3, shirt: '#4ecdc4', x: -0.8, y: 0.08, z: 0.6, facing: -0.5 });
    const sis = T.actor('אֲחוֹתוֹ', { ...SISTER, height: 1.2, x: 0.8, y: 0.08, z: 0.7, facing: -2.6 });
    const castle = T.add(PROPS.castle()); castle.position.set(0, 0.08, -0.3); castle.scale.setScalar(0.05);
    T.cam([0, 1.6, 4], [0, 0.5, -0.5]);
    await T.beat(0, async () => {
      for (let i = 0; i < 20; i++) { castle.scale.setScalar(0.05 + i * 0.05); await T.wait(0.1); }
      T.say(sis, 'אַרְמוֹן! 🏰', 2);
    });
    await T.beat(1, async () => {
      const wave = T.add(PROPS.wave()); wave.position.set(0, 0.2, -6);
      T.cam([3, 2, 3], [0, 0.4, -2]);
      await T.tween(wave, { z: -0.3 }, 1.6);
      castle.visible = false; addSplash(T, 0, -0.3);
      await T.tween(wave, { z: -7, y: -0.5 }, 1.2);
      T.anim(roni, 'cheer');
      T.say(roni, 'חחח! בּוֹאִי נִבְנֶה עוֹד אֶחָד!', 3);
    });
  },

  // הָאוֹפַנַּיִם שֶׁל יוֹנִי
  async 'a-bike'(T) {
    const yoni = T.actor('יוֹנִי', { ...KID_SMALL, height: 1.3, x: -5, z: 1, facing: 0 });
    const dad = T.actor('אַבָּא', { ...MAN, x: 1, z: 3.6, facing: -Math.PI / 2 });
    const bike = T.add(PROPS.bike('#1e88e5')); T.hold(bike, yoni); bike.userData.holdY = 0;
    T.cam([-3, 1.8, 4.6], [-4.4, 0.7, 1]);
    await T.beat(0, async () => { T.anim(yoni, 'cheer'); T.say(yoni, 'אוֹפַנַּיִם חֲדָשִׁים! 🚲', 2.4); });
    await T.beat(1, async () => {
      T.cam([0, 4, 9], [0, 0.7, 0]);
      for (const [x, z] of [[4, 0], [4, -3], [-3, -3], [0, 0.6]]) { await T.walk(yoni, x, z, 4.2); T.say(yoni, 'דִּין דּוֹן! 🔔', 0.9); }
      T.face(dad, yoni.pos.x, yoni.pos.z); T.anim(dad, 'cheer'); T.say(dad, '👏👏👏', 2);
    });
  },

  // גְּלִידָה בַּקַּיִץ
  async 'a-icecream'(T) {
    const gal = T.actor('גַּל', { ...KID_SMALL, height: 1.3, shirt: '#ff8a65', x: -2, z: 1.5 });
    const truck = T.add(PROPS.truck()); truck.position.set(2.6, 0, -2.6); truck.rotation.y = Math.PI / 2;
    T.cam([-1.4, 2, 5], [0.4, 1, -1]);
    await T.beat(0, async () => { T.say(gal, 'חַם! ☀️🥵', 2.2); });
    await T.beat(1, async () => {
      await T.walk(gal, 0.6, -0.6, 2);
      const ic = T.add(PROPS.popsicle('#ff7eb6')); T.hold(ic, gal); ic.userData.holdY = 0.85;
      T.cam([1.4, 1.3, 1.4], [0.6, 0.85, -0.6]);
      for (let i = 0; i < 5; i++) { const d = T.add(PROPS.smallBall('#ff7eb6')); d.scale.setScalar(0.15); d.position.set(gal.pos.x + 0.2, 0.75, gal.pos.z + 0.2); T.tween(d, { y: 0.03 }, 0.6); await T.wait(0.35); }
      T.anim(gal, 'cheer'); T.say(gal, 'חחח! נוֹזֵל לִי עַל הַיָּד! 😆', 2.6);
    });
  },

  // הָעֲפִיפוֹן שֶׁל נוֹעָה
  async 'a-kite'(T) {
    const noa = T.actor('נוֹעָה', { ...NOA, x: -4, z: 2 });
    const kite = T.add(PROPS.kite()); kite.position.set(-3.6, 1, 2.2);
    T.cam([0, 3, 9], [0, 3, -2]);
    await T.beat(0, async () => { T.say(noa, 'יֵשׁ רוּחַ! 🌬️', 2); for (let i = 0; i < 6; i++) { kite.rotation.z = Math.sin(i) * 0.3; await T.wait(0.25); } });
    await T.beat(1, async () => {
      const run = T.walk(noa, 3, 1, 2.6);
      await T.tween(kite, { x: 0, y: 6, z: -3 }, 2.6); await run;
      T.cam([0, 2, 8], [0, 8, -6]);
      await T.tween(kite, { x: 2, y: 11, z: -6 }, 2.4);
      T.anim(noa, 'cheer'); T.say(noa, 'עַד הָעֲנָנִים! ☁️', 2.4);
    });
  },

  // חִלָּזוֹן אַחֲרֵי הַגֶּשֶׁם
  async 'a-snail'(T) {
    T.rain(true);
    const yosi = T.actor('יוֹסִי', { ...KID_SMALL, height: 1.3, shirt: '#81c784', x: -2, z: 2 });
    const snail = T.add(PROPS.snail()); snail.position.set(0, 0.02, 0.8); snail.scale.setScalar(2);
    T.cam([0.8, 1.1, 2.6], [0, 0.2, 0.6]);
    await T.beat(0, async () => { await T.wait(1.4); T.rain(false); });
    await T.beat(1, async () => {
      T.tween(snail, { z: 0 }, 4);
      await T.walk(yosi, -0.6, 1.6, 1.2);
      T.face(yosi, 0, 0.4); T.say(yosi, 'שָׁלוֹם, חִלָּזוֹן! 🐌', 2.6);
    });
  },

  // עוּגִיּוֹת שֶׁל סָבְתָא
  async 'a-cookies'(T) {
    const savta = T.actor('סָבְתָא', { ...GRANDMA, x: -0.6, z: 0.4, facing: -Math.PI / 2 });
    const kid = T.actor('יֶלֶד', { ...KID_SMALL, height: 1.3, x: 1.2, z: 1.2, facing: Math.PI });
    const oven = T.add(PROPS.oven()); oven.position.set(-0.6, 0, -0.6);
    T.cam([1.4, 1.6, 3.4], [-0.2, 0.8, -0.2]);
    await T.beat(0, async () => { T.say(savta, 'אֲנִי אוֹפָה עוּגִיּוֹת 🍪', 2.6); });
    await T.beat(1, async () => {
      const tray = T.add(PROPS.cookies()); tray.position.set(-0.6, 0.5, -0.2);
      await T.tween(tray, { y: 1.0, z: 0.3 }, 1);
      T.hold(tray, savta);
      T.face(savta, kid.pos.x, kid.pos.z); await T.walk(kid, 0.5, 0.8, 1.2);
      T.anim(kid, 'cheer'); T.say(kid, 'יַאמִּי! 😋', 2.4);
    });
  },

  // הַנַּדְנֵדָה
  async 'a-swing'(T) {
    const sw = T.add(PROPS.swing()); sw.position.set(0, 0, -1);
    const roni = T.actor('רוֹנִי', { ...SISTER, height: 1.2, x: -1.6, z: 1 });
    const dad = T.actor('אַבָּא', { ...MAN, x: 1.6, z: 1, facing: Math.PI });
    T.cam([3.2, 1.8, 3], [0, 1.2, -1]);
    await T.beat(0, async () => { T.say(roni, 'נַדְנֵדָה! 🛝', 2); });
    await T.beat(1, async () => {
      await T.walk(roni, 0, -0.6, 1.4);
      roni.pos.set(0, 0.5, -1); roni.facing = Math.PI / 2;
      await T.walk(dad, 0, -2.2, 1.6); T.face(dad, 0, 0);
      const seat = sw.getObjectByName('seat');
      for (let i = 0; i < 10; i++) {
        const a = Math.sin(i * 0.9) * 0.6;
        seat.rotation.x = a; roni.pos.set(0, 0.5 + Math.abs(Math.sin(a)) * 0.5, -1 + Math.sin(a) * 1.9);
        if (i === 3) T.say(roni, 'יוֹתֵר לְמַעְלָה! 😄', 2);
        await T.wait(0.3);
      }
      seat.rotation.x = 0; roni.pos.set(0, 0.5, -1);
    });
  },

  // תּוֹמֶר קוֹשֵׁר שְׂרוֹכִים
  async 'a-shoes'(T) {
    const tomer = T.actor('תּוֹמֶר', { ...KID_SMALL, height: 1.3, shirt: '#ffb74d', x: 0, z: 0.6, facing: Math.PI / 2 });
    const mom = T.actor('אִמָּא', { ...MOM, x: 1.8, z: 0.8, facing: Math.PI });
    T.cam([0.4, 1.2, 2.8], [0, 0.6, 0.6]);
    await T.beat(0, async () => { T.say(tomer, 'נַעֲלַיִם 👟', 1.8); });
    await T.beat(1, async () => {
      T.anim(tomer, 'sad'); T.say(tomer, 'מִסְבִּיב... וּפְנִימָה...', 2.2); await T.wait(2.4);
      T.anim(tomer, 'cheer'); T.say(tomer, 'הִצְלַחְתִּי! 🎉', 2.4); await T.wait(1.2);
      await T.walk(mom, 0.5, 0.7, 1.4); T.face(mom, 0, 0.6); T.anim(mom, 'cheer'); T.say(mom, '🤗', 2);
    });
  },

  // הַדָּגִים שֶׁל שִׁירָה
  async 'a-fish'(T) {
    const aq = T.add(PROPS.aquarium()); aq.position.set(0, 0, -0.6);
    const shira = T.actor('שִׁירָה', { ...SISTER, height: 1.25, x: 0, z: 0.5, facing: -Math.PI / 2 });
    T.cam([0.8, 1.3, 2.4], [0, 1.05, -0.6]);
    const swim = async (n) => { for (let i = 0; i < n; i++) { aq.userData.fish.forEach((f, j) => { f.position.x = Math.sin(i * 0.5 + j * 2) * 0.4; f.rotation.y = Math.cos(i * 0.5 + j * 2) > 0 ? 0 : Math.PI; }); await T.wait(0.2); } };
    await T.beat(0, async () => { await swim(10); });
    await T.beat(1, async () => {
      T.say(shira, 'בֹּקֶר טוֹב, דָּגִים! 🐠', 2.4); await swim(6);
      for (let i = 0; i < 6; i++) { const d = T.add(PROPS.seed()); d.position.set(-0.1 + i * 0.04, 1.5, -0.6); T.tween(d, { y: 0.9 }, 1.6); }
      await swim(10); T.anim(shira, 'cheer');
    });
  },

  // פִּיקְנִיק בַּפַּארְק
  async 'a-picnic'(T) {
    const fam = [T.actor('אִמָּא', { ...MOM, x: -6, z: 2 }), T.actor('אַבָּא', { ...MAN, x: -7, z: 2.6 }), T.actor('יֶלֶד', { ...KID_SMALL, height: 1.25, x: -5, z: 3 })];
    for (const [x, z] of [[-3, -3], [4, -4]]) { const t = T.add(PROPS.tree()); t.position.set(x, 0, z); }
    T.cam([0, 3, 7], [0, 0.6, 0]);
    await T.beat(0, async () => { for (const [i, k] of fam.entries()) T.walk(k, -0.8 + i * 0.9, 1 - (i % 2) * 0.6, 1.8); await T.wait(3); });
    await T.beat(1, async () => {
      const m = T.add(PROPS.mat('#e53935')); m.position.set(0, 0.02, 0); m.scale.set(0.8, 1, 0.8);
      T.say(fam[0], 'מַפָּה עַל הַדֶּשֶׁא 🧺', 2.2); await T.wait(1.6);
      for (const [x, z] of [[-0.4, -0.2], [0.3, 0.2], [0.5, -0.3]]) { const s = T.add(PROPS.sandwich()); s.position.set(x, 0.05, z); }
      const j = T.add(PROPS.juice()); j.position.set(-0.2, 0.03, 0.3);
      T.cam([1.4, 1.4, 2.6], [0, 0.4, 0]);
      for (const k of fam) { T.face(k, 0, 0); T.anim(k, 'cheer'); }
      T.say(fam[2], 'טָעִים! 🥪', 2);
    });
  },

  // הַכּוֹבַע הַכָּחֹל
  async 'a-hat'(T) {
    const ori = T.actor('אוֹרִי', { ...KID_SMALL, height: 1.3, x: 0, z: 1 });
    const hat = T.add(PROPS.hat()); T.hold(hat, ori); hat.userData.holdY = 1.3;
    T.cam([0.4, 1.6, 4], [0, 1, 0.8]);
    await T.beat(0, async () => { T.say(ori, 'הַכּוֹבַע הַכָּחֹל שֶׁלִּי 🧢', 2.4); });
    await T.beat(1, async () => {
      T.hold(hat, null);
      T.cam([0, 3, 7], [2, 0.8, -1]);
      T.say(ori, 'הַכּוֹבַע! 😮', 1.6);
      const fly = T.tween(hat, { x: 4.5, y: 2.2, z: -2 }, 2.2);
      await T.walk(ori, 4.4, -1.4, 3.4); await fly;
      T.hold(hat, ori); T.anim(ori, 'cheer'); T.say(ori, 'תָּפַסְתִּי! 🎉', 2.4);
    });
  },

  // הַשֵּׁן שֶׁל מִיָּה
  async 'a-tooth'(T) {
    const mia = T.actor('מִיָּה', { ...SISTER, height: 1.25, x: 0, z: 0.8, facing: Math.PI / 2 });
    const pillow = T.add(PROPS.pillow()); pillow.position.set(1.4, 0, 0.4);
    const tooth = T.add(PROPS.tooth()); T.hold(tooth, mia); tooth.userData.holdY = 0.95;
    T.cam([0.6, 1.3, 3], [0.6, 0.7, 0.5]);
    await T.beat(0, async () => { T.say(mia, 'נָפְלָה לִי שֵׁן! 🦷', 2.4); });
    await T.beat(1, async () => {
      await T.walk(mia, 1.2, 0.9, 1);
      T.hold(tooth, null); tooth.position.set(1.4, 0.05, 0.4); tooth.visible = false;
      T.night(true); T.lampAt(1.4, 1.2, 1.4); await T.wait(2.2);
      T.night(false);
      const g = T.add(PROPS.gift()); g.position.set(1.4, 0.16, 0.4);
      T.cam([1.6, 1, 1.8], [1.4, 0.3, 0.4]);
      T.anim(mia, 'cheer'); T.say(mia, 'מַתָּנָה! 🎁', 2.4);
    });
  },

  // פַּרְפַּר בַּגִּנָּה
  async 'a-butterfly'(T) {
    const bf = T.add(PROPS.butterfly()); bf.position.set(-2, 1.6, 0);
    const fl = T.add(PROPS.stem()); fl.position.set(1, 0, -0.2); fl.scale.set(0.6, 0.7, 0.6);
    const dana = T.actor('דָּנָה', { ...DANA, x: -1.6, z: 1.6, facing: 0 });
    T.cam([-0.4, 1.3, 3], [0, 0.9, 0]);
    const flap = async (n) => { for (let i = 0; i < n; i++) { const a = Math.sin(i * 1.6) * 0.8; bf.getObjectByName('wl').rotation.y = a; bf.getObjectByName('wr').rotation.y = -a; await T.wait(0.08); } };
    await T.beat(0, async () => { T.tween(bf, { x: 0, y: 1.2, z: -0.4 }, 2); await flap(25); });
    await T.beat(1, async () => {
      T.tween(bf, { x: 1, y: 0.78, z: -0.15 }, 1.4); await flap(18);
      T.say(dana, 'שֶׁקֶט... 🦋', 2.6); await T.wait(0.6);
      T.cam([1.6, 1.1, 1.2], [1, 0.75, -0.2]);
      await flap(30);
    });
  },

  // הַדֻּבִּי שֶׁל עוֹמֶר
  async 'a-teddy'(T) {
    const omer = T.actor('עוֹמֶר', { ...KID_SMALL, height: 1.25, shirt: '#90caf9', x: 0, z: 0.6, facing: Math.PI / 2 });
    const teddy = T.add(PROPS.teddy()); T.hold(teddy, omer); teddy.userData.holdY = 0.6;
    const pillow = T.add(PROPS.pillow()); pillow.position.set(1.2, 0, 0.6);
    T.cam([0.4, 1.2, 2.8], [0.2, 0.7, 0.6]);
    await T.beat(0, async () => { T.say(omer, 'הַדֻּבִּי שֶׁלִּי רַךְ 🧸', 2.4); });
    await T.beat(1, async () => {
      T.night(true); T.lampAt(0.6, 1.4, 1.6);
      await T.walk(omer, 1.0, 0.7, 1);
      T.anim(omer, 'sad'); T.say(omer, '😴 זzz...', 2.6);
    });
  },

  // קֶשֶׁת בַּשָּׁמַיִם
  async 'a-rainbow'(T) {
    T.rain(true);
    const lior = T.actor('לִיאוֹר', { ...KID_SMALL, height: 1.3, shirt: '#4ecdc4', x: 0, z: 2, facing: -Math.PI / 2 });
    T.cam([0, 1.4, 5.6], [0, 4, -10]);
    await T.beat(0, async () => { await T.wait(1.4); T.rain(false); T.say(lior, 'הַשֶּׁמֶשׁ יָצְאָה! ☀️', 2.2); });
    await T.beat(1, async () => {
      const rb = T.add(PROPS.rainbow()); rb.position.set(0, -2, -30);
      for (let i = 1; i <= 7; i++) { T.say(lior, String(i), 0.6); await T.wait(0.55); }
      T.anim(lior, 'cheer'); T.say(lior, 'שִׁבְעָה! 🌈', 2.4);
    });
  },

  // עִפָּרוֹן לְבֶן
  async 'a-share'(T) {
    const ella = T.actor('אֵלָה', { ...SISTER, height: 1.25, x: -0.7, z: 0.6, facing: 0 });
    const ben = T.actor('בֶּן', { ...KID_SMALL, height: 1.25, x: 0.8, z: 0.6, facing: Math.PI });
    for (const x of [-0.7, 0.8]) { const d = T.add(PROPS.table(0.9, 0.5)); d.scale.set(1, 0.75, 1); d.position.set(x, 0, -0.1); }
    const p1 = T.add(PROPS.pencil('#e53935')); p1.position.set(-0.8, 0.58, -0.1);
    const p2 = T.add(PROPS.pencil('#1e88e5')); p2.position.set(-0.6, 0.58, -0.05);
    T.cam([0, 1.4, 2.8], [0, 0.6, 0]);
    await T.beat(0, async () => { T.say(ella, 'יֵשׁ לִי שְׁנַיִם ✏️✏️', 2.4); });
    await T.beat(1, async () => {
      T.anim(ben, 'sad'); T.say(ben, 'שָׁכַחְתִּי עִפָּרוֹן... 😟', 2.4); await T.wait(2.4);
      await T.tween(p2, { x: 0.7 }, 0.9);
      T.say(ella, 'קַח! 😊', 1.8); await T.wait(1.4);
      T.anim(ben, 'cheer'); T.say(ben, 'תּוֹדָה! 💛', 2.4);
    });
  },

  // ===== סיפורים חדשים – כיתה ג' =====
  // הטבעת בארגז החול
  async ring(T) {
    T.add(NP.sandbox()).position.set(0, 0, -1);
    const gran = T.actor('סבתא', { ...GRANDMA, x: -2.6, z: -2.6, facing: 0 });
    const little = T.actor('האח הקטן', { ...KID_SMALL, x: -0.6, z: -1.2, facing: Math.PI });
    const dana = T.actor('דנה', { ...DANA, x: 5, z: 2 });
    const kids = [T.actor('יניב', { ...YANIV, x: 7, z: 3 }), T.actor('נועה', { ...NOA, x: 8, z: 2 }), T.actor('סשה', { ...SASHA, x: 7.5, z: 1 })];
    const ring = T.add(NP.ring()); ring.position.set(0.6, 0.1, -0.8); ring.visible = false;
    T.cam([0, 2.6, 4.6], [-0.8, 0.6, -1.4]);
    await T.beat(0, async () => {
      T.say(little, 'מגדל! 🏰', 1.6); await T.wait(1.6);
      T.anim(gran, 'sad'); T.say(gran, 'הטבעת שלי! 😱', 2.6);
    });
    const sieve = T.add(NP.sieve()); T.hold(sieve, kids[0]); sieve.userData.holdY = 0.9;
    await T.beat(1, async () => {
      T.cam([0, 5, 6], [0, 0.4, -1]);
      T.walk(dana, 1.6, 0.6, 3);
      const spots = [[-1, -1.6], [0.8, -1.6], [-1, -0.4], [0.8, -0.4]];
      kids.forEach((k, i) => T.walk(k, spots[i][0], spots[i][1] + 0.0, 3.2));
      await T.wait(2.2);
      T.say(kids[1], 'כל אחד – חלק משלו!', 2.4);
      for (const k of kids) T.anim(k, 'kick');
    });
    await T.beat(2, async () => {
      ring.visible = true; T.hold(ring, kids[2]); ring.userData.holdY = 1.5;
      T.anim(kids[2], 'cheer'); T.say(kids[2], 'מצאתי! 💍', 2.4); await T.wait(1.6);
      T.cam([-1, 2.2, 3.4], [-1.4, 0.9, -1.8]);
      T.anim(gran, 'cheer'); T.say(gran, 'אתם צוות מצוין! 💛', 2.8);
    });
  },

  // דוכן הלימונדה
  async lemonade(T) {
    const stand = T.add(PROPS.stand('לימונדה – שקל אחד', '#f2c230')); stand.position.set(2, 0, -2);
    const avi = T.actor('אבי', { ...AVI, x: 1.4, z: -2.8, facing: Math.PI / 2 });
    const noa = T.actor('נועה', { ...NOA, x: 2.6, z: -2.8, facing: Math.PI / 2 });
    const post = T.actor('הדוור', { ...MAN, shirt: '#1e5aa8', x: -12, z: 2 });
    T.add(NP.pitcher()).position.set(2, 1.0, -1.85);
    T.cam([2, 2.4, 4.2], [2, 1.2, -2]);
    await T.beat(0, async () => { T.say(avi, 'בואו נמכור לימונדה! 🍋', 2.6); await T.wait(2.2); T.say(noa, 'בשביל הכלבים 🐶', 2.4); });
    await T.beat(1, async () => {
      T.cam([-3, 3, 6], [0, 1, -1]);
      await T.walk(post, 1.8, -0.6, 2);
      T.face(post, 2, -2); T.say(post, 'אוף, איזה חום... שתי כוסות בבקשה!', 2.8); await T.wait(2.4);
      const line = [T.actor('שכן', { ...WOMAN, x: 9, z: 3 }), T.actor('שכן', { ...GRANDPA, x: 10, z: 4 }), T.actor('ילד', { ...KID_SMALL, x: 11, z: 3 })];
      line.forEach((a, i) => T.walk(a, 1.8 + (i + 1) * 0.9, 0.4 + i * 0.4, 2.4));
      await T.walk(post, -6, 3, 2.2);
    });
    await T.beat(2, async () => {
      T.cam([2, 2.4, 4.2], [2, 1.2, -2]);
      T.anim(avi, 'cheer'); T.anim(noa, 'cheer'); T.say(noa, 'שבעים ושלושה שקלים! 🤑', 2.6); await T.wait(2.2);
      const dog = T.add(PROPS.dog()); dog.position.set(0.6, 0, -0.6);
      T.say(avi, 'זה בשבילכם, כלבים! 🐕', 2.6);
    });
  },

  // הבלון של יואב
  async balloon(T) {
    const tree = T.add(PROPS.tree()); tree.position.set(-3, 0, -4);
    const yoav = T.actor('יואב', { ...KID_SMALL, x: 0, z: 0 });
    const moshe = T.actor('משה', { ...MOSHE, x: 2, z: 1 });
    const b = T.add(NP.balloon('#1e88e5')); T.hold(b, yoav); b.userData.holdY = 2.2;
    T.cam([0, 2.6, 5.5], [-1, 1.4, -1.5]);
    await T.beat(0, async () => {
      T.say(yoav, 'הבלון שלי! 🎈', 1.8); await T.wait(1.6);
      T.hold(b, null); await T.tween(b, { x: -2.7, y: 3.6, z: -3.8 }, 2.4);
    });
    await T.beat(1, async () => {
      T.anim(yoav, 'sad'); T.say(yoav, 'בּוּאָהָה 😭', 2);
      await T.walk(moshe, -2.2, -2.6, 2);
      T.say(moshe, 'לטפס מסוכן... יש לי רעיון!', 2.6); await T.wait(2.4);
      const st = T.add(PROPS.broom()); T.hold(st, moshe); st.userData.holdY = 1.2;
      T.anim(moshe, 'lob'); await T.wait(0.8);
      await T.tween(b, { x: -2.2, y: 1.8, z: -2.4 }, 1.6);
    });
    await T.beat(2, async () => {
      T.hold(b, yoav); b.userData.holdY = 2.2;
      T.anim(yoav, 'cheer'); T.say(yoav, 'תודה משה! 💙', 2.4); await T.wait(1.6);
      T.say(moshe, 'עכשיו הוא לא יברח 😉', 2.6);
    });
  },

  // מבצע ניקיון
  async cleanup(T) {
    const trash = [];
    for (let i = 0; i < 9; i++) { const o = T.add(i % 3 ? NP.note() : PROPS.bottle()); o.position.set(-4 + (i % 5) * 2, i % 3 ? 0.02 : 0.14, -3 + Math.floor(i / 5) * 3); if (i % 3) o.rotation.x = -Math.PI / 2; else o.rotation.z = Math.PI / 2; trash.push(o); }
    const noa = T.actor('נועה', { ...NOA, x: 0, z: 3 });
    const kids = [T.actor('סשה', { ...SASHA, x: -2, z: 4 }), T.actor('דנה', { ...DANA, x: 2, z: 4 }), T.actor('יניב', { ...YANIV, x: 4, z: 4 })];
    T.cam([0, 6, 9], [0, 0, -1]);
    await T.beat(0, async () => { T.face(noa, 0, -2); T.say(noa, 'ככה אי אפשר לשחק. בואו ננקה! 🧹', 3); });
    await T.beat(1, async () => {
      const br = T.add(PROPS.broom()); T.hold(br, kids[2]); br.userData.holdY = 0.6;
      for (let i = 0; i < trash.length; i++) {
        const k = [noa, ...kids][i % 4]; const o = trash[i];
        await T.walk(k, o.position.x, o.position.z + 0.5, 4); o.visible = false; T.anim(k, 'kick');
      }
      const n1 = T.actor('שכנה', { ...WOMAN, x: -12, z: 5 }); T.walk(n1, -5, 2, 2.2);
    });
    await T.beat(2, async () => {
      const sg = T.add(PROPS.sign('שומרים על החצר נקייה', '#2f7a45', '#fff', 2.4, 0.6)); sg.position.set(0, 1.4, -5);
      T.cam([0, 2.6, 4], [0, 1.2, -4]);
      for (const k of [noa, ...kids]) T.anim(k, 'cheer');
      T.say(noa, 'נקי ומבריק! ✨', 2.6);
    });
  },

  // המטריה של יניב
  async umbrella(T) {
    T.rain(true);
    const stop = T.add(PROPS.sign('תחנה 🚌', '#1f5fa8', '#fff', 1.2, 0.5)); stop.position.set(3, 2.2, -3);
    const yaniv = T.actor('יניב', { ...YANIV, x: -6, z: 1 });
    const moshe = T.actor('משה הזקן', { ...GRANDPA, x: 2.4, z: -2.4, facing: Math.PI / 2 });
    const um = T.add(NP.umbrella('#fdd835')); T.hold(um, yaniv); um.userData.holdY = 2.0;
    T.cam([-1, 2.6, 6], [1, 1.2, -1.5]);
    await T.beat(0, async () => { await T.walk(yaniv, 1.4, -1.6, 2); T.anim(moshe, 'sad'); T.say(moshe, 'בררר... 🥶', 2.2); });
    await T.beat(1, async () => {
      T.face(yaniv, 2.4, -2.4); T.say(yaniv, 'בוא תעמוד איתי ☂️', 2.4); await T.wait(1.6);
      await T.walk(yaniv, 2.0, -2.0, 1.4); um.userData.holdY = 2.1;
      T.cam([2.4, 2, 1.6], [2.2, 1.6, -2.2]);
      T.say(moshe, 'כשהייתי ילד הלכתי לבית הספר ברגל...', 3);
    });
    await T.beat(2, async () => {
      const bus = T.add(PROPS.bus()); bus.position.set(-18, 0, 0.5); bus.rotation.y = Math.PI / 2;
      T.cam([-1, 3, 7], [1, 1, -1]);
      await T.tween(bus, { x: 4 }, 2.4);
      T.say(moshe, 'תודה, גיבור! 💛', 2.6);
    });
  },

  // ציורים על המדרכה
  async chalk(T) {
    const art = T.add(NP.chalkArt()); art.position.set(0, 0, -1);
    const dana = T.actor('דנה', { ...DANA, x: -2, z: 1 });
    const sasha = T.actor('סשה', { ...SASHA, x: 2, z: 1 });
    art.scale.setScalar(0.05);
    T.cam([0, 4, 5], [0, 0, -1]);
    await T.beat(0, async () => {
      for (let i = 0; i < 16; i++) { art.scale.setScalar(0.05 + i * 0.06); await T.wait(0.12); }
      T.anim(dana, 'cheer'); T.say(dana, 'דינוזאור עם כתר! 🦖👑', 2.6);
    });
    await T.beat(1, async () => {
      T.night(true); T.rain(true); await T.wait(1.8);
      for (let i = 0; i < 10; i++) { art.children.forEach((m) => { m.material.opacity *= 0.7; }); await T.wait(0.15); }
      T.rain(false); T.night(false);
      T.anim(dana, 'sad'); T.say(dana, 'עבדנו כל כך קשה... 😢', 2.6);
    });
    await T.beat(2, async () => {
      T.say(sasha, 'נצייר שוב, ועוד יותר יפה! 💪', 2.6); await T.wait(2);
      art.children.forEach((m) => { m.material.opacity = 0.9; });
      T.anim(dana, 'cheer'); T.say(dana, '📸 צ׳יק!', 2);
    });
  },

  // איפה הצב?
  async turtle(T) {
    T.add(PROPS.garden(-10.6, -6.2));
    const moti = T.actor('מוטי', { ...MOTI, x: 2, z: 2 });
    const noa = T.actor('נועה', { ...NOA, x: 4, z: 2.5 });
    const rachel = T.actor('סבתא רחל', { ...GRANDMA, x: -12.6, z: -8, facing: 0 });
    const t = T.add(NP.turtle()); t.position.set(2.6, 0, 0.8);
    T.cam([2.4, 1.6, 3.6], [2.4, 0.4, 0.8]);
    await T.beat(0, async () => {
      T.say(moti, 'בוקר טוב, שלדון 🥬', 2.2); await T.wait(2.2);
      T.cam([0, 4, 6], [-2, 0, -1]);
      await T.tween(t, { x: -2, z: -1.5 }, 3);
      t.visible = false;
    });
    await T.beat(1, async () => {
      for (const [x, z] of [[-3, 3], [6, -3], [-1, -4]]) { await T.walk(moti, x, z, 3); T.say(moti, 'שלדון?! 😟', 1.2); }
      T.say(noa, 'צבים איטיים, הוא לא רחוק 🙂', 2.6);
    });
    await T.beat(2, async () => {
      t.visible = true; t.position.set(-10.2, 0.12, -6.2);
      T.cam([-8, 2.6, -2.6], [-10.4, 0.6, -6.2]);
      T.anim(rachel, 'cheer'); T.say(rachel, 'חחח, יש לו טעם טוב! 🍅', 2.6);
      await T.walk(moti, -9.6, -4.6, 3.2);
      T.anim(moti, 'cheer'); T.say(moti, 'שלדון! 🐢💚', 2.4);
    });
  },

  // המרוץ של דנה
  async race(T) {
    const dana = T.actor('דנה', { ...DANA, x: -6, z: 3, facing: 0 });
    const runners = [T.actor('רץ', { ...AVI, x: -6, z: 2, facing: 0 }), T.actor('רצה', { ...NOA, x: -6, z: 4, facing: 0 }), T.actor('רץ', { ...SASHA, x: -6, z: 1, facing: 0 })];
    const small = T.actor('ילד קטן', { ...KID_SMALL, x: 4, z: -3 });
    const crowd = [T.actor('', { ...MOM, x: -9, z: 6 }), T.actor('', { ...GRANDPA, x: -8, z: 6.5 }), T.actor('', { ...WOMAN, x: -7, z: 6 })];
    const sg = T.add(PROPS.sign('🏁 סיום', '#2a2433', '#fff', 1.4, 0.5)); sg.position.set(-6, 2.2, 5.6);
    T.cam([0, 5, 10], [0, 0, 0]);
    await T.beat(0, async () => {
      T.say(crowd[0], 'פִּיייי! 📣', 1.2);
      const path = [[6, 3], [6, -4], [-6, -4], [-6, 3]];
      runners.forEach((r, i) => (async () => { for (const [x, z] of path) await T.walk(r, x, z + i * 0.4, 4.6); })().catch(() => {}));
      await T.walk(dana, 6, 3, 4.4); await T.walk(dana, 6, -2, 4.4);
    });
    await T.beat(1, async () => {
      T.anim(small, 'sad'); T.say(small, 'אאוץ׳! 😢', 2);
      await T.walk(dana, 4.6, -2.8, 3);
      T.say(dana, 'בוא, אני אעזור לך 🩹', 2.4); await T.wait(2);
      T.walk(small, 1, -5, 1.6); await T.walk(dana, 1.6, -5, 1.6);
    });
    await T.beat(2, async () => {
      await T.walk(dana, -6, -4, 4.6); await T.walk(dana, -6, 3.6, 4.6);
      for (const c of crowd) T.anim(c, 'cheer');
      T.cam([-6, 2.4, 9], [-6, 1.2, 4]);
      T.say(crowd[1], 'המדליה של הלב הטוב! 🏅', 2.8); T.anim(dana, 'cheer');
    });
  },

  // בית לציפורים
  async birdhouse(T) {
    const tree = T.add(PROPS.tree()); tree.position.set(3, 0, -4);
    const sasha = T.actor('סשה', { ...SASHA, x: -1, z: 1 });
    const gp = T.actor('סבא', { ...GRANDPA, x: 1, z: 1.2, facing: Math.PI });
    const house = T.add(NP.birdhouse()); house.position.set(0, 0.25, 0.2); house.scale.setScalar(0.01);
    T.cam([0, 2, 4], [0, 0.6, 0]);
    await T.beat(0, async () => { T.say(sasha, 'הציפורים קופאות מקור... 🥶', 2.6); await T.wait(2.2); T.say(gp, 'בוא נבנה להן בית! 🔨', 2.4); });
    await T.beat(1, async () => {
      for (let i = 0; i < 12; i++) { house.scale.setScalar(0.08 * (i + 1)); T.anim(i % 2 ? gp : sasha, 'kick'); await T.wait(0.3); }
      T.say(sasha, 'צבעתי בירוק! 💚', 2.2);
    });
    await T.beat(2, async () => {
      house.scale.setScalar(1); house.position.set(2.6, 2.2, -3.6);
      T.cam([1, 2.2, -0.6], [2.6, 2.2, -3.6]);
      await T.wait(1.4);
      const bird = T.add(NP.bird()); bird.position.set(6, 4, -2);
      await T.tween(bird, { x: 2.6, y: 2.3, z: -3.35 }, 2.2);
      bird.visible = false;
      T.say(sasha, 'ברוכה הבאה הביתה 🐦', 2.8);
    });
  },

  // מפת האוצר
  async treasure(T) {
    const avi = T.actor('אבי', { ...AVI, x: -9.5, z: -11.5, facing: -Math.PI / 2 });
    const noa = T.actor('נועה', { ...NOA, x: -3, z: 2 });
    const yaniv = T.actor('יניב', { ...YANIV, x: -2, z: 3 });
    const kiosk = T.add(PROPS.stand('קיוסק', '#2f7de0')); kiosk.position.set(8, 0, -6);
    const tree = T.add(PROPS.tree()); tree.position.set(-6, 0, 4);
    const map = T.add(NP.note()); T.hold(map, avi); map.userData.holdY = 1.2;
    T.cam([-7, 2.4, -8.6], [-9.5, 1.2, -11.5]);
    await T.beat(0, async () => { T.say(avi, 'מפת אוצר?! 🗺️', 2.4); await T.wait(2); T.say(avi, 'החידה הראשונה – ליד הקיוסק!', 2.6); });
    await T.beat(1, async () => {
      T.cam([0, 5, 9], [2, 0, -2]);
      await T.walk(avi, -2.6, 1.2, 3.4);
      T.say(avi, 'בואו! 🕵️', 1.4);
      for (const k of [avi, noa, yaniv]) T.walk(k, 7 + Math.random(), -4.6, 3.6);
      await T.wait(3); T.say(noa, '"איפה שמתנדנדים"... הנדנדה!', 2.6); await T.wait(2.2);
      for (const k of [avi, noa, yaniv]) T.walk(k, -5 + Math.random() * 2, 3, 3.6);
      await T.wait(3.4);
    });
    await T.beat(2, async () => {
      const box = T.add(NP.chest()); box.position.set(-6, -0.3, 3.4);
      T.cam([-4, 2.2, 6.2], [-6, 0.6, 3.4]);
      await T.tween(box, { y: 0 }, 1.2);
      for (const k of [avi, noa, yaniv]) T.anim(k, 'cheer');
      T.say(avi, 'סוכריות! והפתק – מסבא! 🍬💛', 3);
    });
  },

  // ===== סיפורים חדשים – כיתה א' =====
  // בּוּעוֹת סַבּוֹן
  async 'a-bubbles'(T) {
    const shira = T.actor('שִׁירָה', { ...SISTER, height: 1.25, x: 0, z: 0.6, facing: -Math.PI / 2 });
    const dog = T.add(PROPS.dog()); dog.position.set(1.6, 0, -0.4);
    T.cam([0, 1.6, 4], [0, 1, -0.5]);
    const bs = [];
    await T.beat(0, async () => {
      T.say(shira, 'פְפוּוּוּ 💨', 1.6);
      for (let i = 0; i < 8; i++) { const b = T.add(NP.bubble()); b.position.set(0, 1.3, 0.3); bs.push(b); T.tween(b, { x: -1.5 + Math.random() * 3, y: 1.5 + Math.random() * 1.6, z: -0.5 - Math.random() * 1.5 }, 2.4); await T.wait(0.2); }
    });
    await T.beat(1, async () => {
      for (const b of bs) { await T.tween(dog, { x: b.position.x, z: b.position.z + 0.3 }, 0.4); b.visible = false; }
      T.anim(shira, 'cheer'); T.say(shira, 'חַחַחַ! פּוּף! 😂', 2.4);
    });
  },

  // הַבַּרְוָז בַּבְּרֵכָה
  async 'a-duck'(T) {
    const pond = T.add(PROPS.puddle()); pond.scale.setScalar(2.2); pond.position.set(0, 0.04, -1.5);
    const duck = T.add(NP.duck()); duck.position.set(-1.2, 0.08, -1.6);
    const yoni = T.actor('יוֹנִי', { ...KID_SMALL, height: 1.25, x: 0, z: 1.2, facing: -Math.PI / 2 });
    T.cam([0, 2, 4], [0, 0.4, -1]);
    await T.beat(0, async () => { await T.tween(duck, { x: 1.2 }, 2.4); await T.tween(duck, { x: 0, z: -0.8 }, 1.6); });
    await T.beat(1, async () => {
      T.anim(yoni, 'lob'); T.say(yoni, 'קַח, בַּרְוָז 🍞', 2);
      await T.wait(1.4);
      const lbl = T.add(PROPS.sign('גָּא גָּא!', '#fff8dc', '#2a2430', 0.9, 0.4)); lbl.position.set(0, 0.8, -0.8);
      T.anim(yoni, 'cheer');
    });
  },

  // הַגֶּזֶר הַגָּדוֹל
  async 'a-carrot'(T) {
    T.add(PROPS.garden(0, -1.4));
    const gp = T.actor('סָבָא', { ...GRANDPA, x: -1.4, z: 0.4, facing: -1.2 });
    const noa = T.actor('נוֹעָה', { ...NOA, height: 1.25, x: 0.6, z: 0.5, facing: -1.8 });
    const car = T.add(NP.carrot(3)); car.position.set(0.4, -0.9, -0.4);
    T.cam([0, 1.8, 4], [0, 0.4, -0.6]);
    await T.beat(0, async () => { T.say(noa, 'שׁוֹתְלִים! 🌱', 1.8); await T.wait(1.6); T.say(gp, 'וּמַשְׁקִים כָּל יוֹם 💧', 2.2); });
    await T.beat(1, async () => {
      T.anim(noa, 'lob'); T.say(noa, 'אוּפְּסָה... 💪', 1.4); await T.wait(1.2);
      await T.tween(car, { y: 0.1 }, 1.4);
      T.anim(noa, 'cheer'); T.say(gp, 'נָכִין מָרָק! 🥕', 2.4);
    });
  },

  // פִּיצָה בְּיַחַד
  async 'a-pizza'(T) {
    const tbl = T.add(PROPS.table(1.4, 0.8)); tbl.position.set(0, 0, -0.4);
    const oven = T.add(NP.oven()); oven.position.set(2.2, 0, -1);
    const dad = T.actor('אַבָּא', { ...MAN, x: -1, z: 0.6, facing: -1.2 });
    const tamar = T.actor('תָּמָר', { ...SISTER, height: 1.2, x: 0.6, z: 0.6, facing: -1.9 });
    const pz = T.add(NP.pizza()); pz.position.set(0, 0.76, -0.4);
    T.cam([0, 1.9, 3.4], [0.4, 0.8, -0.4]);
    await T.beat(0, async () => { T.say(tamar, 'עַגְבָנִיּוֹת וּגְבִינָה! 🍅🧀', 2.6); });
    await T.beat(1, async () => {
      await T.tween(pz, { x: 2.2, y: 0.4, z: -0.6 }, 1); pz.visible = false; await T.wait(1.6);
      pz.visible = true; await T.tween(pz, { x: 0, y: 0.76, z: -0.4 }, 1);
      T.say(dad, 'בְּתֵאָבוֹן! 😋', 2.4); T.anim(tamar, 'cheer');
    });
  },

  // הַתֹּף שֶׁל נָדָב
  async 'a-drum'(T) {
    const nadav = T.actor('נָדָב', { ...KID_SMALL, height: 1.25, x: 0, z: 0.6, facing: -Math.PI / 2 });
    const sis = T.actor('אֲחוֹתוֹ', { ...SISTER, height: 1.0, x: -1.8, z: -0.6, facing: 0 });
    const mom = T.actor('אִמָּא', { ...MOM, x: 2, z: -1, facing: Math.PI });
    const d = T.add(NP.drum()); d.position.set(0, 0, 0.1);
    T.cam([0, 1.7, 4], [0, 0.6, -0.2]);
    await T.beat(0, async () => { for (let i = 0; i < 3; i++) { T.anim(nadav, 'kick'); T.say(nadav, 'בּוּם! 🥁', 0.6); await T.wait(0.7); } });
    await T.beat(1, async () => {
      T.say(sis, 'אוּאָה... 😫', 1.6); await T.wait(1.4);
      T.say(mom, 'שֶׁקֶט! 🤫', 1.8); await T.wait(1.6);
      T.say(nadav, 'בּוּם... בּוּם... 🤫', 2.4);
    });
  },

  // הַמִּטְרִיָּה
  async 'a-umbrella'(T) {
    T.rain(true);
    const michal = T.actor('מִיכַל', { ...SISTER, height: 1.25, x: -3, z: 0.6, facing: 0 });
    const friend = T.actor('חָבֵר', { ...KID_SMALL, height: 1.25, x: 2, z: 0.4, facing: Math.PI });
    const um = T.add(NP.umbrella('#e53935')); T.hold(um, michal); um.userData.holdY = 1.7;
    T.cam([0, 1.8, 5], [0, 1, 0]);
    await T.beat(0, async () => { T.say(michal, 'יֵשׁ לִי מִטְרִיָּה ☂️', 2.2); });
    await T.beat(1, async () => {
      T.anim(friend, 'sad'); await T.walk(michal, 1.2, 0.5, 1.6);
      T.say(michal, 'בּוֹא, יֵשׁ מָקוֹם! 😊', 2.4); await T.wait(1.6);
      um.userData.holdY = 1.75; T.anim(friend, 'cheer');
    });
  },

  // הָרַכֶּבֶת שֶׁל סָבָא
  async 'a-train'(T) {
    const track = T.add(NP.track()); track.position.set(0, 0, -0.6);
    const tr = T.add(NP.train()); tr.position.set(1.1, 0, -0.6);
    const gp = T.actor('סָבָא', { ...GRANDPA, x: -1.8, z: 0.6, facing: -0.8 });
    const ori = T.actor('אוֹרִי', { ...KID_SMALL, height: 1.2, x: 1.6, z: 0.8, facing: -2.2 });
    T.cam([0, 2.4, 3.6], [0, 0.2, -0.6]);
    await T.beat(0, async () => { for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; tr.position.set(Math.cos(a) * 1.1, 0, -0.6 + Math.sin(a) * 1.1); tr.rotation.y = -a - Math.PI / 2; await T.wait(0.08); } });
    await T.beat(1, async () => {
      T.say(ori, 'טוּ טוּ! 🚂', 1.8); await T.wait(1.4);
      for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; tr.position.set(Math.cos(a) * 1.1, 0, -0.6 + Math.sin(a) * 1.1); tr.rotation.y = -a - Math.PI / 2; await T.wait(0.06); }
      T.say(gp, 'פַּעַם זֶה הָיָה שֶׁלִּי 😊', 2.6);
    });
  },

  // כְּלַבְלַב חָדָשׁ
  async 'a-puppy'(T) {
    const dana = T.actor('דָּנָה', { ...DANA, height: 1.25, x: 0, z: 0.8, facing: -Math.PI / 2 });
    const pup = T.add(PROPS.dog('#8a5a2b', '#1e88e5')); pup.scale.setScalar(0.7); pup.position.set(3, 0, -0.6);
    T.cam([0, 1.6, 3.8], [0.4, 0.5, -0.2]);
    await T.beat(0, async () => { await T.tween(pup, { x: 0.3, z: -0.2 }, 1.6); T.anim(dana, 'cheer'); T.say(dana, 'כְּלַבְלַב! 🐶', 2); });
    await T.beat(1, async () => {
      T.say(dana, 'קוֹרְאִים לְךָ שׁוֹקוֹ 🍫', 2.4); await T.wait(2);
      for (let i = 0; i < 3; i++) { await T.tween(pup, { y: 0.15 }, 0.15); await T.tween(pup, { y: 0 }, 0.15); }
      T.anim(dana, 'cheer'); T.say(dana, 'חַחַ, זֶה מְדַגְדֵּג! 😂', 2.4);
    });
  },

  // בָּלוֹן אָדֹם
  async 'a-balloon'(T) {
    const st = T.add(PROPS.stand('יָרִיד 🎪', '#e53935')); st.position.set(0, 0, -3);
    const ido = T.actor('עִדּוֹ', { ...KID_SMALL, height: 1.2, x: -0.6, z: 0.4, facing: -Math.PI / 2 });
    const dad = T.actor('אַבָּא', { ...MAN, x: 0.8, z: 0.2, facing: -2.2 });
    const b = T.add(NP.balloon('#e53935')); T.hold(b, ido); b.userData.holdY = 2.0;
    T.cam([0, 1.8, 4.4], [0, 1.4, -0.6]);
    await T.beat(0, async () => { T.anim(ido, 'cheer'); T.say(ido, 'בָּלוֹן! 🎈', 1.8); });
    await T.beat(1, async () => {
      T.hold(b, null); await T.tween(b, { y: 7, x: 2 }, 3);
      T.say(ido, 'שָׁלוֹם, בָּלוֹן! 👋', 2.4); T.anim(ido, 'lob');
    });
  },

  // סֵפֶר מֵהַסִּפְרִיָּה
  async 'a-book'(T) {
    const ella = T.actor('אֵלָה', { ...SISTER, height: 1.15, x: 0, z: 0.6, facing: -Math.PI / 2 });
    const mom = T.actor('אִמָּא', { ...MOM, x: 1.2, z: 0.6, facing: Math.PI });
    const bk = T.add(NP.book('#1e88e5')); T.hold(bk, ella); bk.userData.holdY = 0.9;
    T.cam([0, 1.6, 3.6], [0.4, 0.9, 0]);
    await T.beat(0, async () => { T.anim(ella, 'cheer'); T.say(ella, 'סֵפֶר עַל דֻּבִּים! 🧸', 2.4); });
    await T.beat(1, async () => {
      T.night(true); T.lampAt(0.6, 1.6, 1.2);
      T.face(ella, 1.2, 0.6); T.say(mom, 'הָיֹה הָיָה דֻּב... 📖', 2.4); await T.wait(2);
      T.say(ella, 'עוֹד פַּעַם! 😊', 1.6); await T.wait(1.6);
      T.anim(ella, 'sad'); T.say(ella, '😴 זzz...', 2.6);
    });
  },
};
