# Plan de implementación: API de notas

## 1. Referencia

Este plan implementa los requisitos de
[01-especificacion-sdd-api-notas.md](./01-especificacion-sdd-api-notas.md).
La especificación es la fuente de verdad; cualquier cambio de alcance o de
criterios de aceptación debe reflejarse primero allí.

## 2. Secuencia de trabajo

Las fases son deliberadamente secuenciales: Sonar consume el LCOV producido
por Jest, Docker utiliza el lockfile ya validado y los pipelines automatizan
las etapas ya probadas. Cada fase corresponde a una tarea con rama y pull
request propios, desglosada en
[03-tareas-tecnicas.md](./03-tareas-tecnicas.md).

| Orden | Tarea | Rama | Resultado |
|---|---|---|---|
| 1 | T-01: Configurar repositorio GitHub existente | `feature/T-01-repositorio-github` | Rama principal y flujo por ramas/PR verificados |
| 2 | T-02: Incorporar dependencias y lockfile | `feature/T-02-lockfile-dependencias` | Jest, jest-junit y `package-lock.json` reproducibles |
| 3 | T-03: Ampliar pruebas y cobertura | `feature/T-03-pruebas-junit-coverage` | Suite de pruebas, JUnit y umbral de cobertura |
| 4 | T-04: Configurar Sonar | `feature/T-04-configurar-sonar` | Análisis de fuente con importación de LCOV |
| 5 | T-05: Dockerizar la API | `feature/T-05-imagen-docker` | Imagen Node.js 24 validada con smoke test |
| 6 | T-06: Automatizar CI con Jenkins y GitHub Actions | `feature/T-06-pipelines-ci` | Flujos equivalentes para pruebas, Sonar, Docker y Trivy |
| Pendiente | D-01: Decidir uso de IaC | Por definir tras acordar alcance | No se implementa IaC hasta su aprobación |

## 3. Detalle por fase

### T-01: Configurar repositorio GitHub existente

