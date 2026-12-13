// Sesión de 2 equipos: rondas de preguntas, cara a cara, robo y desempate
import { barajar, repartir100 } from './preguntas.js';

export function nuevaSesion(banco, equipos, porRonda, rng = Math.random) {
  return {
    banco,
    equipos,
    porRonda,
    mazo: barajar(banco.map((_, i) => i), rng),
    pts: { a: 0, b: 0 },
    r: 0,
    jugadas: 0,
    q: null,
    fin: null,
    aviso: '',
  };
}

// La ronda N vale por N; no se muestra en pantalla
export function mult(s) {
  return s.r + 1;
}

export function otro(lado) {
  return lado === 'a' ? 'b' : 'a';
}

// Saca una pregunta nueva; siempre empieza con cara a cara
function sacar(s, rng) {
  if (!s.mazo.length) {
    s.mazo = barajar(s.banco.map((_, i) => i), rng);
    s.aviso = 'Se acabaron las preguntas: se vuelven a usar las del banco.';
  }

  const i = s.mazo.pop();
  const n = s.banco[i].opciones.length;

  return {
    i,
    pts: repartir100(n, rng),
    rev: Array(n).fill(false),
    err: 0,
    x: 0,
    bolsa: 0,
    gana: null,
    ms: null,
    fase: 'cara',
    turno: null,
    cara: { a: null, b: null },
  };
}

// Se elige quién contesta primero solo antes de que alguien conteste
export function puedeElegirTurno(s) {
  const q = s.q;

  if (!q || q.fase === 'cerrada') {
    return false;
  }

  const respuestas = q.fase === 'cara' ? q.cara : q.ms;

  return !!respuestas && respuestas.a == null && respuestas.b == null;
}

export function elegirTurno(s, lado) {
  if (puedeElegirTurno(s)) {
    s.q.turno = lado;
  }
}

// Cara a cara: gana la respuesta más alta y la #1 gana de inmediato
function resolverCara(s) {
  const q = s.q;
  const cara = q.cara;
  const turno = q.turno;
  const rival = otro(turno);
  let gana = null;

  if (cara[turno] === q.pts[0]) {
    gana = turno;
  } else if (cara[rival] == null) {
    q.turno = rival;
    return;
  } else if (cara.a === 0 && cara.b === 0) {
    q.cara = { a: null, b: null };
    q.turno = rival;
    return;
  } else {
    gana = cara.a > cara.b ? 'a' : 'b';
  }

  q.turno = gana;
  q.fase = 'juego';

  if (q.rev.every(Boolean)) {
    otorgar(s, gana);
  }
}

function otorgar(s, lado) {
  const q = s.q;

  s.pts[lado] += q.bolsa;
  s.jugadas++;
  q.gana = lado;
  q.fase = 'cerrada';
}

// Desempate: cada equipo da una respuesta y gana la más alta
function resolverDesempate(s) {
  const q = s.q;
  const respuestas = q.ms;

  if (respuestas.a == null || respuestas.b == null) {
    q.turno = otro(q.turno);
    return;
  }

  q.fase = 'cerrada';

  if (respuestas.a !== respuestas.b) {
    q.gana = respuestas.a > respuestas.b ? 'a' : 'b';
  }
}

export function revelar(s, k) {
  const q = s.q;

  if (!q || q.rev[k] !== false) {
    return;
  }

  // Con la pregunta cerrada solo se muestra, sin puntos
  if (q.fase === 'cerrada') {
    q.rev[k] = true;
    return;
  }

  if (!q.turno) {
    return;
  }

  q.rev[k] = true;

  const pts = q.pts[k];

  if (q.ms) {
    q.ms[q.turno] = pts;
    resolverDesempate(s);
    return;
  }

  q.bolsa += pts * mult(s);

  if (q.fase === 'cara') {
    q.cara[q.turno] = pts;
    resolverCara(s);
    return;
  }

  // Robo exitoso
  if (q.fase === 'robo') {
    otorgar(s, otro(q.turno));
    return;
  }

  if (q.rev.every(Boolean)) {
    otorgar(s, q.turno);
  }
}

// Errores
export function error(s) {
  const q = s.q;

  if (!q || !q.turno || q.fase === 'cerrada') {
    return;
  }

  q.x++;

  if (q.ms) {
    q.ms[q.turno] = 0;
    resolverDesempate(s);
    return;
  }

  if (q.fase === 'cara') {
    q.cara[q.turno] = 0;
    resolverCara(s);
    return;
  }

  // Robo fallido: la bolsa se queda con el equipo que contestaba
  if (q.fase === 'robo') {
    otorgar(s, q.turno);
    return;
  }

  q.err++;

  if (q.err === 3) {
    q.fase = 'robo';
  }
}

export function revelarResto(s) {
  if (s.q && s.q.fase === 'cerrada') {
    s.q.rev = s.q.rev.map(() => true);
  }
}

function desempate(s, rng) {
  s.q = sacar(s, rng);
  s.q.ms = { a: null, b: null };
  s.q.fase = 'juego';
  s.q.cara = null;
}

// Avanza la sesión: saca pregunta, cierra la ronda, pasa a desempate o termina
export function siguienteEnSesion(s, rng) {
  const q = s.q;

  if (s.fin || (q && q.fase !== 'cerrada')) {
    return;
  }

  if (q && q.ms) {
    if (q.gana) {
      s.fin = q.gana;
      s.q = null;
    } else {
      desempate(s, rng);
    }

    return;
  }

  if (q && s.jugadas >= s.porRonda[s.r]) {
    s.q = null;

    if (s.r + 1 < s.porRonda.length) {
      s.r++;
      s.jugadas = 0;
      return;
    }

    if (s.pts.a !== s.pts.b) {
      s.fin = s.pts.a > s.pts.b ? 'a' : 'b';
    } else {
      desempate(s, rng);
    }

    return;
  }

  s.q = sacar(s, rng);
}
