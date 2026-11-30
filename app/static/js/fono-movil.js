/* FonoMovil — orden de la pantalla en celulares para todos los juegos.
 *
 * 1) Barra inferior única (#fono-dock): Volumen, Grabar voz, nivel/meta del doctor
 *    y Siguiente/Finalizar viven juntos en una barra, cada uno con su espacio.
 *    La página deja ese alto libre abajo, así ningún botón flotante tapa el
 *    micrófono ni los botones del juego.
 * 2) «Ayuda para el adulto» visible: la ayuda escondida en <details> se convierte
 *    en un botón amarillo arriba del juego que abre una tarjeta con «Entendido».
 *    El <details> original se mueve (no se copia) para que los juegos que
 *    actualizan su texto sigan funcionando.
 */
(function () {
  'use strict';
  if (window.FonoMovil) return;
  const AYUDA_RE = /acompa|adulto|orientaci|gu[ií]a (de|para)/i;

  const ICO_ADULTO = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="18" r="9" fill="#ffd9b8" stroke="#c98a5e" stroke-width="2.5"/><path d="M10 54 Q10 32 24 32 Q38 32 38 54Z" fill="#2e9fd6"/><circle cx="45" cy="30" r="7" fill="#ffd9b8" stroke="#c98a5e" stroke-width="2.5"/><path d="M35 56 Q35 40 45 40 Q55 40 55 56Z" fill="#ff7043"/><circle cx="52" cy="12" r="9" fill="#ffca28"/><path d="M49.5 9.5 Q52 6 54.5 9.5 Q55 12 52 13 L52 15" fill="none" stroke="#7a4a00" stroke-width="2.4" stroke-linecap="round"/><circle cx="52" cy="17.6" r="1.4" fill="#7a4a00"/></svg>`;

  /* ── 1. Barra inferior ── */
  let dock = null, ro = null;
  const SLOTS = [
    ['.fono-volume-widget', 'izq'],
    ['.fono-evidencia-widget', 'centro'],
    ['#fn-indicador', 'meta'],
    ['.btn-continuar-global', 'der'],
  ];
  function crearDock() {
    if (dock) return dock;
    dock = document.createElement('nav');
    dock.id = 'fono-dock'; dock.setAttribute('aria-label', 'Controles del juego');
    dock.innerHTML = '<div class="fd-meta"></div><div class="fd-fila"><div class="fd-izq"></div><div class="fd-centro"></div><div class="fd-der"></div></div>';
    document.body.appendChild(dock);
    document.documentElement.classList.add('con-fono-dock');
    const medir = () => document.documentElement.style.setProperty('--fono-dock-h', dock.offsetHeight + 'px');
    if (window.ResizeObserver) { ro = new ResizeObserver(medir); ro.observe(dock); }
    window.addEventListener('resize', medir); medir();
    return dock;
  }
  function acomodar() {
    for (const [sel, slot] of SLOTS) {
      const el = document.querySelector(sel);
      if (!el || el.closest('#fono-dock')) continue;
      crearDock().querySelector('.fd-' + slot).appendChild(el);
      if (slot === 'izq') {   // en celulares angostos el volumen se abre con un toque
        el.querySelector('.fono-volume-head')?.addEventListener('click', e => { if (matchMedia('(max-width: 400px)').matches) { e.preventDefault(); el.classList.toggle('abierto'); } });
        document.addEventListener('pointerdown', e => { if (!el.contains(e.target)) el.classList.remove('abierto'); });
      }
    }
    if (dock) dock.querySelector('.fd-meta').hidden = !dock.querySelector('.fd-meta').children.length;
  }

  /* ── 2. Ayuda para el adulto ── */
  let modal = null;
  function zonaSuperior() {
    const main = document.querySelector('.contenedor-principal > section, .contenedor-principal > main, .art-screen, main') || document.body;
    return main;
  }
  function filaAdulto() {
    let fila = document.getElementById('fono-barra-adulto');
    if (fila) return fila;
    fila = document.createElement('div');
    fila.id = 'fono-barra-adulto'; fila.className = 'fono-barra-adulto';
    const main = zonaSuperior();
    const guia = main.querySelector(':scope > .fono-guias-visuales');
    const titulo = main.querySelector(':scope > .art-cat, :scope > h1');
    if (guia) guia.after(fila);
    else if (titulo) titulo.after(fila);
    else main.insertBefore(fila, main.firstChild);
    return fila;
  }
  function crearModal() {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'fa-modal'; modal.hidden = true;
    modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'fa-titulo');
    modal.innerHTML = `<div class="fa-hoja"><header class="fa-cab"><span class="fa-ico">${ICO_ADULTO}</span><h2 id="fa-titulo">Ayuda para el adulto</h2><button type="button" class="fa-x" aria-label="Cerrar">✕</button></header>
      <div class="fa-cuerpo"></div><button type="button" class="fa-entendido">Entendido</button></div>`;
    document.body.appendChild(modal);
    const cerrar = () => { modal.hidden = true; document.documentElement.classList.remove('fa-abierta'); ultimoFoco?.focus?.(); };
    modal.addEventListener('click', e => { if (e.target === modal) cerrar(); });
    modal.querySelector('.fa-x').addEventListener('click', cerrar);
    modal.querySelector('.fa-entendido').addEventListener('click', cerrar);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) cerrar(); });
    return modal;
  }
  let ultimoFoco = null;
  function abrirAyuda() {
    crearModal(); ultimoFoco = document.activeElement;
    modal.hidden = false; document.documentElement.classList.add('fa-abierta');
    modal.querySelector('.fa-entendido').focus();
  }
  function convertirAyudas() {
    const detalles = [...document.querySelectorAll('details')].filter(d => {
      if (d.dataset.faHecho || d.closest('.fa-modal')) return false;
      const s = d.querySelector(':scope > summary');
      return s && AYUDA_RE.test(s.textContent || '');
    });
    if (!detalles.length) return;
    crearModal();
    const cuerpo = modal.querySelector('.fa-cuerpo');
    detalles.forEach(d => {
      d.dataset.faHecho = '1'; d.open = true; d.classList.add('fa-detalle');
      const s = d.querySelector(':scope > summary');
      if (detalles.length > 1 && s) { const h = document.createElement('h3'); h.className = 'fa-sub'; h.textContent = s.textContent.replace(/^[^A-Za-zÁÉÍÓÚÑáéíóúñ¿¡]+/, ''); cuerpo.appendChild(h); }
      cuerpo.appendChild(d);
      d.addEventListener('toggle', () => { if (!d.open) d.open = true; });
    });
    if (!document.querySelector('.fa-boton')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'fa-boton';
      b.innerHTML = `<span class="fa-boton-ico">${ICO_ADULTO}</span><span class="fa-boton-txt"><b>Ayuda para el adulto</b><small>Cómo acompañar este juego</small></span><span class="fa-boton-flecha" aria-hidden="true">›</span>`;
      b.addEventListener('click', abrirAyuda);
      filaAdulto().prepend(b);
    }
  }
  // El botón del micrófono (FonoMic) se ubica en la misma fila, no flotando
  function ubicarMicrofono() {
    const mic = document.querySelector('.fm-adulto:not(.fm-en-barra):not(.fm-en-fila)');
    if (!mic) return;
    mic.classList.add('fm-en-fila');
    filaAdulto().appendChild(mic);
  }

  function todo() { acomodar(); convertirAyudas(); ubicarMicrofono(); }
  function iniciar() {
    todo();
    // Los controles flotantes se agregan directo al <body>: basta mirar sus hijos (no las animaciones de los juegos)
    new MutationObserver(() => { clearTimeout(iniciar._t); iniciar._t = setTimeout(todo, 30); }).observe(document.body, { childList: true });
    setTimeout(todo, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(iniciar, 0)); else setTimeout(iniciar, 0);
  window.FonoMovil = { abrirAyuda, filaAdulto };
})();
