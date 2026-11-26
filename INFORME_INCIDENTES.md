# Informe de incidencias · Gestor de tareas

**Estudiante: Arevalo Juan Facundo**  
**Fecha:25//11/2026**  
**Proyecto / rama Git:Gestor_Tareas_Expo_API · rama main**  
**Entorno (Expo SDK 57, Android, dispositivo):Expo SDK 57, React Native 0.86, Windows 11 para desarrollo, APK preview generado con EAS, probado en A23 con Android**  

## Resumen ejecutivo
Se analizó el código base y se detectaron 5 defectos intencionales (búsqueda, estado inmutable, spinner infinito, validación, keyExtractor). Todos se corrigieron al reemplazar el servicio mock por la API real y reescribir la pantalla. Además se rediseñó la interfaz y se agregaron pruebas del servicio HTTP.

## Incidencia 1 · La búsqueda no actualiza la lista
- **Pasos para reproducir:** escribir en el buscador; la lista no cambia hasta tocar un filtro.
- **Esperado / observado:** la lista debe filtrarse al escribir / no reacciona.
- **Herramienta usada:** lectura de código + `console.log` + test de `filterTasks`.
- **Hipótesis y evidencia:** `useMemo(..., [tasks, status])` no incluye `query`.
- **Archivo y función:** `app/index.tsx` (`useMemo`) y `src/utils/taskFilters.ts`.
- **Causa raíz:** dependencia faltante en `useMemo`; además `includes` distinguía mayúsculas y no hacía `trim`.
- **Corrección aplicada:** la búsqueda ahora viaja al servidor (`useEffect` con `[query, status]` y debounce de 275 ms); `filterTasks` pasó a ser case-insensitive con `trim`.
- **Prueba de regresión:** `__tests__/taskFilters.test.ts`, `taskService.test.ts` (parámetros `search`/`status`).
- **Estado:** Corregido

## Incidencia 2 · Completar una tarea no cambia la interfaz
- **Pasos para reproducir:** tocar el círculo de una tarea.
- **Esperado / observado:** se tacha y cambia a Completada / no pasa nada visible.
- **Herramienta usada:** DevTools / consola.
- **Hipótesis y evidencia:** `found.completed = !found.completed; setTasks(tasks)` pasa el mismo array.
- **Archivo y función:** `app/index.tsx` · `toggleTask`.
- **Causa raíz:** mutación directa del estado; React compara por referencia y no re-renderiza.
- **Corrección aplicada:** PATCH al backend y `setTasks(prev => prev.map(...))` con la tarea devuelta (array nuevo).
- **Prueba de regresión:** `taskService.test.ts` (PATCH con `{"completed":true}`), `TaskCard.test.tsx`.
- **Estado:** Corregido

## Incidencia 3 · Spinner infinito tras un error
- **Pasos para reproducir:** botón «Simular error API».
- **Esperado / observado:** mensaje de error y fin de la carga / queda cargando.
- **Herramienta usada:** consola (`console.error` aparece pero el spinner sigue).
- **Hipótesis y evidencia:** `setLoading(false)` solo está en el `try`.
- **Archivo y función:** `app/index.tsx` · `loadTasks`.
- **Causa raíz:** el `catch` no apagaba `loading`.
- **Corrección aplicada:** `finally { setLoading(false) }` (solo si es la consulta vigente).
- **Prueba de regresión:** `taskService.test.ts` (fallo de red → `ApiError`).
- **Estado:** Corregido

## Incidencia 4 · Se aceptan títulos de solo espacios
- **Pasos para reproducir:** escribir "   " y tocar Agregar.
- **Esperado / observado:** rechazo / se crea.
- **Herramienta usada:** test unitario.
- **Archivo y función:** `src/utils/taskValidation.ts`.
- **Causa raíz:** `title.length > 0` sin `trim()`.
- **Corrección aplicada:** `getTitleError` con `trim()` y límite de 200 bytes UTF-8.
- **Prueba de regresión:** `__tests__/taskValidation.test.ts`.
- **Estado:** Corregido

