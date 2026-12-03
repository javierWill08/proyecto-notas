# Tareas técnicas: API de notas

Cada tarea se trabaja en la rama indicada y se integra mediante pull request a
`main`. Completar y fusionar una tarea antes de comenzar la siguiente.

## T-01: Configurar repositorio GitHub existente

- **Rama:** `feature/T-01-repositorio-github`
- **Repositorio:** [jviacode/proyecto-notas](https://github.com/jviacode/proyecto-notas).
- **Dependencia:** repositorio remoto ya creado.
- [ ] Verificar el remoto, acceso y rama principal del repositorio.
- [ ] Confirmar nombre, propietario y visibilidad del repositorio.
- [ ] Configurar descripción y rama principal `main`, si aún no está configurada.
- [ ] Establecer protección/revisión de `main` según permisos disponibles.
- [ ] Documentar que cada tarea requiere su propia rama y pull request.
- **Validación:** el checkout local apunta al repositorio indicado y puede
  abrirse un pull request desde una rama de tarea hacia `main`; no se requieren
  secretos dentro del repositorio.

## T-02: Incorporar dependencias y lockfile

- **Rama:** `feature/T-02-lockfile-dependencias`
- **Dependencia:** T-01 integrada.
- [x] Añadir Jest y `jest-junit` como `devDependencies`.
- [x] Configurar scripts npm para ejecutar pruebas y cobertura.
- [x] Generar y versionar `package-lock.json`.
- [x] Ignorar `node_modules/`, `coverage/`, `reports/` y artefactos Sonar.
- [x] Verificar instalación reproducible con `npm ci` usando Node.js 24.
- **Validación:** completada con Node.js 24.23.0; `npm ci` termina
  correctamente sin modificar el lockfile y `npm test` pasa (3 tests).
  `npm run test:coverage` genera el reporte; los umbrales de cobertura se
  incorporarán en T-03.

## T-03: Ampliar pruebas, JUnit y cobertura

- **Rama:** `feature/T-03-pruebas-junit-coverage`
- **Dependencia:** T-02 integrada.
- [x] Probar media, redondeo, notas inválidas y lista vacía.
- [x] Probar límites 0/10 y los umbrales de aprobado y categorías.
- [x] Probar `/`, `/media`, `/calificacion`, rutas no existentes y métodos no
  permitidos.
- [x] Probar respuestas 400 y el contenido JSON de errores.
- [x] Configurar JUnit XML en `reports/junit.xml`.
- [x] Generar LCOV y reporte HTML en `coverage/`.
- [x] Aplicar umbral global de 80 % para statements, branches, functions y
  lines.
- [x] Cerrar el servidor HTTP de prueba y evitar puertos fijos.
- **Validación:** completada con Node.js 24.23.0; 39 pruebas pasan en dos
  suites. El XML JUnit es válido y existen `coverage/lcov.info` y
  `coverage/lcov-report/index.html`. Cobertura: 95.91 % statements, 97.36 %
  branches, 88.88 % functions y 97.67 % lines.

## T-04: Configurar Sonar

- **Rama:** `feature/T-04-configurar-sonar`
- **Dependencia:** T-03 integrada y asignación de servicios confirmada:
  SonarCloud para GitHub Actions y SonarQube para Jenkins.
- [x] Confirmar SonarQube local en `http://localhost:9000`, proyecto
  `proyecto-notas` y quality gate predeterminado `Sonar way`.
- [x] Confirmar proyecto SonarCloud en `https://sonarcloud.io`, organización
  `jviacode` y clave `jviacode_proyecto-notas`.
- [x] Crear `sonar-project.properties` con identificación local, rutas de
  fuente/pruebas, servidor local, importación de LCOV y exclusiones.
- [ ] Configurar el análisis de SonarCloud para GitHub Actions.
- [ ] Configurar el análisis de SonarQube para Jenkins.
- [x] Definir `src/` como fuente, `tests/` como pruebas e importar
  `coverage/lcov.info` en la configuración común.
- [x] Excluir `node_modules/`, `coverage/` y `reports/` de fuentes analizadas.
- [ ] Pasar organización/clave conocidas de SonarCloud y los ajustes propios
  de cada servicio desde el pipeline. Jenkins debe usar un endpoint SonarQube
  accesible desde su agente, no asumir que `localhost` apunta al servidor;
  mantener secretos fuera del archivo de propiedades.
- [ ] Guardar token de SonarCloud en GitHub Actions Secrets y credencial de
  SonarQube en el almacén de Jenkins.
- [ ] Documentar la ejecución local y mantener credenciales fuera del
  repositorio.
- [ ] Ejecutar el análisis local en SonarQube y validar su quality gate.
- [ ] Ejecutar el análisis de SonarCloud y validar su quality gate cuando esté
  disponible su token.
- **Validación:** cada servicio importa LCOV y asocia el análisis al commit/PR
  correcto; no se versionan credenciales. Si un servicio no está disponible,
  registrar ese análisis remoto como pendiente.

## T-05: Dockerizar la API

- **Rama:** `feature/T-05-imagen-docker`
- **Dependencia:** T-04 integrada y pruebas locales de T-03 satisfactorias.
- [x] Añadir Dockerfile basado en Node.js 24.
- [x] Añadir `.dockerignore` para fuentes locales y artefactos generados que no
  necesite runtime.
- [x] Instalar con `npm ci --omit=dev` y definir ejecución con
  `node src/server.js`.
- [x] Configurar el puerto 3000 y respetar `PORT`.
- [x] Construir la imagen `api-notas:local`.
- [x] Ejecutar contenedor y comprobar `/` y `/media?notas=5,7,9`.
- [x] Verificar que la imagen no contiene `tests/`, `coverage/`, `reports/` ni
  herramientas de desarrollo.
- **Validación:**

  ```bash
  docker build -t api-notas:local .
  docker run --rm -p 3000:3000 api-notas:local
  ```

  En otra terminal, comprobar que el endpoint raíz y el cálculo de media
  devuelven HTTP 200 y los JSON esperados.

## T-06: Automatizar CI con Jenkins y GitHub Actions

- **Rama:** `feature/T-06-pipelines-ci`
- **Dependencia:** T-01 a T-05 integradas; Sonar y la integración Jenkins/GitHub
  disponibles.
- [x] Crear `.github/workflows/ci.yml` con triggers para pull requests a
  `main` y pushes a `main`.
- [x] Separar GitHub Actions en jobs dependientes para pruebas, SonarCloud y
  Docker, cada uno en un runner independiente.
- [x] Crear `Jenkinsfile` con el mismo flujo y asegurar checkout del commit
  evaluado.
- [x] En ambos pipelines, usar Node.js 24, `npm ci` y ejecutar pruebas con
  cobertura y reporte JUnit.
- [x] Publicar o archivar JUnit y cobertura también cuando falle una etapa
  posterior.
- [x] Ejecutar Sonar y fallar el pipeline si no se cumple el quality gate.
- [x] Construir la imagen Docker y ejecutar smoke tests HTTP sobre `/` y
  `/media?notas=5,7,9`.
- [x] Escanear la imagen con Trivy 0.77.0 en ambos pipelines y bloquear la
  publicación ante vulnerabilidades HIGH o CRITICAL, incluyendo las que no
  tienen fix disponible.
- [x] Garantizar la limpieza del contenedor después de las pruebas, también
  ante fallos.
- [x] En pull requests, no iniciar sesión ni publicar imágenes en Docker Hub.
- [x] En pushes a `main`, tras superar todas las validaciones, publicar desde
  ambos pipelines `DOCKERHUB_NAMESPACE/api-notas:<commit-sha>` y
  `DOCKERHUB_NAMESPACE/api-notas:latest`.
- [x] Guardar credenciales de Sonar y Docker Hub exclusivamente en los
  almacenes de GitHub Actions y Jenkins.
- [ ] Configurar y probar el webhook/integración Jenkins con GitHub.
- [x] No desplegar la aplicación desde estos pipelines.
- [x] Documentar los checks que deben proteger la rama `main`.
- **Validación:** ambos sistemas ejecutan las mismas etapas y reportan éxito
  únicamente cuando pruebas, quality gate, smoke test y análisis Trivy pasan;
  un fallo debe bloquear el merge cuando estén habilitados los checks
  requeridos. Después de una ejecución exitosa en `main`, verificar que ambas
  etiquetas pueden descargarse desde Docker Hub. Ningún PR publica imágenes.
- **Estado de validación externa:** los pipelines y el smoke test compartido
  están implementados. La imagen local pasó el escaneo Trivy con el umbral
  configurado. Falta configurar los secretos/credenciales, los servidores y
  webhooks de Jenkins/SonarQube, y el namespace de Docker Hub; hasta entonces
  no se pueden verificar los quality gates remotos ni la publicación de las
  etiquetas.

## D-01: Decidir uso de IaC (pendiente)

- **Estado:** pendiente de decisión; no es una tarea de implementación
  aprobada.
- **Decidir:** si se usará IaC, para qué recursos y en qué fase.
- **Candidatos a evaluar:** Jenkins/agentes, Sonar, configuración de GitHub,
  registro de imágenes o infraestructura de despliegue.
- **Restricción:** no añadir Terraform, Ansible u otra herramienta IaC antes
  de aprobar el alcance.

## Cierre

La iniciativa CI termina cuando T-01 a T-06 están integradas, se cumplen los
criterios CA-01 a CA-13 de la especificación y el README describe los flujos
locales y automatizados. D-01 puede permanecer pendiente sin bloquear la
entrega de CI; si IaC se aprueba, deberá planificarse como una tarea y rama
separadas.
