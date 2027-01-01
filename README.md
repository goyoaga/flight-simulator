<div align="center">

# 🛩️ Bush Flight

### Despega de Binissalem. Reconoce Mallorca. Vuelve a pista.

Simulador recreativo de vuelo ligero para navegador · **by [bytehive lab](https://bytehive.pro/)**

[![Descargar LEIS en ZIP](https://img.shields.io/badge/Descargar_LEIS-ZIP-0CC0DF?style=for-the-badge&logo=github&logoColor=white)](https://github.com/goyoaga/flight-simulator/archive/refs/heads/dev.zip)
[![Invítame a un café en Ko-fi](https://img.shields.io/badge/Inv%C3%ADtame_a_un_caf%C3%A9-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white)](https://ko-fi.com/arielgoyoaga)

![Versión 0.4.0](https://img.shields.io/badge/Versi%C3%B3n-0.4.0-57C4E5)
![Prototipo local](https://img.shields.io/badge/Estado-Prototipo_local-F4C542)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-151B2B?logo=threedotjs&logoColor=white)
![WebGL 2](https://img.shields.io/badge/WebGL_2-990000?logo=webgl&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)

![Vista exterior del bush plane amarillo sobre los campos de Binissalem, con el relieve de Mallorca al fondo](assets/readme/binissalem.jpg)

*Binissalem (LEIS) · Mallorca · Captura del simulador en la rama `dev`*

</div>

¿Reconoces el camino de entrada al aeródromo desde el aire? En Bush Flight puedes salir de la pista 04/22, seguir las parcelas del valle y buscar la silueta de la Serra de Tramuntana antes de regresar.

El escenario combina ortofotos y relieve real en **400 km²**. Alrededor de la pista, el terreno se calcula cada 2 m en un área de 2 × 2 km. El hangar y dos viviendas tienen volumen y colisiones. La vegetación aún se ve en la ortofoto.

> **Solo para uso recreativo.** Las referencias visuales y el comportamiento del avión son aproximados. No utilices el simulador para formación, planificación ni navegación aérea.

## Primer vuelo en Windows

Necesitas [Node.js](https://nodejs.org/) 22.12 o posterior con npm, un navegador con WebGL 2, teclado y ratón. La primera instalación requiere conexión a Internet.

1. [Descarga el ZIP de Binissalem](https://github.com/goyoaga/flight-simulator/archive/refs/heads/dev.zip) y **extrae la carpeta completa**.
2. Abre **`START_LEIS.cmd`** con doble clic. La primera vez instala las dependencias y después abre el navegador. Deja la ventana de comandos abierta mientras vuelas.
3. Pulsa **Iniciar vuelo**. Para probar el despegue, pulsa **F** una vez, mantén **Re Pág** para aumentar potencia y, cuando el indicador ronde los 40 kt, pulsa **S** brevemente.
4. Para ver los edificios, pulsa **Esc → Empezar junto al hangar**. Arrastra el ratón para mirar alrededor. **Esc → Reiniciar en pista** te devuelve a la salida.
5. Pulsa **C** para cambiar de vista. Con **Esc** puedes pausar, reiniciar en pista o volver al valle.

**¿Solo ves el valle?** En el menú elige **Probar Binissalem · LEIS**. Si falta esa opción, comprueba que descargaste [`dev`](https://github.com/goyoaga/flight-simulator/tree/dev). Las ramas `main` y `pre` conservan la versión del valle. Para abrirlo directamente usa `START_LOCAL.cmd`.

## Mandos

| Acción | Teclas o ratón |
| --- | --- |
| Aumentar / reducir potencia | `Re Pág` / `Av Pág` o `+` / `−` |
| Bajar / subir el morro | `W` / `S` |
| Alabeo a izquierda / derecha | `A` / `D` |
| Timón a izquierda / derecha | `Q` / `E` |
| Cambiar flaps | `F` · 0° → 15° → 30° |
| Frenar en tierra | Mantener `Espacio` |
| Alternar vista exterior / piloto | `C` |
| Mirar alrededor / ajustar zoom exterior | Arrastrar / rueda del ratón |
| Pausar o continuar | `Esc` |
| Mostrar rendimiento | `F3` o botón **FPS** |

En la barra superior puedes ocultar los instrumentos con **HUD** y la ayuda con **Mandos**. Si el vuelo pierde fluidez, pulsa **Esc** y prueba **Calidad gráfica → Bajo**.

## Aeronaves

| Modelo | Estado |
| --- | --- |
| **Bush plane** amarillo | Disponible en ambos escenarios. Avioneta de ala alta con rueda de cola. |
| **Aeroprakt A-22LS** blanco · **EC-GT7** | Segunda aeronave prevista. Todavía no se puede seleccionar. |

La flota inicial contará con ambos aviones. El plan es incorporar más modelos mediante fichas JSON. Hoy [`aircraft.json`](src/physics/aircraft.json) configura la física de una sola aeronave.

## Privacidad

Puedes volar sin crear una cuenta. El navegador guarda en este equipo la calidad gráfica, el sonido y los ajustes de la ayuda. El escenario se carga desde los archivos del proyecto, sin consultar servicios cartográficos durante el vuelo.

## Desarrollo local

Desde una carpeta en la que aún no hayas clonado el proyecto, ejecuta estos comandos para abrir LEIS.

```bash
git clone --branch dev --single-branch https://github.com/goyoaga/flight-simulator.git
cd flight-simulator
npm ci
npm run dev -- --open "/?scenario=leis"
```

Si ya tienes la rama `dev` instalada, ejecuta solo el último comando desde la raíz del proyecto. Usa `Ctrl+C` para detener el servidor.

| Comando | Resultado |
| --- | --- |
| `npm test` | Ejecuta las pruebas de física, terreno, audio y gráficos. |
| `npm run build` | Comprueba los tipos y genera el sitio estático en `dist/`. |
| `npm run preview` | Sirve la compilación local. Añade `?scenario=leis` a la URL para abrir Binissalem. |

## ¿Vuelas en Binissalem?

[Cuéntanos qué reconoces y qué falta](https://github.com/goyoaga/flight-simulator/issues). Indica desde qué lado de la pista mirabas, qué referencia esperabas encontrar y qué viste en el simulador. Si el problema es de fluidez, incluye el navegador, el perfil gráfico y los FPS.

## Créditos y licencias

- **Cartografía y captura** · Obra derivada de MDT y PNOA, IGN / [scne.es](https://www.scne.es/), consulta del 01-01-2027, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Elevaciones](https://servicios.idee.es/wcs-inspire/mdt?service=WCS&request=GetCapabilities) reproyectadas, remuestreadas, suavizadas localmente y cuantizadas. [Ortofotos](https://www.ign.es/wms-inspire/pnoa-ma?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetCapabilities) recortadas y combinadas en pantalla. El mosaico de la pista corresponde a mayo de 2024.
- **Edificios de LEIS** · [Huellas y alturas](src/world/leis-buildings.json) derivadas de © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) y PNOA LiDAR 2024 (IGN / scne.es, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), procesadas en Mallorca 3D. Base de edificios disponible bajo [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Fachadas y cubiertas aproximadas.
- **Motor gráfico** · Three.js y sus complementos, [licencia MIT](https://github.com/mrdoob/three.js/blob/r180/LICENSE).
- **Texturas opcionales del valle** · [Poly Haven](https://polyhaven.com/license), CC0.
- **Código de Bush Flight** · El proyecto aún no tiene una licencia de reutilización propia.

---

<div align="center">

**Bush Flight** · Binissalem, Mallorca

[by bytehive lab](https://bytehive.pro/) · [Apoya el proyecto en Ko-fi](https://ko-fi.com/arielgoyoaga)

</div>
