# Fases y tareas

El proyecto avanza por fases cortas; cada una termina con pruebas en verde y su propio cambio en git.

## 1. Requisitos
- [x] Analizar el Excel original y sus reglas.
- [x] Definir el formato de preguntas con el autor.
- [x] Definir las reglas de sesión, cara a cara, robo y desempate.
- [x] Definir el torneo sin pase directo.

## 2. Diseño
- [x] Aplicar la guía DESIGN.md del autor.
- [x] Integrar el logo.
- [x] Auditoría con impeccable, ui-ux-pro-max, hallmark y taste-skill ([reporte](auditoria-diseno.md)).

## 3. Codificación
- [x] Lógica del juego separada por dominio en `src/core/`.
- [x] Panel del profesor y tablero del proyector.
- [x] Carga de preguntas desde Excel y plantilla descargable.
- [x] Torneo con liga, grupos y eliminatorias.
- [x] Estructura estándar y formato de una declaración por línea.

## 4. Pruebas
- [x] 21 pruebas de la lógica (`npm test`).
- [x] Pruebas en navegador de una sesión completa y de un torneo de 5 equipos.
- [ ] Probar en Windows con el servidor local de PowerShell.

## 5. Mantenimiento
- [ ] Confirmar la licencia de las medallas y el trofeo (posible atribución a Flaticon).
- [ ] Elegir una licencia para el proyecto antes de hacerlo público.
- [ ] Opción de "pasar o jugar" después del cara a cara.
- [ ] Temporizador opcional para contestar.
- [ ] Desempate adicional en la tabla cuando dos equipos empatan en ganados y puntos.
