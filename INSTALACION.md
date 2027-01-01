# Instalación de la documentación

1. Descomprime este paquete en una carpeta temporal. No sustituye código ni contiene una nueva versión ejecutable.
2. Localiza la raíz del proyecto v0.4.0, donde está package.json. Normalmente `flight-simulator/`.
3. Conserva una copia de docs/ y cualquier AGENTS.md existente (o un commit local). Copia AGENTS.md y CODEX_START.md a la raíz; fusiona la carpeta docs/ sin borrar ARCHITECTURE.md, TEST_REPORT.md ni BACKLOG.md. SPEC.md, ASSETS.md y DECISIONS.md se actualizan desde la base v0.4.0; si los has editado, compara y fusiona antes de reemplazar. SPEC_V1_ARCHIVE.md conserva la especificación original.
4. Abre esa raíz en Codex y envía el contenido de CODEX_START.md. Si no existe código, restaura primero el ZIP v0.4.0.

Este paquete documenta requisitos y propuestas; no certifica fuentes geográficas ni resultados nuevos de pruebas. Los cambios de alcance adicionales requieren aprobación.
