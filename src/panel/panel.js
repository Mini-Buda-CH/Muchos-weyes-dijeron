// Arranque del panel del profesor
import { $ } from '../shared/html.js';
import { app, alCambiar } from './estado.js';
import { iniciarConfiguracion, pintarConfig } from './configuracion.js';
import { iniciarJuego, pintarJuego } from './juego-ui.js';

function pintar() {
  $('#config').hidden = !!app.s;
  $('#juego').hidden = !app.s;

  if (app.s) {
    pintarJuego();
  } else {
    pintarConfig();
  }
}

alCambiar(pintar);
iniciarConfiguracion();
iniciarJuego();
pintar();
