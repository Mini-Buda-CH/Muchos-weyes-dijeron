// Tablero del proyector: lee la partida que guarda el panel y la dibuja
import * as J from '../core/juego.js';
import { CLAVE, leer } from '../shared/almacenamiento.js';
import { $, escapar, htmlTabla } from '../shared/html.js';
import * as Sonido from './sonido.js';

let previo = null;

function otro(lado) {
  return lado === 'a' ? 'b' : 'a';
}

// Equis grande en pantalla al fallar
function mostrarEquis(q) {
  const equis = $('#equis');
  const cantidad = q.ms || q.x > q.err ? 1 : q.err;

  equis.textContent = '✕'.repeat(cantidad);
  equis.classList.remove('ver');

  // Reinicia la animación
  void equis.offsetWidth;

  equis.classList.add('ver');
}

// Compara con el dibujo anterior para saber qué sonido tocar
function sonar(s) {
  const q = s && s.q;
  const podio = s && s.torneo && s.torneo.podio ? '-podio' : '';

  const ahora = {
    id: q ? `${s.r}.${q.i}` : null,
    reveladas: q ? q.rev.filter(Boolean).length : 0,
    errores: q ? q.x : 0,
    fin: s && s.fin ? s.fin + podio : '',
  };

  if (previo && ahora.id && ahora.id === previo.id) {
    if (ahora.reveladas > previo.reveladas) {
      Sonido.revelar();
    }

    if (ahora.errores > previo.errores) {
      Sonido.error();
      mostrarEquis(q);
    }
  }

  if (previo && ahora.fin && ahora.fin !== previo.fin) {
    Sonido.fanfarria();
  }

  previo = ahora;
}

function pintarPodio(vista, T) {
  const lugares = T.podio.map((id, k) => {
    if (id == null) {
      return '';
    }

    return `<div class="lugar-${k + 1}">
      <img src="assets/img/medalla-${k + 1}.svg" alt="Lugar ${k + 1}">
      <span class="nombre">${escapar(T.nombres[id])}</span>
    </div>`;
  });

  $('#equis').classList.remove('ver');
  vista.dataset.id = 'podio';
  vista.innerHTML = `<p class="centro grande">¡FELICIDADES!</p><div class="podio">${lugares.join('')}</div>`;
}

function pintarGanador(vista, s, nombre) {
  $('#equis').classList.remove('ver');
  vista.dataset.id = 'fin';
  vista.innerHTML = `<div class="centro final">
    <img src="assets/img/trofeo.svg" alt="Trofeo">
    <div class="grande">¡GANA ${nombre(s.fin)}!</div>
    <div class="subtitulo">
      ${nombre('a')} <span class="num">${s.pts.a}</span>
      ·
      <span class="num">${s.pts.b}</span> ${nombre('b')}
    </div>
  </div>`;
}

// Presentación del partido o de la ronda, con la tabla del torneo
function pintarPresentacion(vista, s, nombre) {
  const T = s.torneo;
  const hayResultados = T && T.partidos.some(p => p.etapa === 'liga' && p.ganador != null);
  let tablas = '';

  if (hayResultados && s.r === 0) {
    const html = T.grupos.map((_, g) => htmlTabla(T, g, id => escapar(T.nombres[id])));

    tablas = `<div class="tablas">${html.join('')}</div>`;
  }

  const etapa = T ? `${J.etiquetaPartido(T)} · ` : '';

  vista.dataset.id = '';
  vista.innerHTML = `<div class="centro">
    <div class="subtitulo">${etapa}Ronda ${s.r + 1} de ${s.porRonda.length}</div>
    <div class="grande">${nombre('a')} <span class="vs">VS</span> ${nombre('b')}</div>
    ${tablas}
  </div>`;
}

