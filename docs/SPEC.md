# Especificación maestra v2.0 — Adenda LEIS
**bytehive lab · 1 de enero de 2027 · Base v0.4.0 · Transición LEIS**

**Estado:** cambio de escenario solicitado por el propietario; concreción técnica pendiente de investigación. Este documento y [la especificación v1 íntegra](SPEC_V1_ARCHIVE.md) forman una única especificación. La v1 conserva todos sus requisitos salvo los cambios expresos siguientes. No interpretar esta adenda como aprobación de dimensiones, activos o tecnología nueva.

## 1. Objetivo de producto
Simulador recreativo de aviación ligera semirrealista para navegador. Pilotos del aeródromo de Binissalem (identificado por el propietario como LEIS) serán candidatos a evaluación. Deben reconocer el entorno, despegar, explorar y regresar. No simulador certificado ni fuente de navegación. Marca bytehive lab, nombre Bush Flight provisional.

## 2. Cambio de alcance geográfico
Sustituir el escenario ficticio como experiencia principal por una recreación geográfica de LEIS y su entorno mallorquín, incluyendo hangares, accesos, carreteras/caminos, poblaciones y relieve reconocible de la Serra de Tramuntana. Mantener el valle procedural de 6 × 6 km como banco de pruebas, no como segundo escenario comercial obligatorio. Lago ficticio no es requisito del escenario real. Propuesta inicial: 20 × 20 km (400 km²), zona detallada 2 × 2 km, expansión 30 × 30 km solo futura. Extensión y centro definitivos sujetos a cobertura, rendimiento y aprobación. No trasladar dimensiones ficticias de pista al aeródromo real.

## 3. Requisitos conservados
Todas las secciones 2 y 4–14 de v1 siguen aplicando en lo pertinente: una avioneta ligera de ala alta con ruedas y tren convencional; dos cámaras; vuelo libre, tiempo fijo, HUD y cabina analógica; teclado y táctil horizontal; pausa, reinicio, accidente; audio, configuración persistente, mapa, perfiles gráficos, rendimiento, licencias y entrega estática. Sin registro, multijugador, misiones, combustible, daños detallados, tráfico ni mandos externos. El viento acústico queda desactivado por feedback; revisar grabaciones reales más adelante sin reactivarlo por defecto. Física de rueda de cola y audio siguen mejorables. La ubicación real no implica reproducción operacional certificada.

## 4. Arquitectura
Mantener stack actual y motor físico. Añadir `GeographicTerrainProvider` bajo interfaz común `TerrainProvider` tras auditar contratos existentes. Procesar datos offline; servir manifest, sectores, texturas, geometrías y colisiones como archivos estáticos versionados. Coordenadas locales en metros, Y arriba, datum explícito y conversión verificable. LOD visual no debe cambiar la altura física. No usar APIs geográficas durante vuelo; streaming desde el propio alojamiento permitido. Ver [pipeline](GEO_DATA_PIPELINE.md).

## 5. Calidad y recursos
OleoFlight es referencia de calidad, no fuente de código o activos. Preferir ortofotos y MDT autorizados, vegetación mediterránea, pista y hangares reconocibles, proxy local cuando falten modelos. Conservar objetivo 60 FPS y mínimo deseable 30 FPS de v1. El presupuesto de descarga de 50 MB de v1 sigue como referencia para arranque/MVP original; para geografía medir arranque y total por separado y pedir aprobación de cualquier desviación. No fijar todavía presupuesto total definitivo.

## 6. Validación y entregables
Aplicar AC01–AC17 originales con adaptación de AC02 al escenario real y pruebas adicionales descritas en [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md). Beta privada con pilotos locales, previa autorización, con protocolo [TEST_FLIGHT.md](TEST_FLIGHT.md). Registrar fuentes, resolución, fechas, errores, limitaciones, build y métricas. Ningún requisito se cierra sin evidencia. Fases y puertas en [ROADMAP.md](ROADMAP.md).
