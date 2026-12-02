# API de notas

Aplicación de ejemplo para el trabajo de CESA7000. Es un pequeño servidor HTTP en Node.js, sin dependencias, que hace cálculos sobre notas de 0 a 10.

## Requisitos

Node.js 24.

## Cómo arrancarla

```
npm start
```

El servidor escucha en http://localhost:3000. El puerto se puede cambiar con la variable de entorno `PORT`.

## Rutas

| Ruta | Ejemplo | Respuesta |
| --- | --- | --- |
| `/` | `/` | `{"mensaje":"API de notas CESA7000"}` |
| `/media` | `/media?notas=5,7,9` | `{"media":7,"aprobado":true}` |
| `/calificacion` | `/calificacion?nota=7.5` | `{"nota":7.5,"calificacion":"Notable"}` |

Las notas se escriben con punto para los decimales (6.5) y, en `/media`, separadas por comas.

Si los datos no son válidos (falta la nota, lista vacía, una nota fuera de 0 a 10, texto en lugar de números), responde con el código 400 y un mensaje de error. Una ruta que no existe devuelve 404, y cualquier método que no sea GET, 405.

## Estructura

```
src/notas.js      funciones de cálculo: media, aprobado y calificación
src/server.js     servidor HTTP que publica las funciones
tests/            algunos tests de ejemplo
```

La escala de calificaciones es la habitual: Suspenso (menos de 5), Aprobado (de 5 a menos de 6), Bien (de 6 a menos de 7), Notable (de 7 a menos de 9) y Sobresaliente (9 o más).

## Tests

Se requiere Node.js 24. Instala las dependencias de forma reproducible y
ejecuta las pruebas con:

```bash
npm ci
npm test
npm run test:coverage
```

Jest y `jest-junit` se declaran como dependencias de desarrollo. La cobertura
se genera en `coverage/` (LCOV y HTML) y debe alcanzar al menos el 80 % en
líneas, funciones, ramas y sentencias. El reporte JUnit se guarda en
`reports/junit.xml`. Las pruebas HTTP utilizan un puerto efímero. `node_modules/`,
`coverage/`, `reports/` y los artefactos Sonar se excluyen de Git.

## Especificación guiada por diseño (SDD)

La especificación y el plan de trabajo para el repositorio GitHub, las
dependencias, Jest/JUnit, cobertura, Sonar y Docker se encuentran en
[`docs/sdd/`](docs/sdd/):

- Repositorio remoto: [javierWill08/proyecto-notas](https://github.com/javierWill08/proyecto-notas)
- [Especificación SDD de la API](docs/sdd/01-especificacion-sdd-api-notas.md)
- [Plan de implementación](docs/sdd/02-plan-implementacion.md)
- [Tareas técnicas y ramas](docs/sdd/03-tareas-tecnicas.md)

Cada tarea debe desarrollarse en su propia rama y llegar a `main` mediante un
pull request. El alcance ahora incluye pipelines equivalentes de Jenkins y
GitHub Actions para automatizar pruebas/reportes, SonarCloud (GitHub Actions),
SonarQube (Jenkins), build y smoke test de Docker. Tras una ejecución exitosa
en `main`, ambos publicarán la imagen en Docker Hub con etiquetas de commit y
`latest`; los pull requests no publican.
El despliegue está fuera de alcance y el uso de IaC sigue pendiente de
decisión. El repositorio remoto ya existe; todavía no se han instalado
dependencias ni implementado los pipelines.
