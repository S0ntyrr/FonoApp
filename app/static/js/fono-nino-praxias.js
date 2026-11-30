/* FonoNinoPraxias — el niño animado que muestra cada praxia, como un video corto.
 *
 * Es el mismo personaje de los juegos (pelo café, camiseta de rayas, fondo azul),
 * dibujado en SVG y animado por parámetros de la cara: lengua, labios, mejillas,
 * mandíbula y, para las praxias velares, una «lupa» que muestra el interior de la
 * boca (velo del paladar y úvula). Así el niño ve exactamente qué mover.
 *
 * API:
 *   FonoNinoPraxias.TIPOS                 -> [{id, nombre, color, ...}]
 *   FonoNinoPraxias.ejercicios(tipo)      -> lista de ejercicios del tipo
 *   FonoNinoPraxias.svg(ejercicio, t)     -> SVG del fotograma en el segundo t
 *   FonoNinoPraxias.duracion(ejercicio)   -> segundos del video (todas las repeticiones)
 *   const v = FonoNinoPraxias.video(contenedor, ejercicio, { autoplay, voz, alTerminar })
 *   v.play() v.pause() v.reiniciar() v.destruir()
 */
(function () {
  'use strict';

  const PIEL = '#ffd9b8', BORDE = '#c98a5e', PELO = '#6b3f1f', PELO2 = '#4f2c14', LABIO = '#c9644f',
        BOCA = '#5b1f22', LENGUA = '#ef7f8e', LENGUA2 = '#d9576b', DIENTE = '#ffffff', FONDO = '#8fcaf0',
        RAYA_A = '#3f7fc9', RAYA_B = '#f6e7c8', MEJILLA = '#ffad9e', AIRE = '#2e9fd6';

  /* ── Tipos de praxias ── */
  const TIPOS = [
    { id: 'linguales', nombre: 'Lengua', titulo: 'Praxias linguales', color: '#e9536a', suave: '#ffe3e8' },
    { id: 'orofaciales', nombre: 'Labios y cara', titulo: 'Praxias orofaciales', color: '#f08a24', suave: '#ffecd6' },
    { id: 'mejillas', nombre: 'Mejillas', titulo: 'Praxias de mejillas', color: '#d9479b', suave: '#ffe0f1' },
    { id: 'mandibulares', nombre: 'Mandíbula', titulo: 'Praxias mandibulares', color: '#2f8fd8', suave: '#e0f0ff' },
    { id: 'velares', nombre: 'Velo del paladar', titulo: 'Praxias velares', color: '#7a5cc7', suave: '#ece6ff' },
  ];

  /* ── Ejercicios: cada uno es UNA repetición en fotogramas clave [segundo, parámetros] ──
   * Parámetros de la cara (0 si no se dan):
   *  o abrir boca · s sonrisa · r redondear (beso/O) · pr apretar labios · jx mandíbula a los lados (-1..1)
   *  tl lengua afuera (largo) · ang dirección de la lengua (0 der, 90 abajo, 180 izq, 270 arriba) · circ lengua por los labios
   *  lup lengua arriba adentro · pop chasquido · pl/pr2 mejilla izq/der infladas · suc chupar mejillas
   *  aire soplo · vib vibración de labios · ojos (1 abiertos, 0 cerrados) · ceja · esf esfuerzo
   *  lupa interior de la boca · velo velo levantado · latras lengua atrás arriba · burb burbujas · inc inclinar cabeza · tos */
  const E = (id, tipo, nombre, nino, adulto, reps, frames, extra) => ({ id, tipo, nombre, nino, adulto, reps, frames, extra });
  const EJERCICIOS = [
    // Linguales
    E('lengua-afuera', 'linguales', 'Saca la lengua', 'Saca la lengua y guárdala.', 'Sacar la lengua recta y volver a guardarla, despacio.', 3,
      [[0, { o: .3 }], [.6, { o: .34, tl: .75, ang: 90 }], [1.5, { o: .34, tl: .75, ang: 90 }], [2.1, { o: .3, tl: 0, ang: 90 }], [2.5, { o: .3 }]]),
    E('lengua-arriba', 'linguales', 'Lengua a la nariz', 'Sube la lengua a la nariz.', 'Elevar la punta de la lengua hacia la nariz sin ayudarse con el labio.', 3,
      [[0, { o: .3, ang: 270 }], [.7, { o: .38, tl: 1, ang: 270, ceja: .6 }], [1.6, { o: .38, tl: 1, ang: 270, ceja: .6 }], [2.2, { o: .3, tl: 0, ang: 270 }], [2.6, { o: .3, ang: 270 }]]),
    E('lengua-abajo', 'linguales', 'Lengua a la barbilla', 'Baja la lengua a la barbilla.', 'Llevar la punta de la lengua hacia el mentón.', 3,
      [[0, { o: .3, ang: 90 }], [.7, { o: .4, tl: 1.25, ang: 90 }], [1.6, { o: .4, tl: 1.25, ang: 90 }], [2.2, { o: .3, tl: 0, ang: 90 }], [2.6, { o: .3, ang: 90 }]]),
    E('lengua-lados', 'linguales', 'Lengua a los lados', 'Lengua a un lado y al otro.', 'Llevar la lengua a una comisura y luego a la otra, sin mover la cabeza.', 3,
      [[0, { o: .32, tl: .9, ang: 0 }], [.8, { o: .32, tl: .9, ang: 0 }], [1.6, { o: .32, tl: .9, ang: 180 }], [2.4, { o: .32, tl: .9, ang: 180 }], [3.2, { o: .32, tl: .9, ang: 360 }]]),
    E('lengua-circulo', 'linguales', 'Lámete los labios', 'Pasa la lengua por los labios, en círculo.', 'Recorrer los labios con la punta de la lengua, como al comer algo rico.', 2,
      [[0, { o: .32, circ: 1, tl: 1, ang: 0 }], [2.4, { o: .32, circ: 1, tl: 1, ang: 360 }]]),
    E('lengua-caballito', 'linguales', 'El caballito', 'Haz clac con la lengua, como un caballito.', 'Chasquear la lengua contra el paladar (sonido de caballito).', 4,
      [[0, { o: .22 }], [.35, { o: .32, lup: 1 }], [.55, { o: .45, lup: 0, pop: 1 }], [.95, { o: .22, pop: 0 }]]),
    // Orofaciales
    E('sonrisa', 'orofaciales', 'Sonrisa grande', 'Sonríe grande.', 'Estirar los labios hacia los lados en una sonrisa amplia y soltar.', 3,
      [[0, {}], [.6, { s: 1, ceja: .3 }], [1.6, { s: 1, ceja: .3 }], [2.2, {}]]),
    E('beso', 'orofaciales', 'Boquita de beso', 'Haz una boquita de beso.', 'Proyectar y redondear los labios hacia adelante.', 3,
      [[0, {}], [.6, { r: 1 }], [1.6, { r: 1 }], [2.2, {}]]),
    E('sonrisa-beso', 'orofaciales', 'Sonrisa y beso', 'Sonrisa… y beso.', 'Alternar sonrisa amplia y labios en beso, con ritmo.', 3,
      [[0, { s: 1 }], [.7, { s: 1 }], [1.2, { r: 1 }], [1.9, { r: 1 }], [2.4, { s: 1 }]]),
    E('labios-apretados', 'orofaciales', 'Aprieta los labios', 'Aprieta los labios fuerte.', 'Juntar y apretar los labios unos segundos y soltar.', 3,
      [[0, {}], [.5, { pr: 1, esf: 1 }], [1.6, { pr: 1, esf: 1 }], [2.1, {}]]),
    E('brrr', 'orofaciales', 'Labios de motor', 'Haz brrr con los labios, como un motor.', 'Vibrar los labios soltando aire (brrr).', 2,
      [[0, { r: .5 }], [.4, { r: .55, vib: 1, aire: 1, pl: .25, pr2: .25 }], [2.2, { r: .55, vib: 1, aire: 1, pl: .25, pr2: .25 }], [2.6, { r: .3 }]]),
    E('boca-o', 'orofaciales', 'Boca de O', 'Haz una O con la boca.', 'Redondear los labios dejando la boca un poco abierta, como al decir O.', 3,
      [[0, {}], [.6, { o: .42, r: 1 }], [1.6, { o: .42, r: 1 }], [2.2, {}]]),
    // Mejillas
    E('inflar', 'mejillas', 'Infla los cachetes', 'Infla los cachetes y aguanta.', 'Inflar ambas mejillas con los labios cerrados, aguantar y soltar.', 2,
      [[0, {}], [.7, { pl: 1, pr2: 1, esf: .4 }], [2, { pl: 1, pr2: 1, esf: .4 }], [2.4, { r: .4, aire: 1 }], [2.9, {}]]),
    E('pasar-aire', 'mejillas', 'Pasa el aire', 'Pasa el aire de un cachete al otro.', 'Inflar una mejilla, pasar el aire a la otra y volver.', 3,
      [[0, { pl: 1 }], [.8, { pl: 1 }], [1.3, { pr2: 1 }], [2.1, { pr2: 1 }], [2.6, { pl: 1 }]]),
    E('pez', 'mejillas', 'Cara de pez', 'Haz cara de pez.', 'Chupar las mejillas hacia adentro con los labios en beso.', 3,
      [[0, {}], [.6, { suc: 1, r: 1 }], [1.7, { suc: 1, r: 1 }], [2.3, {}]]),
    E('inflar-soplar', 'mejillas', 'Infla y sopla', 'Infla los cachetes y sopla.', 'Inflar las mejillas y soltar el aire soplando suave, sin explotar.', 3,
      [[0, {}], [.7, { pl: 1, pr2: 1 }], [1.4, { pl: 1, pr2: 1 }], [1.8, { r: .7, o: .12, aire: 1, pl: .3, pr2: .3 }], [2.6, { r: .6, o: .1, aire: 1 }], [3, {}]]),
    // Mandibulares
    E('abrir-cerrar', 'mandibulares', 'Abre y cierra', 'Abre la boca grande y ciérrala.', 'Abrir la boca al máximo cómodo y cerrar, despacio y recto.', 3,
      [[0, {}], [.8, { o: 1 }], [1.5, { o: 1 }], [2.3, {}]]),
    E('mandibula-lados', 'mandibulares', 'Mandíbula a los lados', 'Mueve la boca a un lado y al otro.', 'Con la boca un poco abierta, llevar la mandíbula a la derecha y a la izquierda.', 3,
      [[0, { o: .22 }], [.7, { o: .22, jx: 1 }], [1.3, { o: .22, jx: 1 }], [2, { o: .22, jx: -1 }], [2.6, { o: .22, jx: -1 }], [3.2, { o: .22 }]]),
    E('masticar', 'mandibulares', 'Mastica', 'Mastica como si comieras.', 'Movimientos de masticación amplios y lentos, sin comida.', 4,
      [[0, { o: .05, pl: .2, pr2: .2 }], [.3, { o: .4, jx: .3, pl: .2, pr2: .2 }], [.6, { o: .05, jx: -.2, pl: .2, pr2: .2 }]]),
    E('abrir-poco-mucho', 'mandibulares', 'Poquito y mucho', 'Abre poquito… más… ¡mucho!', 'Abrir la boca en tres pasos (poco, medio, mucho) y cerrar: control de la apertura.', 2,
      [[0, {}], [.5, { o: .3 }], [1, { o: .3 }], [1.5, { o: .62 }], [2, { o: .62 }], [2.5, { o: 1 }], [3.1, { o: 1 }], [3.8, {}]]),
    // Velares
    E('bostezo', 'velares', 'Bostezo', 'Bosteza grande, como cuando tienes sueño.', 'Bostezo amplio: eleva el velo del paladar.', 2,
      [[0, {}], [.9, { o: 1, r: .35, ojos: .1, ceja: .8, inc: -5, lupa: 1, velo: 1 }], [2.2, { o: 1, r: .35, ojos: .1, ceja: .8, inc: -5, lupa: 1, velo: 1 }], [3, {}]]),
    E('aaa', 'velares', 'Di aaaa', 'Abre la boca y di aaaa.', 'Emitir A sostenida con la boca abierta: el velo sube (se ve en la lupa).', 2,
      [[0, { o: .5, lupa: 1 }], [.6, { o: .78, lupa: 1, velo: 1, voz: 1 }], [2.4, { o: .78, lupa: 1, velo: 1, voz: 1 }], [3, { o: .5, lupa: 1 }]]),
    E('ka', 'velares', 'Di ka-ka', 'Di ka, ka, ka.', 'Repetir KA: la parte de atrás de la lengua toca el velo y se suelta.', 3,
      [[0, { o: .45, lupa: 1 }], [.35, { o: .3, lupa: 1, latras: 1 }], [.6, { o: .55, lupa: 1, latras: 0, pop: 1 }], [1, { o: .45, lupa: 1 }]]),
    E('tos', 'velares', 'Tos suave', 'Tose suavecito.', 'Toser suave y corto: activa la zona de atrás de la boca. No forzar.', 2,
      [[0, {}], [.4, { o: .15, esf: .5 }], [.55, { o: .45, tos: 1, ojos: .6 }], [.9, { o: .1, tos: 0 }], [1.6, {}]]),
    E('gargaras', 'velares', 'Gárgaras', 'Mira arriba y haz gárgaras con aire.', 'Simular gárgaras sin agua, cabeza un poco hacia atrás.', 1,
      [[0, {}], [.8, { inc: -12, o: .32, ojos: .7 }], [3.2, { inc: -12, o: .32, ojos: .7, burb: 1 }], [3.8, {}]]),
  ];

  /* ── Interpolación ── */
  const suavizar = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  function poseEn(ej, t) {
    const fr = ej.frames, dur = fr[fr.length - 1][0];
    const rep = Math.min(ej.reps - 1, Math.floor(t / dur));
    const tt = Math.min(dur, t - rep * dur);
    let i = 0; while (i < fr.length - 2 && fr[i + 1][0] <= tt) i++;
    const [t0, a] = fr[i], [t1, b] = fr[Math.min(i + 1, fr.length - 1)];
    const k = t1 > t0 ? suavizar(Math.max(0, Math.min(1, (tt - t0) / (t1 - t0)))) : 0;
    const claves = new Set([...Object.keys(a), ...Object.keys(b)]);
    const p = { _t: t };
    claves.forEach(c => { const va = a[c] ?? (c === 'ojos' ? 1 : 0), vb = b[c] ?? (c === 'ojos' ? 1 : 0); p[c] = va + (vb - va) * k; });
    if (p.ojos == null) p.ojos = 1;
    // parpadeo natural cada ~3 s
    const fase = (t % 3.1);
    if (fase > 2.95) p.ojos = Math.min(p.ojos, 0.1);
    return p;
  }
  const duracion = ej => ej.frames[ej.frames.length - 1][0] * ej.reps;

  /* ── Dibujo del niño ── */
  const f = n => Math.round(n * 10) / 10;
  function rayas() {
    let h = '';
    for (let y = 360, i = 0; y < 500; y += 24, i++) h += `<rect x="60" y="${y}" width="360" height="24" fill="${i % 2 ? RAYA_B : RAYA_A}"/>`;
    return h;
  }
  function pelo() {
    return `<path d="M132 226 C118 170 140 112 196 98 C214 80 250 78 270 92 C320 96 356 136 350 196 C352 210 350 222 348 230
      C338 200 330 176 312 164 C318 182 314 190 304 196 C300 176 286 160 268 156 C272 172 266 180 254 184 C252 170 240 158 222 156
      C226 170 220 180 206 182 C206 170 196 162 184 164 C176 180 160 196 150 230 Z" fill="${PELO}" stroke="${PELO2}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M176 116 C186 100 204 94 218 98 M246 92 C262 86 282 92 292 104 M300 120 C318 126 330 140 334 156" fill="none" stroke="${PELO2}" stroke-width="3" stroke-linecap="round"/>`;
  }
  function ojo(cx, cy, p) {
    const ab = Math.max(.08, p.ojos), esf = p.esf || 0;
    const ry = 13 * ab * (1 - esf * .35);
    return `<g><ellipse cx="${cx}" cy="${cy}" rx="11.5" ry="${f(Math.max(1.6, ry))}" fill="#fff" stroke="#2b2b2b" stroke-width="2"/>
      ${ab > .3 ? `<circle cx="${cx + (p.mira || 0)}" cy="${cy + 2}" r="${f(6.5 * Math.min(1, ab + .2))}" fill="#2b2b2b"/><circle cx="${cx + 2}" cy="${cy - 1}" r="2" fill="#fff"/>` : ''}</g>`;
  }
  function cejas(p) {
    const up = (p.ceja || 0) * 7, esf = (p.esf || 0) * 5;
    return `<path d="M188 ${f(200 - up + esf)} Q205 ${f(192 - up)} 222 ${f(200 - up - esf * .2)}" fill="none" stroke="${PELO2}" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M258 ${f(200 - up - esf * .2)} Q275 ${f(192 - up)} 292 ${f(200 - up + esf)}" fill="none" stroke="${PELO2}" stroke-width="4.5" stroke-linecap="round"/>`;
  }
  function cachete(cx, cy, inflado, lado) {
    if (inflado < .03) return '';
    const r = 26 + inflado * 18, dx = lado * inflado * 16;
    return `<ellipse cx="${f(cx + dx)}" cy="${cy}" rx="${f(r)}" ry="${f(r * .92)}" fill="${PIEL}" stroke="${BORDE}" stroke-width="3"/>`;
  }
  function boca(p) {
    const t = p._t || 0;
    const jx = (p.jx || 0) * 13, cx = 240 + jx;
    const vib = p.vib ? Math.sin(t * 70) * 2.2 * p.vib : 0;
    const o = p.o || 0, s = p.s || 0, r = p.r || 0, pr = p.pr || 0;
    const cy = 298 + o * 8 + vib;
    const hw = (56 + s * 38 - r * 32 - pr * 4 + (p.suc || 0) * -4) / 2;
    const h = o * (58 + r * 8);
    const lift = s * 11;
    let out = '';
    if (h < 4) {
      if (r > .45) {   // beso / labios hacia adelante
        const rx = 11 + (1 - r) * 10, ry = 9 + r * 2;
        out += `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${LABIO}" stroke="#9e3f30" stroke-width="2.5"/>
          <path d="M${f(cx - rx * .6)} ${f(cy)} Q${f(cx)} ${f(cy + 2)} ${f(cx + rx * .6)} ${f(cy)}" stroke="#7a2a20" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      } else {
        const sw = 4 + pr * 4;
        out += `<path d="M${f(cx - hw)} ${f(cy - lift)} Q${f(cx)} ${f(cy + 4 + s * 12 - pr * 3)} ${f(cx + hw)} ${f(cy - lift)}" fill="none" stroke="${pr > .3 ? '#9e3f30' : LABIO}" stroke-width="${f(sw)}" stroke-linecap="round"/>`;
        if (pr > .3) out += `<path d="M${f(cx - hw - 4)} ${f(cy - 3)} l-5 -3 M${f(cx + hw + 4)} ${f(cy - 3)} l5 -3" stroke="${BORDE}" stroke-width="2.5" stroke-linecap="round"/>`;
      }
    } else {
      const top = cy - h * .45 - (r > .5 ? h * .05 : 0), bot = cy + h * .55;
      const hwO = r > .5 ? Math.max(hw, h * .42) : hw;
      const d = `M${f(cx - hwO)} ${f(cy - lift)} Q${f(cx)} ${f(top - 6 + s * 4)} ${f(cx + hwO)} ${f(cy - lift)} Q${f(cx + hwO * .9)} ${f(bot + 2)} ${f(cx)} ${f(bot + 4 + s * 6)} Q${f(cx - hwO * .9)} ${f(bot + 2)} ${f(cx - hwO)} ${f(cy - lift)} Z`;
      out += `<clipPath id="cl-boca-${U}"><path d="${d}"/></clipPath>`;
      out += `<path d="${d}" fill="${BOCA}"/>`;
      out += `<g clip-path="url(#cl-boca-${U})">`;
      if (s > .3 || o < .5) out += `<rect x="${f(cx - hwO)}" y="${f(top - 10)}" width="${f(hwO * 2)}" height="${f(Math.min(10, h * .3) + 6)}" fill="${DIENTE}"/>`;
      // lengua adentro (o arriba adentro: caballito / ka)
      const lup = p.lup || 0;
      out += `<ellipse cx="${f(cx)}" cy="${f(bot - 2 - lup * h * .45)}" rx="${f(hwO * .7)}" ry="${f(Math.max(6, h * .32))}" fill="${LENGUA}"/>`;
      out += `</g>`;
      out += `<path d="${d}" fill="none" stroke="${LABIO}" stroke-width="5" stroke-linejoin="round"/>`;
    }
    // lengua afuera
    const tl = p.tl || 0;
    if (tl > .05) {
      let tx, ty;
      const a = (p.ang || 0) * Math.PI / 180;
      if (p.circ) { tx = cx + Math.cos(a) * (hw + 8); ty = cy + Math.sin(a) * (Math.max(12, h * .5) + 10); }
      else {
        const L = 14 + tl * 32;
        tx = cx + Math.cos(a) * (hw * .6 + L); ty = cy + Math.sin(a) * (h * .5 + L);
      }
      const bx = cx + (tx - cx) * .15, by = cy + (ty - cy) * .15;
      out += `<path d="M${f(bx)} ${f(by)} L${f(tx)} ${f(ty)}" stroke="${LENGUA}" stroke-width="24" stroke-linecap="round"/>
        <path d="M${f(bx)} ${f(by)} L${f(bx + (tx - bx) * .7)} ${f(by + (ty - by) * .7)}" stroke="${LENGUA2}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/>`;
    }
    // chasquido / ka
    if ((p.pop || 0) > .1) {
      const k = p.pop, R = 30 + k * 10;
      out += `<g stroke="#ffb300" stroke-width="4" stroke-linecap="round" opacity="${f(k)}">` +
        [0, 45, 90, 135, 180, 225, 270, 315].map(g => { const ra = g * Math.PI / 180; return `<path d="M${f(cx + 58 + Math.cos(ra) * 8)} ${f(cy - 34 + Math.sin(ra) * 8)} L${f(cx + 58 + Math.cos(ra) * (R * .55))} ${f(cy - 34 + Math.sin(ra) * (R * .55))}"/>`; }).join('') + `</g>`;
    }
    // soplo / brrr
    if ((p.aire || 0) > .05) {
      const k = p.aire, desp = (t * 60) % 30;
      out += `<g stroke="${AIRE}" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="${f(k)}">
        <path d="M${f(cx + 24 + desp)} ${f(cy - 10)} q14 -8 28 0 t28 0"/><path d="M${f(cx + 30 + desp)} ${f(cy + 4)} q14 -8 28 0 t28 0"/><path d="M${f(cx + 24 + desp)} ${f(cy + 18)} q14 -8 28 0 t28 0"/></g>`;
    }
    // tos
    if ((p.tos || 0) > .1) out += `<g fill="#dfeefa" stroke="#a9c9e2" stroke-width="2" opacity="${f(p.tos)}"><circle cx="${f(cx + 46)}" cy="${f(cy + 4)}" r="9"/><circle cx="${f(cx + 62)}" cy="${f(cy - 6)}" r="12"/><circle cx="${f(cx + 80)}" cy="${f(cy + 2)}" r="9"/></g>`;
    // voz (aaa)
    if ((p.voz || 0) > .1) out += `<g stroke="#7a5cc7" stroke-width="4" fill="none" stroke-linecap="round" opacity="${f(p.voz * (0.6 + 0.4 * Math.sin(t * 9)))}"><path d="M${f(cx + 52)} ${f(cy - 16)} q10 16 0 32"/><path d="M${f(cx + 66)} ${f(cy - 26)} q16 26 0 52"/></g>`;
    // burbujas
    if ((p.burb || 0) > .05) {
      let b = '';
      for (let i = 0; i < 6; i++) { const ph = (t * .9 + i / 6) % 1; b += `<circle cx="${f(cx - 14 + (i % 3) * 14 + Math.sin(t * 5 + i) * 4)}" cy="${f(cy - 6 - ph * 70)}" r="${f(4 + (i % 3) * 2)}" fill="#e6f6ff" stroke="#6fb7e6" stroke-width="2" opacity="${f(p.burb * (1 - ph))}"/>`; }
      out += b;
    }
    return out;
  }
  function lupa(p) {
    if ((p.lupa || 0) < .05) return '';
    const k = p.lupa, cx = 372, cy = 134, R = 58, velo = p.velo || 0, la = p.latras || 0;
    const uvY = cy - 6 - velo * 16;
    return `<g opacity="${f(k)}">
      <line x1="300" y1="282" x2="${cx - 34}" y2="${cy + 46}" stroke="#2e6f9e" stroke-width="4" stroke-dasharray="1 10" stroke-linecap="round"/>
      <circle cx="${cx}" cy="${cy}" r="${R + 8}" fill="#ffffff" stroke="#2e6f9e" stroke-width="5"/>
      <clipPath id="cl-lupa-${U}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath>
      <g clip-path="url(#cl-lupa-${U})">
        <rect x="${cx - R}" y="${cy - R}" width="${R * 2}" height="${R * 2}" fill="${BOCA}"/>
        <path d="M${cx - R} ${cy - 26} Q${cx} ${f(cy - 70 - velo * 10)} ${cx + R} ${cy - 26} L${cx + R} ${cy - R} L${cx - R} ${cy - R} Z" fill="#f4a0a8"/>
        <path d="M${cx - 30} ${f(cy - 44 - velo * 8)} Q${cx} ${f(cy - 38 - velo * 18)} ${cx + 30} ${f(cy - 44 - velo * 8)}" fill="none" stroke="#e57d89" stroke-width="3"/>
        <path d="M${cx - 8} ${f(uvY - 18)} Q${cx - 9} ${f(uvY + 8)} ${cx} ${f(uvY + 12)} Q${cx + 9} ${f(uvY + 8)} ${cx + 8} ${f(uvY - 18)} Z" fill="#ef8f9b" stroke="#c75b6a" stroke-width="2"/>
        <path d="M${cx - R} ${cy + R} L${cx - R} ${f(cy + 30 - la * 40)} Q${cx} ${f(cy + 6 - la * 62)} ${cx + R} ${f(cy + 30 - la * 40)} L${cx + R} ${cy + R} Z" fill="${LENGUA}"/>
      </g>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#2e6f9e" stroke-width="3"/>
      
    </g>`;
  }

  let U = 0, contador = 0;
  function svg(ej, t, opciones = {}) {
    U = opciones.uid || ('n' + (++contador));
    const p = poseEn(ej, t);
    const inc = p.inc || 0;
    const jx = (p.jx || 0) * 6, o = p.o || 0;
    const tos = (p.tos || 0) * 4;
    const suc = p.suc || 0;
    const face = `
      <g transform="rotate(${f(inc)} 240 360) translate(0 ${f(tos)})">
        <ellipse cx="136" cy="250" rx="16" ry="22" fill="${PIEL}" stroke="${BORDE}" stroke-width="3"/>
        <ellipse cx="344" cy="250" rx="16" ry="22" fill="${PIEL}" stroke="${BORDE}" stroke-width="3"/>
        <ellipse cx="${f(240 + jx * .3)}" cy="${f(236 + o * 5)}" rx="104" ry="${f(112 + o * 9)}" fill="${PIEL}" stroke="${BORDE}" stroke-width="3"/>
        ${cachete(176, 292, p.pl || 0, -1)}${cachete(304, 292, p.pr2 || 0, 1)}
        <ellipse cx="${f(240 + jx * .3)}" cy="${f(236 + o * 5)}" rx="101" ry="${f(109 + o * 9)}" fill="${PIEL}"/>
        ${(p.pl || 0) > .4 ? `<circle cx="${f(172 - (p.pl) * 6)}" cy="286" r="14" fill="${MEJILLA}" opacity=".55"/>` : ''}
        ${(p.pr2 || 0) > .4 ? `<circle cx="${f(308 + (p.pr2) * 6)}" cy="286" r="14" fill="${MEJILLA}" opacity=".55"/>` : ''}
        ${suc > .1 ? `<path d="M186 ${270} Q200 ${f(292)} 190 ${314}" fill="none" stroke="${BORDE}" stroke-width="3" opacity="${f(suc)}" stroke-linecap="round"/><path d="M294 270 Q280 292 290 314" fill="none" stroke="${BORDE}" stroke-width="3" opacity="${f(suc)}" stroke-linecap="round"/>` : ''}
        ${pelo()}
        ${cejas(p)}
        ${ojo(205, 232, p)}${ojo(275, 232, p)}
        <path d="M234 258 Q240 268 246 258" fill="none" stroke="${BORDE}" stroke-width="3" stroke-linecap="round"/>
        ${boca(p)}
      </g>`;
    const cuerpo = `
      <clipPath id="cl-camisa-${U}"><path d="M70 480 C70 420 110 384 170 374 L310 374 C370 384 410 420 410 480 Z"/></clipPath>
      <rect x="212" y="330" width="56" height="60" rx="14" fill="${PIEL}" stroke="${BORDE}" stroke-width="3"/>
      <g clip-path="url(#cl-camisa-${U})">${rayas()}</g>
      <path d="M70 480 C70 420 110 384 170 374 L310 374 C370 384 410 420 410 480" fill="none" stroke="#2c5f99" stroke-width="3"/>
      <path d="M196 376 Q240 404 284 376" fill="none" stroke="#2c5f99" stroke-width="5" stroke-linecap="round"/>`;
    const tam = opciones.tam ? ` width="${opciones.tam}" height="${opciones.tam}"` : '';
    return `<svg viewBox="36 56 408 408"${tam} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${ej.nombre}">
      <rect x="36" y="56" width="408" height="408" rx="${opciones.esquinas ?? 28}" fill="${FONDO}"/>
      <circle cx="70" cy="80" r="40" fill="#ffffff" opacity=".18"/><circle cx="420" cy="420" r="60" fill="#ffffff" opacity=".12"/>
      ${cuerpo}${face}${lupa(p)}
    </svg>`;
  }

  /* ── Reproductor tipo video ── */
  const PLAY = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#ffffffee"/><path d="M25 18 L48 32 L25 46Z" fill="#2bb673"/></svg>`;
  const PAUSA = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#2e6f9e"/><rect x="21" y="19" width="8" height="26" rx="2" fill="#fff"/><rect x="35" y="19" width="8" height="26" rx="2" fill="#fff"/></svg>`;
  const OTRA = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#2e9fd6"/><path d="M44 26 A13 13 0 1 0 45 36" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M38 18 L47 26 L37 31Z" fill="#fff"/></svg>`;
  function css() {
    if (document.getElementById('fnp-css')) return;
    const s = document.createElement('style'); s.id = 'fnp-css';
    s.textContent = `
.fnp-video{position:relative;width:min(100%,360px);margin:0 auto;border-radius:26px;overflow:hidden;box-shadow:0 10px 26px #2e6f9e33;background:${FONDO};aspect-ratio:1}
.fnp-pantalla,.fnp-pantalla svg{display:block;width:100%;height:100%}
.fnp-play{position:absolute;inset:0;border:none;background:#00000014;display:grid;place-items:center;cursor:pointer}
.fnp-play svg{width:96px;height:96px;filter:drop-shadow(0 6px 14px #0003);animation:fnp-late 1.4s ease-in-out infinite}
.fnp-play[hidden]{display:none}
@keyframes fnp-late{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
.fnp-barra{display:flex;align-items:center;gap:10px;width:min(100%,360px);margin:10px auto 0}
.fnp-barra button{border:none;background:none;padding:0;cursor:pointer;width:46px;height:46px;flex:0 0 auto}
.fnp-barra button svg{width:46px;height:46px}
.fnp-progreso{flex:1;height:12px;border-radius:8px;background:#e1eef8;overflow:hidden}
.fnp-progreso i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7fd1a0,#2bb673);border-radius:8px}
.fnp-reps{display:flex;gap:5px}.fnp-reps span{width:14px;height:14px;border-radius:50%;background:#dbe7f1;border:2px solid #b7cfe2}
.fnp-reps span.on{background:#ffc93c;border-color:#e9a400}
@media (prefers-reduced-motion:reduce){.fnp-play svg{animation:none}}`;
    document.head.appendChild(s);
  }
  function video(contenedor, ej, { autoplay = true, voz = true, alTerminar } = {}) {
    css();
    const total = duracion(ej), repDur = ej.frames[ej.frames.length - 1][0];
    contenedor.innerHTML = `<div class="fnp-video"><div class="fnp-pantalla"></div><button type="button" class="fnp-play" aria-label="Ver el video">${PLAY}</button></div>
      <div class="fnp-barra"><button type="button" class="fnp-btn" aria-label="Pausa">${PAUSA}</button><div class="fnp-progreso"><i></i></div>
      <div class="fnp-reps">${Array.from({ length: ej.reps }, () => '<span></span>').join('')}</div><button type="button" class="fnp-otra" aria-label="Ver otra vez">${OTRA}</button></div>`;
    const pant = contenedor.querySelector('.fnp-pantalla'), play = contenedor.querySelector('.fnp-play'), btn = contenedor.querySelector('.fnp-btn'),
      barra = contenedor.querySelector('.fnp-progreso i'), reps = contenedor.querySelectorAll('.fnp-reps span');
    let t = 0, corriendo = false, ult = 0, raf = 0, vivo = true, terminado = false;
    const pintar = () => {
      pant.innerHTML = svg(ej, Math.min(t, total - 0.001), { esquinas: 0 });
      barra.style.width = Math.min(100, t / total * 100) + '%';
      const hechas = Math.min(ej.reps, Math.floor(t / repDur + 0.001));
      reps.forEach((r, i) => r.classList.toggle('on', i < hechas));
    };
    const paso = ahora => {
      if (!vivo) return;
      if (corriendo) {
        t += Math.min(0.06, (ahora - ult) / 1000); ult = ahora;
        if (t >= total) { t = total; corriendo = false; terminado = true; btn.innerHTML = PLAY; play.hidden = false; play.innerHTML = OTRA; alTerminar?.(); }
        pintar();
      }
      raf = requestAnimationFrame(paso);
    };
    const hablar = () => { if (voz) try { window.FonoVoz?.hablar?.(ej.nino); } catch (e) {} };
    const sonidoEjercicio = () => { try { if (ej.id === 'aaa') window.FonoFonema?.reproducir('A'); } catch (e) {} };
    const iniciar = () => { if (terminado) { t = 0; terminado = false; } corriendo = true; ult = performance.now(); play.hidden = true; btn.innerHTML = PAUSA; if (t < .05) { hablar(); setTimeout(sonidoEjercicio, 900); } };
    const pausar = () => { corriendo = false; btn.innerHTML = PLAY; };
    play.addEventListener('click', iniciar);
    btn.addEventListener('click', () => corriendo ? pausar() : iniciar());
    contenedor.querySelector('.fnp-otra').addEventListener('click', () => { t = 0; terminado = false; iniciar(); hablar(); });
    pant.addEventListener('click', () => corriendo ? pausar() : iniciar());
    pintar(); raf = requestAnimationFrame(paso);
    if (autoplay) iniciar(); else btn.innerHTML = PLAY;
    return { play: iniciar, pause: pausar, reiniciar: () => { t = 0; terminado = false; iniciar(); }, destruir: () => { vivo = false; cancelAnimationFrame(raf); } };
  }

  window.FonoNinoPraxias = {
    TIPOS, EJERCICIOS,
    ejercicios: tipo => EJERCICIOS.filter(e => e.tipo === tipo),
    tipo: id => TIPOS.find(x => x.id === id),
    svg, duracion, video, poseEn,
    miniatura: (ej, tam = 120) => svg(ej, (ej.frames[Math.min(1, ej.frames.length - 1)][0] + 0.001), { tam }),
  };
})();
