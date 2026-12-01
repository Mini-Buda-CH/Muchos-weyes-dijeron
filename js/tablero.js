// Vista del proyector: solo lee el estado que guarda el panel (localStorage) y lo dibuja.
const CLAVE = 'mpd';
const $ = sel => document.querySelector(sel);
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const otro = l => (l === 'a' ? 'b' : 'a');
let previo = null;

function leer() {
  try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; }
}

function mostrarEquis(q) {
  const el = $('#equis');
  el.textContent = '✕'.repeat(q.ms || q.x > q.err ? 1 : q.err);
  el.classList.remove('ver');
  void el.offsetWidth; // reinicia la animación
  el.classList.add('ver');
}

function sonar(s) {
  const q = s && s.q;
  const ahora = { id: q ? `${s.r}.${q.i}` : null, rev: q ? q.rev.filter(Boolean).length : 0, x: q ? q.x : 0, fin: s && s.fin ? s.fin + (s.torneo && s.torneo.podio ? '-podio' : '') : '' };
  if (previo && ahora.id && ahora.id === previo.id) {
    if (ahora.rev > previo.rev) Sonido.revelar();
    if (ahora.x > previo.x) { Sonido.error(); mostrarEquis(q); }
  }
  if (previo && ahora.fin && ahora.fin !== previo.fin) Sonido.fanfarria();
  previo = ahora;
}

function pintar() {
  const s = leer(), v = $('#vista');
  sonar(s);
  $('#ronda').textContent = s && !s.fin ? (s.q && s.q.ms ? 'DESEMPATE' : `RONDA ${s.r + 1}`) : '';
  if (!s) { v.dataset.id = ''; v.innerHTML = '<p class="centro grande">Esperando al anfitrión…</p>'; return; }
  const nom = l => esc(s.equipos[l === 'a' ? 0 : 1]);

  const T = s.torneo;
  if (T && T.podio) {
    $('#equis').classList.remove('ver');
    v.dataset.id = 'podio';
    v.innerHTML = `<p class="centro grande">¡FELICIDADES!</p><div class="podio">${T.podio.map((id, k) => (id == null ? '' :
      `<div class="lugar-${k + 1}"><img src="img/medalla-${k + 1}.png" alt="Lugar ${k + 1}"><span class="nombre">${esc(T.nombres[id])}</span></div>`)).join('')}</div>`;
    return;
  }

  if (s.fin) {
    $('#equis').classList.remove('ver');
    v.dataset.id = 'fin';
    v.innerHTML = `<div class="centro final"><img src="img/trofeo.png" alt="Trofeo"><div class="grande">¡GANA ${nom(s.fin)}!</div>
      <div class="subtitulo">${nom('a')} <span class="num">${s.pts.a}</span> · <span class="num">${s.pts.b}</span> ${nom('b')}</div></div>`;
    return;
  }

  const q = s.q;
  if (!q) {
    // Al presentar un partido del torneo se muestra la tabla de posiciones.
    const tablas = T && s.r === 0 && T.partidos.some(p => p.etapa === 'liga' && p.ganador != null)
      ? `<div class="tablas">${T.grupos.map((_, g) => J.htmlTabla(T, g, id => esc(T.nombres[id]))).join('')}</div>` : '';
    v.dataset.id = '';
    v.innerHTML = `<div class="centro"><div class="subtitulo">${T ? `${J.etiquetaPartido(T)} · ` : ''}Ronda ${s.r + 1} de ${s.porRonda.length}</div>
      <div class="grande">${nom('a')} <span class="vs">VS</span> ${nom('b')}</div>${tablas}</div>`;
    return;
  }

  // La estructura de la pregunta se arma una vez; luego solo se cambian clases para que se vea el giro de cada ficha.
  const b = s.banco[q.i], id = `${s.r}.${q.i}`;
  if (v.dataset.id !== id) {
    v.dataset.id = id;
    v.innerHTML = `<div class="marcador" id="marcador"></div><div class="pregunta">${esc(b.pregunta)}</div>
      <div id="banner"></div>
      <ol class="respuestas">${Array.from({ length: 6 }, (_, k) => {
        if (k >= b.opciones.length) return '<li class="vacia"><div class="ficha"><div class="cara frente"></div></div></li>';
        return `<li><div class="ficha"><div class="cara frente"><span class="circulo">${k + 1}</span></div>
          <div class="cara atras"><span class="txt">${esc(b.opciones[k])}</span><span class="num">${q.pts[k]}</span></div></div></li>`;
      }).join('')}</ol>
      <div class="strikes" id="strikes"></div>`;
  }
  v.querySelectorAll('.respuestas li').forEach((li, k) => li.classList.toggle('revelada', !!q.rev[k]));

  const activo = q.fase === 'cerrada' ? null : q.fase === 'robo' ? otro(q.turno) : q.turno;
  const eq = l => `<div class="equipo ${activo === l ? 'turno' : ''}"><span class="nombre">${nom(l)}</span><span class="num">${s.pts[l]}</span></div>`;
  $('#marcador').innerHTML = `${eq('a')}<div class="bolsa"><span class="num">${q.bolsa}</span><small>BOLSA</small></div>${eq('b')}`;

  let banner = '';
  if (q.fase === 'cerrada') banner = q.gana ? (q.ms ? `¡GANA ${nom(q.gana)}!` : `PUNTOS PARA ${nom(q.gana)}`) : 'NADIE ACERTÓ';
  else if (q.fase === 'robo') banner = `¡ROBO! CONTESTA ${nom(otro(q.turno))}`;
  else if (q.ms) banner = 'DESEMPATE: LA RESPUESTA MÁS ALTA GANA';
  $('#banner').innerHTML = banner ? `<div class="banner">${banner}</div>` : '';
  $('#strikes').textContent = q.ms ? '' : '✕'.repeat(q.err);
}

function activar() {
  Sonido.activar();
  if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  $('#velo').hidden = true;
}
$('#velo').addEventListener('click', activar);
$('#velo').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') activar(); });
window.addEventListener('storage', e => { if (e.key === CLAVE) pintar(); });
pintar();
