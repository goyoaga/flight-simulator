# Bush Flight · Auditoría inicial de Binissalem
**bytehive lab · 1 de enero de 2027 · v0.4.0 · LOCAL · G0 registrado, G1 pendiente**

La base compila y permite despegar en el valle. Recomiendo validar primero 2 × 2 km de relieve y la silueta hacia Tramuntana. Reservaría 20 × 20 km como envolvente de estudio. Falta aprobar límites, presupuesto, fuentes y arquitectura. Uso exclusivamente recreativo. Sin valor para navegación o formación.

## Base recuperable y alcance

La raíz encontrada fue Threejs/Simulador_Vuelo/flight-simulator con package.json, en lugar de la ruta histórica bajo 3D. No había .git en la raíz ni en sus padres. Sin historial previo para separar cambios del propietario. Tras leer AGENTS, CODEX_START y los doce documentos, se conservaron los 57 archivos no ignorados, incluido package-lock.json. Git 2.51.2.windows.1, etiqueta **local** v0.4.0 en 4645872. La rama inicial audit/leis-g1 conserva también esa referencia.

El propietario solicitó copia pública en [GitHub](https://github.com/goyoaga/flight-simulator), inicialmente vacío según git ls-remote. Para evitar publicar datos locales, main y pre parten de 90e77c5 con correo noreply y rutas portables en CODEX_START e INSTALACION. El original privado queda fuera de su historial. dev contiene los informes y evidencias. No hay despliegue. Comparar con `git diff --stat main..dev` y comprobar con `git diff --exit-code v0.4.0 dev -- src public tests scripts package.json package-lock.json vite.config.ts` en la copia original. Sin modificaciones de requisitos, dependencias, vuelo, render ni preferencias.

## Evidencia de G0

[Informe y matriz](TEST_REPORT.md#g0-local) · [Pruebas](evidence-g0/test.txt) · [Build](evidence-g0/build.txt) · [Chrome, F3 y Web Audio](evidence-g0/browser.txt) · [Pista](evidence-g0/pista.jpg) · [Piloto](evidence-g0/piloto.jpg) · [Despegue](evidence-g0/vuelo.jpg).

- 26/26, tipado integral y build satisfactorios. dist suma 583 078 bytes sin comprimir. Vite estima 157,06 kB gzip para HTML, CSS y JS juntos, más el manifiesto. El servidor estático de prueba sirvió archivos sin comprimir. El aviso de chunk JS >500 kB queda abierto.
- Chrome con WebGL2 cargó el build en /bush/. F3 mostró 59 FPS en Medio estacionado y 60 en una captura en vuelo. No hay medición sostenida en LEIS. El único fallo observado de red fue favicon.ico. La vista piloto carece de instrumentos. En las capturas destacan la repetición del suelo, el borde recto de pista, el hangar sin detalle y los árboles uniformes. Priorizar parcelas, caminos, silueta de montaña, proporciones de hangares y transición tierra/hierba antes de aumentar densidad.
- Ensayo adicional en Node tras npm test. FlightPhysics con ProceduralTerrainProvider por defecto y neutral(), pasos de 1/120 s, flaps 1, pitch 0 durante 600 pasos y 0,55 después. Primera transición AIRBORNE en paso 813 tras 78,22 m con power 1. Con power = min(1, número de paso × 0,35 / 120) desde el paso 1, ocurrió en el 1036 tras 86,47 m. Distancia medida por disminución de Z. Es una señal de viabilidad en plano. No acredita despegue sostenido, márgenes, contacto o frenado en LEIS. No ajustar aerodinámica a esas cifras.

## Ficha y procedencia

Consulta de fuentes el 01-01-2027. [AIP AD 1.3](https://aip.enaire.es/aip/contenido_AIP/AD/LE_AD_1_3_es.html) y [Guía VFR de ENAIRE, noviembre de 2026](https://guiavfr.enaire.es/contenido_GuiaVFR/AD/LE_guiaVFR_LEIS.html) concuerdan en Binissalem, LEIS, 39°40′56″ N, 002°52′52″ E. La guía publica elevación 350 ft (106,68 m por conversión), tierra, 228 × 18 m y designadores magnéticos 04/22. No inferir azimut verdadero, punto medio, cotas de umbrales ni pendiente de esos datos. Declinación y ondulación sin dato en esa ficha. Verificar datum y función exacta del punto publicado antes de fijar geometría.

[Aviación en las Aulas](https://www.aviacionenlasaulas.es/) corrobora longitud y designadores y sitúa los hangares al sur. Contrastar huellas, camino, valla, plataforma y referencias de ambos extremos con ortofoto fechada y, con permiso, fotos locales. Registrar por separado suelo transitable y pista señalizada. No vectorizar el plano de ENAIRE. Véase [inventario de permisos](ASSETS.md#fuentes-g1).

## Extensión propuesta y reproducible

Se toma el punto publicado como referencia aproximada WGS84 para estudiar cobertura. Con Python 3.14.2 y pyproj 3.8.0, `Transformer.from_crs(4326,25831,always_xy=True).transform(2+52/60+52/3600,39+40/60+56/3600)` da 489804,79 E y 4392494,72 N. Redondeo de trabajo a (489805,4392495) m ETRS89 / UTM 31N. Invertir con 25831→4326 en orden longitud, latitud. Las cifras sirven para reproducir recortes, sin precisión topográfica implícita.

|Área|E mínimo…máximo|N mínimo…máximo|Vértices WGS84 SO, SE, NE, NO (cerrar en SO)|
|---|---|---|---|
|Núcleo|488805…490805|4391495…4393495|(2.869469,39.673202), (2.892789,39.673226), (2.892761,39.691246), (2.869435,39.691223)|
|Estudio|479805…499805|4382495…4402495|(2.764807,39.591944), (2.997729,39.592182), (2.997723,39.772388), (2.764195,39.772148)|

El núcleo no abarca el pueblo indicado a unos 2 km al oeste. Comparar perfiles angulares de crestas hacia el norte y noroeste con y sin relieve lejano. Si el marco corta Tramuntana, considerar un fondo simplificado solo visual fuera de límites antes de plantear 30 km. Alternativa intermedia de prueba de 10 × 10 km, un cuarto del área. No se ha comprobado intersección de todas las hojas, continuidad, visibilidad efectiva ni NoData.

## Costes propuestos para decidir

MB decimales. Hipótesis de cálculo, sin descarga. 400 km² a 25 cm producen 6400 millones de píxeles y 19,2 GB RGB crudos. Evitar cargarlos en bloque.

|Componente|Cálculo sin comprimir o hipótesis de transferencia|
|---|---|
|Altura de núcleo a 2 m|1001² nodos × 2 bytes ≈ 2,00 MB más máscaras y bordes|
|Altura 20 km a 5 m o 10 m|4001² o 2001² × 2 bytes ≈ 32,02 o 8,01 MB. Evaluar error del remuestreo antes de elegir|
|Color de núcleo|0,5 m da 16 MP y 0,25 m da 64 MP. A 0,5–1,5 bits/píxel WebP hipotéticos, 1–3 o 4–12 MB|
|Color exterior|396 km² a 2 m da 99 MP, unos 6,2–18,6 MB con el mismo supuesto. A 4 m se divide por cuatro|
|Memoria GPU|Una textura RGBA8 de 1024² con mipmaps ocupa unos 5,33 MiB. 16 residentes ≈ 85,3 MiB. El JPEG/WebP transferido no mide VRAM|

Ensayo de arranque con tope de referencia 50 MB. Reservar hasta 10 MB para aplicación y avión, 5 para alturas y máscaras iniciales, 12 para ortofoto, 10 para objetos, 5 para audio y 8 de margen. Ejemplo de total a demanda con 5 m exterior, núcleo a 2 m y 25 cm, exterior a 2 m y 25 MB de aplicación, objetos y sonido ≈ 69–90 MB antes de bordes, máscaras y LOD adicionales. Proponer medir un techo experimental de 120 MB totales y 96 MiB de color residente en escritorio. No aprobados. Medir bytes en frío, memoria, p95 y pausas por sector antes de ampliar. Descargar originales solo tras validar tamaño real y permisos.

## Próxima sección vertical tras G1

Aplicar el [diseño de integración](ARCHITECTURE.md#integración-leis-propuesta) y el [pipeline](GEO_DATA_PIPELINE.md). Primero comprobar metadatos de hojas y licencia, fijar tolerancias con resolución y exactitud publicadas, recortar MDT del núcleo y comparar perfiles contra fuente y puntos independientes. Probar ida y vuelta, bordes, pérdida de sector y coincidencia de contacto a 30/60 FPS. Mantener el valle como control. Solo después pasar a ortofoto y validación visual desde ambos extremos. La beta y cualquier despliegue requieren autorización independiente.

**G1 pendiente del propietario.** Decidir si se acepta el núcleo y marco de estudio, preferencia CNIG, presupuesto de ensayo y adaptación del proveedor. Mantener bloqueada la incorporación de cualquier archivo sin licencia individual, fecha, huella y cobertura verificadas. No se ha implementado geografía ni descargado datasets.
