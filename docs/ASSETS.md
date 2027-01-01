# Inventario de recursos · v0.1.0

Fecha: 2027-01-01. No hay imágenes, texturas, sonidos ni modelos de terceros incorporados al proyecto. No se han realizado descargas de activos gráficos ni compras.

| Recurso | Origen / autor | Licencia / redistribución | Tamaño | Cambios y estado |
|---|---|---|---|---|
| Terreno y pista | Código procedural generado para bytehive lab (`terrain.ts`, `scenery.ts`) | Sin material gráfico externo incorporado; derechos de distribución del proyecto por definir por su titular | Se genera en ejecución | Provisional, pendiente de revisión visual |
| Agua y vegetación | Geometrías/materiales procedurales del proyecto | Igual que terreno | Se genera en ejecución | Sin reflejo real; árboles proxy |
| Construcciones | Geometrías procedurales del proyecto | Igual que terreno | Se genera en ejecución | Provisionales |
| Aeronave | `proxy.ts`, geometría procedural genérica de ala alta | Sin GLB externo; no reproduce un modelo comercial descargado | Se genera en ejecución | Provisional, no modelo PA-18 validado |
| Three.js y Sky | https://github.com/mrdoob/three.js — autores de Three.js | MIT; conservar texto de licencia y copyright al redistribuir; https://threejs.org/license/ | Pendiente de instalación/build | Dependencia 0.180.0 declarada, no vendorizada en ZIP |
| Herramientas TypeScript, Vite, @types/three | Dependencias npm declaradas | Revisar licencias exactas y transitivas del lockfile tras instalación | Pendiente | No incluidas como binarios |

## Evaluación pendiente de activos externos

- Sketchfab: Piper PA-18 Super Cub (DIGITAL01), Piper L-4H Grasshopper Cub (mgg8). Verificar ficha exacta, autor, descarga, licencia, redistribución comercial, dimensiones, pivotes y rendimiento antes de incorporar.
- Poly Haven: texturas/HDRI/rocas/suelo. Verificar licencia y ficha de cada activo; no se ha seleccionado ninguno.
- Kenney: solo si encaja en el criterio artístico; comprobar licencia concreta.

En cada incorporación registrar URL exacta, autor, licencia, permisos, atribución, tamaño original/comprimido, cambios y verificación. No confundir licencia del modelo con derechos sobre marcas. Generar `THIRD_PARTY_NOTICES` a partir de las dependencias realmente instaladas antes de entregar PRE. Ninguna licencia de un activo futuro se considera validada por este inventario.

## v0.2.0
Audio procedural original de la implementación (osciladores, ruido filtrado, pulso de aviso, impacto sintetizado). No hay archivos sonoros externos ni atribuciones nuevas; no se ha adquirido ningún recurso.

## v0.3.0
- Microtextura de terreno RGBA 128×128 (64 KiB sin mipmaps), generada por código local en scenery.ts; sin archivo ni recurso de terceros. Segunda copa de árbol procedural con geometría Three.js, igual origen que el proxy previo. Sin licencias adicionales de activos externos.

## v0.3.1
Sin activos externos nuevos; audio sintetizado y árboles procedurales existentes.

## v0.4.0 — Inventario adicional

| Recurso | Origen/autor | Licencia/redistribución | Tamaño/estado |
|---|---|---|---|
| Mapas de color, normales y rugosidad procedurales de hierba/tierra/roca | Código original del proyecto (`terrainData.ts`) | Recurso original, sin tercero | 9 × 256² RGBA (~2.25 MiB sin mipmaps); generados en ejecución, incluidos como código |
| Copas escalonadas, hierba, construcciones, pista, manga, proxy de avión | Código original (`vegetation.ts`, `treesVisual.ts`, `scenery.ts`, `proxy.ts`) | Original, sin tercero | Geometría generada; no hay GLB ni marcas comerciales reproducidas |
| Normal map de ondas | Código original (`water.ts`) | Original | 128² RGBA, generado localmente |
| Three.js Water | https://github.com/mrdoob/three.js/tree/r180/examples/jsm/objects , Three.js contributors | MIT, conservar licencia de dependencia | Parte de Three.js 0.180.0; no es descarga adicional independiente |
| Leafy Grass | https://polyhaven.com/a/leafy_grass — Charlotte Baglioni | CC0, redistribución/uso comercial permitidos | 3 JPEG 1K previstos; no descargados en el ZIP |
| Dirt | https://polyhaven.com/a/dirt — Charlotte Baglioni | CC0, redistribución/uso comercial permitidos | 3 JPEG 1K previstos; no descargados en el ZIP |
| Rock Ground | https://polyhaven.com/a/rock_ground — Rob Tuytel | CC0, redistribución/uso comercial permitidos | 3 JPEG 1K previstos; no descargados en el ZIP |

Licencia del proveedor consultada: https://polyhaven.com/license (CC0 para los archivos de activos, no para el contenido editorial de la web). Sólo se usan las URLs directas de JPEG del CDN en el instalador de desarrollo, no la API. Se comprobó la estructura de descarga y las fichas individuales; las URLs de 1K no pudieron recuperarse en este entorno. Se registran URL, autor, licencia, tamaño y SHA-256 local de cada descarga en `public/textures/terrain/manifest.json` si el usuario ejecuta `npm run assets:fetch` con éxito. Límite del paquete descargado: 15 MiB. No se presentan activos externos como incorporados hasta su descarga/decodificación. No se dispone aún de un GLB de Super Cub inspeccionado y autorizado. La conversión a KTX2 y optimización de texturas de alta resolución están pendientes.


## Adenda LEIS — inventario de candidatos (no descargados ni verificados en esta entrega)
| Fuente | Uso | Estado |
|---|---|---|
| https://centrodedescargas.cnig.es/ | MDT, ortofotos | Verificar producto, licencia y cobertura |
| https://pnoa.ign.es/ | Ortofotos | Verificar edición, resolución, permiso y atribución |
| https://ideib.caib.es/ | Cartografía balear | Verificar capas y condiciones |
| https://www.openstreetmap.org/ | Vectores | Revisar ODbL, atribución y obligaciones de derivados; no usar tiles públicos como descarga masiva |
| https://www.copernicus.eu/ | Elevación/cobertura | Verificar producto y términos específicos |
| https://aip.enaire.es/ | Información publicada | Verificar disponibilidad LEIS y derechos de uso |
| Fotografías de colaboradores | Hangares y pista | Consentimiento y permiso de uso/redistribución |
| https://freesound.org/ | Audio motor, rodadura | Verificar licencia por grabación y calidad |
| https://sketchfab.com/ | Modelo aeronave | Verificar descarga, autor, licencia, escala y pivotes |
| https://oleoflight.com/ | Referencia visual | No incorporar código ni recursos |

Para cada activo: ID, URL exacta, autor/proveedor, fecha, licencia/version, evidencia de permiso comercial y redistribución, atribución, tamaño original y derivado, SHA-256, transformación, ubicación, estado (candidato/verificado/descargado/integrado/rechazado). No marcar verificado sin evidencia. Inventario histórico precedente se conserva como registro de entregas anteriores, no como nueva auditoría de licencias.
