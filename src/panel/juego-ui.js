// Pantalla de juego del panel: marcador, estado, botones, teclas y rol del torneo
import * as J from '../core/juego.js';
import { $, escapar, htmlTabla } from '../shared/html.js';
import { app, accion, deshacer, terminar } from './estado.js';

function nombreEquipo(lado) {
  return app.s.equipos[lado === 'a' ? 0 : 1];
}

function nombreSeguro(lado) {
  return escapar(nombreEquipo(lado));
}

// Texto que guía al profesor en cada momento
function textoEstado() {
  const s = app.s;
  const q = s.q;
  const nombre = nombreEquipo;

  if (s.torneo && s.torneo.podio) {
    return '¡Torneo terminado! El podio está en el tablero.';
  }

  if (s.fin) {
    const despues = s.torneo ? 'Presiona Siguiente para el siguiente partido.' : 'El resultado está en el tablero.';

    return `¡Ganó ${nombre(s.fin)}! ${despues}`;
  }

  if (!q) {
    return `Ronda ${s.r + 1}: presiona Siguiente para sacar la primera pregunta (empieza con cara a cara).`;
  }

  const rival = q.turno === 'a' ? 'b' : 'a';

  if (q.fase === 'cerrada' && q.ms) {
    const resultado = q.gana ? `${nombre(q.gana)} gana el desempate.` : 'Ninguno acertó: Siguiente saca otra pregunta de desempate.';

    return `${resultado} Puedes revelar las demás respuestas.`;
  }

  if (q.fase === 'cerrada') {
    return `La bolsa (${q.bolsa}) fue para ${nombre(q.gana)}. Revela las que faltan y presiona Siguiente.`;
  }

  if (q.fase === 'cara' && !q.turno) {
    return 'Cara a cara: lee la pregunta y marca qué equipo contestó primero.';
  }

  if (q.fase === 'cara') {
    return `Cara a cara: contesta ${nombre(q.turno)}. Revela su respuesta o marca ✕. ` +
      'Gana el control de la pregunta la respuesta más alta (la #1 gana de inmediato).';
  }

  if (!q.turno) {
    return 'Desempate: marca qué equipo contesta primero.';
  }

  if (q.ms) {
    return `Desempate: contesta ${nombre(q.turno)} (una respuesta). Revela la que diga o marca ✕.`;
  }

  if (q.fase === 'robo') {
    return `¡Robo! ${nombre(rival)} da UNA respuesta: si está en el tablero se lleva ${q.bolsa}; ` +
      `si no (✕), son para ${nombre(q.turno)}.`;
  }

  return `Contesta ${nombre(q.turno)} · errores ${q.err}/3 · bolsa ${q.bolsa}`;
}

function nombreEtapa(T, p) {
  if (p.etapa === 'semi') {
    return 'Semifinal';
  }

  if (p.etapa === 'final') {
    return 'Final';
  }

  return T.grupos.length > 1 ? `Grupo ${'AB'[p.grupo]}` : 'Liga';
}

// Rol del torneo: tablas, partidos y podio
function pintarRol(T) {
  const nombre = id => escapar(T.nombres[id]);
  const tablas = T.grupos.map((_, g) => htmlTabla(T, g, nombre)).join('');

  const partidos = T.partidos.map((p, i) => {
    const clase = id => (p.ganador === id ? 'gano' : '');
    const puntos = lado => (p.pts ? p.pts[lado] : '');
    const enJuego = i === T.p && !T.podio ? ' ◀ en juego' : '';

    return `<li>
      ${nombreEtapa(T, p)}:
      <span class="${clase(p.a)}">${nombre(p.a)} ${puntos('a')}</span>
      –
      <span class="${clase(p.b)}">${puntos('b')} ${nombre(p.b)}</span>
      ${enJuego}
    </li>`;
  });

  let html = `<div class="fila tablas">${tablas}</div><ul>${partidos.join('')}</ul>`;

  if (T.podio) {
    const lugares = T.podio.map((id, k) => `${k + 1}° ${nombre(id)}`).join(' · ');

    html += `<p class="gano">Podio: ${lugares}</p>`;
  }

  $('#rol').innerHTML = html;
}

function tituloPartido() {
  const s = app.s;
  const T = s.torneo;
  const q = s.q;

  if (T && T.podio) {
    return 'Torneo terminado';
  }

  const etapa = T ? `${J.etiquetaPartido(T)} · ` : '';

  if (s.fin) {
    return `${etapa}Partido terminado`;
  }

  if (q && q.ms) {
    return `${etapa}Ronda ${s.r + 1} de ${s.porRonda.length} · Desempate`;
  }

  const total = s.porRonda[s.r];
  const enCurso = q && q.fase !== 'cerrada' ? 1 : 0;
  const numero = Math.min(s.jugadas + enCurso, total) || 1;

  return `${etapa}Ronda ${s.r + 1} de ${s.porRonda.length} · Pregunta ${numero} de ${total}`;
}

