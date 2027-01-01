# Escenario Mallorca / LEIS
**bytehive lab · 1 de enero de 2027 · Base v0.4.0 · Transición LEIS**

## Requisitos y límites
Aeródromo de Binissalem como referencia visual principal; recrear pista, hangares, accesos, caminos, campos, poblaciones y Tramuntana. El identificador LEIS procede del propietario; verificar denominación, ubicación, orientación, dimensiones, umbrales, superficie y elevaciones antes de usarlos. No presentar valores ficticios como reales. Área propuesta 20 × 20 km, núcleo de 2 × 2 km; elegir extensión tras comprobar horizonte y reconocimiento. No usar coordenadas estimadas para posicionar la pista definitiva.

## Ficha de investigación obligatoria
| Dato | Estado | Evidencia requerida |
|---|---|---|
| ARP/centro y coordenadas de umbrales | Pendiente | Fuente aeronáutica/ortofoto autorizada |
| Rumbo verdadero y designadores | Pendiente | Fuente fechada, distinguir magnético/verdadero |
| Longitud, anchura, superficie | Pendiente | Fuente documentada y contraste visual |
| Altitud y perfil longitudinal | Pendiente | Datum, MDT, comprobación local |
| Hangares, accesos y estacionamiento | Pendiente | Ortofoto/OSM/fotos con permiso |
| Vegetación y cobertura | Pendiente | Datos o identificación visual documentada |
| Límites del escenario | Propuesta | Polígono, cobertura y presupuesto |

## Dirección artística
Ortofoto de base coherente con estación y luz fija; materiales cercanos de tierra/hierba, sin mosaicos notorios. Olivos, almendros, pinos mediterráneos, viñedos y muros de piedra como categorías a comprobar; no distribuir especies al azar sin relación con paisaje. Hangares mediante geometría simple basada en huella y fotos autorizadas; marcar alturas aproximadas. No inventar edificios con precisión falsa. Pista y plataforma con malla de contacto consistente; ajustar transiciones sin alterar relieve de forma extensa. Carreteras y caminos reconocibles, sin tráfico dinámico.

## LOD y colisiones
Máximo detalle en pista y entorno inmediato; resolución decreciente hacia montañas y horizonte. Sectores con bordes compartidos, culling, instancias y LOD; conservar colisiones de árboles, edificios y suelo según geometría representada. Si faltan sectores críticos, impedir iniciar o pausar con aviso; nunca tratar un vacío como suelo plano. Límites visibles con aviso y opción de retorno/reinicio.

## Validación
Comparar capturas georreferenciadas y perfiles de terreno con fuentes; verificar escala y orientación, posición de pista y referencias; probar aproximación desde ambos sentidos disponibles en el escenario, contacto, rodaje y regreso. Pilotos juzgan reconocimiento, no certificación. Registrar discrepancias con fotos autorizadas y ubicaciones aproximadas.

## Contraste documental del 01-01-2027

Consultar [ficha de G1](AUDIT_LEIS.md#ficha-y-procedencia) y [extensiones](AUDIT_LEIS.md#extensión-propuesta-y-reproducible). Identificación, punto publicado, designadores magnéticos, dimensiones, superficie y elevación documentados. Siguen abiertos los umbrales, azimut verdadero, perfiles, datum de detalle, huellas y cobertura. No se ha situado la pista en el motor.

## Observación PNOA · prototipo G2

Medición visual aproximada del GetMap strip.jpg de 400 m a 1200 px, con centros de marcas en torno a (405,840) y (825,297) píxeles desde arriba izquierda. Separación aparente ≈229 m. Se usan 228 × 18 m publicados, centro E 489545 N 4392450 y eje de cuadrícula atan2(420,543) ≈37,7°. El punto de referencia del recorte está desplazado unos 264 m respecto al centro visual. En pantalla se redondea a 038°. No son umbrales levantados ni rumbo magnético. La altura HUD incluye la posición del avión. Pendientes contraste independiente y revisión por pilotos.
