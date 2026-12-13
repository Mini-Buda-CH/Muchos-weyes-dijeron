# Requisitos

## Propósito
Juego de repaso para el salón al estilo de los concursos de encuestas. El profesor carga sus preguntas
desde Excel, controla el juego desde un panel y proyecta un tablero para el grupo.

## Usuarios
- **Profesor:** prepara las preguntas y dirige el juego desde su computadora.
- **Alumnos:** juegan en equipos y ven el tablero en el proyector.

## Preguntas
- Se cargan desde una hoja de Excel con las columnas `Pregunta | Opción 1 … Opción 6`.
- De 2 a 6 opciones por pregunta, sin repetir, de la más popular a la menos popular.
- La página no trae preguntas precargadas; siempre inicia en 0.
- La plantilla descargable solo trae una pregunta de ejemplo y una hoja de instrucciones.
- Cada vez que sale una pregunta, la página reparte 100 puntos al azar entre sus opciones:
  enteros distintos y de mayor a menor según el orden de las opciones.
- Las filas con errores se reportan con su número de fila y no se cargan.

## Sesión de 2 equipos
- Una sesión tiene varias rondas y cada ronda tiene N preguntas (configurable por ronda).
- Cada pregunta empieza con cara a cara: el profesor marca qué equipo contestó primero.
  La respuesta #1 gana el control de inmediato; si no, contesta el otro equipo y gana la más alta.
  Si los dos fallan, siguen alternando.
- Lo revelado en el cara a cara ya suma a la bolsa.
- Cada error suena el buzzer. Con 3 errores el otro equipo puede robar con una respuesta:
  si acierta se lleva la bolsa; si falla, la bolsa es del equipo original.
- Después se revelan las respuestas pendientes, sin puntos.
- La ronda N multiplica los puntos por N; no se muestra en pantalla.
- Gana el equipo con más puntos. Si empatan, se juega una pregunta de desempate.

## Torneo de 3 o más equipos
- Nadie avanza sin jugar; no hay pase directo.
- Hasta 5 equipos: liga de todos contra todos y final entre el 1° y el 2°.
- 6 o 7 equipos: dos grupos y final entre los primeros de cada grupo.
- 8 o más: dos grupos, semifinales cruzadas y final.
- Tabla de posiciones: partidos ganados; si empatan, puntos totales; si siguen empatados, el resultado
  del partido entre ellos y, al final, el sorteo inicial.
- La liga y las eliminatorias tienen rondas configurables por separado.
- Al final, podio de 3 lugares.

## Requisitos técnicos
- Página estática publicada con GitHub Pages; sin servidor ni base de datos.
- Sin GitHub Actions.
- Panel y tablero se sincronizan en el mismo navegador mediante `localStorage`.
- La partida se guarda sola y se recupera al recargar.
- Funciona en Chrome y Edge, en GitHub Pages o con un servidor local.
