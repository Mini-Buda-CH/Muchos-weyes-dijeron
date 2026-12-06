// Pruebas del torneo de 3 o más equipos
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../src/core/juego.js';
import { banco, semilla, jugarHasta } from './ayudas.js';

function jugarTorneo(n, rng) {
  const nombres = Array.from({ length: n }, (_, i) => `E${i}`);
  const s = J.nuevoTorneo(banco(60), nombres, [1], [2], rng);

  jugarHasta(s, rng, () => s.torneo.podio, 50000);

  return s;
}

test('formato del torneo según el número de equipos', () => {
  assert.deepEqual(J.formato(3), { grupos: 1, semis: false, liga: 3, eliminatorias: 1 });
  assert.deepEqual(J.formato(5), { grupos: 1, semis: false, liga: 10, eliminatorias: 1 });
  assert.deepEqual(J.formato(6), { grupos: 2, semis: false, liga: 6, eliminatorias: 1 });
  assert.deepEqual(J.formato(7), { grupos: 2, semis: false, liga: 9, eliminatorias: 1 });
  assert.deepEqual(J.formato(8), { grupos: 2, semis: true, liga: 12, eliminatorias: 3 });
});

for (const n of [3, 4, 5, 6, 7, 8, 9, 10]) {
  test(`torneo de ${n} equipos: todos juegan la liga completa de su grupo, sin pase directo`, () => {
    const s = jugarTorneo(n, semilla(n));
    const T = s.torneo;
    const f = J.formato(n);
    const liga = T.partidos.filter(p => p.etapa === 'liga');

    assert.equal(liga.length, f.liga);
    assert.equal(T.partidos.length - liga.length, f.eliminatorias);

    T.grupos.forEach(grupo => {
      grupo.forEach(id => {
        const jugados = liga.filter(p => p.a === id || p.b === id);

        assert.equal(jugados.length, grupo.length - 1, 'juega contra todos los de su grupo');

        grupo
          .filter(rival => rival !== id)
          .forEach(rival => {
            assert.ok(jugados.some(p => p.a === rival || p.b === rival));
          });
      });
    });

    T.partidos.forEach(p => {
      assert.ok(p.ganador === p.a || p.ganador === p.b);
    });

    const final = T.partidos[T.partidos.length - 1];

    assert.equal(final.etapa, 'final');

    if (f.grupos === 1) {
      const posiciones = J.tabla(T, 0);

      assert.deepEqual([final.a, final.b], [posiciones[0].id, posiciones[1].id], 'final entre 1° y 2°');
    }

    assert.equal(new Set(T.podio).size, 3);
    assert.ok(T.podio.every(id => id != null));
    assert.deepEqual(T.podio.slice(0, 2).sort(), [final.a, final.b].sort());
  });
}

test('las eliminatorias usan sus propias rondas', () => {
  const s = jugarTorneo(3, semilla(9));

  assert.deepEqual(s.porRonda, [2], 'la final usó las rondas de eliminatoria');
});