function pintarBotones() {
  const s = app.s;
  const q = s.q;
  const T = s.torneo;
  const puedeElegir = J.puedeElegirTurno(s);

  $('#turno').innerHTML = !q ? '' : ['a', 'b']
    .map(lado => {
      const clase = q.turno === lado ? 'activo' : '';
      const accionTexto = puedeElegir ? 'Contestó primero' : 'Contesta';

      return `<button data-turno="${lado}" class="${clase}" ${puedeElegir ? '' : 'disabled'}>
        ${accionTexto}: ${nombreSeguro(lado)} (${lado.toUpperCase()})
      </button>`;
    })
    .join('');

  $('#pregunta').innerHTML = q ? `<b>${escapar(s.banco[q.i].pregunta)}</b>` : '';

  $('#respuestas').innerHTML = !q ? '' : s.banco[q.i].opciones
    .map((texto, k) => {
      const bloqueada = q.rev[k] || (!q.turno && q.fase !== 'cerrada');

      return `<button data-k="${k}" class="${q.rev[k] ? 'revelada' : ''}" ${bloqueada ? 'disabled' : ''}>
        <span>${k + 1}. ${escapar(texto)}</span>
        <span>${q.pts[k]}</span>
      </button>`;
    })
    .join('');

  const torneoSigue = T && !T.podio;

  $('#deshacer').disabled = !app.hist.length;
  $('#error').disabled = !q || !q.turno || q.fase === 'cerrada';
  $('#resto').disabled = !q || q.fase !== 'cerrada' || q.rev.every(Boolean);
  $('#siguiente').disabled = (s.fin && !torneoSigue) || (q && q.fase !== 'cerrada');
}

export function pintarJuego() {
  const s = app.s;
  const T = s.torneo;

  $('#caja-rol').hidden = !T;

  if (T) {
    pintarRol(T);
  }

  $('#titulo-partido').textContent = tituloPartido();

  $('#marcador').innerHTML = `
    <div>${nombreSeguro('a')}<br><span class="num">${s.pts.a}</span></div>
    <div>vs</div>
    <div>${nombreSeguro('b')}<br><span class="num">${s.pts.b}</span></div>`;

  $('#estado').textContent = textoEstado();
  $('#aviso').textContent = s.aviso;

  pintarBotones();
}

// Teclas: A y B quién contesta, 1 a 6 revelar, X error, N siguiente, Z deshacer
function usarTeclado(evento) {
  const escribiendo = evento.target.closest?.('input, textarea');

  if (!app.s || evento.ctrlKey || evento.metaKey || evento.altKey || escribiendo) {
    return;
  }

  const tecla = evento.key.toLowerCase();

  if (tecla >= '1' && tecla <= '6') {
    accion(J.revelar, Number(tecla) - 1);
  } else if (tecla === 'a' || tecla === 'b') {
    accion(J.elegirTurno, tecla);
  } else if (tecla === 'x') {
    accion(J.error);
  } else if (tecla === 'n') {
    accion(J.siguiente);
  } else if (tecla === 'z') {
    deshacer();
  } else {
    return;
  }

  evento.preventDefault();
}

function confirmarTerminar() {
  if (confirm('¿Terminar la sesión? Se borra la partida guardada.')) {
    terminar();
  }
}

export function iniciarJuego() {
  $('#turno').addEventListener('click', evento => {
    const boton = evento.target.closest('[data-turno]');

    if (boton) {
      accion(J.elegirTurno, boton.dataset.turno);
    }
  });

  $('#respuestas').addEventListener('click', evento => {
    const boton = evento.target.closest('[data-k]');

    if (boton) {
      accion(J.revelar, Number(boton.dataset.k));
    }
  });

  $('#error').addEventListener('click', () => accion(J.error));
  $('#resto').addEventListener('click', () => accion(J.revelarResto));
  $('#siguiente').addEventListener('click', () => accion(J.siguiente));
  $('#deshacer').addEventListener('click', deshacer);
  $('#abrir').addEventListener('click', () => window.open('tablero.html', 'tablero'));
  $('#terminar').addEventListener('click', confirmarTerminar);
  document.addEventListener('keydown', usarTeclado);
}
