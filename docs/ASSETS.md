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

## Fuentes G1

Consulta 2027-01-01. Candidatos sin descarga, transformación ni integración. Tamaños, fechas de hoja, SHA-256 y permisos individuales pendientes. No usar mapas web como canal de extracción.

|Proveedor y recurso|Evidencia, límites y condición para uso|
|---|---|
|IGN/CNIG [MDT02](https://centrodedescargas.cnig.es/CentroDescargas/catalogo.do?Serie=MDT02) y [MDT05](https://centrodedescargas.cnig.es/CentroDescargas/modelo-digital-terreno-mdt05-primera-cobertura)|Segunda cobertura 2015–2021 a 2 m para núcleo, primera a 5 m como alternativa. [Especificación LiDAR](https://pnoa.ign.es/web/portal/pnoa-lidar/especificaciones-tecnicas) indica alturas ortométricas EGM08. Confirmar metadatos de cada raster, edición y coherencia entre vuelos. Preferir una edición común para evitar saltos.|
|IGN y colaboradores [PNOA Máxima Actualidad](https://centrodedescargas.cnig.es/CentroDescargas/ortofoto-pnoa-maxima-actualidad)|[Campaña balear 2024](https://pnoa.ign.es/pnoa-imagen/estado-del-proyecto) con muestreo de vuelo 22 cm. Comprobar fecha y resolución por recinto del mosaico MTN25 en XML y polígonos. No extrapolar la resolución de vuelo a la ortofoto.|
|[Política IGN](https://www.ign.es/web/eu/politica-datos) y [licencia](https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf)|Orden FOM/2807/2015 compatible con CC BY 4.0. Para los dos productos anteriores, verificar permiso de redistribución comercial del fichero y productores. Acreditar obra derivada, producto, fecha, licencia y titulares correspondientes, enlazar licencia e indicar cambios. El catálogo indexado no acredita las hojas de LEIS.|
|CAIB / [IDEIB PNOA 2024](https://ideib.caib.es/geoserveis/rest/services/imatges/PNOA_2024_BAL_22_25cm/ImageServer/info/iteminfo)|Ficha regional de 25 cm/píxel, vuelo 30 mayo–3 junio 2024. Declara reconocimiento y compartir igual. Confirmar versión, atribución, canal de descarga y alcance sobre derivados antes de reutilizar. No trasladar automáticamente condiciones entre distribuidores.|
|[OpenStreetMap](https://www.openstreetmap.org/copyright) y [política de teselas](https://operations.osmfoundation.org/policies/tiles/)|Vectores de vías y huellas, edición por fijar. ODbL 1.0, atribuir a colaboradores y enlazar licencia. Separar base derivada y obra visual, prever compartir base derivada cuando proceda. Sin descargas masivas de teselas.|
|[Copernicus DEM GLO-30](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf)|Solo horizonte, modelo de superficie de 30 m. Licencia específica de COP-DEM-GLO-30-F permite adaptar y distribuir con avisos distintos para original y derivado y condiciones de responsabilidad. Revisar edición y referencia vertical antes de mezclar.|
|[ENAIRE](https://guiavfr.enaire.es/contenido_GuiaVFR/AD/LE_guiaVFR_LEIS.html) y [aviso legal](https://www.enaire.es/aviso_legal)|Consulta factual, edición noviembre 2026. No incorporar mapas, tablas, documentos ni bases sin permiso específico. [Ficha y contraste local](AUDIT_LEIS.md#ficha-y-procedencia).|

Dependencias comprobadas localmente en lockfile v3. Three.js 0.180.0 es la única dependencia de producción, MIT, conservar aviso y licencia al distribuir el bundle. @types/three y Vite MIT, TypeScript Apache-2.0. Pendiente revisar transitivas y generar avisos antes de PRE. Las tres capturas de evidence-g0 proceden de Chrome sobre la escena procedural de v0.4.0, sin fotos ni activos geográficos.

## Recursos incorporados · 2027-01-01

Obra derivada de MDT y PNOA, fecha de consulta 2027-01-01, IGN / Sistema Cartográfico Nacional, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) [scne.es](https://www.scne.es/). Ambas respuestas GetCapabilities declaran CC BY 4.0 scne.es y sin tasas. La licencia permite compartir y adaptar incluso comercialmente, conservando crédito, enlace e indicación de cambios. Sin extracción masiva, APIs de vuelo ni materiales ENAIRE incorporados.

|Entrada y autoridad|Transformación y salida en public/scenarios/leis|
|---|---|
|[WCS INSPIRE MDT](https://servicios.idee.es/wcs-inspire/mdt?service=WCS&request=GetCapabilities) Elevacion25830_2 y _25, ASC 9 454 551 y 6 006 848 bytes|Reproyección y tratamiento descritos en el pipeline. near.bin 2 004 002 bytes y far.bin 502 002 bytes. Edición exacta de adquisición no indicada por el servicio.|
|[WMS PNOA MA](https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities) OI.OrthoimageCoverage|Dos GetMap JPEG, photo.jpg 3 325 487 y region.jpg 1 886 834 bytes sin reencodificar. Composición en shader. [Consulta puntual de mosaico](https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=OI.MosaicElement&STYLES=&CRS=EPSG:25831&FORMAT=image/jpeg&BBOX=489340,4392240,489740,4392640&WIDTH=1200&HEIGHT=1200&QUERY_LAYERS=OI.MosaicElement&I=610&J=560&INFO_FORMAT=application/json) mayo 2024 a 0,25 m en pista. No extrapolar fecha al conjunto. Recorte auxiliar strip.jpg de 211 528 bytes solo local para medir el eje.|

[URLs exactas y preparación](../tools/geo/prepare.py) · [SHA-256 de origen](../tools/geo/sources.json) · [Manifiesto y SHA-256 de derivados](../public/scenarios/leis/manifest.json). Capturas en evidence-g2 realizadas con el simulador y las fuentes citadas. Conservar esta atribución al reutilizarlas.
