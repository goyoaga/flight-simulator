# Simulador Bush Flying — Especificación maestra de desarrollo
**bytehive lab · v1.0 · 1 de enero de 2027**  
**Destino:** ChatGPT Sites / Codex. **Nombre de producto:** pendiente (Bush Flight es provisional).

## 0. Instrucción para el agente de desarrollo
Utiliza este documento como fuente de verdad. Implementa un MVP jugable en navegador, no una landing page ni una animación que simule interactividad. Conserva la arquitectura portable a Hostinger. Empieza por una sección vertical funcional: terreno, aeronave, controles y despegue/aterrizaje; añade las demás funciones por etapas. No declares una función terminada sin probarla. Si faltan recursos gráficos, utiliza sustitutos provisionales identificados y no bloquees la implementación. No compres activos, no crees cuentas ni publiques en producción sin autorización. Mantén un registro de decisiones, incidencias, pruebas y pendientes. Prioriza calidad visual y sensación de vuelo sobre cantidad de funciones. No dependas de QGIS, Blender ni MCP en esta primera versión.

## 1. Objetivo y alcance
Experiencia recreativa de aviación ligera tipo bush flying, visualmente realista, con pilotaje semirrealista accesible pero que exija técnica al despegar y aterrizar. No pretende competir con Microsoft Flight Simulator ni servir como herramienta de formación aeronáutica real. El usuario debe poder entrar, despegar desde una pista rural, explorar el paisaje, regresar y aterrizar.

- Ordenador como plataforma principal; móvil/tablet horizontal como secundaria, con controles táctiles y modo inmersivo.
- Vuelo libre, una aeronave, un escenario, buen tiempo y una hora fija del día.
- Sin registro, backend, base de datos, multijugador, NPC, tráfico aéreo, combustible, daños estructurales, procedimientos de arranque, mandos Xbox/PlayStation ni misiones/puntuaciones en el MVP.
- No cámara cinematográfica independiente en MVP. Dos cámaras: primera y tercera persona.

## 2. Stack y portabilidad
| Componente | Tecnología |
|---|---|
| Render | Three.js, WebGL 2 inicialmente |
| Código | TypeScript, módulos ES |
| Compilación | Vite |
| UI | HTML, CSS y SVG, sin React obligatorio |
| Efectos | Componentes nativos Three.js y GLSL solo cuando aporte valor |
| Modelos | GLB/glTF, GLTFLoader |
| Texturas | KTX2 cuando sea viable, alternativas WebP/PNG según uso |
| Audio | Web Audio API |
| Configuración | JSON y localStorage |
| Versionado | Git/GitHub cuando esté disponible |
| Entornos | LOCAL → PRE → PRO |

Sites es entorno experimental inicial. Si impone un framework o estructura, aislar el simulador en módulos TypeScript independientes de esa plataforma; evitar servicios propietarios en el núcleo. El producto final deberá poder compilarse a `dist/` y servirse estáticamente desde Hostinger, sin Node.js en producción ni claves secretas en el cliente. Configurar rutas relativas/base de Vite para subdirectorios. Despliegue Hostinger por FTPS cifrado o mecanismo seguro equivalente. No publicar automáticamente en PRO. Fijar versiones de dependencias y conservar lockfile. No usar motores externos de física ni 3DTilesRendererJS inicialmente.

## 3. Escenario y dirección artística
Mundo de 6 × 6 km (36 km²). La visión definitiva es híbrida (topografía real más elementos diseñados), pero el MVP usa terreno procedural ficticio para evitar QGIS y servicios geográficos. El escenario debe parecer un valle natural de montaña, no una cuadrícula, maqueta low-poly o superficie plana. Referencia artística: vuelo de avioneta ligera sobre un lago rodeado por montañas, vegetación natural, profundidad atmosférica, luz suave de tarde, reflejos y cámara exterior de seguimiento. La imagen de referencia no implica que debamos empezar con un hidroavión: el MVP utiliza ruedas y pistas terrestres.

