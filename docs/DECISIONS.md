# Registro de decisiones e incidencias

## 2027-01-01 · 0.1.0

| ID | Decisión / incidencia | Motivo / estado |
|---|---|---|
| D001 | Mantener `docs/SPEC.md` como fuente de verdad | Copia íntegra; sin cambios de requisitos aprobados. |
| D002 | Mantener nombre provisional Bush Flight, marca bytehive lab | Conforme a especificación. |
| D003 | Three.js 0.180.0, @types/three 0.180.0, TypeScript 5.9.3, Vite 6.4.1 fijados | Selección técnica de implementación; instalación y auditoría de seguridad pendientes. |
| D004 | Entrega LOCAL en ZIP, no sitio publicado | @Sites no expone herramienta de creación en esta sesión; código portable, sin acoplarse a proveedor. |
| D005 | Proxy aeronave, vegetación y construcciones propios | Ningún GLB o textura autorizados descargados. Es un sustituto temporal permitido por la especificación. |
| D006 | Mundo de 6 km × 6 km, semilla 271, malla 10 m, 36 sectores, pista 350 × 25 m | Valores iniciales; validar calidad/LOD y ajustar pista solo tras pruebas de física. |
| D007 | Física a 120 Hz y contacto equivalente de ruedas | Paso fijo aprobado como propuesta; contacto simplificado no satisface aún suspensión y geometría de ruedas finales. |
| D008 | Masa 680 kg, superficie 16,5 m², empuje máximo 3000 N; viento inicial cero | Parámetros provisionales de juego en JSON; calibración, viento y pérdidas pendientes. No son datos certificados de PA-18. |
| D009 | Cámara piloto sin cabina en esta versión | Se oculta el proxy opaco en primera persona para evitar vista bloqueada. Panel analógico real pendiente, no se modifica AC09. |
| D010 | No modificar requisitos ni introducir backend | Sin compras, sin cuentas nuevas, sin despliegue. |
| I001 | `npm view` falla con EAI_AGAIN (DNS registry.npmjs.org) | No se pudo instalar ni generar lockfile, ejecutar Vite o probar el navegador. No se simulan resultados. |
| I002 | Calidad visual y FPS sin medir | No hay captura verificada de WebGL. Revisar visualmente antes de cerrar etapa 1. |
| I003 | El aterrizaje suave se prueba desde aproximación inicializada, no circuito completo | No equivale al AC07 completo. Falta piloto humano y prueba de trayectoria completa. |
| I004 | Audio, panel de cabina, táctil, mapa, configuración persistente, perfiles y partículas no implementados | Pendientes de etapas 5–7, no eliminados del MVP. |
| I005 | Falta liberación completa de escena/listeners y vuelta a menú inicial | Reiniciar reutiliza el bucle y escena; prueba de diez reinicios en navegador pendiente. |

No hay solicitudes de cambio funcional/arquitectónico. Cualquier ajuste que exceda las propuestas técnicas de la especificación debe consultarse previamente con el usuario.

## v0.2.0

- Prioridad del usuario: audio y ayuda de mandos. Síntesis local Web Audio sin grabaciones externas; aproximación acústica provisional. Motor y hélice se derivan de RPM, viento de velocidad, rodadura de velocidad horizontal y contacto. Sin distinción de superficie ni ambiente natural todavía.
- Ayuda inferior derecha, opacidad inicial 48%, motor 70%, ambiente 60%; ajustables y persistentes. Se conserva el estado físico original, sin alterar geometría o parámetros de vuelo.
- Feedback v0.1.0 del usuario: despegue, aterrizaje, pérdida y fluidez probados; gráficos simples y contacto de cola poco natural. No equivale a aceptación de todos los criterios.

## v0.3.0 — Feedback de usuario y corrección
- El usuario confirma v0.2.0 satisfactoria en general; viento demasiado intenso, gráficos aún simples y penetración aparente de aeronave al aterrizar (captura aportada).
- Se silencia únicamente la capa de viento, conservando el resto de la mezcla. Revisar opción de volumen independiente en una etapa posterior si interesa; audio de viento de la especificación queda temporalmente desactivado por solicitud del usuario.
- Reemplazo de altura fija por envolvente vertical de tres ruedas orientadas, compartiendo geometría con el proxy. Asentamiento de cola a baja velocidad hacia ángulo geométrico. Simplificación: apoyo rígido, no tres fuerzas de suspensión independientes; impactos estructurales y terreno muy inclinado aún no validados.
- Se añade textura procedural repetible con mipmaps y segunda copa instanciada. Sin activos externos; composición geográfica y parámetros aerodinámicos conservados. Validar coste gráfico en navegador.

## v0.3.1
Tras feedback v0.3.0: se mantiene viento a cero; fricción diferenciada y freno estático, orientación de reposo según pendiente, detección de actitud extrema y golpes de fuselaje, eventos de contacto persistentes y árboles con volúmenes aproximados. Sin cambios en aerodinámica en vuelo ni recursos externos.

