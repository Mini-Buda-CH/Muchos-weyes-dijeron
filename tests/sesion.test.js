// Pruebas de la sesión de 2 equipos
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../src/core/juego.js';
import { banco, semilla, jugarHasta } from './ayudas.js';

function sesion(porRonda = [2]) {
  return J.nuevaSesion(banco(20), ['A', 'B'], porRonda, semilla());
}

// El equipo dice la respuesta #1 y gana el control
function ganarCara(s, lado) {
  J.elegirTurno(s, lado);
  J.revelar(s, 0);
}

test('sesión completa al azar termina con un ganador', () => {
  for (let n = 1; n <= 20; n++) {
    const rng = semilla(n);
    const s = J.nuevaSesion(banco(30), ['A', 'B'], [2, 3, 1], rng);

    jugarHasta(s, rng, () => s.fin, 5000);

    assert.equal(s.r, 2, 'jugó las 3 rondas');

    if (s.pts.a !== s.pts.b) {
      assert.equal(s.fin, s.pts.a > s.pts.b ? 'a' : 'b');
    }
  }
});

test('cada pregunta empieza con cara a cara, también dentro de la misma ronda', () => {
  const s = sesion([2, 1]);

  J.siguiente(s);
  assert.equal(s.q.fase, 'cara');

  ganarCara(s, 'b');
  assert.deepEqual([s.q.fase, s.q.turno], ['juego', 'b']);

  J.revelar(s, 1);
  J.revelar(s, 2);
  J.siguiente(s);
  assert.deepEqual([s.q.fase, s.q.turno, J.puedeElegirTurno(s)], ['cara', null, true], '2ª pregunta con cara a cara');

  ganarCara(s, 'a');
  J.error(s);
  J.error(s);
  J.error(s);

  // b roba
  J.revelar(s, 1);

  // Fin de la ronda 1
  J.siguiente(s);
  assert.deepEqual([s.q, s.r], [null, 1]);

  J.siguiente(s);
  assert.equal(s.q.fase, 'cara', 'la ronda 2 también empieza con cara a cara');
});

test('cara a cara: si el primero no dice la #1, contesta el otro y gana la más alta', () => {
  const s = sesion();

  J.siguiente(s);
  J.elegirTurno(s, 'a');
  J.revelar(s, 2);
  assert.equal(s.q.turno, 'b');

  J.elegirTurno(s, 'a');
  assert.equal(s.q.turno, 'b', 'ya no se cambia quién contesta');

  J.revelar(s, 1);
  assert.deepEqual([s.q.fase, s.q.turno, s.q.err], ['juego', 'b', 0]);
  assert.equal(s.q.bolsa, s.q.pts[1] + s.q.pts[2]);
});

test('cara a cara: si los dos fallan, siguen alternando; un error no cuenta como strike', () => {
  const s = sesion();

  J.siguiente(s);
  J.elegirTurno(s, 'a');
  J.error(s);
  J.error(s);
  assert.deepEqual([s.q.fase, s.q.turno, s.q.err], ['cara', 'a', 0], 'alterna: a, b, a');

  J.error(s);
  J.revelar(s, 2);
  assert.deepEqual([s.q.fase, s.q.turno], ['juego', 'b']);
});

test('multiplicador oculto por ronda', () => {
  const s = sesion([1, 1]);

  J.siguiente(s);
  ganarCara(s, 'a');
  assert.equal(s.q.bolsa, s.q.pts[0]);

  J.revelar(s, 1);
  J.revelar(s, 2);
  J.siguiente(s);
  J.siguiente(s);
  ganarCara(s, 'a');
  assert.equal(s.q.bolsa, s.q.pts[0] * 2);
});

test('3 errores: robo exitoso se lleva la bolsa', () => {
  const s = sesion();

  J.siguiente(s);
  J.elegirTurno(s, 'a');
  J.revelar(s, 1);

  // b falla el cara a cara y a gana el control
  J.error(s);

  J.error(s);
  J.error(s);
  J.error(s);
  assert.equal(s.q.fase, 'robo');

  J.revelar(s, 2);
  assert.deepEqual(s.pts, { a: 0, b: s.q.pts[1] + s.q.pts[2] });
});

test('robo fallido deja la bolsa al equipo original', () => {
  const s = sesion();

  J.siguiente(s);
  J.elegirTurno(s, 'a');
  J.revelar(s, 1);

  // b falla el cara a cara
  J.error(s);

  J.error(s);
  J.error(s);
  J.error(s);
  J.error(s);
  assert.deepEqual(s.pts, { a: s.q.pts[1], b: 0 });

  J.revelarResto(s);
  assert.ok(s.q.rev.every(Boolean));
  assert.deepEqual(s.pts, { a: s.q.pts[1], b: 0 }, 'revelar el resto no da puntos');
});

test('empate al final: desempate, gana la respuesta más alta y no suma puntos', () => {
  const s = sesion([1]);

  J.siguiente(s);
  ganarCara(s, 'a');
  J.revelar(s, 1);
  J.revelar(s, 2);

  // Forzar empate al final
  s.pts = { a: 40, b: 40 };

  J.siguiente(s);
  assert.ok(s.q.ms, 'empate lleva a desempate');
  assert.deepEqual([s.q.fase, s.fin], ['juego', null]);

  // Ambos fallan
  J.elegirTurno(s, 'b');
  J.error(s);
  J.error(s);

  J.siguiente(s);
  assert.ok(s.q.ms, 'otra pregunta de desempate');

  J.elegirTurno(s, 'a');
  J.revelar(s, 2);
  assert.equal(s.q.turno, 'b');

  J.revelar(s, 0);
  J.siguiente(s);
  assert.deepEqual([s.fin, s.pts], ['b', { a: 40, b: 40 }]);
});
