// Sonidos generados en el navegador, sin archivos de audio
// El navegador pide un clic antes de permitir sonido

let contexto = null;

function tono(frecuencia, inicio, duracion, tipo = 'sine', volumen = 0.25) {
  const momento = contexto.currentTime + inicio;
  const oscilador = contexto.createOscillator();
  const ganancia = contexto.createGain();

  oscilador.type = tipo;
  oscilador.frequency.value = frecuencia;
  ganancia.gain.setValueAtTime(volumen, momento);
  ganancia.gain.exponentialRampToValueAtTime(0.001, momento + duracion);
  oscilador.connect(ganancia).connect(contexto.destination);
  oscilador.start(momento);
  oscilador.stop(momento + duracion);
}

export function activar() {
  contexto = contexto || new AudioContext();

  return contexto.resume();
}

// Al revelar una respuesta
export function revelar() {
  if (!contexto) {
    return;
  }

  tono(880, 0, 0.15);
  tono(1320, 0.1, 0.4);
}

// Errores
export function error() {
  if (!contexto) {
    return;
  }

  tono(110, 0, 0.7, 'sawtooth', 0.3);
  tono(117, 0, 0.7, 'square', 0.12);
}

// Al terminar el partido o el torneo
export function fanfarria() {
  if (!contexto) {
    return;
  }

  [523, 659, 784].forEach((frecuencia, i) => {
    tono(frecuencia, i * 0.18, 0.4, 'triangle');
  });

  tono(1047, 0.54, 1.2, 'triangle', 0.3);
}
