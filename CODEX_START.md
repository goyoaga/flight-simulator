# Prompt inicial para Codex — Bush Flight / LEIS
**bytehive lab · 1 de enero de 2027 · Base v0.4.0 · Transición LEIS**

Actúa como arquitecto y desarrollador senior en Three.js, TypeScript, simulación y GIS. Trabaja sobre el proyecto existente v0.4.0 en `./`. Localiza la raíz real que contiene package.json (probablemente flight-simulator). Lee AGENTS.md, docs/SPEC.md, SPEC_V1_ARCHIVE.md y el resto de docs. No reconstruyas desde cero.

## Primera sesión: auditoría y viabilidad
1. Inspecciona archivos, contratos, dependencias, estado de Git y cambios del propietario. Conserva una referencia recuperable de v0.4.0 sin sobrescribir cambios ni publicar. Verifica versiones Node/npm y lockfile; si no existe, documenta generación tras instalación autorizada.
2. Ejecuta `npm test`, `npm run build`, `npm run dev`, revisa consola y navegador si disponible. Registra comandos, salida, entorno, evidencia, incidencias. Comprueba perfiles, FPS F3, audio, controles, vuelo y contacto. No declares validado lo que no puedas ejecutar. Comprueba que las rutas relativas funcionan en preview/subruta.
3. Investiga fuentes oficiales y autorizadas de geografía para LEIS (CNIG, PNOA, IDEIB, OSM, Copernicus, ENAIRE), documenta URLs exactas, fechas, licencias y límites. Confirma denominación, coordenadas, orientación, pista y elevación sin inventar. Evalúa AOI 20×20 km y núcleo 2×2 km; propone límites y presupuesto con alternativas.
4. Diseña pipeline offline reproducible Python/GDAL y GeographicTerrainProvider compatible con el código real; analiza coordenadas, precisión, malla, colisión, LOD, streaming y fallback. Mantén el valle procedural. No cambies aerodinámica, audio ni controles en esta sesión salvo corrección mínima de bloqueo documentada y autorizada cuando afecte requisitos.
5. Entrega `docs/AUDIT_LEIS.md` con estado real del repositorio, resultados de pruebas/build, capturas si disponibles, problemas, Git, fuentes verificadas, AOI propuesto, presupuesto, riesgos, arquitectura y siguiente sección vertical. Actualiza inventario, decisiones y pendientes con evidencia. Detente en G1 del roadmap para aprobación del propietario antes de desarrollar masivamente geografía.

Restricciones: no QGIS, Blender, WebGPU, backend, motor físico externo, servicios de pago, activos no autorizados, publicación ni subida remota. Mantén Hostinger estático. OleoFlight es referencia, no fuente de recursos. Calidad visual, experiencia de vuelo y rendimiento son prioridades. El producto no es entrenamiento ni navegación real.

No respondas solo con sugerencias: realiza la auditoría y las comprobaciones que permita el entorno local y deja archivos de evidencia. Si hay un bloqueo, registra qué se intentó y qué falta. No modifiques requisitos aprobados sin consultar.
