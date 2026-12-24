// Every piece of furniture and decor, drawn in code. Units are metres; y=0 is the base,
// +z is the front. Wall pieces have their back at z=0 and are centred on y=0.
window.Models = (() => {
const T = THREE, PI = Math.PI;
T.ColorManagement.legacyMode = false; T.ColorManagement.enabled = true;
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + rnd() * (b - a);

if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); }; // Safari before 16
/* ---------- textures ---------- */
const cache = {};
function canvasTex(key, w, h, draw, rx = 1, ry = 1, srgb = true) {
  const k = key + rx + '_' + ry; if (cache[k]) return cache[k];
  const c = document.createElement('canvas'); c.width = w; c.height = h; seed = 7; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (srgb) t.encoding = T.sRGBEncoding; return cache[k] = t;
}
const speck = (g, w, h, n, lo, hi, s, a) => { for (let i = 0; i < n; i++) { const v = R(lo, hi) | 0; g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(rnd() * w, rnd() * h, R(.5, s), R(.5, s)); } };
const tex = {
  suede: r => canvasTex('suede', 256, 256, (g, w, h) => { g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const v = rnd() > .5 ? 255 : 150, x = rnd() * w, y = rnd() * h, q = R(20, 60), gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, `rgba(${v},${v},${v},.22)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(0, 0, w, h); } speck(g, w, h, 9000, 120, 255, 1.6, .16); }, r, r),
  weave: r => canvasTex('weave', 128, 128, (g, w, h) => { g.fillStyle = '#eee'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = ((x + y) / 4 % 2 ? 205 : 245) + R(-12, 10) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 3.4, 3.4); } }, r, r),
  wood: (r, q) => canvasTex('wood', 512, 256, (g, w, h) => { g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 130; i++) { const y = rnd() * h, v = R(120, 225) | 0; g.strokeStyle = `rgba(${v},${v},${v},.4)`; g.lineWidth = R(.5, 2.6); g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x / 90 + i) * 3); g.stroke(); } }, r || 1, q || 1),
  carpet: () => canvasTex('carpet', 512, 512, (g, w, h) => { g.fillStyle = '#6a5a4c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60000; i++) { const v = R(-34, 34); g.fillStyle = `rgba(${106 + v | 0},${90 + v | 0},${76 + v | 0},.75)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } }, 5, 6),
  brick: (rx, ry, bump) => canvasTex(bump ? 'brickb' : 'brick', 1024, 512, (g, w, h) => {
    g.fillStyle = bump ? '#555' : '#bdbab5'; g.fillRect(0, 0, w, h);
    const bw = 128, bh = 42.667;
    for (let r = 0; r < 12; r++) for (let c = -1; c < 9; c++) {
      const x = c * bw + (r % 2 ? 64 : 0) + 3, y = r * bh + 3, v = bump ? R(195, 235) : R(224, 246), k = (c + 8) % 8; void k;
      g.fillStyle = `rgb(${v | 0},${v - (bump ? 0 : 2) | 0},${v - (bump ? 0 : 6) | 0})`;
      g.beginPath(); g.roundRect(x + R(-1, 1), y + R(-1, 1), bw - 7, bh - 7, 4); g.fill();
      if (!bump) for (let i = 0; i < 7; i++) if (rnd() > .55) { g.fillStyle = `rgba(110,100,95,${R(.06, .3)})`; g.fillRect(x + rnd() * (bw - 20), y + rnd() * (bh - 12), R(2, 14), R(1, 4)); }
    }
    speck(g, w, h, 6000, 130, 255, 2.5, .14);
  }, rx, ry, !bump),
  rug: () => canvasTex('rug', 1024, 1400, (g, w, h) => {
    g.fillStyle = '#c3c2bf'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5200; i++) { // worn damask: clustered grey flecks
      const cx = rnd() * w, cy = rnd() * h, m = Math.sin(cx / 74) * Math.sin(cy / 74) + Math.sin((cx + cy) / 170) * .6; if (m < R(-.6, .7)) continue;
      const v = R(104, 160) | 0; g.fillStyle = `rgba(${v},${v + 1},${v + 5},.62)`;
      for (let j = 0; j < 9; j++) { g.beginPath(); g.ellipse(cx + R(-17, 17), cy + R(-17, 17), R(1.5, 7), R(1, 4), rnd() * 3, 0, 7); g.fill(); }
    }
    speck(g, w, h, 40000, 150, 250, 2.2, .22);
  }),
  poster: () => canvasTex('poster', 512, 780, (g, w, h) => {
    g.fillStyle = '#0d0e11'; g.fillRect(0, 0, w, h);
    const nx = 7, ny = 10;
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const cx = 40 + x * 72, cy = 48 + y * 76, r = R(19, 27), v = R(165, 240) | 0; g.save(); g.translate(cx, cy);
      g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); const s = rnd();
      if (s < .55) g.ellipse(0, 0, r, r * R(.7, 1), 0, 0, 7); else if (s < .75) g.roundRect(-r, -r * .7, r * 2, r * 1.4, 5); else { g.moveTo(0, -r); g.lineTo(r, r * .8); g.lineTo(-r, r * .8); }
      g.fill(); g.strokeStyle = 'rgba(20,20,24,.5)'; for (let i = 1; i < 4; i++) { g.beginPath(); g.ellipse(0, 0, r * i / 5, r * i / 6, 0, 0, 7); g.stroke(); } g.restore();
    }
  }),
  print: () => canvasTex('print', 640, 480, (g, w, h) => { // stand-in for the family photo: just a porch
    g.fillStyle = '#f0ede6'; g.fillRect(0, 0, w, h); g.fillStyle = '#8d8d8d'; g.fillRect(70, 60, 500, 360);
    g.fillStyle = '#c9c9c9'; for (let y = 60; y < 330; y += 16) g.fillRect(70, y, 500, 12);
    g.fillStyle = '#4a4a4a'; g.fillRect(290, 120, 90, 210); g.fillRect(120, 130, 90, 120); g.fillRect(450, 130, 80, 120); g.fillStyle = '#e8e8e8'; g.fillRect(105, 60, 16, 280); g.fillRect(410, 60, 16, 280);
    g.fillStyle = '#6a6a6a'; g.fillRect(70, 330, 500, 90); g.fillStyle = '#3d3d3d'; for (let i = 0; i < 160; i++) { g.beginPath(); g.arc(R(70, 230), R(330, 420), R(4, 13), 0, 7); g.fill(); g.beginPath(); g.arc(R(460, 566), R(330, 415), R(4, 13), 0, 7); g.fill(); }
  }),
  outside: () => canvasTex('outside', 512, 512, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, 300); s.addColorStop(0, '#cfe4f7'); s.addColorStop(1, '#f6f8f6'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e9e6df'; g.fillRect(250, 190, 210, 110); g.fillStyle = '#7b7f88'; g.beginPath(); g.moveTo(235, 195); g.lineTo(355, 130); g.lineTo(475, 195); g.fill(); g.fillStyle = '#2f4a3c'; g.fillRect(340, 240, 28, 60); g.fillStyle = '#93a7b8'; g.fillRect(275, 225, 34, 34); g.fillRect(400, 225, 34, 34);
    for (let i = 0; i < 420; i++) { g.fillStyle = `hsla(${R(36, 58)},60%,${R(45, 66)}%,.6)`; g.beginPath(); g.arc(110 + R(-95, 95) * R(.3, 1), 130 + R(-90, 90) * R(.3, 1), R(4, 12), 0, 7); g.fill(); }
    g.fillStyle = '#6d5a49'; g.fillRect(103, 180, 13, 120); g.fillStyle = '#8fa36e'; g.fillRect(0, 298, w, 70); g.fillStyle = '#9a9da2'; g.fillRect(0, 350, w, 60); g.fillStyle = '#93a874'; g.fillRect(0, 408, w, 104);
  }),
  art: c => canvasTex('art' + c, 400, 500, (g, w, h) => {
    const k = new T.Color(c), css = (l, a = 1) => { const q = { h: 0, s: 0, l: 0 }; k.getHSL(q); return `hsla(${q.h * 360},${q.s * 100}%,${Math.min(94, Math.max(8, q.l * 100 + l))}%,${a})`; };
    g.fillStyle = '#f4f0e9'; g.fillRect(0, 0, w, h); g.fillStyle = css(22); g.beginPath(); g.arc(265, 165, 82, 0, 7); g.fill(); g.fillStyle = css(0); g.beginPath(); g.moveTo(0, 330); g.bezierCurveTo(110, 210, 210, 380, 400, 260); g.lineTo(400, 500); g.lineTo(0, 500); g.fill(); g.fillStyle = css(-16); g.beginPath(); g.moveTo(0, 430); g.bezierCurveTo(150, 330, 260, 470, 400, 385); g.lineTo(400, 500); g.lineTo(0, 500); g.fill();
  }),
  newrug: c => canvasTex('nrug' + c, 700, 900, (g, w, h) => { // traditional rug: borders, a floral field and a medallion
    const q = { h: 0, s: 0, l: 0 }; new T.Color(c).getHSL(q); const L = q.l < .55, ink = a => L ? `rgba(226,228,226,${a})` : `rgba(70,66,64,${a})`; g.fillStyle = c; g.fillRect(0, 0, w, h);
    const flower = (x, y, s, n = 8, a = .62) => { g.save(); g.translate(x, y); g.strokeStyle = ink(a); g.lineWidth = Math.max(1.3, s * .07); for (let i = 0; i < n; i++) { g.rotate(PI * 2 / n); g.beginPath(); g.ellipse(0, -s * .62, s * .2, s * .36, 0, 0, 7); g.stroke(); } g.beginPath(); g.arc(0, 0, s * .2, 0, 7); g.stroke(); g.restore(); };
    const curl = (x, y, s, f) => { g.strokeStyle = ink(.5); g.lineWidth = 2; g.beginPath(); g.moveTo(x - s, y); g.bezierCurveTo(x - s * .4, y - s * f, x + s * .4, y + s * f, x + s, y); g.stroke(); for (const t of [-.5, .5]) { g.beginPath(); g.arc(x + s * t, y - s * .28 * f * Math.sign(t) * -1, s * .17, 0, 5); g.stroke(); } };
    const ring = (d, lw, a) => { g.strokeStyle = ink(a); g.lineWidth = lw; g.strokeRect(d, d, w - d * 2, h - d * 2); }; for (const [d, lw, a] of [[12, 4, .55], [22, 1.5, .5], [92, 1.5, .5], [100, 4, .6], [126, 3, .5], [134, 1.3, .5]]) ring(d, lw, a);
    const walk = (d, step, f) => { const nx = Math.round((w - 2 * d) / step), ny = Math.round((h - 2 * d) / step); for (let i = 0; i <= nx; i++) for (const y of [d, h - d]) f(d + i * (w - 2 * d) / nx, y, i, 0); for (let i = 1; i < ny; i++) for (const x of [d, w - d]) f(x, d + i * (h - 2 * d) / ny, i, 1); };
    walk(57, 58, (x, y, i, v) => { if (i % 2) { g.save(); g.translate(x, y); if (v) g.rotate(PI / 2); curl(0, 0, 25, 1); g.restore(); } else flower(x, y, 25); }); walk(113, 19, (x, y) => { g.fillStyle = ink(.5); g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 6, y); g.lineTo(x, y + 6); g.lineTo(x - 6, y); g.fill(); });
    for (let y = 182, j = 0; y < h - 150; y += 60, j++) for (let x = 180 + (j % 2) * 34; x < w - 150; x += 68) { if (Math.hypot((x - w / 2) / 1, (y - h / 2) / 1.25) < 165) continue; (j + Math.round(x / 68)) % 2 ? flower(x, y, 19, 6, .42) : curl(x, y, 21, j % 2 ? 1 : -1); }
    g.save(); g.translate(w / 2, h / 2); for (const [r1, n, lw] of [[158, 16, 3], [142, 16, 1.4], [92, 12, 2.4], [54, 8, 2]]) { g.strokeStyle = ink(.62); g.lineWidth = lw; g.beginPath(); for (let i = 0; i <= 160; i++) { const t = i / 160 * PI * 2, z = r1 * (1 + .07 * Math.cos(t * n)); g.lineTo(Math.cos(t) * z, Math.sin(t) * z * 1.22); } g.stroke(); } g.restore(); for (let i = 0; i < 12; i++) flower(w / 2 + Math.cos(i * PI / 6) * 117, h / 2 + Math.sin(i * PI / 6) * 142, 19, 7); for (let i = 0; i < 8; i++) flower(w / 2 + Math.cos(i * PI / 4) * 72, h / 2 + Math.sin(i * PI / 4) * 88, 13, 6); flower(w / 2, h / 2, 40, 12, .7);
    for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, s = R(8, 44), gr = g.createRadialGradient(x, y, 0, x, y, s); gr.addColorStop(0, c + '66'); gr.addColorStop(1, c + '00'); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); } speck(g, w, h, 30000, L ? 0 : 60, L ? 170 : 255, 2, .13);
  })
};
/* ---------- materials and shapes ---------- */
const mats = {};
function M(color, o = {}) {
  const k = color + JSON.stringify(o, (a, b) => b && b.isTexture ? b.uuid : b); if (mats[k]) return mats[k];
  return mats[k] = new T.MeshStandardMaterial({ color, roughness: .85, metalness: 0, ...o });
}
const wood = (c, r) => M(c, { map: tex.wood(r), roughness: .6 }), metal = (c = '#26262a') => M(c, { roughness: .42, metalness: .55 });
const cloth = (c, r = 3) => M(c, { map: tex.weave(r), roughness: .96 }), suede = (c, r = 1) => M(c, { map: tex.suede(r), roughness: .8 });
function add(g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; }
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const cyl = (r1, r2, h, s = 28, open = false) => new T.CylinderGeometry(r1, r2, h, s, 1, open);
const lathe = (pts, s = 36) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), s);
function rbox(w, h, d, r = .03, seg = 4) {
  r = Math.min(r, w / 2 - .0001, h / 2 - .0001, d / 2 - .0001); const n = seg * 2 + 1, g = new T.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, q = g.attributes.normal, hs = .5 / n, v = new T.Vector3(), o = new T.Vector3();
  for (let i = 0; i < p.count; i++) { o.fromBufferAttribute(p, i); v.set(o.x - Math.sign(o.x) * hs, o.y - Math.sign(o.y) * hs, o.z - Math.sign(o.z) * hs).normalize(); q.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, (w / 2 - r) * Math.sign(o.x) + v.x * r, (h / 2 - r) * Math.sign(o.y) + v.y * r, (d / 2 - r) * Math.sign(o.z) + v.z * r); }
  return g;
}
function cushion(w, h, d) { // plump pillow with pinched corners
  const n = 18, g = new T.SphereGeometry(1, n * 2, n), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const m = Math.max(Math.abs(x), Math.abs(y), 1e-4), l = Math.hypot(x, y), k = l / m; x *= k; y *= k; const e = (1 - Math.abs(x) ** 5) * (1 - Math.abs(y) ** 5), pin = 1 - .07 * (1 - (x * y) ** 2); p.setXYZ(i, x * pin * w / 2, y * pin * h / 2, Math.sign(z) * Math.sqrt(Math.abs(z)) * Math.max(e, .08) * d / 2); uv.setXY(i, x / 2 + .5, y / 2 + .5); }
  g.computeVertexNormals(); return g;
}
const tube = (pts, r, seg = 24) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), seg, r, 7);
const glow = (c = '#fff1d8') => { const m = M(c, { roughness: .9, side: T.DoubleSide, emissive: '#ffd9a0', emissiveIntensity: 0, name: 'glow' }); return m; };
const bulb = (g, x, y, z, p = 1) => { const o = new T.Object3D(); o.position.set(x, y, z); o.userData.lamp = p; g.add(o); };
/* ---------- plants ---------- */
const leafGeo = (() => { const g = new T.PlaneGeometry(1, 1, 4, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .5, x = p.getX(i) * 2, wd = Math.sin(PI * Math.min(1, v * .92 + .08)) ** .75 * (1 - v * .35); p.setXYZ(i, x * wd * .42, v, -(v * v) * .22 + Math.abs(x) * wd * .1); } g.computeVertexNormals(); return g; })();
function leaves(g, list, colors) {
  colors.forEach((c, k) => { const l = list.filter((_, i) => i % colors.length === k); if (!l.length) return; const m = new T.InstancedMesh(leafGeo, M(c, { side: T.DoubleSide, roughness: .55 }), l.length), o = new T.Object3D(); l.forEach((a, i) => { o.position.set(a[0], a[1], a[2]); o.rotation.set(a[3], a[4], a[5], 'YXZ'); o.scale.setScalar(a[6]); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = true; m.receiveShadow = true; g.add(m); });
}
const greens = ['#3f6b3f', '#2f5636', '#5b8450'];
function vine(g, x, y, z, n, len, cols = greens) { // trailing pothos
  const l = []; for (let i = 0; i < 46; i++) l.push([x + R(-.13, .13), y + R(-.02, .16), z + R(-.05, .12), R(.4, 1.9), R(-2, 2), R(-.6, .6), R(.07, .12)]);
  for (let s = 0; s < n; s++) { let px = x + R(-.12, .12), pz = z + R(.02, .12), L = len * R(.45, 1), pts = []; for (let t = 0; t <= 1.001; t += .1) { pts.push([px, y - L * t + .05 * Math.sin(t * 3), pz]); px += R(-.02, .02); if (t > 0) for (let q = 0; q < 2; q++) l.push([px, y - L * t, pz, R(1.9, 2.8), R(-1.1, 1.1), R(-.5, .5), R(.06, .105)]); } add(g, tube(pts, .0025, 12), M('#55733f')); }
  leaves(g, l, cols);
}
function bush(g, y, h, r, n, long, cols = greens) { const l = []; for (let i = 0; i < n; i++) { const a = i * 2.4, t = i / n, R0 = r * .12; l.push([Math.sin(a) * R0, y + h * .1 * t, Math.cos(a) * R0, .12 + (1 - t) * R(.55, 1.05), a, R(-.1, .1), h * R(.7, 1) * (long ? 1 : .8)]); } leaves(g, l, cols); }
const pot = (g, r, h, c) => { add(g, lathe([[0, 0], [r * .72, 0], [r * .8, h * .1], [r, h], [r * .92, h], [r * .88, h * .88], [0, h * .88]]), M(c, { roughness: .6, side: T.DoubleSide })); add(g, cyl(r * .88, r * .88, .01), M('#3b2d23'), 0, h * .9, 0); };
/* ---------- the room's own furniture ---------- */
const B = {
  recliner(g, p) {
    const { w, d, h } = p, S = suede(p.color, 1), S2 = suede(new T.Color(p.color).multiplyScalar(.72).getStyle(), 1), st = M('#8a8d92'), aw = .24, iw = (w - aw * 2) / 3;
    add(g, rbox(w - .1, .3, d - .16, .04), S2, 0, .2, -.02); add(g, rbox(w - .12, h * .72, .16, .06), S2, 0, h * .42, -d / 2 + .13, -.08);
    for (let i = -1; i < 2; i++) {
      const x = i * iw;
      add(g, rbox(iw - .012, .2, d * .62, .075, 5), S, x, .41, .1); add(g, rbox(iw - .014, .3, .1, .045), S, x, .19, d / 2 - .1);
      add(g, rbox(iw - .012, .4, .24, .09, 5), S, x, .67, -d / 2 + .27, -.2); add(g, rbox(iw - .012, .25, .27, .115, 6), S, x, h - .115, -d / 2 + .19, -.14);
      for (const s of [-1, 1]) add(g, box(.004, .004, d * .5), st, x + s * iw * .33, .511, .1), add(g, box(.004, .24, .004), st, x + s * iw * .33, .19, d / 2 - .049);
    }
    for (const s of [-1, 1]) {
      add(g, rbox(aw - .03, .5, d - .08, .06), S2, s * (w / 2 - aw / 2), .28, .02); add(g, rbox(aw + .03, .17, d * .72, .082, 5), S, s * (w / 2 - aw / 2), .58, .07);
      add(g, rbox(aw * .7, h * .5, .24, .08), S2, s * (w / 2 - aw / 2 - .01), h * .66, -d / 2 + .2, -.16); add(g, box(.012, .05, .1), M('#141416'), s * (w / 2 - .008), .36, .22);
    }
  },
  oldrug(g, p) { add(g, box(p.w, .012, p.d), M(p.color, { map: tex.rug(), roughness: 1 }), 0, .008, 0); },
  tvstand(g, p) {
    const { w, d, h } = p, W = wood(p.color, 1), K = M('#26272a', { roughness: .6 });
    add(g, rbox(w, .045, d, .008), W, 0, h - .022, 0); add(g, box(w - .12, .025, d - .06), W, 0, .1, 0); add(g, box(w - .12, .025, d - .06), W, 0, h * .42, 0); add(g, box(w - .12, .17, d - .08), K, 0, h - .13, 0);
    for (const s of [-1, 1]) { add(g, box(w / 2 - .11, .14, .015), W, s * (w / 4 - .025), h - .13, d / 2 - .035); add(g, box(.1, .015, .02), K, s * (w / 4), h - .13, d / 2 - .02); for (const z of [-1, 1]) add(g, box(.06, h - .04, .06), K, s * (w / 2 - .04), (h - .04) / 2, z * (d / 2 - .04)); const L = Math.hypot(d - .1, h - .15), a = Math.atan2(h - .15, d - .1); for (const q of [-1, 1]) add(g, box(.02, .035, L), K, s * (w / 2 - .035), h / 2 - .02, 0, q * a); }
    for (const [x, y] of [[-.45, .1], [.42, .1], [-.42, h * .42]]) add(g, rbox(.34, .14, .26, .02), M('#e9e8e4'), x, y + .085, .02);
  },
  tv(g, p) { const { w, h } = p; add(g, rbox(w, h - .06, .035, .01), M('#0b0c0f', { roughness: .16, metalness: .3 }), 0, h / 2 + .04, -.03); add(g, box(.05, .1, .05), metal(), 0, .05, -.05); add(g, rbox(.42, .018, .24, .008), metal(), 0, .01, -.03); add(g, rbox(w * .72, .055, .085, .02), M('#1d1e22'), 0, .03, .15); },
  bookcase(g, p) {
    const { w, d, h } = p, K = M(p.color, { roughness: .5 });
    for (const s of [-1, 1]) add(g, box(.02, h, d), K, s * (w / 2 - .01), h / 2, 0); add(g, box(w, h, .01), K, 0, h / 2, -d / 2 + .006); for (const y of [.06, h * .37, h * .68, h - .01]) add(g, box(w, .022, d), K, 0, y, 0);
    const bk = M('#1e1f22', { map: tex.weave(3) }), bs = (x, y, c) => { add(g, rbox(w * .4, h * .15, d * .8, .02), c, x, y + h * .085, .01); };
    bs(-.18, h * .68, bk); bs(.17, h * .37, bk); bs(-.18, .06, bk); bs(.17, .06, M('#f2f1ee', { map: tex.weave(3) }));
    const cols = ['#d8a93c', '#4d8a8a', '#c9574f', '#e8e3d8', '#6a6fa8', '#d98ba0', '#87a96b']; for (let i = 0; i < 7; i++) add(g, box(.022, R(.17, .23), .15), M(cols[i]), -.33 + i * .034, h * .38 + .11, 0, 0, 0, R(-.04, .04));
    add(g, cyl(.1, .1, .02), M('#e9a9b4'), .15, h * .68 + .06, 0); for (const a of [0, 1.6, 3.1, 4.7]) add(g, cyl(.012, .012, .1), M('#f0bcc4'), .15 + Math.cos(a) * .07, h * .68 + .12, Math.sin(a) * .07);
    for (let i = 0; i < 4; i++) add(g, box(.24, .022, .18), M(['#ddd', '#55585f', '#e9e4da', '#9fa6b2'][i]), -.2, h + .012 + i * .023, 0, 0, R(-.15, .15));
  },
  sidetable(g, p) { const { w, d, h } = p, W = wood(p.color, 1); for (let i = 0; i < 5; i++) add(g, box(w, .018, d / 5 - .008), W, 0, h - .01, -d / 2 + d / 10 + i * d / 5); for (const z of [-1, 1]) for (const q of [-1, 1]) add(g, box(.035, h * 1.1, .02), W, 0, h * .49, z * (d / 2 - .04) + q * .011, 0, 0, q * .42); add(g, box(w * .8, .02, .03), W, 0, .16, 0); },
  tableplant(g, p) { pot(g, .075, .13, p.color); bush(g, .11, p.h * 1.05, .2, 15, true, ['#2f5d35', '#3e7040']); },
  fan(g, p) {
    const K = metal('#2c2724'), W = wood(p.color, 1); add(g, cyl(.09, .075, .06), K, 0, -.03, 0); add(g, cyl(.03, .03, .1), K, 0, -.09, 0); add(g, lathe([[0, -.3], [.09, -.3], [.13, -.26], [.145, -.2], [.12, -.14], [.06, -.12], [0, -.12]]), K);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3, q = new T.Group(); q.rotation.y = a; g.add(q); const s = new T.Shape(); s.moveTo(-.05, .2); s.lineTo(.05, .2); s.lineTo(.072, .62); s.quadraticCurveTo(.07, .66, .04, .66); s.lineTo(-.04, .66); s.quadraticCurveTo(-.07, .66, -.072, .62); const e = new T.ExtrudeGeometry(s, { depth: .008, bevelEnabled: false }); add(q, e, W, 0, -.235, 0, PI / 2, 0, 0).rotation.set(PI / 2, .16, 0); add(q, box(.035, .01, .16), K, 0, -.24, .16); }
    for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + .5, m = add(g, lathe([[.026, 0], [.034, -.03], [.045, -.08], [.068, -.12]]), glow('#f7f0e2'), Math.cos(a) * .085, -.32, Math.sin(a) * .085); m.rotation.set(Math.sin(a) * -.5, 0, Math.cos(a) * .5); }
    bulb(g, 0, -.5, 0, 1.5);
  },
  poster(g, p) { add(g, box(p.w, p.h, .012), M('#0d0e11'), 0, 0, .007); add(g, new T.PlaneGeometry(p.w - .01, p.h - .01), M('#ffffff', { map: tex.poster(), roughness: .22 }), 0, 0, .0145); },
  wallplants(g) {
    const S = M('#efece6'), gl = M('#cfe0dc', { transparent: true, opacity: .45, roughness: .1 });
    for (const x of [-.36, .4]) { add(g, box(.36, .05, .13), S, x, -.12, .065); }
    for (const x of [-.86, .88]) { add(g, box(.24, .16, .13), S, x, .1, .07); vine(g, x, .2, .08, 6, x < 0 ? .72 : .66, x < 0 ? greens : ['#4a7447', '#7f9f7a', '#36603b']); }
    const stem = (x, h, lean, n) => { add(g, cyl(.026, .03, .19), gl, x, 0, .065); add(g, tube([[x, -.05, .065], [x + lean * .3, h * .5, .09], [x + lean, h, .1]], .004), M('#6c8a4c')); const l = []; for (let i = 0; i < n; i++) { const t = .55 + .45 * i / Math.max(1, n - 1); l.push([x + lean * t, h * t, .1, 1.1 + R(0, .8), (i % 2 ? 1 : -1) * .9, R(-.5, .5), .15]); } leaves(g, l, ['#5f8f4a', '#4a7d44']); };
    stem(-.26, .34, -.06, 3); stem(.5, .4, -.16, 3); stem(.5, .1, -.55, 2); stem(.42, .56, .22, 2); add(g, cyl(.035, .03, .08), M('#6a4b36'), -.44, -.06, .065); leaves(g, [[-.44, 0, .07, .5, -.8, 0, .13], [-.44, 0, .07, .4, .9, 0, .12], [-.44, 0, .07, .9, .1, 0, .1]], ['#3f6b3f']);
  },
  portrait(g, p) { const { w, h } = p; add(g, rbox(w, h, .03, .006), M(p.color, { roughness: .4 }), 0, 0, .016); add(g, new T.PlaneGeometry(w - .1, h - .1), M('#ffffff', { map: tex.print(), roughness: .3 }), 0, 0, .0335); },
  smallframe(g, p) { const { w, h } = p; add(g, rbox(w, h, .03, .006), M(p.color), 0, 0, .016); add(g, new T.PlaneGeometry(w * .75, h * .75), M('#ece8df'), 0, 0, .033); add(g, new T.PlaneGeometry(w * .42, h * .42), M('#80858c'), 0, 0, .034); },
  sheers(g, p) {
    const { w, h } = p, m = M(p.color, { transparent: true, opacity: .8, side: T.DoubleSide, roughness: 1 }), rod = metal('#1e1e22'), rr = add(g, cyl(.012, .012, w), rod, 0, h / 2, .09, 0, 0, PI / 2); void rr;
    for (const s of [-1, 1]) add(g, new T.SphereGeometry(.024, 14, 10), rod, s * w / 2, h / 2, .09);
    for (const [x, cw] of p.panels || [[-w * .4, w * .2], [w * .4, w * .2]]) { const e = new T.PlaneGeometry(cw, h, 60, 6), q = e.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) / cw, v = .5 - q.getY(i) / h; q.setZ(i, Math.sin(u * 44) * (.018 + v * .014) + Math.sin(u * 17 + 1) * .012); } e.computeVertexNormals(); add(g, e, m, x, 0, .09); }
  },
  blanketrack(g, p) { const { w, h } = p; add(g, box(w, h, .015), M('#15161a'), 0, 0, .008); const K = metal('#17171a'); for (let i = 0; i < 7; i++) add(g, tube([[-.21 + i * .07, .24, .03], [-.2 + i * .067, .05, .17], [-.17 + i * .057, -.2, .12], [-.15 + i * .05, -.26, .03]], .005), K); for (const y of [.12, -.12]) add(g, tube([[-.22, y, .02], [-.2, y, .15], [.2, y, .15], [.22, y, .02]], .005), K);
    const c = suede(p.color, 1); for (let i = 0; i < 20; i++) add(g, rbox(R(.12, .26), R(.09, .2), R(.09, .15), .045), c, R(-.17, .17), R(-.1, .36), R(.07, .13), R(-.5, .5), R(-.5, .5), R(-1, 1)); for (const x of [-.24, .23]) add(g, rbox(.13, .4, .07, .034), c, x, .08, .12, 0, 0, x); },
  bin(g, p) { const m = M(p.color, { map: tex.weave(5), side: T.DoubleSide, roughness: .5 }); add(g, cyl(p.w / 2, p.w * .38, p.h, 30, true), m, 0, p.h / 2, 0); add(g, new T.TorusGeometry(p.w / 2, .011, 8, 34), m, 0, p.h, 0, PI / 2); add(g, cyl(p.w * .38, p.w * .38, .01), m, 0, .01, 0); },
  chain(g) { const K = metal('#b9bcc2'); add(g, cyl(.05, .035, .03), K, 0, -.015, 0); for (let i = 0; i < 10; i++) add(g, new T.TorusGeometry(.016, .0035, 6, 14), K, 0, -.05 - i * .032, 0, 0, i % 2 ? PI / 2 : 0, 0).scale.y = 1.45; },
  toys(g) { const P = M('#e85f95', { roughness: .5 }), q = (a, b) => add(g, tube([a, a.map((v, i) => (v + b[i]) / 2), b], .009, 4), P);
    for (const s of [-1, 1]) { q([s * .12, .03, .2], [s * .12, .5, -.18]); q([s * .12, .03, -.17], [s * .12, .33, .1]); for (const z of [-.17, .2]) add(g, cyl(.036, .036, .02), M('#f3a6c2'), s * .13, .036, z, 0, 0, PI / 2); } q([-.12, .5, -.18], [.12, .5, -.18]); add(g, rbox(.21, .03, .2, .012), M('#f6bfd1'), 0, .19, -.01, .15); add(g, rbox(.21, .22, .02, .01), M('#f6bfd1'), 0, .3, -.12, -.35); add(g, rbox(.1, .14, .08, .035), M('#f0dfe6'), 0, .27, -.03);  add(g, new T.SphereGeometry(.052, 18, 14), M('#e6bd9c'), 0, .39, -.04);
    add(g, rbox(.24, .09, .17, .04), M('#7f9d98'), -.42, .046, .02, 0, .5); add(g, rbox(.2, .12, .16, .05), M('#8c7dae'), -.38, .07, -.17); add(g, rbox(.26, .08, .2, .035), M('#56657f'), -.6, .04, -.1, 0, .2); },
  yarn(g, p) { add(g, rbox(p.w, .14, p.d, .025), M('#1d1e21', { map: tex.weave(4) }), 0, .07, 0); for (const [x, z, c] of [[-.1, .03, '#b69ab4'], [.09, -.05, '#c3abc2'], [.02, .09, '#e9e3d9'], [-.02, -.09, '#a586a5']]) add(g, new T.SphereGeometry(.082, 20, 14), M(c, { map: tex.weave(4) }), x, .17, z); }
};
/* ---------- new finds, by kind ---------- */
const photoMat = (p, fb, o = {}) => p.photoTex ? M('#ffffff', { map: p.photoTex, roughness: .9, ...o }) : fb;
const legs4 = (g, w, d, h, r, mat, splay = 0) => { for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, cyl(r, r * .75, h, 14), mat, x * (w / 2 - r * 2.4), h / 2, z * (d / 2 - r * 2.4), z * splay, 0, -x * splay); };
const N = {
  coffee(g, p) { const { w, d, h } = p, W = wood(p.color, 1); add(g, rbox(w, .04, d, .015), W, 0, h - .02, 0); add(g, rbox(w - .1, .022, d - .1, .008), W, 0, h * .36, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, box(.045, h - .04, .045), metal(), x * (w / 2 - .05), (h - .04) / 2, z * (d / 2 - .05)); },
  roundtable(g, p) { const { w, d, h } = p, W = wood(p.color, 1), t = add(g, cyl(.5, .485, .04, 56), W, 0, h - .02, 0); t.scale.set(w, 1, d); for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2; add(g, cyl(.014, .014, h - .06, 10), W, Math.cos(a) * w * .36, (h - .04) / 2, Math.sin(a) * d * .36); } const b = add(g, cyl(.4, .4, .025, 48), W, 0, .013, 0); b.scale.set(w, 1, d); },
  endtable(g, p) { const { w, d, h } = p, W = wood(p.color, 1); add(g, rbox(w, .03, d, .01), W, 0, h - .015, 0); add(g, rbox(w * .88, .02, d * .88, .008), W, 0, h * .3, 0); legs4(g, w, d, h - .03, .016, metal()); },
  floorlamp(g, p) { const { w, h } = p, K = metal('#33302c'), r = w / 2, sh = Math.min(.32, h * .2); add(g, cyl(r * .72, r * .76, .025, 36), K, 0, .013, 0); add(g, cyl(.011, .011, h - sh * .6, 12), K, 0, (h - sh * .6) / 2, 0); add(g, cyl(r * .78, r, sh, 40, true), M(p.color, { side: T.DoubleSide, map: tex.weave(5), emissive: '#ffcf8f', emissiveIntensity: 0, name: 'glow' }), 0, h - sh / 2, 0); bulb(g, 0, h - sh / 2, 0, 1); },
  tablelamp(g, p) { const { w, h } = p, r = w / 2, b = h * .56; add(g, lathe([[0, 0], [r * .42, 0], [r * .62, b * .25], [r * .58, b * .55], [r * .2, b * .86], [r * .12, b]]), M(p.color, { roughness: .4 })); add(g, cyl(.008, .008, h * .2, 8), metal('#a98d57'), 0, b + h * .08, 0); add(g, cyl(r * .74, r, h * .4, 40, true), M('#f5eee0', { side: T.DoubleSide, map: tex.weave(5), emissive: '#ffcf8f', emissiveIntensity: 0, name: 'glow' }), 0, h * .8, 0); bulb(g, 0, h * .8, 0, .7); },
  pendant(g, p) { const { w, h } = p, r = w / 2; add(g, cyl(.05, .05, .025), metal(), 0, -.012, 0); add(g, cyl(.004, .004, h * .5, 6), metal(), 0, -h * .25, 0); add(g, lathe([[.03, -h * .48], [r * .5, -h * .56], [r * .92, -h * .78], [r, -h]]), M(p.color, { side: T.DoubleSide, map: tex.weave(6), emissive: '#ffcf8f', emissiveIntensity: 0, name: 'glow' })); bulb(g, 0, -h * .9, 0, 1.2); },
  sconce(g, p) { const { w, h } = p; add(g, rbox(w * .4, h * .55, .02, .008), metal(p.color), 0, 0, .01); add(g, tube([[0, -h * .1, .02], [0, -h * .12, .09], [0, .02, .11]], .008), metal(p.color)); add(g, cyl(w * .32, w * .48, h * .45, 32, true), M('#f5eee0', { side: T.DoubleSide, emissive: '#ffcf8f', emissiveIntensity: 0, name: 'glow' }), 0, h * .22, .11); bulb(g, 0, h * .2, .14, .5); },
  rug(g, p) { const m = add(g, box(p.w, .014, p.d), photoMat(p, M('#ffffff', { map: tex.newrug(p.color), roughness: 1 })), 0, .019, 0); void m; },
  pillow(g, p) { const q = new T.Group(); q.rotation.x = -.32; q.position.set(0, 0, 0); g.add(q); add(q, cushion(p.w, p.h, Math.max(p.d, .1)), photoMat(p, cloth(p.color, 6)), 0, p.h * .48, 0); },
  throw(g, p) { const { w, d, h } = p, c = photoMat(p, cloth(p.color, 5)); for (let i = 0; i < 3; i++) add(g, rbox(w - i * .012, h / 3, d - i * .014, h / 6.1), c, R(-.005, .005), h / 6 + i * h / 3, 0); for (let i = 0; i < 24; i++) add(g, box(.004, .05, .004), c, -w / 2 + .02 + i * (w - .04) / 23, h * .3, d / 2 + .004, .12); },
  art(g, p) { const { w, h } = p; add(g, rbox(w, h, .03, .005), wood(p.photoTex ? '#2a2624' : '#b08d62', 1), 0, 0, .016); add(g, new T.PlaneGeometry(w - .04, h - .04), photoMat(p, M('#ffffff', { map: tex.art(p.color) }), { roughness: .6 }), 0, 0, .0335); },
  mirror(g, p) { const { w, h } = p, e = add(g, cyl(.5, .5, .028, 72), metal(p.color), 0, 0, .015, PI / 2); e.scale.set(w, 1, h); const f = add(g, new T.CircleGeometry(.5, 72), M('#dfe8ee', { roughness: .06, metalness: .35, emissive: '#93a3b3', emissiveIntensity: .25 }), 0, 0, .031); f.scale.set(w - .05, h - .05, 1); },
  curtains(g, p) { const m = cloth(p.color, 4).clone(); m.side = T.DoubleSide; const { w, h } = p; add(g, cyl(.013, .013, w + .1), metal('#2a2826'), 0, h / 2, .1, 0, 0, PI / 2); for (const s of [-1, 1]) { const cw = w * .24, e = new T.PlaneGeometry(cw, h, 70, 4), q = e.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin(q.getX(i) / cw * 50) * .035); e.computeVertexNormals(); add(g, e, m, s * (w / 2 - cw / 2), 0, .1); } },
  plant(g, p) { const r = Math.min(p.w, p.d) * .3, ph = Math.min(.36, p.h * .28); pot(g, r, ph, p.color); const l = [], top = p.h - ph; for (let s = 0; s < 4; s++) { const a = s * 1.7, lx = Math.sin(a) * p.w * .12, lz = Math.cos(a) * p.d * .12, hh = top * R(.72, .95); add(g, tube([[0, ph * .8, 0], [lx * .5, ph + hh * .5, lz * .5], [lx, ph + hh * .85, lz]], .009), M('#6b5136')); for (let i = 0; i < 13; i++) { const t = .3 + .65 * i / 12; l.push([lx * t, ph + hh * .85 * t, lz * t, R(.5, 1.25), i * 2.4 + s, 0, p.w * R(.34, .5)]); } } leaves(g, l, greens); },
  smallplant(g, p) { pot(g, p.w * .3, p.h * .36, p.color); bush(g, p.h * .32, p.h * .78, p.w / 2, 18, false); },
  basket(g, p) { const m = M(p.color, { map: tex.weave(5), side: T.DoubleSide }), a = add(g, lathe([[0, .01], [.4, 0], [.5, .35], [.47, .8], [.45, 1]]), m); a.scale.set(p.w, p.h, p.d); for (const s of [-1, 1]) add(g, new T.TorusGeometry(.05, .009, 8, 18), m, s * p.w * .46, p.h, 0, 0, PI / 2); },
  shelf(g, p) { const { w, d, h } = p, W = wood(p.color, 1), y = -h / 2 + .02; add(g, rbox(w, .035, d, .006), W, 0, y, d / 2); for (const s of [-1, 1]) add(g, box(.02, .1, d * .8), metal(), s * w * .36, y - .06, d * .4); },
  chair(g, p) { const { w, d, h } = p, C = cloth(p.color, 9), s = .43; add(g, rbox(w * .74, .17, d * .72, .06, 5), C, 0, s - .06, .04); add(g, rbox(w * .8, h - s + .06, .17, .08, 6), C, 0, (h + s) / 2 - .06, -d / 2 + .16, -.17); for (const q of [-1, 1]) add(g, rbox(.13, .3, d * .74, .062, 5), C, q * (w / 2 - .066), s + .05, .02); legs4(g, w * .84, d * .8, s - .13, .022, wood('#8a6a48'), .12); },
  ottoman(g, p) { const { w, d, h } = p, m = add(g, rbox(1, 1, 1, .24, 8), photoMat(p, cloth(p.color, 10)), 0, h / 2, 0); m.scale.set(w, h, d); },
  cabinet(g, p) { const { w, d, h } = p, W = wood(p.color, 1), n = Math.max(2, Math.round(w / .45)); add(g, rbox(w, h - .12, d, .012), W, 0, h / 2 + .06, 0); for (let i = 0; i < n; i++) { const x = -w / 2 + (i + .5) * w / n; add(g, rbox(w / n - .025, h - .17, .018, .005), W, x, h / 2 + .06, d / 2 + .006); add(g, box(.012, .11, .02), metal('#8f7748'), x + (i % 2 ? -1 : 1) * (w / n / 2 - .05), h * .58, d / 2 + .024); } legs4(g, w * .95, d * .9, .13, .017, metal()); },
  shelves(g, p) { const { w, d, h } = p, W = wood(p.color, 1), n = Math.max(3, Math.round(h / .38)); for (let i = 0; i < n; i++) add(g, box(w, .025, d), W, 0, .1 + i * (h - .12) / (n - 1), 0); for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, box(.025, h, .025), metal(), x * (w / 2 - .012), h / 2, z * (d / 2 - .012)); },
  vase(g, p) { const r = p.w / 2, h = p.h * .55; add(g, lathe([[0, 0], [r * .5, 0], [r * .85, h * .3], [r * .8, h * .6], [r * .35, h * .88], [r * .42, h], [r * .34, h]]), M(p.color, { roughness: .5, side: T.DoubleSide })); for (let i = 0; i < 11; i++) { const a = i * 2.4, q = r * R(.4, 1.3); add(g, tube([[0, h * .9, 0], [Math.sin(a) * q * .4, h * 1.35, Math.cos(a) * q * .4], [Math.sin(a) * q, p.h * R(.86, 1), Math.cos(a) * q]], .0025, 8), M('#a58d63')); add(g, new T.SphereGeometry(.016, 8, 6), M('#e6d8bd'), Math.sin(a) * q, p.h * R(.86, 1), Math.cos(a) * q).scale.y = 2.2; } },
  candle(g, p) { [[-.3, 1, 0], [.3, .72, .1], [0, .5, .35]].forEach(([x, k, z]) => { add(g, cyl(p.w * .17, p.w * .17, p.h * k), M(p.color, { emissive: '#ffcf8f', emissiveIntensity: 0, name: 'glow' }), x * p.w, p.h * k / 2, z * p.w); }); },
  other(g, p) { const c = p.photoTex ? photoMat(p, null) : M(p.color); add(g, rbox(p.w, p.h, Math.max(p.d, .02), .015), M(p.color), 0, p.h / 2, 0); if (p.photoTex) add(g, new T.PlaneGeometry(p.w * .94, p.h * .94), c, 0, p.h / 2, Math.max(p.d, .02) / 2 + .003); }
};
return { T, tex, M, wood, metal, add, box, cyl, rbox, build(kind, p) { seed = 99; const g = new T.Group(); (B[kind] || N[kind] || N.other)(g, p); return g; } };
})();
