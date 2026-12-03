# SDD: API de notas

## 1. Objetivo

Definir la evolución técnica de la API de notas para que sus dependencias sean
reproducibles, su comportamiento esté verificado con Jest y reportes JUnit, la
cobertura sea medible, el código pueda analizarse con Sonar y la aplicación
pueda distribuirse como una imagen Docker.

Esta especificación es la fuente de verdad de requisitos y criterios de
aceptación. La implementación se dividirá en tareas independientes, cada una
desarrollada en su propia rama y revisada mediante pull request.

## 2. Estado actual

- Repositorio GitHub creado: [jviacode/proyecto-notas](https://github.com/jviacode/proyecto-notas).
- Pendiente verificar la rama principal, reglas de protección y acceso del
  checkout local al remoto.
- API HTTP implementada con módulos nativos de Node.js.
- Funciones de cálculo en `src/notas.js` y servidor en `src/server.js`.
- Node.js 24 indicado como requisito en el README.
- `package.json` solo declara el script `start`; no hay dependencias ni
  lockfile.
- `tests/notas.test.js` contiene tres pruebas Jest, pero Jest aún no está
  instalado ni configurado.
- La API expone `/`, `/media` y `/calificacion`; las entradas inválidas
  responden 400, las rutas inexistentes 404 y los métodos no GET 405.

## 3. Alcance

### Incluido

- Configurar el repositorio GitHub ya creado.
- Gestionar cada tarea de implementación en una rama propia y mediante pull
  request.
- Añadir Jest y `jest-junit` como dependencias de desarrollo y generar
  `package-lock.json`.
- Ampliar las pruebas unitarias y de HTTP, publicar resultados JUnit y medir
  cobertura.
- Incorporar la configuración necesaria para analizar el proyecto con Sonar.
- Crear y validar una imagen Docker ejecutable de la API.
- Automatizar instalación, pruebas, análisis Sonar, build/smoke test Docker y
  análisis de vulnerabilidades de la imagen con Trivy mediante pipelines
  equivalentes de Jenkins y GitHub Actions.
- Publicar la imagen validada en Docker Hub desde ambos pipelines cuando los
  cambios se integren en `main`.
- Actualizar la documentación de instalación, pruebas, análisis y ejecución.
- Mantener pendiente la decisión sobre el uso de infraestructura como código
  (IaC); no crear IaC hasta que se apruebe su alcance.

### Fuera de alcance

- Cambiar la lógica funcional de la API salvo para corregir un defecto que
  impida probar o ejecutar los requisitos descritos.
- Añadir base de datos, autenticación, interfaz web o dependencias de runtime
  sin una necesidad nueva aprobada.
- Desplegar automáticamente la aplicación en un entorno.
- Aprovisionar Jenkins, Sonar, GitHub, registros de contenedores u otra
  infraestructura mediante IaC antes de tomar una decisión sobre su uso.

## 4. Requisitos funcionales

- **RF-01:** El repositorio remoto debe contener el código del proyecto y una
  rama principal protegida según las capacidades disponibles en GitHub.
- **RF-02:** Cada tarea técnica se debe implementar en una rama dedicada y
  cerrarse mediante pull request hacia la rama principal.
- **RF-03:** `npm ci` debe instalar exactamente las dependencias registradas en
  el lockfile.
- **RF-04:** Jest debe ejecutar pruebas de las funciones de notas y de las
  rutas HTTP principales, incluidos casos válidos y de error.
- **RF-05:** La ejecución de pruebas debe producir un informe JUnit XML y
  reportes de cobertura en formato LCOV y HTML.
- **RF-06:** La cobertura debe incluir el código de `src/` y cumplir el umbral
  global definido en esta especificación.
- **RF-07:** SonarCloud y SonarQube deben importar el reporte LCOV generado por
  Jest y analizar el código fuente y las pruebas sin incluir artefactos
  generados.
- **RF-08:** La imagen Docker debe iniciar el servidor HTTP y atender las rutas
  documentadas.
- **RF-09:** Jenkins y GitHub Actions deben automatizar el mismo flujo: checkout,
  instalación reproducible, pruebas con reportes, análisis Sonar con control
  de calidad, construcción de imagen, smoke test y análisis Trivy.
- **RF-10:** Los pipelines deben ejecutarse para pull requests dirigidos a
  `main` y para cambios integrados en `main`. Los pull requests solo validan;
  tras un cambio en `main`, ambos pipelines publican la imagen validada en
  Docker Hub.
- **RF-11:** Cada pipeline debe conservar/publicar los reportes JUnit y
  cobertura aunque fallen las pruebas, cuando la plataforma lo permita.
- **RF-12:** La imagen publicada debe etiquetarse con el SHA completo del
  commit y con `latest`; solo se publicará si pruebas, quality gate, build y
  smoke test y escaneo Trivy finalizan correctamente.

## 5. Requisitos no funcionales

- **RNF-01:** La versión de Node.js de desarrollo y contenedor debe ser Node.js
  24, en concordancia con el README actual.
- **RNF-02:** Las dependencias nuevas necesarias para las tareas de calidad
  deben declararse como dependencias de desarrollo.
- **RNF-03:** No se deben incluir credenciales, tokens ni valores secretos en
  Git, la imagen o los informes.
- **RNF-04:** El flujo local de pruebas debe ser reproducible en Windows y
  Linux mediante scripts npm, sin depender de comandos específicos de un shell.
- **RNF-05:** La imagen de ejecución no debe incluir herramientas de
  desarrollo ni archivos de cobertura o reportes de pruebas.
- **RNF-06:** Los artefactos generados —por ejemplo `coverage/`, `reports/`,
  `node_modules/` y resultados de Sonar— no deben versionarse.
- **RNF-07:** Los dos pipelines deben usar Node.js 24 y `npm ci`, y no deben
  depender de credenciales almacenadas en el repositorio.
- **RNF-08:** Tokens Sonar y cualquier otra credencial de CI deben residir en
  los almacenes de secretos/credenciales de GitHub y Jenkins.
- **RNF-09:** La ejecución de ambos pipelines debe quedar reflejada como
  comprobaciones de estado del pull request; la política de merge debe exigir
  que las comprobaciones requeridas pasen.
- **RNF-10:** Las credenciales de Docker Hub deben almacenarse en los
  almacenes de secretos/credenciales de GitHub y Jenkins, nunca en el
  repositorio ni en la imagen.

## 6. Diseño y decisiones técnicas

### 6.1 Dependencias y lockfile

- Jest será el runner de pruebas.
- `jest-junit` será el reporter JUnit XML; JUnit es el formato del reporte, no
  un segundo runner de pruebas.
- Ambas dependencias se declararán en `devDependencies`.
- `package-lock.json` se versionará y se utilizará `npm ci` en instalaciones
  reproducibles y en el build Docker.

### 6.2 Pruebas y reportes

- Mantener Jest como único runner de pruebas de esta iteración.
- Las pruebas unitarias cubrirán límites de nota (0 y 10), umbral de aprobado,
  límites de las categorías, redondeo de media, entrada vacía, entradas no
  numéricas y valores fuera de rango.
- Las pruebas HTTP verificarán respuestas correctas para `/`, `/media` y
  `/calificacion`, además de códigos 400, 404 y 405 y sus cuerpos JSON.
- El script de pruebas deberá generar cobertura y JUnit en una sola ejecución.
- Se generarán, como mínimo, `coverage/lcov.info`,
  `coverage/lcov-report/index.html` y `reports/junit.xml`.
- El umbral inicial global será de **80 %** para statements, branches,
  functions y lines. Si la estructura del código hace inalcanzable alguna
  métrica, se debe documentar y aprobar el cambio antes de reducir el umbral.

### 6.3 Sonar

- La configuración Sonar debe identificar `src/` como código y `tests/` como
  pruebas.
- Debe importar `coverage/lcov.info` y excluir `coverage/`, `reports/` y
  `node_modules/` del análisis de fuentes.
- Se utilizarán ambos servicios con esta distribución: GitHub Actions analizará
  con SonarCloud y Jenkins analizará con SonarQube.
- La configuración compartida establece SonarQube local en
  `http://localhost:9000` con la clave `proyecto-notas`. Los pipelines deben
  sobrescribir URL, organización y/o clave cuando sus valores difieran; en
  particular, Jenkins debe usar una URL de SonarQube accesible desde su agente
  y GitHub Actions debe apuntar a SonarCloud.
- El proyecto SonarCloud está creado en la organización `jviacode`, con clave
  `jviacode_proyecto-notas` y URL `https://sonarcloud.io`. La captura muestra
  el estado de quality gate como `Not computed`; su resultado debe verificarse
  en la siguiente ejecución del análisis.
- Cada servicio tendrá su proyecto, URL/organización, clave de proyecto y
  token configurados para su plataforma. Los tokens se obtendrán del almacén
  de secretos correspondiente y nunca se guardarán en archivos versionados.
- Cada análisis debe importar el mismo LCOV del commit evaluado y validar el
  quality gate configurado en su servicio.
- Los dos resultados de calidad serán checks requeridos para integrar cambios
  en `main`; deben asociarse al pull request o commit que corresponda.

### 6.4 Docker

- La imagen se construirá desde la raíz del proyecto mediante un Dockerfile.
- Debe basarse en Node.js 24 y utilizar `npm ci` para instalar dependencias.
- El proceso de contenedor ejecutará `node src/server.js` y escuchará en el
  puerto 3000, configurable con `PORT`.
- La imagen final no incluirá pruebas, cobertura, informes ni dependencias de
  desarrollo.
- La imagen tendrá una etiqueta local documentada y podrá ejecutarse con un
  mapeo de puerto HTTP.

### 6.5 Pipelines Jenkins y GitHub Actions

- El pipeline de GitHub Actions se ubicará en
  `.github/workflows/ci.yml`; Jenkins utilizará `Jenkinsfile` en la raíz.
- Ambos implementarán el mismo orden y condiciones:
  1. Checkout del commit evaluado.
  2. Configurar Node.js 24 e instalar con `npm ci`.
  3. Ejecutar Jest, cobertura y reporter JUnit.
  4. Ejecutar el análisis Sonar asignado e imponer su quality gate: SonarCloud
     en GitHub Actions y SonarQube en Jenkins.
  5. Construir la imagen Docker.
  6. Arrancar la imagen y comprobar por HTTP `/` y
     `/media?notas=5,7,9`; detener y limpiar el contenedor incluso si falla la
     validación.
  7. Escanear la imagen con Trivy 0.77.0 para vulnerabilidades de sistema
     operativo y librerías; fallar ante severidad HIGH o CRITICAL, incluso si
     no hay una corrección disponible.
- Se ejecutarán en pull requests hacia `main` y en pushes a `main`.
  Jenkins deberá recibir esos eventos mediante su integración/webhook con
  GitHub; GitHub Actions usará los eventos del repositorio.
- En pull requests se construirán y probarán las imágenes, pero no se iniciará
  sesión ni se publicará en Docker Hub. En pushes a `main`, cada pipeline
  publicará `DOCKERHUB_NAMESPACE/api-notas:<commit-sha>` y
  `DOCKERHUB_NAMESPACE/api-notas:latest`, solo después de pasar todas las
  etapas de calidad, smoke test y análisis Trivy.
- En GitHub Actions los reportes se publicarán como checks/artefactos; Jenkins
  publicará JUnit y archivará cobertura mediante sus pasos `post`, también
  cuando falle una etapa posterior.
- GitHub Actions usará un token de SonarCloud guardado como secret y Jenkins
  usará la credencial/token de SonarQube de su almacén de credenciales. Las
  credenciales de Docker Hub también se obtendrán del almacén de secretos de
  cada plataforma. El nombre/namespace del repositorio Docker Hub se
  configurará como valor no secreto.
- Ambos pipelines publicarán la misma versión/tag del commit integrado. La
  configuración deberá evitar publicar desde ramas de PR y no debe exponer
  credenciales a PRs de forks.
- No habrá despliegue automático de la aplicación; publicar la imagen no
  implica desplegarla.
- La configuración declarativa de workflows y `Jenkinsfile` es necesaria;
  aprovisionar Jenkins, agentes, Sonar o reglas de GitHub mediante IaC no está
  incluido hasta resolver la decisión pendiente de IaC.

## 7. Flujo de trabajo GitHub

1. Utilizar el repositorio remoto
   [jviacode/proyecto-notas](https://github.com/jviacode/proyecto-notas)
   ya creado; verificar que su rama principal sea `main` antes de abrir el
   primer pull request.
2. No realizar cambios de implementación directamente sobre `main`.
3. Crear una rama por cada tarea del plan, usando el patrón
   `feature/T-<id>-<descripcion-corta>`.
4. Abrir un pull request por tarea hacia `main`; incluir el alcance, la
   validación ejecutada y los reportes relevantes.
5. Integrar una tarea antes de iniciar la siguiente, porque el plan es
   secuencial.
6. No incluir artefactos de cobertura, dependencias instaladas ni secretos en
   commits.
7. Configurar los checks de Jenkins y GitHub Actions como checks requeridos
    para integrar pull requests, una vez que ambos pipelines estén operativos.

## 8. Criterios de aceptación

- **CA-01 — Repositorio:** existe el repositorio GitHub, su rama principal es
  `main` y las tareas se integran mediante pull requests desde ramas dedicadas.
- **CA-02 — Instalación reproducible:** desde un clon limpio, `npm ci` termina
  correctamente y no modifica `package-lock.json`.
- **CA-03 — Pruebas:** `npm test` ejecuta las pruebas unitarias y HTTP; todos
  los casos válidos y de error definidos en la sección 6.2 pasan.
- **CA-04 — JUnit y cobertura:** la ejecución genera los tres artefactos
  indicados; JUnit es XML válido y la cobertura supera el 80 % en cada métrica
  global configurada.
- **CA-05 — Sonar:** SonarCloud y SonarQube terminan sus análisis sin errores
  de configuración, importan el LCOV generado en la misma revisión y no
  requieren secretos versionados.
- **CA-06 — Imagen:** `docker build` termina correctamente y la imagen se
  ejecuta publicando el puerto 3000 del contenedor.
- **CA-07 — Smoke test:** la instancia en Docker devuelve HTTP 200 para `/`,
  devuelve un cálculo correcto para `/media?notas=5,7,9` y permanece accesible
  mientras el contenedor está en ejecución.
- **CA-08 — Imagen contenida:** la imagen no contiene `tests/`, `coverage/`,
  `reports/` ni dependencias de desarrollo.
- **CA-09 — Documentación:** el README describe requisitos, instalación,
  comandos de pruebas y cobertura, análisis Sonar, pipelines y
  construcción/ejecución de Docker.
- **CA-10 — Paridad CI:** Jenkins y GitHub Actions ejecutan las etapas
  indicadas en la sección 6.5 para pull requests hacia `main` y cambios en
  `main`, y publican en Docker Hub tras un cambio exitoso en `main`.
- **CA-11 — Reportes CI:** JUnit y cobertura quedan publicados/archivados en
  cada ejecución, incluso cuando fallan las pruebas, siempre que la plataforma
  haya podido generar los archivos.
- **CA-12 — Calidad y escaneo CI:** un quality gate fallido, un smoke test
  HTTP fallido o una vulnerabilidad HIGH/CRITICAL detectada por Trivy deja el
  pipeline en estado fallido y bloquea la integración según la protección de
  rama.
- **CA-13 — Publicación segura:** desde `main`, ambos pipelines publican
  `DOCKERHUB_NAMESPACE/api-notas:<commit-sha>` y
  `DOCKERHUB_NAMESPACE/api-notas:latest` únicamente después de pasar pruebas,
  quality gate, smoke test y análisis Trivy. Los PRs no publican y no hay
  despliegue.
- **CA-14 — Escaneo de imagen:** ambos pipelines usan Trivy 0.77.0 para
  analizar vulnerabilidades de sistema operativo y librerías, fallan ante
  hallazgos HIGH o CRITICAL y no ignoran vulnerabilidades sin fix disponible.

## 9. Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| El repositorio no puede crearse por falta de permisos | Confirmar acceso a la cuenta/organización GitHub antes de iniciar T-01 |
| SonarCloud y SonarQube tienen configuración o quality gates diferentes | Configurar y validar cada servicio por separado y exigir ambos checks antes de integrar |
| Los dos pipelines publican la misma etiqueta Docker Hub | Usar el mismo SHA/tag, publicar solo desde `main` y requerir que todas las validaciones pasen antes del push |
| Jenkins no recibe eventos de GitHub | Configurar y probar la integración/webhook y sus credenciales antes de habilitar checks requeridos |
| Credenciales de Docker Hub expuestas en un PR | Publicar solo desde `main`, proteger secretos y no exponerlos a PRs de forks |
| Las pruebas HTTP comparten puerto o quedan abiertas | Usar puerto efímero en pruebas y cerrar el servidor en el desmontaje |
| El umbral de cobertura no se cumple | Revisar ramas no cubiertas con LCOV y completar pruebas relevantes antes de Sonar |
| Se filtra un token | Usar variables de entorno/secretos de GitHub y revisar cambios antes de cada PR |
| Diferencias entre entorno local y contenedor | Fijar Node.js 24 y usar `npm ci` en ambos entornos |

## 10. Decisiones pendientes

- Nombre y visibilidad del repositorio GitHub, y si será personal o de una
  organización.
- Token de SonarCloud; URL de SonarQube accesible desde Jenkins y
  credencial/token que Jenkins utilizará.
- Ejecutar el primer análisis de SonarCloud y validar su quality gate; definir
  la correspondencia de los checks con la protección de `main` (SonarQube
  local muestra el gate predeterminado `Sonar way`).
- Umbral global inicial del 80 %: cualquier excepción debe aprobarse y quedar
  documentada.
- **IaC:** decidir si se usará y para qué recursos/fase (por ejemplo, agentes
  Jenkins, Sonar, configuración de GitHub, registro o infraestructura de
  despliegue). Hasta resolverlo, no se incorporarán Terraform, Ansible ni otra
  herramienta IaC. Esta decisión no bloquea la definición de los pipelines
  declarativos de Jenkins y GitHub Actions.
- Namespace/nombre de la cuenta y repositorio de Docker Hub donde se publicará
  `api-notas`.
