// Torneo de 3 o más equipos: liga o grupos y luego eliminatorias
// Cada partido es una sesión completa de 2 equipos
import { barajar } from './preguntas.js';
import { nuevaSesion } from './sesion.js';

// Todos contra todos por jornadas; nadie descansa dos veces seguidas
function jornadas(ids) {
  const lista = ids.length % 2 ? [...ids, null] : ids.slice();
  const n = lista.length;
  const resultado = [];

  for (let r = 0; r < n - 1; r++) {
    const jornada = [];

    for (let i = 0; i < n / 2; i++) {
      const a = lista[i];
      const b = lista[n - 1 - i];

      if (a != null && b != null) {
        jornada.push([a, b]);
      }
    }

    resultado.push(jornada);
    lista.splice(1, 0, lista.pop());
  }

  return resultado;
}

// Hasta 5 equipos: liga y final
// 6 o 7: dos grupos y final entre los primeros
// 8 o más: dos grupos, semifinales y final
export function formato(n) {
  const tamanos = n <= 5 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)];
  const semis = n >= 8;
  const liga = tamanos.reduce((total, g) => total + (g * (g - 1)) / 2, 0);

  return {
    grupos: tamanos.length,
    semis,
    liga,
    eliminatorias: semis ? 3 : 1,
  };
}

function comparar(x, y) {
  return y.pg - x.pg || y.pts - x.pts;
}

// Si siguen empatados, queda arriba el que ganó el partido entre ellos
function entreEllos(T, g, x, y) {
  const partido = T.partidos.find(p => {
    const sonEllos = (p.a === x.id && p.b === y.id) || (p.a === y.id && p.b === x.id);

    return p.etapa === 'liga' && p.grupo === g && p.ganador != null && sonEllos;
  });

  if (!partido) {
    return 0;
  }

  return partido.ganador === x.id ? -1 : 1;
}

// Tabla de un grupo: partidos ganados, puntos totales y resultado entre ellos
// El último desempate es el sorteo inicial de los grupos
export function tabla(T, g) {
  const filas = T.grupos[g].map(id => ({ id, pj: 0, pg: 0, pts: 0 }));

  T.partidos.forEach(p => {
    if (p.etapa !== 'liga' || p.grupo !== g || p.ganador == null) {
      return;
    }

    [['a', p.a], ['b', p.b]].forEach(([lado, id]) => {
      const fila = filas.find(f => f.id === id);

      fila.pj++;
      fila.pts += p.pts[lado];

      if (p.ganador === id) {
        fila.pg++;
      }
    });
  });

  return filas.sort((x, y) => comparar(x, y) || entreEllos(T, g, x, y));
}

function partido(a, b, etapa, grupo = null) {
  return {
    a,
    b,
    etapa,
    grupo,
    pts: null,
    ganador: null,
  };
}

function perdedor(p) {
  return p.ganador === p.a ? p.b : p.a;
}

export function nuevoTorneo(banco, nombres, porRonda, porRondaFinal, rng = Math.random) {
  const ids = barajar(nombres.map((_, i) => i), rng);
  const mitad = Math.ceil(ids.length / 2);
  const grupos = formato(ids.length).grupos === 1 ? [ids] : [ids.slice(0, mitad), ids.slice(mitad)];
  const porGrupo = grupos.map(jornadas);
  const partidos = [];

  // Intercala los grupos jornada por jornada
  for (let r = 0; r < porGrupo[0].length; r++) {
    porGrupo.forEach((lista, g) => {
      (lista[r] || []).forEach(([a, b]) => {
        partidos.push(partido(a, b, 'liga', g));
      });
    });
  }

  const s = nuevaSesion(banco, null, porRonda, rng);

  s.torneo = {
    nombres,
    grupos,
    partidos,
    p: 0,
    porRonda,
    porRondaFinal,
    podio: null,
  };

  cargarPartido(s);

  return s;
}

function cargarPartido(s) {
  const T = s.torneo;
  const P = T.partidos[T.p];

  s.equipos = [T.nombres[P.a], T.nombres[P.b]];
  s.porRonda = P.etapa === 'liga' ? T.porRonda : T.porRondaFinal;
  s.pts = { a: 0, b: 0 };
  s.r = 0;
  s.jugadas = 0;
  s.q = null;
  s.fin = null;
}

function tercerLugar(T, final) {
  const semis = T.partidos.filter(p => p.etapa === 'semi');

  if (T.grupos.length === 1) {
    return tabla(T, 0).find(fila => fila.id !== final.a && fila.id !== final.b).id;
  }

  if (semis.length) {
    const perdedores = semis.map(p => {
      const lado = p.ganador === p.a ? 'b' : 'a';

      return { id: perdedor(p), pg: 0, pts: p.pts[lado] };
    });

    return perdedores.sort(comparar)[0].id;
  }

  return [tabla(T, 0)[1], tabla(T, 1)[1]].sort(comparar)[0].id;
}

// Al terminar una etapa agrega la siguiente o calcula el podio
function siguienteEtapa(T) {
  const ultimo = T.partidos[T.partidos.length - 1];

  if (ultimo.etapa === 'final') {
    T.podio = [ultimo.ganador, perdedor(ultimo), tercerLugar(T, ultimo)];
    return;
  }

  if (ultimo.etapa === 'semi') {
    const semis = T.partidos.filter(p => p.etapa === 'semi');

    T.partidos.push(partido(semis[0].ganador, semis[1].ganador, 'final'));
    return;
  }

  if (T.grupos.length === 1) {
    const posiciones = tabla(T, 0);

    T.partidos.push(partido(posiciones[0].id, posiciones[1].id, 'final'));
    return;
  }

  const grupoA = tabla(T, 0);
  const grupoB = tabla(T, 1);

  if (formato(T.nombres.length).semis) {
    T.partidos.push(partido(grupoA[0].id, grupoB[1].id, 'semi'));
    T.partidos.push(partido(grupoB[0].id, grupoA[1].id, 'semi'));
  } else {
    T.partidos.push(partido(grupoA[0].id, grupoB[0].id, 'final'));
  }
}

// Guarda el resultado del partido y carga el siguiente
export function siguientePartido(s) {
  const T = s.torneo;
  const P = T.partidos[T.p];

  P.pts = { ...s.pts };
  P.ganador = P[s.fin];

  if (T.p + 1 === T.partidos.length) {
    siguienteEtapa(T);
  }

  if (T.podio) {
    return;
  }

  T.p++;
  cargarPartido(s);
}

// Nombre de la etapa del partido actual
export function etiquetaPartido(T) {
  const P = T.partidos[T.p];

  if (P.etapa === 'semi') {
    return 'Semifinal';
  }

  if (P.etapa === 'final') {
    return 'Final';
  }

  const liga = T.partidos.filter(p => p.etapa === 'liga');
  const nombre = T.grupos.length > 1 ? `Grupo ${'AB'[P.grupo]}` : 'Liga';

  return `${nombre} · Partido ${liga.indexOf(P) + 1} de ${liga.length}`;
}
