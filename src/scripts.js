// Una animación por proyecto. Todas reaccionan al mouse.
const SOL = '#ffb03a', CORAL = '#ff6a5c', ROSA = '#ff7ac8', VIOLETA = '#9b7bff', MENTA = '#5fd4c4', BLANCO = '#f4f1ff', SUAVE = '#b7b0dc', LINEA = '#4a3f8f';
const azar = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = (k) => k * k * (3 - 2 * k);
const en = () => document.documentElement.dataset.lang === 'en';
const tx = (es, i) => (en() ? i : es);

function punto(g, x, y, r, c, brillo = 0) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = brillo; g.fill(); g.shadowBlur = 0; }
function linea(g, pts, c, ancho = 2) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = c; g.lineWidth = ancho; g.stroke(); }
function texto(g, s, x, y, c = SUAVE, al = 'left', tam = 11) { g.font = `600 ${tam}px 'Figtree Variable', sans-serif`; g.fillStyle = c; g.textAlign = al; g.fillText(s, x, y); }
function caja(g, x, y, w, h, r, c) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = c; g.fill(); }

const viz = {
  // Solicitudes que pasan por el modelo y salen aprobadas o rechazadas; el mouse mueve el umbral
  credito(g, w, h, t, m) {
    const umbral = m ? lim(m.y / h, .15, .85) : .5, cx = w * .48;
    caja(g, cx - 26, 22, 52, h - 44, 14, 'rgba(155,123,255,.22)');
    texto(g, tx('modelo', 'model'), cx, 16, SUAVE, 'center');
    for (let i = 0; i < 46; i++) {
      const k = (t * .0022 + azar(i)) % 1, score = azar(i, 2), ok = score > umbral;
      const y0 = 30 + azar(i, 3) * (h - 60), destino = ok ? h * .28 + azar(i, 4) * 26 : h * .74 + azar(i, 4) * 26;
      const x = k * w, y = k < .48 ? y0 : y0 + (destino - y0) * suave(lim((k - .48) / .3));
      punto(g, x, y, 2.5 + score * 2.5, k < .48 ? BLANCO : ok ? MENTA : CORAL, k < .48 ? 0 : 8);
    }
    texto(g, tx('aprobado', 'approved'), w - 12, h * .28 - 14, MENTA, 'right');
    texto(g, tx('rechazado', 'declined'), w - 12, h * .74 + 44, CORAL, 'right');
    linea(g, [[cx - 26, 22 + umbral * (h - 44)], [cx + 26, 22 + umbral * (h - 44)]], SOL, 3);
  },
  // Clientes que se ordenan por nivel de riesgo y luego se vuelven a mezclar
  riesgo(g, w, h, t, m) {
    const k = m ? lim(m.x / w) : suave(lim(Math.sin(t * .012) * 1.4 + .5));
    const col = [MENTA, SOL, CORAL], nom = [tx('bajo', 'low'), tx('medio', 'medium'), tx('alto', 'high')];
    const cuenta = [0, 0, 0];
    for (let i = 0; i < 96; i++) {
      const r = azar(i), n = r < .55 ? 0 : r < .83 ? 1 : 2, j = cuenta[n]++;
      const ox = 20 + azar(i, 5) * (w - 40) + Math.sin(t * .02 + i) * 4, oy = 18 + azar(i, 6) * (h - 50);
      const dx = w * (.2 + n * .3) + ((j % 7) - 3) * 9, dy = h - 34 - Math.floor(j / 7) * 9;
      punto(g, ox + (dx - ox) * k, oy + (dy - oy) * k, 3.5, k > .15 ? col[n] : BLANCO, 5);
    }
    g.globalAlpha = k; nom.forEach((s, n) => texto(g, tx('riesgo ', '') + s + tx('', ' risk'), w * (.2 + n * .3), h - 12, col[n], 'center')); g.globalAlpha = 1;
  },
  // Clientes sueltos que se van juntando en grupos; con el mouse se resalta uno
  segmentos(g, w, h, t, m) {
    const k = suave(lim(Math.sin(t * .012) * 1.5 + .55));
    const centros = [[.2, .35, SOL], [.5, .68, ROSA], [.8, .34, MENTA]];
    let sel = -1;
    if (m) sel = centros.map(([x, y]) => Math.hypot(m.x - x * w, m.y - y * h)).reduce((b, d, i, a) => (d < a[b] ? i : b), 0);
    const j = m ? 1 : k;
    centros.forEach(([x, y, c], n) => { g.globalAlpha = j * (sel === n ? .3 : .12); punto(g, x * w, y * h, Math.min(58, w * .14), c); });
    g.globalAlpha = 1;
    for (let i = 0; i < 90; i++) {
      const n = i % 3, [x, y, c] = centros[n], ang = azar(i) * 6.283, r = Math.sqrt(azar(i, 2)) * Math.min(48, w * .12);
      const ox = 16 + azar(i, 3) * (w - 32) + Math.sin(t * .02 + i) * 4, oy = 16 + azar(i, 4) * (h - 32);
      const dx = x * w + Math.cos(ang + t * .004) * r, dy = y * h + Math.sin(ang + t * .004) * r;
      g.globalAlpha = sel >= 0 && sel !== n ? .3 : 1;
      punto(g, ox + (dx - ox) * j, oy + (dy - oy) * j, 3.2, j > .2 ? c : BLANCO, 5);
    }
    g.globalAlpha = j; centros.forEach(([x, y, c], n) => texto(g, tx('grupo ', 'group ') + 'ABC'[n], x * w, y * h + (n === 1 ? -56 : 66), c, 'center', 12)); g.globalAlpha = 1;
  },
  // Conversación: mensaje, herramienta, respuesta
  chat(g, w, h, t) {
    const k = (t % 600) / 600;
    const burbuja = (desde, x, y, an, c, s, tc) => { const a = suave(lim((k - desde) * 9)); if (!a) return; g.globalAlpha = a; caja(g, x, y + (1 - a) * 14, an, 28, 14, c); texto(g, s, x + an / 2, y + 19 + (1 - a) * 14, tc, 'center', 11); g.globalAlpha = 1; };
    const an = Math.min(260, w * .72), derecha = w - an - 14, y0 = h * .035, dy = h * .155;
    burbuja(.02, derecha, y0, an, BLANCO, tx('Mover pedido #4821 al viernes 19', 'Move order #4821 to Friday the 19th'), '#120e2b');
    burbuja(.19, 14, y0 + dy, an, 'rgba(255,176,58,.18)', tx('¿Confirmas el cambio al viernes 19?', 'Confirm the change to Friday the 19th?'), SOL);
    burbuja(.36, derecha, y0 + dy * 2, an, BLANCO, tx('Sí, confirmo el viernes 19', 'Yes, I confirm Friday the 19th'), '#120e2b');
    burbuja(.53, 14, y0 + dy * 3, an, 'rgba(255,176,58,.18)', tx('Actualizar pedido #4821 · vie. 19', 'Update order #4821 · Fri 19'), SOL);
    burbuja(.70, 14, y0 + dy * 4, an, VIOLETA, tx('Confirmado: #4821, viernes 19', 'Confirmed: #4821, Friday the 19th'), '#120e2b');
    if (k > .62 && k < .70) for (let i = 0; i < 3; i++) punto(g, 30 + i * 14, y0 + dy * 3 + 16 - Math.max(0, Math.sin(t * .2 - i)) * 5, 3.5, SUAVE);
    texto(g, 'WhatsApp', 14, h - 14); texto(g, 'CRM', w - 14, h - 14, SUAVE, 'right');
    linea(g, [[80, h - 18], [w - 50, h - 18]], LINEA);
    if (k > .48) punto(g, 80 + (lim((k - .48) / .22) * (w - 130)), h - 18, 4, MENTA, 10);
  },
  // Historial de cada cliente y la fecha sugerida para el próximo pedido
  frecuencia(g, w, h, t, m) {
    const periodos = [38, 62, 49, 81], cols = [SOL, CORAL, ROSA, VIOLETA];
    const hoy = m ? lim(m.x, 60, w - 16) : 70 + ((t * .8) % (w - 90));
    periodos.forEach((p, f) => {
      const y = 30 + f * ((h - 60) / 3);
      texto(g, tx('cliente ', 'client ') + (f + 1), 12, y + 4);
      linea(g, [[68, y], [w - 12, y]], LINEA, 1);
      let x = 72 + azar(f) * 20;
      for (let j = 0; x < hoy; j++) { punto(g, x, y, 5, cols[f], 8); x += p * (.9 + azar(f * 9 + j) * .2); }
      caja(g, x - p * .18, y - 9, p * .36, 18, 9, 'rgba(244,241,255,.16)');
      g.beginPath(); g.arc(x, y, 5, 0, 7); g.strokeStyle = cols[f]; g.lineWidth = 2; g.stroke();
    });
    linea(g, [[hoy, 12], [hoy, h - 18]], BLANCO, 1.5); texto(g, tx('hoy', 'today'), hoy, h - 6, BLANCO, 'center');
  },
  // Curva de demanda y de ganancia; mover el mouse cambia el precio
  precios(g, w, h, t, m) {
    const x0 = 26, x1 = w - 16, base = h - 28, alto = h - 56;
    const dem = (p) => Math.exp(-2.2 * p), gan = (p) => Math.max(0, (p - .08) * dem(p));
    const tope = gan(.08 + 1 / 2.2), px = (p) => x0 + p * (x1 - x0);
    const p = m ? lim((m.x - x0) / (x1 - x0), .02, .98) : .5 + .4 * Math.sin(t * .012);
    const curva = (f) => Array.from({ length: 80 }, (_, i) => [px(i / 79), base - f(i / 79) * alto]);
    linea(g, [[x0, 18], [x0, base], [x1, base]], LINEA, 1);
    g.beginPath(); curva((q) => gan(q) / tope * .85).forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(x1, base); g.lineTo(x0, base); g.fillStyle = 'rgba(255,176,58,.16)'; g.fill();
    linea(g, curva((q) => gan(q) / tope * .85), SOL, 3); linea(g, curva(dem), VIOLETA, 3);
    linea(g, [[px(p), 18], [px(p), base]], 'rgba(244,241,255,.5)', 1);
    punto(g, px(p), base - dem(p) * alto, 6, VIOLETA, 14); punto(g, px(p), base - gan(p) / tope * .85 * alto, 6, SOL, 14);
    texto(g, tx('demanda', 'demand'), x0 + 8, 26, VIOLETA); texto(g, tx('ganancia', 'profit'), x1, 26, SOL, 'right');
    texto(g, tx('precio', 'price'), x1, h - 10, SUAVE, 'right');
  },
  // Sistemas sincronizados: los registros repetidos se funden en uno
  sync(g, w, h, t) {
    const k = (t % 300) / 300, junta = suave(lim((k - .25) * 2.5));
    const a = [w * .14, h / 2], b = [w * .86, h / 2];
    linea(g, [a, b], LINEA);
    for (let i = 0; i < 4; i++) { const q = (t * .006 + i / 4) % 1; punto(g, a[0] + q * (b[0] - a[0]), h / 2, 4, MENTA, 10); punto(g, b[0] - q * (b[0] - a[0]), h / 2, 3, ROSA, 10); }
    [[a, 'CRM'], [b, tx('Tienda', 'Store')]].forEach(([p, s]) => { caja(g, p[0] - 32, p[1] - 24, 64, 48, 14, BLANCO); texto(g, s, p[0], p[1] + 4, '#120e2b', 'center', 12); });
    [[h * .2, SOL], [h * .8, CORAL]].forEach(([y, c], f) => {
      for (let i = 0; i < 3; i++) { const ang = i * 2.1 + f; punto(g, w * .5 + Math.cos(ang) * 30 * (1 - junta) + (f ? 40 : -40) * (1 - junta), y + Math.sin(ang) * 16 * (1 - junta), 7, c, junta > .95 ? 16 : 0); }
    });
    texto(g, junta > .9 ? tx('1 cliente, 1 registro', '1 customer, 1 record') : tx('registros repetidos', 'duplicate records'), w / 2, h - 8, SUAVE, 'center');
  },
  // Un tablero que se actualiza; el mouse resalta cada mes
  bi(g, w, h, t, m) {
    const paso = Math.floor(t / 150), k = suave(lim((t % 150) / 50)), n = 12;
    const val = (i, p) => .25 + azar(i, p + 1) * .7;
    const zona = w * .68, an = (zona - 30) / n;
    const sel = m && m.x < zona ? Math.floor(lim((m.x - 16) / (zona - 30), 0, .999) * n) : -1;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const v = val(i, paso - 1) + (val(i, paso) - val(i, paso - 1)) * k, x = 16 + i * an, alt = v * (h - 62);
      caja(g, x + an * .18, h - 24 - alt, an * .64, alt, 4, i === sel ? SOL : VIOLETA);
      pts.push([x + an / 2, h - 36 - alt]);
      if (i === sel) texto(g, String(Math.round(v * 100)), x + an / 2, h - 46 - alt, BLANCO, 'center', 12);
      texto(g, (en() ? 'JFMAMJJASOND' : 'EFMAMJJASOND')[i], x + an / 2, h - 9, SUAVE, 'center', 10);
    }
    linea(g, pts, MENTA, 2.5);
    const cx = zona + (w - zona) / 2, cy = h / 2, r = Math.min(46, (w - zona) / 2 - 12);
    let ang = -1.57;
    [[.45, SOL], [.33, CORAL], [.22, ROSA]].forEach(([f, c]) => { g.beginPath(); g.arc(cx, cy, r, ang + .05, ang + f * 6.283); g.strokeStyle = c; g.lineWidth = 14; g.stroke(); ang += f * 6.283; });
  },
  // Un planeta pasa frente a su estrella y la curva de luz cae
  exoplaneta(g, w, h, t, m) {
    const cx = w / 2, cy = h * .34, R = Math.min(44, h * .2), orb = Math.min(w * .38, 150);
    const inc = m ? lim((m.y - cy) / h, -.2, .2) : .07, v = .018, r = R * .24;
    for (let i = 0; i < 50; i++) punto(g, azar(i) * w, azar(i, 2) * h * .65, .8 + azar(i, 3), `rgba(244,241,255,${.2 + .3 * Math.abs(Math.sin(t * .02 + i))})`);
    const pos = (s) => [cx + Math.sin(s) * orb, cy + Math.cos(s) * orb * inc, Math.cos(s)];
    const [x, y, z] = pos(t * v);
    g.beginPath(); g.ellipse(cx, cy, orb, Math.abs(orb * inc) + 1, 0, 0, 7); g.strokeStyle = 'rgba(183,176,220,.2)'; g.lineWidth = 1; g.stroke();
    if (z < 0) punto(g, x, y, r, MENTA, 8);
    const gr = g.createRadialGradient(cx - R * .3, cy - R * .3, 2, cx, cy, R); gr.addColorStop(0, '#fff3c4'); gr.addColorStop(1, '#ff8a2a');
    g.shadowColor = SOL; g.shadowBlur = 36; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fillStyle = gr; g.fill(); g.shadowBlur = 0;
    if (z >= 0) punto(g, x, y, r, '#140f31');
    const flujo = (s) => { const [px, py, pz] = pos(s); if (pz < 0) return 0; const d = Math.hypot(px - cx, py - cy); return lim((R + r - d) / (2 * r)); };
    for (let i = 0; i < 130; i++) {
      const s = (t - (129 - i) * 2.6) * v, ruido = (azar(Math.floor(t / 3) - (129 - i), 7) - .5) * 5;
      punto(g, 14 + (i / 129) * (w - 28), h * .73 + flujo(s) * 30 + ruido, 1.7, flujo(s) > 0 ? SOL : VIOLETA);
    }
    texto(g, tx('brillo de la estrella', 'star brightness'), 14, h - 9);
  },
  // Muchas IPs contra muchas cuentas; el modelo escanea y marca el bloque sospechoso
  ataque(g, w, h, t) {
    const k = (t % 420) / 420, barrido = w * .1 + suave(lim(k * 1.8)) * w * .8;
    const izq = w * .2, der = w * .8, nodos = [];
    for (let i = 0; i < 9; i++) nodos.push([izq, 24 + i * ((h - 52) / 8), i < 5]);
    const cuentas = Array.from({ length: 11 }, (_, i) => 18 + i * ((h - 44) / 10));
    nodos.forEach(([x, y, malo], i) => {
      const destinos = malo ? [0, 1, 2, 3, 4, 5, 6] : [7 + (i % 4)];
      destinos.forEach((d) => {
        const marcado = malo && barrido > (izq + der) / 2;
        linea(g, [[x, y], [der, cuentas[d]]], marcado ? 'rgba(255,106,92,.55)' : 'rgba(155,123,255,.28)', 1);
        if (malo && (i + d) % 2 === 0) { const q = (t * .012 + azar(i * 11 + d)) % 1; punto(g, x + q * (der - x), y + q * (cuentas[d] - y), 2.4, marcado ? CORAL : BLANCO, 6); }
      });
    });
    nodos.forEach(([x, y, malo]) => punto(g, x, y, 6, malo && barrido > x ? CORAL : VIOLETA, malo && barrido > x ? 14 : 0));
    cuentas.forEach((y, i) => punto(g, der, y, 5, i < 7 && barrido > der ? SOL : BLANCO));
    if (k < .56) linea(g, [[barrido, 8], [barrido, h - 22]], MENTA, 2);
    texto(g, 'IPs', izq, h - 8, SUAVE, 'center'); texto(g, tx('cuentas', 'accounts'), der, h - 8, SUAVE, 'center');
    if (k > .56) texto(g, tx('bloque sospechoso', 'suspicious block'), w / 2, h - 8, CORAL, 'center', 12);
  },
};

