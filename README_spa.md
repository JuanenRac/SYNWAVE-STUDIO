<!-- =============================================================================
SYNWAVE-STUDIO
Copyright (C) JuanenRac (Electro Hobby 3D) <electrohobby3d@gmail.com>
GPL-3.0-or-later - see LICENSE
============================================================================= -->

<p align="center">
  <img src="images/SYNWAVE_BANNER.svg" alt="SYNWAVE-STUDIO banner" width="100%">
</p>

# SYNWAVE-STUDIO

<p align="center">
  <a href="README.md">English</a> |
  <b>Español</b> |
  <a href="README_deu.md">Deutsch</a> |
  <a href="README_fra.md">Français</a> |
  <a href="README_ita.md">Italiano</a> |
  <a href="README_jpn.md">日本語</a> |
  <a href="README_zho.md">简体中文</a> |
  <a href="README_por.md">Português</a>
</p>

**La aplicación web para configurar y operar SYNWAVE desde un ordenador.**

<p align="center">
  <img src="https://img.shields.io/badge/License-GPL%203.0--or--later-D90429.svg" alt="GPL-3.0-or-later">
  <img src="https://img.shields.io/badge/Language-React-5E656E.svg" alt="Language: React">
  <img src="https://img.shields.io/badge/Version-0.1.6-D90429.svg" alt="Version: 0.1.6">
  <img src="https://img.shields.io/badge/Maturity-functional-0B0B0D.svg" alt="Maturity: functional">
</p>

---

**Estado real:** Este repositorio está en una fase inicial. En banco, funciona en una Raspberry Pi Compute Module 5 junto a SYNWAVE-SERVER. La parte de radio es simulada: no hay FPGA, etapa de RF ni transmisor, y no se transmite nada.

---

## 📋 De un vistazo

| | |
|---|---|
| Versión | `0.1.6` |
| Madurez | Funcional |
| Tecnología | React 19, TypeScript, Vite |
| Destino | Navegador web |
| Licencia | GPL-3.0-or-later |
| Pruebas | 509 (`vitest`) |

## 📡 Qué es

La aplicación web para configurar y operar SYNWAVE desde un ordenador.

SYNWAVE es un proyecto de transmisor y excitador digital FM (87-108 MHz) y DAB (174-230 MHz) con salida RF de bajo nivel para amplificadores externos. Son objetivos de diseño, no cifras medidas.

## 🧩 Arquitectura

<p align="center">
  <img src="images/architecture.svg" alt="Arquitectura" width="100%">
</p>

Solo habla con SYNWAVE-SERVER. No puede habilitar RF por sí misma: el permiso lo decide el lado del servidor y, en último término, el hardware.

### Comprobar las descargas

