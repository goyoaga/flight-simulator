# Criterios de aceptación y evidencia
**bytehive lab · 1 de enero de 2027 · Base v0.4.0 · Transición LEIS**

AC01–AC17 de la especificación v1 siguen vigentes; AC02 se adapta a geografía LEIS, conservando el procedural como regresión. Todos quedan pendientes de auditoría local para la nueva fase. Las pruebas históricas no equivalen a aceptación de una nueva versión.

| ID | Prueba / evidencia requerida |
|---|---|
| AC01 | npm run build y servidor estático, sin errores críticos |
| AC02 | Carga LEIS con pista y relieve reconocibles, progreso/reintento; valle procedural sigue operativo |
| AC03 | Inicio en pista, velocidad cero, orientación y apoyo correctos |
| AC04 | Rodaje y despegue gradual por fuerzas físicas |
| AC05 | Ascenso, descenso, viraje, potencia y flaps coherentes |
| AC06 | Pérdida por ángulo de ataque, aviso y recuperación |
| AC07 | Contacto, frenado y aterrizaje suave en pista y césped; rueda de cola sin penetración |
| AC08 | Impacto grave, árboles/edificios/terreno y agua donde exista; reinicio |
| AC09 | Dos cámaras sin alterar estado, instrumentos analógicos sincronizados |
| AC10 | HUD unidades correctas, altitud definida, ocultable; ayuda de mandos |
| AC11 | Pausa real, foco, diez reinicios sin duplicar recursos/listeners |
| AC12 | Audio por gesto, RPM y contacto, volumen, pausa; viento silenciado por defecto |
| AC13 | Táctil multitouch, horizontal, fullscreen o fallback |
| AC14 | Preferencias persistentes y perfiles funcionales |
| AC15 | FPS, frame time, tamaño y memoria en hardware identificado |
| AC16 | Inventario, permisos y atribuciones de todos los recursos |
| AC17 | Build bajo subruta estática, instrucciones Hostinger, sin backend obligatorio |

## Criterios adicionales propuestos para LEIS
| ID | Evidencia |
|---|---|
| GEO01 | Ficha geográfica con coordenadas, fuentes fechadas, CRS y datum vertical |
| GEO02 | Comparación de puntos y perfiles con MDT/ortofoto; tolerancias numéricas acordadas antes de prueba |
| GEO03 | Pista, hangares, accesos y relieve identificables en capturas y evaluación local |
| GEO04 | Sectores sin huecos críticos; cambios de LOD no alteran altura física |
| GEO05 | NoData y fallos de descarga manejados sin suelo ficticio ni teletransporte |
| GEO06 | Colisiones concordantes con árboles y edificios visibles; rodaje en pendiente |
| GEO07 | Repetibilidad de pipeline, hashes y atribuciones verificables |
| GEO08 | Arranque y streaming estático con presupuesto medido; 60 FPS objetivo, 30 mínimo deseable, sin garantía |
| GEO09 | Comparación con procedural, misma entrada/paso fijo a 30/60 FPS; sin regresiones |
| GEO10 | Evaluación por pilotos con autorización, informe y discrepancias priorizadas |

## Registro por prueba
ID, versión/commit, fecha, entorno, perfil, resolución, datos, pasos, resultado esperado/real, evidencia, estado (PASS/FAIL/BLOCKED/NOT RUN), incidencia y responsable. No cerrar pruebas visuales con tests unitarios. Para GEO02 fijar tolerancias en función de resolución y validación de fuentes, no inventar precisión. Para rendimiento medir ruta fija, FPS mediana y percentiles de frame time, draw calls, triángulos, transferencia y memoria estimada; comparar contra baseline en mismo equipo.