export function animar() {
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lienzos = [...document.querySelectorAll('canvas[data-viz]')].map((c, i) => {
    const e = { c, g: c.getContext('2d'), f: viz[c.dataset.viz], m: null, ve: false, t: i * 37 };
    c.addEventListener('pointermove', (ev) => { const r = c.getBoundingClientRect(); e.m = { x: ev.clientX - r.left, y: ev.clientY - r.top }; });
    c.addEventListener('pointerleave', () => (e.m = null));
    new IntersectionObserver(([x]) => (e.ve = x.isIntersecting)).observe(c);
    return e;
  });
  function pintar(e) {
    const d = devicePixelRatio || 1, w = e.c.clientWidth, h = e.c.clientHeight;
    if (e.c.width !== Math.round(w * d) || e.c.height !== Math.round(h * d)) { e.c.width = w * d; e.c.height = h * d; }
    e.g.setTransform(d, 0, 0, d, 0, 0); e.g.clearRect(0, 0, w, h); e.f(e.g, w, h, e.t, e.m);
  }
  function ciclo() { lienzos.forEach((e) => { if (e.ve) { e.t++; pintar(e); } }); requestAnimationFrame(ciclo); }
  if (quieto) { const todo = () => lienzos.forEach((e) => { e.t = 580; pintar(e); }); todo(); addEventListener('resize', todo); } else ciclo();
}