- Lago central, montañas y colinas, praderas, bosques, caminos rurales, algunas casas/cobertizos y hangar.
- Una pista principal de hierba o tierra; segunda pista STOL opcional si no compromete el MVP.
- Dimensiones propuestas de pista principal: 350 × 25 m; secundaria: 200 × 18 m. Ajustar tras pruebas de física. Mantener aproximaciones despejadas y espacio de seguridad.
- Luz diurna de tarde fija, cielo despejado, viento básico; sin ciclo día/noche ni clima dinámico inicialmente.
- Inicio estacionado en pista, orientado hacia el despegue, motor al ralentí, potencia mínima, freno aplicado o velocidad cero.
- Bordes del mapa: montañas lejanas/fog para ocultar el límite visual y aviso de salida del área; ofrecer retorno/reinicio, no teletransportar sin aviso.

### 3.1 Implementación del terreno
Usar semilla determinista y un heightfield con ruido multiescala, masas montañosas y valle modelado. Suavizar y nivelar pistas con transiciones naturales; definir una cubeta para el lago y una cota fija de agua. Mezclar materiales por pendiente, altura y máscaras (hierba, tierra, roca, suelo forestal), con detalle cercano y variación a escala grande para evitar repetición visible. Crear geometría por sectores y reducir detalle a distancia. Generar vegetación con InstancedMesh y semilla reproducible, excluyendo pista, agua, caminos y zonas construidas. Mantener la geometría de colisión coherente con la superficie visible.

Definir interfaz `TerrainProvider` con consulta de altura, normal y tipo de superficie en coordenadas locales, límites, metadatos de pistas y lago. Implementación inicial `ProceduralTerrainProvider`. Futuro `GeographicTerrainProvider` podrá consumir datos de elevación/ortofotos preparados previamente (OpenTopography, Copernicus GLO-30, QGIS si hace falta); 30 m de resolución no basta por sí solo para pistas y su geometría se refinará. No usar APIs geográficas durante el vuelo del MVP.

## 4. Aeronave y recursos
Objetivo original Carbon Cub. Para MVP se prioriza el Piper PA-18 Super Cub por disponibilidad potencial de un modelo más detallado; alternativa Piper L-4H Cub o modelo equivalente de avioneta STOL. La selección final depende de descarga, licencia, escala, geometría, rendimiento y posibilidad de animar componentes. No afirmar que un modelo concreto ha sido validado sin inspeccionarlo.

- Avioneta monomotor de ala alta, ruedas grandes, estilo bush plane, preferiblemente amarilla.
- Hélice animada con disco de desenfoque a altas RPM; flaps, alerones, timón, elevador y ruedas animables cuando el modelo lo permita.
- Cabina sencilla con buena visibilidad y panel analógico básico; no exigir interior de alta complejidad.
- Si el GLB no incluye cabina o partes separadas, usar cabina sencilla y componentes geométricos provisionales bien integrados. Si no hay GLB autorizado, usar proxy procedural de calidad suficiente y documentar el pendiente.
- Normalizar escala en metros, ejes, origen y pivotes; separar modelo visual de geometría de colisión y parámetros de vuelo.

### 4.1 Fuentes de recursos a evaluar (no descargadas ni verificadas individualmente)
- Sketchfab: https://sketchfab.com/ — buscar Piper PA-18 Super Cub (DIGITAL01) y Piper L-4H Grasshopper Cub (mgg8); comprobar licencia y disponibilidad exactas antes de incorporar.
- Poly Haven: https://polyhaven.com/ — texturas PBR, HDRI, rocas, suelo y recursos CC0; verificar ficha y conservar atribución cuando corresponda.
- Kenney: https://kenney.nl/assets — recursos ligeros, generalmente estilizados, solo cuando encajen visualmente.
- Three.js: https://threejs.org/examples/ — Water, Sky, GLTFLoader, KTX2Loader, InstancedMesh, LOD, sombras, terreno.
- Blender y glTF Transform para optimizaciones futuras; QGIS/OpenTopography para geografía futura. Ninguno imprescindible para MVP.

Crear inventario `docs/ASSETS.md`: nombre, origen URL, autor, licencia, permiso de redistribución, tamaño, cambios, estado. No usar activos extraídos de juegos comerciales sin autorización. Preferir CC0 o licencias compatibles con publicación y uso comercial futuro; cumplir atribuciones. Descargar y servir localmente los activos permitidos, evitando hotlinks y CORS. La licencia de un modelo no garantiza derechos sobre marcas.

