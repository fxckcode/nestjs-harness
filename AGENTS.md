# Harness NestJS Template

Backend con la tecnología NestJS que tiene como pilar el tipado estricto, la documentación detallada en Swagger, y el uso de buenas practicas a partir de la skill (nestjs-best-practices) presente en cada implementación. 

# Dimensionamiento

Aplicación con implemtación de sistema de workers, colas y caché en Redis. Usando un correcto contrato de APIs tanto en el payload como en salida. Documentación en Swagger y alto porcentaje en coverage. 

# Paso a paso de implementación
descripcion: Se refiere al paso a paso para corregir una implementación o crear una nueva desde cero.

1. Determinación del requerimiento
    - Utiliza la skill 'grill-me' para determinar o profundizar en el requerimiento
2. Contextualización
    - Revisa el contexto actual del proyecto (patron de diseño utilizado, dependencias usadas, herramientas de ejecución (docker))
3. Ejecucion
    - Usa la skill 'nestjs-best-practices' para la ejecución de la implementación
4. Persitencia
    - Usa el mcp de engram para guardar la implementación, no la ejecución, solo los requerimientos funcionales
5. Testing
    - Fase 1: Determinar los requerimientos que debe cumplir la implemtación, usa la QA sessión para eso (usar la skill 'qa') para profundizar en el requerimiento
    - Fase 2: Determinar vacios dentro de la implementación (posibles brechas de seguridad, SQL Injection, Hacking Web Queries, etc.)
    - Fase 3: Ejecutar los escenarios QA por medio de la skill 'qa-nestjs'
    - Fase 4: Leer el documento con los resultados de la ejecución, si incluye bugs, problemas de seguridad o erres, volver a ejecutar el paso 2 en adelante.


## Commands

```sh
pnpm run build         # nest build -> dist/
pnpm run start:dev     # watch mode
pnpm run test          # jest (unit: src/**/*.spec.ts)
pnpm run test:e2e      # jest (e2e: test/**/*.e2e-spec.ts)
pnpm run test:cov      # jest --coverage
pnpm run lint          # eslint --fix
pnpm run format        # prettier --write
```

- **No `tsc --noEmit`** — `pnpm run build` is the typecheck command.
- Codegen available: `nest g module <name>`, `nest g controller <name>`, `nest g service <name>`.

## Conventions

- **Package manager**: pnpm (lockfile v9). Do NOT use npm or yarn.
- **Testing**: Jest + ts-jest. E2e uses `supertest` with default import (`import request from 'supertest'`).
- **Lint**: ESLint v9 flat config (`eslint.config.mjs`). Type-aware via `projectService: true`.
- **Format**: Prettier — single quotes, trailing commas.
- **Port**: `process.env.PORT` or `3000`.
- **Build**: `deleteOutDir: true` — cleans `dist/` before each build.

## Architecture

```
main.ts -> AppModule -> AppController -> AppService (GET /)
```

Single module, no database, no auth. Module organization: `src/<domain>/` when adding features.


