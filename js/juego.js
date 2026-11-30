// Lógica del juego sin DOM: la usan el panel, el tablero (global J) y las pruebas en Node.
// Las acciones modifican el estado `s` en su lugar; el panel guarda una copia antes de cada una para Deshacer.
// Sesión: 2 equipos ('a' y 'b'), varias rondas de N preguntas; gana quien sume más.
(function (raiz) {
  const ENCABEZADOS = ['Pregunta', 'Opción 1', 'Opción 2', 'Opción 3', 'Opción 4', 'Opción 5', 'Opción 6'];

  // filas: arreglo de arreglos tal como sale de la hoja; la fila 0 son encabezados.
  // Formato: Pregunta | Opción 1..6, de la más popular a la menos popular. Los puntos los pone la página.
  function validarFilas(filas) {
    const preguntas = [], errores = [];
    filas.slice(1).forEach((fila, i) => {
      const c = Array.from({ length: 7 }, (_, k) => (fila[k] == null ? '' : String(fila[k]).trim()));
      if (c.every(v => v === '')) return;
      const opciones = c.slice(1).filter(Boolean), err = [];
      if (!c[0]) err.push('falta la pregunta');
      if (opciones.length < 2) err.push('necesita al menos 2 opciones');
      const min = opciones.map(o => o.toLowerCase());
      const rep = [...new Set(opciones.filter((o, j) => min.indexOf(o.toLowerCase()) !== j))];
      if (rep.length) err.push(`opciones repetidas: ${rep.join(', ')}`);
      if (err.length) errores.push(`Fila ${i + 2}: ${err.join('; ')}`);
      else preguntas.push({ pregunta: c[0], opciones });
    });
    return { preguntas, errores };
  }

  // n valores enteros distintos (≥1) que suman 100, de mayor a menor: cortes al azar en 1..99.
  // Con n ≤ 6 casi siempre salen distintos al primer intento; si no, se vuelve a sortear.
  function repartir100(n, rng) {
    for (;;) {
      const cortes = new Set();
      while (cortes.size < n - 1) cortes.add(1 + Math.floor(rng() * 99));
      const c = [0, ...[...cortes].sort((a, b) => a - b), 100];
      const v = c.slice(1).map((x, i) => x - c[i]).sort((a, b) => b - a);
      if (new Set(v).size === n) return v;
    }
  }

  function barajar(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function nuevaSesion(banco, equipos, porRonda, rng = Math.random) {
    return {
      banco, equipos, porRonda,
      mazo: barajar(banco.map((_, i) => i), rng),
      pts: { a: 0, b: 0 }, r: 0, jugadas: 0, q: null, fin: null, aviso: '',
    };
  }

  // ---------- Torneo (3+ equipos): liga o grupos y luego eliminatorias; cada partido es una sesión completa ----------
  // Todos contra todos (método del círculo): lista de jornadas, cada una con sus pares; nadie descansa dos veces seguidas.
  function jornadas(ids) {
    const t = ids.length % 2 ? [...ids, null] : ids.slice(), n = t.length, out = [];
    for (let r = 0; r < n - 1; r++) {
      out.push([]);
      for (let i = 0; i < n / 2; i++) if (t[i] != null && t[n - 1 - i] != null) out[r].push([t[i], t[n - 1 - i]]);
      t.splice(1, 0, t.pop());
    }
    return out;
  }

  // Hasta 5 equipos: liga y final. 6 o 7: dos grupos y final entre los primeros. 8+: dos grupos, semifinales y final.
  function formato(n) {
    const tam = n <= 5 ? [n] : [Math.ceil(n / 2), Math.floor(n / 2)], semis = n >= 8;
    return { grupos: tam.length, semis, liga: tam.reduce((a, g) => a + g * (g - 1) / 2, 0), eliminatorias: semis ? 3 : 1 };
  }

  // Tabla de un grupo: partidos ganados y, en empate, puntos totales.
  function tabla(T, g) {
    const st = T.grupos[g].map(id => ({ id, pj: 0, pg: 0, pts: 0 }));
    T.partidos.forEach(p => {
      if (p.etapa !== 'liga' || p.grupo !== g || p.ganador == null) return;
      [['a', p.a], ['b', p.b]].forEach(([l, id]) => {
        const x = st.find(e => e.id === id);
        x.pj++;
        x.pts += p.pts[l];
        if (p.ganador === id) x.pg++;
      });
    });
    return st.sort((x, y) => y.pg - x.pg || y.pts - x.pts);
  }

  const partido = (a, b, etapa, grupo = null) => ({ a, b, etapa, grupo, pts: null, ganador: null });
  const perdedor = p => (p.ganador === p.a ? p.b : p.a);
  const mejor = (x, y) => y.pg - x.pg || y.pts - x.pts;

  function nuevoTorneo(banco, nombres, porRonda, porRondaFinal, rng = Math.random) {
    const ids = barajar(nombres.map((_, i) => i), rng), mitad = Math.ceil(ids.length / 2);
    const grupos = formato(ids.length).grupos === 1 ? [ids] : [ids.slice(0, mitad), ids.slice(mitad)];
    const porGrupo = grupos.map(jornadas), partidos = [];
    for (let r = 0; r < porGrupo[0].length; r++) // intercala los grupos jornada por jornada
      porGrupo.forEach((js, g) => (js[r] || []).forEach(([a, b]) => partidos.push(partido(a, b, 'liga', g))));
    const s = nuevaSesion(banco, null, porRonda, rng);
    s.torneo = { nombres, grupos, partidos, p: 0, porRonda, porRondaFinal, podio: null };
    cargarPartido(s);
    return s;
  }

  function cargarPartido(s) {
    const T = s.torneo, P = T.partidos[T.p];
    Object.assign(s, {
      equipos: [T.nombres[P.a], T.nombres[P.b]], porRonda: P.etapa === 'liga' ? T.porRonda : T.porRondaFinal,
      pts: { a: 0, b: 0 }, r: 0, jugadas: 0, q: null, fin: null,
    });
  }

  // Al acabar una etapa agrega la siguiente: liga → semifinales o final; semifinales → final; final → podio.
  function siguienteEtapa(T) {
    const ult = T.partidos[T.partidos.length - 1];
    if (ult.etapa === 'final') {
      const semis = T.partidos.filter(p => p.etapa === 'semi');
      let tercero;
      if (T.grupos.length === 1) tercero = tabla(T, 0).find(x => x.id !== ult.a && x.id !== ult.b).id;
      else if (semis.length) tercero = semis.map(p => ({ id: perdedor(p), pg: 0, pts: p.pts[p.ganador === p.a ? 'b' : 'a'] })).sort(mejor)[0].id;
      else tercero = [tabla(T, 0)[1], tabla(T, 1)[1]].sort(mejor)[0].id;
      T.podio = [ult.ganador, perdedor(ult), tercero];
    } else if (ult.etapa === 'semi') {
      const semis = T.partidos.filter(p => p.etapa === 'semi');
      T.partidos.push(partido(semis[0].ganador, semis[1].ganador, 'final'));
    } else if (T.grupos.length === 1) {
      const t = tabla(T, 0);
      T.partidos.push(partido(t[0].id, t[1].id, 'final'));
    } else {
      const A = tabla(T, 0), B = tabla(T, 1);
      if (formato(T.nombres.length).semis) T.partidos.push(partido(A[0].id, B[1].id, 'semi'), partido(B[0].id, A[1].id, 'semi'));
      else T.partidos.push(partido(A[0].id, B[0].id, 'final'));
    }
  }

  // Tabla de posiciones como HTML (panel y tablero); `nom(id)` debe devolver el nombre ya escapado.
  function htmlTabla(T, g, nom) {
    return `<table class="tabla"><caption>${T.grupos.length > 1 ? `Grupo ${'AB'[g]}` : 'Tabla'}</caption>
      <tr><th>#</th><th>Equipo</th><th>PJ</th><th>PG</th><th>Pts</th></tr>${tabla(T, g).map((x, i) =>
      `<tr><td>${i + 1}</td><td>${nom(x.id)}</td><td>${x.pj}</td><td>${x.pg}</td><td>${x.pts}</td></tr>`).join('')}</table>`;
  }

  // Nombre de la etapa del partido actual, igual en panel y tablero.
  function etiquetaPartido(T) {
    const P = T.partidos[T.p];
    if (P.etapa !== 'liga') return P.etapa === 'semi' ? 'Semifinal' : 'Final';
    const liga = T.partidos.filter(p => p.etapa === 'liga');
    return `${T.grupos.length > 1 ? `Grupo ${'AB'[P.grupo]}` : 'Liga'} · Partido ${liga.indexOf(P) + 1} de ${liga.length}`;
  }

  // Al terminar un partido: guarda el resultado y carga el siguiente (armando la siguiente etapa si hace falta).
  function siguientePartido(s) {
    const T = s.torneo, P = T.partidos[T.p];
    P.pts = { ...s.pts };
    P.ganador = P[s.fin];
    if (T.p + 1 === T.partidos.length) siguienteEtapa(T);
    if (T.podio) return;
    T.p++;
    cargarPartido(s);
  }

  const mult = s => s.r + 1; // oculto: la ronda N vale ×N
  const otro = lado => (lado === 'a' ? 'b' : 'a');

  // Cada pregunta empieza con cara a cara.
  function sacar(s, rng) {
    if (!s.mazo.length) {
      s.mazo = barajar(s.banco.map((_, i) => i), rng);
      s.aviso = 'Se acabaron las preguntas: se vuelven a usar las del banco.';
    }
    const i = s.mazo.pop(), n = s.banco[i].opciones.length;
    return { i, pts: repartir100(n, rng), rev: Array(n).fill(false), err: 0, x: 0, bolsa: 0, gana: null, ms: null,
      fase: 'cara', turno: null, cara: { a: null, b: null } };
  }

  // El profesor marca qué equipo contesta primero en el cara a cara (o en el desempate), antes de que nadie conteste.
  function puedeElegirTurno(s) {
    const q = s.q, c = q && (q.fase === 'cara' ? q.cara : q.ms);
    return !!c && q.fase !== 'cerrada' && c.a == null && c.b == null;
  }

  function elegirTurno(s, lado) {
    if (puedeElegirTurno(s)) s.q.turno = lado;
  }

  // Cara a cara: gana el control quien diga la respuesta más alta; la #1 gana de inmediato.
  function resolverCara(s) {
    const q = s.q, c = q.cara, t = q.turno, o = otro(t);
    let gana = null;
    if (c[t] === q.pts[0]) gana = t;
    else if (c[o] == null) { q.turno = o; return; }
    else if (c.a === 0 && c.b === 0) { q.cara = { a: null, b: null }; q.turno = o; return; } // ambos fallan: siguen
    else gana = c.a > c.b ? 'a' : 'b';
    q.turno = gana;
    q.fase = 'juego';
    if (q.rev.every(Boolean)) otorgar(s, gana);
  }

  function otorgar(s, lado) {
    const q = s.q;
    s.pts[lado] += q.bolsa;
    s.jugadas++;
    q.gana = lado;
    q.fase = 'cerrada';
  }

  // Desempate: cada equipo da una respuesta; gana la de más puntos. Si ambos fallan, otra pregunta.
  function resolverMS(s) {
    const q = s.q, m = q.ms;
    if (m.a == null || m.b == null) { q.turno = otro(q.turno); return; }
    q.fase = 'cerrada';
    if (m.a !== m.b) q.gana = m.a > m.b ? 'a' : 'b';
  }

  function revelar(s, k) {
    const q = s.q;
    if (!q || q.rev[k] !== false) return;
    if (q.fase === 'cerrada') { q.rev[k] = true; return; } // mostrar sin puntos
    if (!q.turno) return;
    q.rev[k] = true;
    const pts = q.pts[k];
    if (q.ms) { q.ms[q.turno] = pts; return resolverMS(s); }
    q.bolsa += pts * mult(s);
    if (q.fase === 'cara') { q.cara[q.turno] = pts; return resolverCara(s); }
    if (q.fase === 'robo') return otorgar(s, otro(q.turno)); // robo exitoso
    if (q.rev.every(Boolean)) otorgar(s, q.turno);
  }

  function error(s) {
    const q = s.q;
    if (!q || !q.turno || q.fase === 'cerrada') return;
    q.x++;
    if (q.ms) { q.ms[q.turno] = 0; return resolverMS(s); }
    if (q.fase === 'cara') { q.cara[q.turno] = 0; return resolverCara(s); }
    if (q.fase === 'robo') return otorgar(s, q.turno); // robo fallido: la bolsa se queda con quien contestaba
    if (++q.err === 3) q.fase = 'robo';
  }

  function revelarResto(s) {
    if (s.q && s.q.fase === 'cerrada') s.q.rev = s.q.rev.map(() => true);
  }

  function desempate(s, rng) {
    s.q = sacar(s, rng);
    Object.assign(s.q, { ms: { a: null, b: null }, fase: 'juego', turno: null, cara: null });
  }

  // Un solo botón "Siguiente": saca pregunta, cierra la ronda, pasa a desempate o termina la sesión.
  function siguiente(s, rng = Math.random) {
    const q = s.q;
    if (s.fin && s.torneo && !s.torneo.podio) return siguientePartido(s);
    if (s.fin || (q && q.fase !== 'cerrada')) return;
    if (q && q.ms) {
      if (q.gana) { s.fin = q.gana; s.q = null; } else desempate(s, rng);
      return;
    }
    if (q && s.jugadas >= s.porRonda[s.r]) { // fin de ronda
      s.q = null;
      if (s.r + 1 < s.porRonda.length) { s.r++; s.jugadas = 0; return; }
      if (s.pts.a !== s.pts.b) s.fin = s.pts.a > s.pts.b ? 'a' : 'b';
      else desempate(s, rng);
      return;
    }
    s.q = sacar(s, rng);
  }

  const J = {
    ENCABEZADOS, validarFilas, repartir100, nuevaSesion, nuevoTorneo, formato, tabla, htmlTabla, etiquetaPartido,
    mult, puedeElegirTurno, elegirTurno, revelar, error, revelarResto, siguiente,
  };
  if (typeof module !== 'undefined') module.exports = J;
  else raiz.J = J;
})(this);