Los paquetes de cada versión publicada van firmados con Ed25519. La clave pública es [`synwave-update-key.pem`](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/synwave-update-key.pem) y los pasos para comprobar una descarga están en [VERIFYING_DOWNLOADS.md](https://github.com/JuanenRac/SYNWAVE-STUDIO/blob/main/docs/VERIFYING_DOWNLOADS.md) (en inglés).

## 🔧 Qué hay hoy

Un primer Studio sobre la API en borrador de SYNWAVE-SERVER, probado contra su subsistema simulado: acceso con token o con usuario y contraseña (código de un solo uso opcional), usuarios y roles, auditoría y copias de seguridad del servidor, ofreciendo solo lo que el rol del usuario puede hacer, panel con calidad y frescura de la telemetría, alarmas con reconocimiento y borrado de fallos enclavados, petición de silencio RF, eventos y la transacción de configuración con sus guardas, en ocho idiomas. Una cabecera permanente siempre a la vista con un panel de estado del transmisor (estado, condición de RF, resumen de la telemetría que avisa cuando las lecturas son antiguas y las alarmas activas), y la petición de silencio RF siempre al alcance. Una prueba de contrato comprueba que cada ruta, cuerpo y código de error que usa el cliente está en el contrato de SYNWAVE-CORE y en el cliente TypeScript de SYNWAVE-SDK. Tiene veinte temas, claros, oscuros y de alto contraste (el principal con el blanco, plata, rojo y negro del logotipo), y puede seguir el ajuste del sistema; un tema solo cambia colores. El panel de estado muestra si el silencio RF está pedido, confirmado por una lectura o sin confirmar. A un administrador, el área de Mantenimiento le ofrece actualizar los programas desde GitHub o desde un paquete firmado, vías que el servidor trae apagadas. El área Programación muestra la parrilla, lo que está en vigor, los próximos cambios y una anulación manual. El panel de estado muestra además la referencia de tiempo y el bloqueo de «solo local», las actualizaciones se confirman dos veces y se pueden programar, un administrador ve la información, el registro y el diagnóstico del servidor, y hay un área de ayuda. El área Analizador muestra lo que ha recibido el analizador de RF, con niveles relativos y sin calibrar, y el área Alarmas muestra los canales de aviso del servidor. Parte del menú sigue vacía. El área RF pide armar y activar el transmisor simulado, y Parar está en todas las áreas. El armado y la activación van solo a un supervisor simulado, están apagados salvo que el servidor los active y piden confirmación; no se transmite nada. Cómo ponerlo en marcha está en docs/USAGE.md. El área de emisión edita un múltiplex DAB con su capacidad lo guarda en un fichero y, con un servidor configurado para ello, lo aplica tras una confirmación al servicio simulado de la cadena DAB y puede volver al anterior; las áreas de PA y alimentación muestran las lecturas en vivo, por ahora simuladas, con medidores, gráficas y el histórico del servidor. Las zonas FM y DAB muestran cada canal según lo comunica el servidor (niveles, espectro MPX, piloto y RDS; conjunto, servicios, capacidad, ETI y EDI), y la zona Ajustes cambia todos los ajustes del catálogo del servidor con búsqueda, confirmación y vuelta atrás; las cifras son simuladas por ahora y así se marcan. El área Analizador tiene además un espectro y una cascada en directo, con zoom, dos marcadores, pausa, retención de máximos, media, nombres de banda y exportación a PNG y CSV, y lista las señales encontradas, con la constelación y la respuesta al impulso DAB cuando el analizador las da; probado solo con datos sintéticos.

Los ajustes RDS se muestran en cuatro niveles que elige cada usuario (básico, intermedio, avanzado, completo), con preajustes, un horario semanal y fuentes de datos; el área PA fija el nivel de salida según la hora, también en cuatro niveles. El área de emisión edita el múltiplex de las emisoras de radio por internet (servicios, subcanales, salidas y funciones, cada una con su interruptor). Nada de esto se ha probado con un receptor ni con un transmisor. Studio aplica además los ajustes de red de la cadena DAB y de las emisoras de radio por internet, donde una emisora puede tomar su audio de un codificador externo. El área Analizador dibuja los espectros frente a sus máscaras, enumera los transmisores identificados y fija los límites que dan alarma. La página Todas las salidas muestra las 8 salidas FM y las 4 DAB y enciende o apaga cada una, sobre un servidor simulado.

## 📸 Capturas de pantalla

Tomadas del Studio en marcha contra SYNWAVE-SERVER con su subsistema simulado: todos los valores son simulados, no medidas de hardware. `tools/screenshots.mjs` (workflow `Screenshots`) las vuelve a tomar.

<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="Inicio de sesión con un token" width="80%">
  <br>
  <sub>Inicio de sesión con un token</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard.png" alt="Panel: estado del transmisor y telemetría (simulados)" width="90%">
  <br>
  <sub>Panel: estado del transmisor y telemetría (simulados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/audio-processor.png" alt="Procesador de audio: vúmetros de entrada y salida, escucha y todas las etapas (señal simulada)" width="90%">
  <br>
  <sub>Procesador de audio: vúmetros de entrada y salida, escucha y todas las etapas (señal simulada)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/grid.png" alt="Parrilla de horarios: una semana de programas inventados" width="90%">
  <br>
  <sub>Parrilla de horarios: una semana de programas inventados</sub>
</p>

<p align="center">
  <img src="docs/screenshots/analyzer-live.png" alt="Espectro y cascada en directo del analizador de RF (señal simulada, niveles sin calibrar)" width="90%">
  <br>
  <sub>Espectro y cascada en directo del analizador de RF (señal simulada, niveles sin calibrar)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-alarms.png" alt="Panel con fallos simulados: alarmas y RF silenciada por un fallo" width="90%">
  <br>
  <sub>Panel con fallos simulados: alarmas y RF silenciada por un fallo</sub>
</p>

<p align="center">
  <img src="docs/screenshots/alarms.png" alt="Alarmas y eventos (simulados)" width="90%">
  <br>
  <sub>Alarmas y eventos (simulados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/mute-request.png" alt="Petición de silenciar la RF, con confirmación" width="90%">
  <br>
  <sub>Petición de silenciar la RF, con confirmación</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations.png" alt="Emisoras por internet de un múltiplex DAB+: capacidad, vúmetros y el encoder en cada tarjeta (tonos de prueba, solo software)" width="90%">
  <br>
  <sub>Emisoras por internet de un múltiplex DAB+: capacidad, vúmetros y el encoder en cada tarjeta (tonos de prueba, solo software)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/station-encoder.png" alt="Edición de una emisora: la elección del encoder y las opciones que admite" width="70%">
  <br>
  <sub>Edición de una emisora: la elección del encoder y las opciones que admite</sub>
</p>

<p align="center">
  <img src="docs/screenshots/stations-phone.png" alt="Las emisoras en una pantalla estrecha" width="40%">
  <br>
  <sub>Las emisoras en una pantalla estrecha</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-transaction.png" alt="Transacción de configuración, antes de confirmar" width="90%">
  <br>
  <sub>Transacción de configuración, antes de confirmar</sub>
</p>

<p align="center">
  <img src="docs/screenshots/configuration-complete.png" alt="Transacción de configuración completada" width="90%">
  <br>
  <sub>Transacción de configuración completada</sub>
</p>

<p align="center">
  <img src="docs/screenshots/multiplex.png" alt="Editor del múltiplex DAB: subcanales, servicios y capacidad" width="90%">
  <br>
  <sub>Editor del múltiplex DAB: subcanales, servicios y capacidad</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-fm.png" alt="Panel FM: niveles, espectro MPX, piloto y RDS (simulado)" width="90%">
  <br>
  <sub>Panel FM: niveles, espectro MPX, piloto y RDS (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-dab.png" alt="Panel DAB: conjunto, servicios, capacidad, ETI y EDI (simulado)" width="90%">
  <br>
  <sub>Panel DAB: conjunto, servicios, capacidad, ETI y EDI (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/settings.png" alt="Ajustes generados desde el catálogo del servidor, con búsqueda" width="90%">
  <br>
  <sub>Ajustes generados desde el catálogo del servidor, con búsqueda</sub>
</p>

<p align="center">
  <img src="docs/screenshots/server-settings.png" alt="Configuración, pestaña Servidor (administrador): los ajustes que ofrece el servidor, con la duración de la sesión" width="90%">
  <br>
  <sub>Configuración, pestaña Servidor (administrador): los ajustes que ofrece el servidor, con la duración de la sesión</sub>
</p>

<p align="center">
  <img src="docs/screenshots/validation.png" alt="Validación: la comprobación previa del servidor, condición a condición (simulada)" width="90%">
  <br>
  <sub>Validación: la comprobación previa del servidor, condición a condición (simulada)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sync.png" alt="Sincronización: la referencia de tiempo y el margen que queda sin ella (simulado)" width="90%">
  <br>
  <sub>Sincronización: la referencia de tiempo y el margen que queda sin ella (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/network.png" alt="Red: descubrimiento y vinculación de móviles, servicio de emisoras y destinos EDI" width="90%">
  <br>
  <sub>Red: descubrimiento y vinculación de móviles, servicio de emisoras y destinos EDI</sub>
</p>

<p align="center">
  <img src="docs/screenshots/about.png" alt="Acerca de: versiones, servicios y enlaces" width="90%">
  <br>
  <sub>Acerca de: versiones, servicios y enlaces</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-pa.png" alt="Panel del amplificador: potencia, ROE, temperaturas y ventiladores (simulados)" width="90%">
  <br>
  <sub>Panel del amplificador: potencia, ROE, temperaturas y ventiladores (simulados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/panel-power.png" alt="Panel de alimentación: tensiones, corrientes y consumos (simulados)" width="90%">
  <br>
  <sub>Panel de alimentación: tensiones, corrientes y consumos (simulados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/dashboard-narrow.png" alt="Panel en una pantalla estrecha (simulado)" width="40%">
  <br>
  <sub>Panel en una pantalla estrecha (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/sign-in-password.png" alt="Inicio de sesión con usuario y contraseña" width="80%">
  <br>
  <sub>Inicio de sesión con usuario y contraseña</sub>
</p>

<p align="center">
  <img src="docs/screenshots/security-users.png" alt="Seguridad: cuenta propia, usuarios con sus roles y la auditoría (con las horas tapadas)" width="90%">
  <br>
  <sub>Seguridad: cuenta propia, usuarios con sus roles y la auditoría (con las horas tapadas)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-setup.png" alt="Activar la verificación en dos pasos (el código QR y el secreto van tapados)" width="90%">
  <br>
  <sub>Activar la verificación en dos pasos (el código QR y el secreto van tapados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/two-factor-recovery-codes.png" alt="Códigos de recuperación, que solo se muestran una vez (aquí tapados)" width="90%">
  <br>
  <sub>Códigos de recuperación, que solo se muestran una vez (aquí tapados)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/maintenance.png" alt="Mantenimiento: un paquete firmado, comprobado y en espera (actualización simulada, paquete creado para la captura), y la copia de seguridad" width="90%">
  <br>
  <sub>Mantenimiento: un paquete firmado, comprobado y en espera (actualización simulada, paquete creado para la captura), y la copia de seguridad</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-synwave-light.png" alt="Panel en el tema claro de la marca (simulado)" width="90%">
  <br>
  <sub>Panel en el tema claro de la marca (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-midnight.png" alt="Panel en el tema Midnight (simulado)" width="90%">
  <br>
  <sub>Panel en el tema Midnight (simulado)</sub>
</p>

<p align="center">
  <img src="docs/screenshots/theme-contrast-dark.png" alt="Panel en el tema oscuro de alto contraste (simulado)" width="90%">
  <br>
  <sub>Panel en el tema oscuro de alto contraste (simulado)</sub>
</p>

## 📊 Estado del proyecto

| Elemento | Estado |
|---|---|
| Estructura, pruebas y CI | 🟡 |
| Funciones | 🟡 |
| Validación en hardware real | 🟡 |

🟡 empezado, 💡 previsto, 🔴 sin hacer.

## 📂 Estructura del repositorio

```text
SYNWAVE-STUDIO/
├── .github/
│       # Flujos de trabajo y plantillas
├── docs/
│       # Documentación y fuentes de las figuras
├── images/
│       # Banner, icono y figuras
├── public/
│       # Ficheros estáticos
├── src/
│       # Código fuente
├── tools/
│       # Herramientas y validador del repositorio
├── README.md, README_deu.md, README_fra.md, README_ita.md
│   README_jpn.md, README_por.md, README_spa.md, README_zho.md
│       # Este documento en ocho idiomas
├── CODE_OF_CONDUCT.md, CONTRIBUTING.md, SECURITY.md
│   SUPPORT.md
│       # Contribución, conducta, seguridad y soporte
├── .gitattributes, .gitignore
│       # Ajustes de Git
├── package-lock.json, package.json, tsconfig.json
│   vite.config.ts
│       # Configuración de compilación
├── build-test.bat, build-test.sh, build.bat, build.sh
│   run.bat, run.sh, test.bat, test.sh
│       # Lanzadores para compilar, probar y ejecutar
├── CHANGELOG.md
│       # Historial de cambios
├── index.html
│       # Página de entrada
├── LICENSE
│       # Texto de la licencia
└── synwave.project.json
        # Manifiesto del proyecto
```

<p align="center">
  <img src="images/repository-structure.svg" alt="Estructura del repositorio" width="100%">
</p>

## 🚀 Primeros pasos

Comprueba el repositorio y después compílalo y pruébalo. Las compilaciones se ejecutan además en GitHub Actions.

```bash
python tools/synwave_ci_validate.py
npm ci
npm run typecheck
npm run build
npm test
```

## 🛡️ Seguridad

Nada transmite por defecto. Armar es distinto de configurar, la inhibición de RF por hardware, independiente, tiene la última palabra y un dato caducado o ausente es desconocido, nunca correcto. Transmitir requiere licencia en la mayoría de países.

## 🔗 Repositorios relacionados

**SYNWAVE** está formado por repositorios independientes. Cada uno tiene su versión, sus pruebas y su README; esta es la familia completa:

* **[SYNWAVE-CORE](https://github.com/JuanenRac/SYNWAVE-CORE)** - El modelo común de SYNWAVE: los contratos y definiciones sobre los que se construyen los demás repositorios.
* **[SYNWAVE-DOCS](https://github.com/JuanenRac/SYNWAVE-DOCS)** - La documentación pública de SYNWAVE y las herramientas que dibujan la marca y escriben los README de todos los repositorios.
* **[SYNWAVE-SERVER](https://github.com/JuanenRac/SYNWAVE-SERVER)** - El servidor de SYNWAVE: el punto único con el que hablan los clientes para la API, el estado y la orquestación.
* **SYNWAVE-STUDIO** (este repositorio) - La aplicación web para configurar y operar SYNWAVE desde un ordenador.
* **[SYNWAVE-HMI](https://github.com/JuanenRac/SYNWAVE-HMI)** - La consola local del equipo, en una pantalla táctil ESP32-P4.
* **[SYNWAVE-HMI-NETWORK](https://github.com/JuanenRac/SYNWAVE-HMI-NETWORK)** - Un panel independiente para el banco o la pared: una pantalla táctil ESP32-P4 de 10,1 pulgadas que funciona sola y llega al servidor por Ethernet o Wi-Fi.
* **[SYNWAVE-ANDROID](https://github.com/JuanenRac/SYNWAVE-ANDROID)** - La aplicación Android para supervisar y controlar SYNWAVE desde un móvil o una tableta.
* **[SYNWAVE-IOS](https://github.com/JuanenRac/SYNWAVE-IOS)** - La aplicación para iPhone para supervisar y controlar SYNWAVE, adaptación de la de Android.
* **[SYNWAVE-WATCH-ANDROID](https://github.com/JuanenRac/SYNWAVE-WATCH-ANDROID)** - La aplicación Wear OS para alertas y un resumen breve del estado en la muñeca.
* **[SYNWAVE-MEDIA](https://github.com/JuanenRac/SYNWAVE-MEDIA)** - Ingesta de medios: fuentes, búferes, remuestreo y metadatos antes de codificar.
* **[SYNWAVE-ENCODER](https://github.com/JuanenRac/SYNWAVE-ENCODER)** - Los motores de codificación de SYNWAVE, desarrollados por el proyecto.
* **[SYNWAVE-MUX](https://github.com/JuanenRac/SYNWAVE-MUX)** - Multiplexación según cada estándar de difusión, para FM y DAB.
* **[SYNWAVE-BROADCAST](https://github.com/JuanenRac/SYNWAVE-BROADCAST)** - Planificación y coordinación de los servicios en emisión: perfiles, continuidad y conmutación por fallo.
* **[SYNWAVE-CONTROL](https://github.com/JuanenRac/SYNWAVE-CONTROL)** - La frontera entre los servicios y el hardware: abstracción, controladores y supervisión.
* **[SYNWAVE-FPGA](https://github.com/JuanenRac/SYNWAVE-FPGA)** - El diseño de la FPGA: la parte de tiempo real del camino de la señal y sus protecciones en hardware.
* **[SYNWAVE-RF](https://github.com/JuanenRac/SYNWAVE-RF)** - Control de RF: perfiles, permiso para transmitir, datos de calibración y telemetría.
* **[SYNWAVE-RF-ANALYZER](https://github.com/JuanenRac/SYNWAVE-RF-ANALYZER)** - Adquisición y medida sobre una muestra acoplada de la señal de salida.
* **[SYNWAVE-HARDWARE](https://github.com/JuanenRac/SYNWAVE-HARDWARE)** - Los ficheros de diseño de la placa portadora: conversores, relojes, RF de bajo nivel y enclavamiento.
* **[SYNWAVE-PA](https://github.com/JuanenRac/SYNWAVE-PA)** - El diseño de las etapas de potencia FM y DAB por separado, con sus filtros y refrigeración.
* **[SYNWAVE-POWER](https://github.com/JuanenRac/SYNWAVE-POWER)** - El diseño de las fuentes, la distribución en continua, las protecciones y el orden de encendido.
* **[SYNWAVE-FIRMWARE](https://github.com/JuanenRac/SYNWAVE-FIRMWARE)** - El firmware de los controladores de los módulos: etapas de potencia, fuentes y supervisor auxiliar.
* **[SYNWAVE-OS](https://github.com/JuanenRac/SYNWAVE-OS)** - La imagen Linux del módulo de cómputo, con sus servicios, actualización y recuperación.
* **[SYNWAVE-INFRA](https://github.com/JuanenRac/SYNWAVE-INFRA)** - Entrega: empaquetado, firma, listas de componentes, despliegue y vuelta atrás.
* **[SYNWAVE-TOOLS](https://github.com/JuanenRac/SYNWAVE-TOOLS)** - Herramientas de desarrollo: validadores, diagnóstico, análisis de registros y ayudas de laboratorio.
* **[SYNWAVE-TEST](https://github.com/JuanenRac/SYNWAVE-TEST)** - Simuladores, vectores de conformidad y bancos de prueba para todo el ecosistema.
* **[SYNWAVE-SDK](https://github.com/JuanenRac/SYNWAVE-SDK)** - Librerías cliente para programas que usan la API pública de SYNWAVE.
* **[SYNWAVE-UPDATER](https://github.com/JuanenRac/SYNWAVE-UPDATER)** - Busca, instala y actualiza los repositorios de SYNWAVE en un ordenador, un proyecto cada vez, desde la línea de comandos o una ventana en ocho idiomas.

## 👤 Autor

**JuanenRac (Electro Hobby 3D)** · electrohobby3d@gmail.com

## 📄 Licencia

Consulte [LICENSE](LICENSE) (GPL-3.0-or-later).
