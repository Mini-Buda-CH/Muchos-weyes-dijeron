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
- [x] Medallas y trofeo propios en SVG, sin depender de imágenes de terceros.
- [x] Licencia MIT para el proyecto.
- [x] Desempate de la tabla por el resultado entre los dos equipos.
- [x] Favicon con el logo y botón Proyector con ícono.

Descartado por ahora: opción de "pasar o jugar" y temporizador para contestar.