## 5. Motor de vuelo semirrealista
Simulación propia en TypeScript, sin motor externo. Usar unidades SI internamente (m, s, kg, N, rad); convertir a nudos, pies y ft/min en UI. Coordenadas de mundo Y arriba, ejes de aeronave definidos explícitamente y adaptador para el modelo GLB. Usar cuaterniones para orientación. Separar estado físico, entrada y render. Paso fijo propuesto 1/120 o 1/60 s con acumulador e interpolación visual; limitar delta y subpasos después de pausas o pérdida de foco.

Estado mínimo: posición, velocidad, orientación, velocidad angular, potencia 0–1, RPM, flaps, freno, contacto de ruedas, estado de vuelo y datos de telemetría. Parámetros configurables por aeronave: masa, superficie alar, potencia/empuje efectivo, curvas de sustentación y resistencia, límites de mandos, velocidad de pérdida aproximada, geometría de ruedas y coeficientes de fricción. Valores calibrados para un juego, no datos certificados del fabricante.

### 5.1 Fuerzas y comportamiento
- Velocidad relativa al aire = velocidad mundial menos viento. Calcular presión dinámica q = 0.5 × densidad × velocidad².
- Sustentación L = q × superficie alar × CL(ángulo de ataque, flaps); resistencia D = q × superficie alar × CD(ángulo de ataque, flaps). Aplicar fuerzas en direcciones coherentes con el flujo, más gravedad y empuje en el eje longitudinal. Evitar divisiones por cero a baja velocidad.
- CL aumenta hasta ángulo crítico y disminuye suavemente tras él; evitar que la pérdida sea solo una penalización por velocidad fija. Añadir amortiguación angular y respuesta de superficies dependiente de velocidad; evitar giros instantáneos o vuelo vertical arcade.
- Potencia gradual, inercia, resistencia y gravedad. Flaps en tres posiciones propuestas 0/15/30 grados, ajustables al modelo; aumentan sustentación a baja velocidad y resistencia. Viento suave fijo o variable de forma moderada.
- Rodaje: contactos de ruedas con altura/normal del terreno, suspensión simplificada, fricción longitudinal/lateral y frenado; dirección en tierra mediante timón y control simplificado de rueda de cola cuando proceda.
- Despegue requiere aceleración y cabeceo adecuados; no activar un salto o velocidad vertical artificial al pulsar una tecla.
- Aterrizaje depende de velocidad vertical, orientación, contacto y superficie; rebote moderado en contactos bruscos, accidente si se exceden umbrales configurables. Agua no apta para aterrizar con esta aeronave. Evitar atravesar terreno por paso temporal.
- Estados propuestos: READY, GROUND, AIRBORNE, CRASHED y PAUSED (pausa como estado global). Reinicio restaura posición, orientación, velocidad, controles, partículas y audio de forma consistente.

## 6. Controles
| Tecla | Acción |
|---|---|
| W / S | Cabeceo (W morro abajo, S morro arriba; inversión configurable si se desea) |
| A / D | Alabeo izquierda/derecha |
| Q / E | Timón izquierda/derecha |
| + / − | Aumentar/reducir potencia gradualmente |
| F | Ciclar flaps entre posiciones |
| Espacio | Frenos mientras se mantiene pulsado |
| C | Alternar cámaras |
| ESC | Pausa |
| Ratón arrastre | Mirar/orbitar sin afectar rumbo |
| Rueda ratón | Zoom de cámara exterior |

Proporcionar también controles alternativos para potencia en teclados sin teclado numérico (propuesta: PageUp/PageDown). Evitar capturar teclas cuando se edita un ajuste; limpiar entradas al perder foco. En móvil horizontal: joystick virtual de cabeceo/alabeo, potencia deslizante, botones de flaps/freno/cámara/pausa, y controles de timón táctiles discretos o asistencia de coordinación configurable. Soportar multitáctil con Pointer Events, zonas seguras y evitar desplazamiento de página durante el vuelo. Pantalla completa mediante API del navegador cuando esté disponible; alternativa CSS inmersiva si no lo está. No forzar bloqueo de orientación cuando el navegador no lo soporte. No implementar mandos externos.