Utilizar el repositorio existente
[jviacode/proyecto-notas](https://github.com/jviacode/proyecto-notas).
Verificar la rama principal y utilizar una rama de tarea para la configuración
restante: descripción, instrucciones mínimas de contribución, reglas de
protección disponibles y revisión por pull request. No incluir tokens ni
artefactos locales.

**Salida:** repositorio remoto verificado y flujo de cambios documentado. No
se presupone que el checkout local ya esté conectado al remoto; comprobarlo
antes de publicar ramas o commits.

### T-02: Incorporar dependencias y lockfile

Añadir Jest y `jest-junit` como dependencias de desarrollo; configurar los
scripts npm para probar y generar los reportes requeridos. Generar y versionar
`package-lock.json`, verificar instalación con `npm ci` desde una instalación
limpia y añadir los artefactos locales pertinentes a `.gitignore`.

**Salida:** manifiesto y lockfile consistentes; `npm ci` y el comando de Jest
funcionan con Node.js 24.

### T-03: Ampliar pruebas, JUnit y cobertura

Completar casos de límites y validación de las funciones de cálculo. Añadir
pruebas HTTP para rutas, métodos y entradas inválidas. Configurar Jest para
emitir JUnit XML, LCOV, HTML y umbrales globales. Asegurar la liberación del
servidor en pruebas HTTP.

**Salida:** pruebas repetibles y satisfactorias; reportes válidos; cobertura
global mínima de 80 % para statements, branches, functions y lines.

### T-04: Configurar Sonar

Configurar análisis con SonarCloud en GitHub Actions y SonarQube en Jenkins.
Definir en ambos servicios la fuente `src/`, las pruebas `tests/`, las
exclusiones de artefactos y la importación de `coverage/lcov.info`. Documentar
la ejecución local independiente de cada análisis y guardar sus tokens en los
almacenes de secretos/credenciales correspondientes. SonarCloud ya tiene el
proyecto `jviacode_proyecto-notas` en la organización `jviacode`; falta
confirmar el resultado del quality gate, que aparece `Not computed` en la
captura. SonarQube local está en `http://localhost:9000`, con clave
`proyecto-notas` y quality gate predeterminado `Sonar way`. Jenkins debe usar
una URL de SonarQube accesible desde su agente. Los pipelines sobrescribirán
host/organización/clave cuando corresponda.

**Salida:** SonarCloud y SonarQube analizan el proyecto, importan el mismo
reporte de cobertura generado por T-03 y validan cada uno su quality gate.

### T-05: Dockerizar la API

Crear un Dockerfile basado en Node.js 24 y un `.dockerignore`. La imagen
ejecutará el servidor en el puerto 3000, omitirá los artefactos de pruebas y no
contendrá credenciales. Construir y arrancar la imagen localmente y realizar
peticiones HTTP de humo.

**Salida:** imagen ejecutable y mínima que responde a las rutas documentadas.

### T-06: Automatizar CI con Jenkins y GitHub Actions

Crear `.github/workflows/ci.yml` y `Jenkinsfile` con etapas equivalentes:
checkout, Node.js 24, `npm ci`, pruebas/reportes, análisis Sonar y quality gate,
build Docker, smoke test HTTP y análisis Trivy 0.77.0 para vulnerabilidades de
sistema operativo y librerías. HIGH y CRITICAL bloquean la publicación,
incluidas vulnerabilidades sin fix disponible. GitHub Actions analizará con
SonarCloud y Jenkins con SonarQube. Ambos se ejecutarán en pull requests hacia
`main` y en cambios a `main`. En los PRs solo se construye y valida; después
de un cambio en `main`, cada pipeline publicará a Docker Hub las etiquetas
`<commit-sha>` y `latest`, únicamente si todas las validaciones pasan.
Publicar JUnit/cobertura en cada plataforma incluso si falla una etapa
posterior. Probar también el cleanup del contenedor después del smoke test.

**Salida:** los dos pipelines dejan un estado de éxito solo si pasan pruebas,
quality gate, smoke test y escaneo Trivy; al pasar en `main`, publican la
imagen etiquetada en Docker Hub. No despliegan la aplicación.

**Condiciones previas:** T-01 a T-05 integradas; SonarCloud y SonarQube
accesibles con sus credenciales configuradas en GitHub y Jenkins
respectivamente; integración/webhook GitHub con Jenkins operativo; namespace
y repositorio Docker Hub confirmados.

### D-01: Decidir uso de IaC (pendiente)

Antes de añadir IaC, acordar si hace falta, qué recursos abarcaría y en qué
fase. Posibles objetivos para evaluar: aprovisionamiento/configuración de
Jenkins y sus agentes, despliegue de Sonar, reglas/recursos de GitHub,
registro de contenedores o infraestructura de despliegue. Esta decisión no
impide crear los archivos de pipeline ni automatizar las validaciones CI.

## 4. Validación final

Ejecutar en una instalación limpia, según corresponda:

```bash
npm ci
npm test
npm run test:coverage
npx sonar-scanner
docker build -t api-notas:local .
docker run --rm -p 3000:3000 api-notas:local
docker pull DOCKERHUB_NAMESPACE/api-notas:latest
```

Las mismas operaciones de CI se ejecutarán automáticamente desde Jenkins y
GitHub Actions. La configuración de secretos y el webhook de Jenkins se
verificarán en sus plataformas, no mediante valores versionados. El pull de
Docker Hub se verifica después de una ejecución exitosa en `main`.

Confirmar además:

- `reports/junit.xml` es un reporte XML válido.
- `coverage/lcov.info` existe y SonarCloud y SonarQube lo importan en sus
  respectivos análisis.
- La cobertura cumple los umbrales acordados.
- `/` y `/media?notas=5,7,9` responden correctamente desde el contenedor.
- Jenkins y GitHub Actions ejecutan el flujo completo y publican los reportes.
- Ambos publican las etiquetas de commit y `latest` en Docker Hub solo desde
  `main` y después de superar las validaciones.
- No se versionaron secretos ni artefactos generados.

Ejecutar `npx sonar-scanner` localmente contra el SonarQube configurado en
`sonar-project.properties`. Para CI, sobrescribir URL/organización y clave de
proyecto según el servicio asignado y proporcionar los tokens desde el entorno.
SonarCloud se usa en GitHub Actions y SonarQube en Jenkins.