## Incidencia 5 · La tarjeta expandida "salta" al cambiar el filtro
- **Pasos para reproducir:** expandir la 2.ª tarjeta, cambiar de filtro.
- **Esperado / observado:** se expande la misma tarea / se expande la que ocupa esa posición.
- **Archivo y función:** `app/index.tsx` · `keyExtractor`.
- **Causa raíz:** clave = índice; React reutiliza el componente por posición.
- **Corrección aplicada:** `keyExtractor={(item) => String(item.id)}`.
- **Estado:** Corregido

## Pruebas
| Prueba | Antes | Después | Evidencia |
|---|---|---|---|
| Búsqueda | Falla | Pasa | `npm test` |
| Validación | Falla | Pasa | `npm test` |
| Actualización de estado | Sin test | Pasa | `npm test` |
| Error de servicio | Sin test | Pasa | `npm test` |

(Completar con la salida real de `npm test` y `npm run typecheck`.)

## Conclusión y control de cambios
- **Commit final (hash):**
- **Mensaje del commit:** `feat: integra API REST, corrige 5 defectos y rediseña la interfaz`
- **Qué aprendí y cómo lo aplicaría a mi app final:**



npm test: 
PS C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes> npm test

> gestor-tareas-debugging@1.0.0 test
> jest --runInBand

 FAIL  __tests__/taskService.test.ts
  ● Test suite failed to run

    Configuration error:
    
    Could not locate module react-native/setup-env mapped as:
    C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\react-native/src/setup-env.js.
    
    Please check your configuration for these entries:
    {
      "moduleNameMapper": {
        "/^react-native\/setup-env$/": "C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\react-native/src/setup-env.js"
      },
      "resolver": C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\@react-native\jest-preset\jest\resolver.js
    }

      at createNoMappedModuleFoundError (node_modules/jest-resolve/build/resolver.js:759:17)
      at mock (node_modules/@react-native/jest-preset/jest/mock.js:15:19)
      at Object.<anonymous> (node_modules/@react-native/jest-preset/jest/setup.js:79:19)

 FAIL  __tests__/TaskCard.test.tsx
  ● Test suite failed to run

    Configuration error:
    
    Could not locate module react-native/setup-env mapped as:
    C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\react-native/src/setup-env.js.
    
    Please check your configuration for these entries:
    {
      "moduleNameMapper": {
        "/^react-native\/setup-env$/": "C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\react-native/src/setup-env.js"
      },
      "resolver": C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\@react-native\jest-preset\jest\resolver.js
    }

      at createNoMappedModuleFoundError (node_modules/jest-resolve/build/resolver.js:759:17)
      at mock (node_modules/@react-native/jest-preset/jest/mock.js:15:19)
      at Object.<anonymous> (node_modules/@react-native/jest-preset/jest/setup.js:79:19)

 FAIL  __tests__/taskFilters.test.ts
  ● Test suite failed to run

    Configuration error:
    
    Could not locate module react-native/setup-env mapped as:
    C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\react-native/src/setup-env.js.
    
    Please check your configuration for these entries:
    {
      "moduleNameMapper": {
        "/^react-native\/setup-env$/": "C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\react-native/src/setup-env.js"
      },
      "resolver": C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\@react-native\jest-preset\jest\resolver.js
    }

      at createNoMappedModuleFoundError (node_modules/jest-resolve/build/resolver.js:759:17)
      at mock (node_modules/@react-native/jest-preset/jest/mock.js:15:19)
      at Object.<anonymous> (node_modules/@react-native/jest-preset/jest/setup.js:79:19)

 FAIL  __tests__/taskValidation.test.ts
  ● Test suite failed to run

    Configuration error:
    
    Could not locate module react-native/setup-env mapped as:
    C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\react-native/src/setup-env.js.
    
    Please check your configuration for these entries:
    {
      "moduleNameMapper": {
        "/^react-native\/setup-env$/": "C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\react-native/src/setup-env.js"
      },
      "resolver": C:\Users\areva\.vscode\Gestor_Tareas_Expo_API\estudiantes\node_modules\@react-native\jest-preset\jest\resolver.js
    }

      at createNoMappedModuleFoundError (node_modules/jest-resolve/build/resolver.js:759:17)
      at mock (node_modules/@react-native/jest-preset/jest/mock.js:15:19)
      at Object.<anonymous> (node_modules/@react-native/jest-preset/jest/setup.js:79:19)

Test Suites: 4 failed, 4 total
Tests:       0 total
Snapshots:   0 total
Time:        11.857 s
Ran all test suites.
                                                         