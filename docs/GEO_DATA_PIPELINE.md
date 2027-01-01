# Pipeline geográfico reproducible
**bytehive lab · 1 de enero de 2027 · Base v0.4.0 · Transición LEIS**

**Diseño propuesto, no implementado ni verificado con datos reales.**

## Entradas candidatas
CNIG/IGN (MDT y PNOA), IDEIB, OSM, Copernicus, información aeronáutica oficial y fotografías autorizadas. Ver inventario. Revisar resolución, CRS, datum vertical, fechas, cobertura, NoData, licencias y redistribución. No asumir que un servicio WMS/WMTS autoriza descarga masiva o redistribución.

## Flujo
1. Definir AOI después de verificar LEIS. Registrar polígono WGS84 y extensión métrica; estimar volumen antes de descargar.
2. Descargar solo recursos autorizados mediante scripts reproducibles, guardar URL, fecha, checksum, licencia y versión. Mantener originales fuera de public/ y no versionar binarios masivos en Git.
3. Inspeccionar `gdalinfo -json` y metadatos vectoriales; documentar EPSG y datum vertical. Propuesta para Mallorca: ETRS89 / UTM 31N (EPSG:25831), confirmar con fuentes. No mezclar altitudes elipsoidales y ortométricas sin transformación documentada.
4. Reproyectar y recortar MDT y ortofotos al mismo CRS/extent con GDAL; usar interpolación adecuada a dato continuo/categórico. Mantener máscaras NoData. Unidades metros, transformación local propuesta X=E−E0, Z=−(N−N0), Y=H−H0. Validar orientación y rumbo con puntos conocidos.
5. Generar mallas/heightfields por sectores, borde compartido y stitching LOD. Probar tamaños de sector y resoluciones mediante benchmark, no fijarlos sin datos. Usar precisión vertical documentada; consultar colisión en representación canónica, nunca en textura ni LOD visual.
6. Preparar ortofotos alineadas y mipmaps, compresión WebP/KTX2 cuando proceda; materiales cercanos por máscara; medir artefactos y VRAM.
7. Procesar vectores (huellas de edificios, carreteras, cobertura), clipping y simplificación dependiente de LOD; mantener identificadores y licencia. Generar objetos instanciados deterministas y colisiones compartiendo coordenadas. Refinar pista con perfiles y referencias autorizadas.
8. Exportar manifest versionado con tiles, resolución, límites, transformaciones, errores estimados, hash, byte size, dependencias y atribuciones. Validar integridad antes de instalar. Separar carga inicial de streaming de archivos estáticos.
9. Integrar `GeographicTerrainProvider` con consulta de altura, normal, superficie y límites, metadatos de pista, y error explícito para datos ausentes. Mantener procedural como fallback explícito de desarrollo, no sustitución silenciosa de geografía.
10. Probar local y subruta de Hostinger; servir solo derivados autorizados, no fuentes originales si licencia no permite. Revisar CORS, MIME, caché y rutas relativas. No publicar sin autorización.

## Estructura propuesta
```
tools/geo/             # scripts Python/GDAL, requirements fijados, README
.geo-cache/            # originales locales, ignorados por Git
public/scenarios/leis/ # manifest y derivados autorizados
src/world/             # proveedores, streaming y colisión
```

## Contrato de manifest (borrador)
Campos: schemaVersion, scenarioId, sourceCRS, verticalDatum, origin, bounds, tileSize, tiles[{id,bounds,lod,heightUrl,textureUrl,sha256,bytes}], runwayMetadata, attribution, sourceVersions. Validar esquema y rutas locales. Registrar resolución y margen de error de altura por dataset. No asumir que raster de 30 m resuelve una pista.

## Pruebas y seguridad
Round-trip coordenadas; orientación; muestras de elevación contra fuente; bordes sin huecos; NoData; carga cancelable y reintento; presupuesto de memoria y tiempo; regresión física a 30/60 FPS. Mantener scripts idempotentes, sin secretos, sin descargas automáticas al iniciar vuelo. No usar Blender ni QGIS inicialmente.

## Ejecución del primer recorte · 2027-01-01

Los derivados están incluidos. Para regenerarlos desde la raíz, usar Python 3.14.2 en entorno aislado con `python -m pip install -r tools/geo/requirements.txt` (Rasterio 1.5.2 con GDAL 3.12.2, NumPy 2.6.0). Colocar near.asc, far.asc, photo.jpg, region.jpg y strip.jpg verificados en .geo-cache/ y ejecutar `python tools/geo/prepare.py`. La opción explícita --fetch recupera solo entradas ausentes y rechaza hashes diferentes. Servicios dinámicos, preservar instantánea original. Revalidar permisos antes de cambiar hashes.

Origen y ejes en [auditoría](AUDIT_LEIS.md). Transformación nodo por nodo de 25831 a 25830, bilineal sin extrapolación, fila norte primero. Rango válido específico del recorte, sin NoData. ASC conserva decimales frente al TIFF entero observado. Altitud ortométrica según especificación PNOA, sin corrección elipsoidal, pendiente de control externo. Suavizado local de ruido con corrección máxima 0,023 m en pista y transición de borde de 40 m. UInt16 LE a 0,02 m/unidad (redondeo máximo 0,01 m, 65535 reservado). La cuantización no expresa exactitud topográfica. Repetir npm test y comparar git diff tras regenerar.