## 7. Cámaras e instrumentación
### Tercera persona (predeterminada)
Seguimiento detrás y ligeramente por encima de la avioneta, amortiguación suave independiente del FPS, horizonte legible. Órbita libre y zoom limitado sin cambiar trayectoria. Evitar que cámara atraviese terreno (consulta de altura y ajuste de posición). HUD HTML/CSS/SVG discreto y ocultable: velocidad (kt), altitud (ft), rumbo, potencia %, flaps, frenos, aviso de pérdida; velocidad vertical si aporta valor. Mostrar altitud de forma consistente y aclarar si es sobre nivel de referencia o sobre terreno.

### Primera persona
Cámara desde asiento del piloto, perspectiva natural y posibilidad de mirar a los lados, volver al centro fácilmente. Cabina ligera, no requiere fotogrametría ni instrumentación compleja. Panel analógico funcional con velocímetro, altímetro, variómetro, RPM y brújula; indicadores sencillos de potencia, flaps y freno. Todos derivados del mismo estado de vuelo, sin datos ficticios. El panel puede ser parte de la geometría con instrumentos SVG superpuestos/textureados según viabilidad. Cambiar cámara sin reiniciar física. No implementar cámara cinematográfica independiente.

## 8. Sonido y efectos
Web Audio API, iniciar contexto tras gesto del usuario. Motor y hélice con bucles y variación de tono/intensidad según RPM; viento según velocidad; rodadura según superficie y contacto; sonido de aterrizaje según intensidad; aviso acústico de pérdida; ambiente natural moderado. Ganancias independientes de motor y ambiente. Evitar clics al mezclar y saturación de audio. Pausa silencia o congela audio y reinicio limpia estados. No música de fondo. Polvo al rodar/aterrizar en tierra mediante partículas limitadas; no emitir en vuelo o agua de forma incorrecta.

## 9. UI y flujo de usuario
Estética minimalista, sin elementos que tapen innecesariamente paisaje. Marca `bytehive lab` en minúsculas. Nombre Bush Flight provisional, no definitivo.

1. Inicio: fondo del propio escenario o imagen autorizada, botón Iniciar vuelo, Configuración, Controles; sin login.
2. Carga: progreso real de recursos, mensaje si falla un activo y opción de reintentar; si es posible, recurso provisional.
3. Inicio en pista: aeronave estacionada, vista exterior por defecto, controles listos.
4. Vuelo libre: HUD, cambio de cámara, pantalla completa, mapa simple del escenario con posición y pistas.
5. Pausa real: Continuar, Reiniciar en pista, Configuración, Controles, Volver al inicio.
6. Accidente: mensaje breve y Reiniciar; sin simulación de daños detallada.

Configuración persistida localmente: calidad automática/baja/media/alta, volumen motor y ambiental, cámara inicial, sensibilidad, HUD visible/oculto. Pantalla completa es una acción dependiente de gesto y navegador, no una preferencia que se pueda imponer automáticamente. Diseño responsive; en vertical móvil sugerir girar dispositivo. Incluir instrucciones de vuelo iniciales breves, no tutorial obligatorio largo.

## 10. Arquitectura y estructura
```text
flight-simulator/
  src/
    core/          # ciclo de juego, estados, reloj, carga y configuración
    world/         # TerrainProvider, escenario, pistas, colisiones
    aircraft/      # carga GLB, pivotes, animaciones, parámetros
    physics/       # integración, fuerzas, contacto, estado físico
    environment/   # agua, cielo, iluminación, vegetación, partículas
    camera/        # primera y tercera persona
    input/         # teclado, ratón, táctil, normalización
    audio/         # sonido y mezcla
    ui/            # HUD, instrumentos, menús, mapa
    main.ts
  public/
    models/ textures/ sounds/ maps/ config/
  tests/
  docs/
  index.html
  package.json
  vite.config.ts
  tsconfig.json
  README.md
```
`GameEngine` orquesta los módulos. `InputManager` produce acciones normalizadas; `FlightPhysics` actualiza `FlightState` usando `TerrainProvider` y configuración; `Aircraft`, `Camera`, `Audio`, `HUD` consumen el mismo estado. El render no determina la física. Configuración de aeronave y escenario en JSON validado con valores por defecto. Añadir/destruir recursos con ciclo de vida claro y liberar geometrías, materiales, texturas y listeners al abandonar/reiniciar. Reiniciar no debe duplicar loops ni aumentar memoria continuamente.

