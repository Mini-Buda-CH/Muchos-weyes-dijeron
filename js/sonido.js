// Sonidos generados con Web Audio (sin archivos ni derechos de autor). El navegador exige un clic antes de sonar.
var Sonido = (function () {
  let ctx = null;
  function tono(f, inicio, dur, tipo = 'sine', vol = 0.25) {
    const t = ctx.currentTime + inicio, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo;
    o.frequency.value = f;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + dur);
  }
  return {
    activar() { ctx = ctx || new AudioContext(); return ctx.resume(); },
    revelar() { if (!ctx) return; tono(880, 0, 0.15); tono(1320, 0.1, 0.4); },
    error() { if (!ctx) return; tono(110, 0, 0.7, 'sawtooth', 0.3); tono(117, 0, 0.7, 'square', 0.12); },
    fanfarria() {
      if (!ctx) return;
      [523, 659, 784].forEach((f, i) => tono(f, i * 0.18, 0.4, 'triangle'));
      tono(1047, 0.54, 1.2, 'triangle', 0.3);
    },
  };
})();