## v0.4.0 — Mejora visual incremental

- Feedback del usuario sobre v0.3.1: el simulador va mucho mejor; audio aún recuerda a MIDI pero aceptable provisionalmente. Solicita nueva versión completa tras borrar la carpeta anterior. Se mantiene la física y el audio byte a byte; el viento sigue silenciado.
- Implementación del siguiente salto gráfico: materiales PBR procedurales como sustitutos, perfiles de calidad, monitor F3, refinamientos iniciales de árboles, agua, aeródromo y avión. Se conserva composición del valle, dimensiones de pista y lago y lista de árboles original.
- Se eligió ampliar la iteración con prototipos visuales de los otros bloques v0.4.x en vez de declararlos finalizados; se mantienen pendientes de los criterios de aceptación. El proxy más detallado no es el modelo definitivo Super Cub. Manga de viento decorativa y colisiones de edificios pendientes; no se modificó el viento ni los coeficientes físicos.
- Las texturas de Poly Haven fueron identificadas como CC0. No se pudieron descargar directamente (red bloqueada). Se incluyó instalador opcional de desarrollo con presupuesto de tamaño, manifiesto y fallback; no es requisito de ejecución ni dependencia de producción. No se incorporaron archivos no autorizados.
- La física permanece WebGL-independiente. El terreno visual usa el cache de muestras exactas; su geometría no cambia por calidad. La vegetación sí usa LOD. Alto utiliza Water de Three.js y sombras más costosas; el valor automático parte de Medio y reduce calidad ante FPS sostenidamente bajos. Antialiasing fijo y resolución de texturas fija en esta iteración.
- I006: no se pudo instalar Three.js/Vite ni compilar el proyecto integral (EAI_AGAIN de npm). Shader, agua, nueva aeronave y FPS deben probarse en el navegador del usuario. No se cierra AC02, AC09, AC14, AC15 ni AC17 por inferencia.


## Adenda — transición LEIS (1 de enero de 2027)
| ID | Estado | Decisión / razón |
|---|---|---|
| ADR-LEIS-01 | Solicitada | Recrear LEIS y entorno real; audiencia de evaluación: pilotos locales. |
| ADR-LEIS-02 | Conservada | Three.js/WebGL2, TS, Vite, física propia, Hostinger estático, sin QGIS/Blender inicialmente. |
| ADR-LEIS-03 | Propuesta aceptada como dirección de trabajo | Mantener procedural para regresión y añadir proveedor geográfico. |
| ADR-LEIS-04 | Pendiente | AOI 20×20 km y núcleo 2×2 km; verificar cobertura, rendimiento y aprobar límites. |
| ADR-LEIS-05 | Pendiente | CRS, datum, datasets, licencia, resolución y pipeline Python/GDAL. |
| ADR-LEIS-06 | Conservada | Viento acústico apagado; audio sintetizado aceptable temporalmente. |
| ADR-LEIS-07 | Solicitada | Trasladar implementación a Codex local; documentación y Git como continuidad. |
| ADR-LEIS-08 | Pendiente | Modelo GLB definitivo, cabina, audio real, métricas y beta. |

Feedback v0.4.0: al propietario le gusta el progreso pero considera necesario un salto de calidad y un entorno reconocible. Las capturas muestran proxy amarillo, construcciones y vegetación simplificadas; no acreditan FPS ni precisión geográfica. Las características exactas de LEIS no han sido verificadas en esta entrega. No se modificó código. Revisar las decisiones históricas en auditoría sin reescribirlas retroactivamente.

## 2027-01-01 · Auditoría G0

- ADR-LEIS-09. El propietario solicita copia en GitHub con main, pre y dev. Base portable en main y pre, auditoría en dev. Referencia original v0.4.0 privada local. No implica autorización de despliegue. I006 superada para pruebas y build en esta máquina.
- ADR-LEIS-10. [Auditoría](AUDIT_LEIS.md) registra punto y dimensiones publicados. Se mantiene la pista del valle. No inferir rumbo verdadero de los designadores. ADR-LEIS-04 y 05 siguen pendientes de G1. Ninguna ampliación de presupuesto aprobada.

## 2027-01-01 · G1 aprobada por el propietario

- ADR-LEIS-11. Autorizados estudio de 20 × 20 km, núcleo de 2 × 2 km, Python/GDAL, prioridad CNIG/PNOA, arranque 50 MB y total experimental 120 MB. El [informe G0](AUDIT_LEIS.md) conserva el estado anterior a la aprobación.
- ADR-LEIS-12. Primera sección vertical en dev sobre 0.4.0. El WCS del SCNE permite recortar sin bajar hojas enteras. Para comprobar escala y eje se incorporan dos vistas ortofotográficas estáticas. MDT25 exterior remuestreado a 40 m para limitar memoria y geometría. Streaming, LOD dinámico y modelado pendientes. Conservar valle al abrir la raíz hasta validar G2.