## 11. Calidad visual, perfiles y presupuestos
Priorizar materiales PBR, luz direccional de tarde, cielo natural (Sky), sombras próximas, niebla atmosférica (FogExp2), agua (Water o variante equivalente), vegetación instanciada, variación natural de color y terreno con detalle cercano. Evitar efectos costosos por defecto; no prometer fotorrealismo de captura hasta medir rendimiento real.

| Perfil | Bajo | Medio | Alto |
|---|---|---|---|
| Texturas (referencia) | 512 px | 1024 px | 2048 px |
| Sombras | Básicas | Medias | Detalladas |
| Agua | Reflejo simulado | Reflejo reducido | Reflejo dinámico |
| Vegetación | Reducida | Moderada | Abundante |
| Distancia de detalle | Corta | Media | Larga |
| Antialiasing | No | Sí | Sí |
| Partículas | Reducidas | Sí | Sí |

Ajustar pixel ratio, resolución de reflejos, distancias LOD y sombras; evitar cambios de perfil oscilantes usando medias de FPS e histéresis. Selección automática inicial por capacidad/rendimiento medido y ajuste manual. Carga progresiva y reutilización, compresión de texturas/modelos si es necesario. Objetivo 60 FPS en escritorio con GPU adecuada, 30 FPS mínimo deseable en dispositivos compatibles; no garantizado universalmente. Medir a resolución conocida y documentar hardware/navegador.

| Recurso | Presupuesto orientativo |
|---|---:|
| Código y dependencias | 2 MB |
| Aeronave y cabina | 8 MB |
| Terreno | 5 MB |
| Texturas | 15 MB |
| Vegetación/construcciones | 10 MB |
| Sonidos | 5 MB |
| Otros | 5 MB |
| Total | 50 MB |

Presupuesto de descarga aproximado; distinguir tamaño en disco, transferencia y memoria GPU. No cargar todo antes de permitir iniciar si no es necesario. Coste objetivo: 0 € adicionales; no es una garantía de gratuidad de Sites ni de activos. Documentar desviaciones.

## 12. Plan de implementación
| Etapa | Entrega |
|---|---|
| 0 | Inicializar proyecto portable, verificar WebGL, herramientas y recursos/licencias; registro de decisiones |
| 1 | Escenario procedural, lago, iluminación, pista y cámara de inspección; validar calidad visual |
| 2 | Aeronave GLB o proxy, escala, animaciones y dos cámaras |
| 3 | Motor de vuelo de paso fijo, mandos, potencia, sustentación y flaps |
| 4 | Rodaje, despegue, aterrizaje, colisiones, reinicio y pausa |
| 5 | HUD, cabina analógica, sonido y partículas |
| 6 | Menús, configuración, mapa, pantalla completa y controles táctiles |
| 7 | Perfiles gráficos, optimización, pruebas, documentación y entrega PRE |
| 8 | Validación del usuario y eventual promoción PRO solo autorizada |

No convertir las etapas en ocho proyectos independientes. Mantener siempre una compilación funcional; una vez completada la sección vertical, iterar visualmente. Futuro: topografía geográfica, mejores modelos, segunda pista, escenarios adicionales, clima y optimización avanzada; no incluir por defecto en MVP.