// La pregunta se arma una vez; después solo cambian clases para que se vea el giro
function armarPregunta(vista, s, q) {
  const pregunta = s.banco[q.i];

  const fichas = Array.from({ length: 6 }, (_, k) => {
    if (k >= pregunta.opciones.length) {
      return '<li class="vacia"><div class="ficha"><div class="cara frente"></div></div></li>';
    }

    return `<li>
      <div class="ficha">
        <div class="cara frente"><span class="circulo">${k + 1}</span></div>
        <div class="cara atras">
          <span class="txt">${escapar(pregunta.opciones[k])}</span>
          <span class="num">${q.pts[k]}</span>
        </div>
      </div>
    </li>`;
  });

  vista.innerHTML = `<div class="marcador" id="marcador"></div>
    <div class="pregunta">${escapar(pregunta.pregunta)}</div>
    <div id="banner"></div>
    <ol class="respuestas">${fichas.join('')}</ol>
    <div class="strikes" id="strikes"></div>`;
}

// Texto del aviso sobre las respuestas
function textoBanner(q, nombre) {
  if (q.fase === 'cerrada' && !q.gana) {
    return 'NADIE ACERTÓ';
  }

  if (q.fase === 'cerrada') {
    return q.ms ? `¡GANA ${nombre(q.gana)}!` : `PUNTOS PARA ${nombre(q.gana)}`;
  }

  if (q.fase === 'robo') {
    return `¡ROBO! CONTESTA ${nombre(otro(q.turno))}`;
  }

  if (q.ms) {
    return 'DESEMPATE: LA RESPUESTA MÁS ALTA GANA';
  }

  return '';
}

function pintarPregunta(vista, s, nombre) {
  const q = s.q;
  const id = `${s.r}.${q.i}`;

  if (vista.dataset.id !== id) {
    vista.dataset.id = id;
    armarPregunta(vista, s, q);
  }

  vista.querySelectorAll('.respuestas li').forEach((ficha, k) => {
    ficha.classList.toggle('revelada', !!q.rev[k]);
  });

  let activo = q.turno;

  if (q.fase === 'cerrada') {
    activo = null;
  } else if (q.fase === 'robo') {
    activo = otro(q.turno);
  }

  const equipo = lado => `<div class="equipo ${activo === lado ? 'turno' : ''}">
    <span class="nombre">${nombre(lado)}</span>
    <span class="num">${s.pts[lado]}</span>
  </div>`;

  $('#marcador').innerHTML = `${equipo('a')}
    <div class="bolsa"><span class="num">${q.bolsa}</span><small>BOLSA</small></div>
    ${equipo('b')}`;

  const banner = textoBanner(q, nombre);

  $('#banner').innerHTML = banner ? `<div class="banner">${banner}</div>` : '';
  $('#strikes').textContent = q.ms ? '' : '✕'.repeat(q.err);
}

function textoRonda(s) {
  if (!s || s.fin) {
    return '';
  }

  return s.q && s.q.ms ? 'DESEMPATE' : `RONDA ${s.r + 1}`;
}

function pintar() {
  const s = leer(CLAVE);
  const vista = $('#vista');

  sonar(s);
  $('#ronda').textContent = textoRonda(s);

  if (!s) {
    vista.dataset.id = '';
    vista.innerHTML = '<p class="centro grande">Esperando al anfitrión…</p>';
    return;
  }

  const nombre = lado => escapar(s.equipos[lado === 'a' ? 0 : 1]);

  if (s.torneo && s.torneo.podio) {
    pintarPodio(vista, s.torneo);
  } else if (s.fin) {
    pintarGanador(vista, s, nombre);
  } else if (!s.q) {
    pintarPresentacion(vista, s, nombre);
  } else {
    pintarPregunta(vista, s, nombre);
  }
}

// El primer clic activa el sonido y la pantalla completa
function activar() {
  Sonido.activar();

  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(() => {});
  }

  $('#velo').hidden = true;
}

$('#velo').addEventListener('click', activar);

$('#velo').addEventListener('keydown', evento => {
  if (evento.key === 'Enter' || evento.key === ' ') {
    activar();
  }
});

// Se redibuja cada vez que el panel guarda la partida
window.addEventListener('storage', evento => {
  if (evento.key === CLAVE) {
    pintar();
  }
});

pintar();