## 13. Criterios de aceptación y pruebas
| ID | Prueba | Resultado esperado |
|---|---|---|
| AC01 | Compilar y servir estáticamente | Build exitoso; sin backend obligatorio, sin rutas rotas ni errores de consola críticos |
| AC02 | Cargar escenario | Valle 6 × 6 km, lago, vegetación y pista reconocibles; carga/reintento funcional |
| AC03 | Inicio en pista | Aeronave visible, sin movimiento espurio, controles operativos |
| AC04 | Acelerar y despegar | Rodaje y despegue gradual con técnica; no teletransporte |
| AC05 | Vuelo | Ascenso, descenso, giros, potencia y flaps afectan trayectoria de manera coherente |
| AC06 | Pérdida | A elevado ángulo de ataque, sustentación cae y aviso funciona; recuperación posible |
| AC07 | Aterrizar | Aproximación, contacto de ruedas, rodaje y frenado; aterrizaje suave posible |
| AC08 | Accidente | Impacto grave/agua detectado; reinicio restaura estado |
| AC09 | Cámaras | Alternancia sin afectar física; cabina sencilla y relojes sincronizados |
| AC10 | HUD | Lecturas coherentes, unidades correctas, opción ocultar |
| AC11 | Pausa/reinicio | Estado no avanza en pausa; reanudar sin salto; diez reinicios sin duplicar loops/listeners |
| AC12 | Audio | Gesto inicial habilita audio; RPM/velocidad cambian sonido; volumen y pausa funcionan |
| AC13 | Móvil | Controles multitáctiles y diseño horizontal; fullscreen o fallback documentado |
| AC14 | Configuración | Persistencia tras recarga; cambio de calidad funcional |
| AC15 | Rendimiento | Medir FPS/frame time y peso de recursos en equipos disponibles, comparar con objetivos |
| AC16 | Licencias | Inventario completo, sin activos no autorizados |
| AC17 | Portabilidad | Ejecutar build local bajo servidor estático y subruta; documentar instrucciones Hostinger |

Pruebas unitarias: fuerzas finitas a velocidad cero, curvas de CL/CD, conversión de unidades, saturación de mandos, consulta de altura y máscaras, reinicio y paso fijo. Pruebas de integración: recorrido completo despegue-vuelo-aterrizaje, comparación física con render a 30/60 FPS, pérdida de foco y reanudación. Pruebas visuales: revisar capturas exteriores/cabina, costuras del terreno, lago, vegetación, sombras, cámara cerca de suelo. Si el entorno no permite navegador/WebGL real, indicar qué se ha probado y qué debe verificar el usuario; no declarar validado lo que no se ha ejecutado.

## 14. Entregables y reglas de trabajo
- Código completo, legible, comentado donde ayude a entender lógica, con configuración separada y README con instalación, ejecución y build.
- `docs/ARCHITECTURE.md`, `docs/ASSETS.md`, `docs/TEST_REPORT.md`, `docs/DECISIONS.md` y backlog de pendientes.
- PRE jugable o instrucciones verificadas para ejecutarlo, según capacidad del entorno. Exportación de código fuente portable y build si Sites lo permite.
- Informe breve al cerrar cada etapa: implementado, pruebas realmente realizadas, resultados, limitaciones y próxima tarea.
- Antes de cada propuesta o entrega, segunda revisión crítica de requisitos, coherencia, rendimiento, licencias y alcance. No introducir frameworks o servicios nuevos sin justificarlo; no cambiar decisiones aprobadas silenciosamente.
- No crear una publicación pública definitiva sin aprobación del usuario. Si no es posible exportar desde Sites, comunicarlo antes de vincular el núcleo a sus servicios.

## 15. Decisiones y pendientes
**Aprobado:** bush flying semirrealista; escenario híbrido como objetivo final, procedural para MVP; 6 × 6 km; valle, lago, pistas rurales, tarde despejada; avioneta tipo Carbon Cub/Super Cub; primera y tercera persona; cabina simple analógica, HUD exterior minimalista; teclado y móvil horizontal; sin mandos externos; perfiles gráficos y sonido; arquitectura ligera, flujo de inicio/pausa/reinicio, vuelo libre; Sites como prueba y Hostinger como destino portable.

**Propuestas técnicas introducidas para concretar la implementación:** dimensiones de pistas, teclas alternativas, tratamiento de límites, paso fijo, estados, controles táctiles de timón y pruebas específicas. Son ajustables sin alterar los requisitos aprobados. No son especificaciones certificadas de vuelo.

**Pendiente de verificar:** modelo GLB definitivo, licencia individual, calidad visual alcanzable, peso y FPS reales, capacidad de Sites para alojar/compilar/exportar el proyecto, comportamiento de pantalla completa según dispositivo. No se ha iniciado desarrollo ni descargado recursos al redactar esta especificación.
