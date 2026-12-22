# Método de trabajo

Cómo se construyó esta suite: quién decidió qué, cómo se delegó el trabajo y cómo se controló que el resultado fuera confiable.

## Roles

| Quién | Qué hace |
|---|---|
| **Andrés Curcio** (QA, a cargo del proyecto) | Decide qué se prueba y qué queda afuera. Fija el resultado esperado de cada prueba antes de ejecutarla. Toma las decisiones de producto. Aprueba cada fase. Revisa cada prueba hasta poder explicarla sin ayuda. |
| **Andrés + Claude (director)**, juntos | Diseñan la arquitectura de la suite, planifican las fases y deciden qué trabajo se delega, a quién y con qué criterios. |
| **Claude (director)** | Escribe las instrucciones de cada agente, prepara el terreno, integra lo entregado, verifica con evidencia propia y documenta. |
| **Subagentes** (otras instancias de Claude) | Implementan partes acotadas en paralelo: escriben pruebas y aplican arreglos, cada uno sobre archivos propios. |

El código lo escribe la IA bajo esa dirección. Las decisiones de qué probar, qué se espera y qué se acepta son humanas.

## Fases con puertas

El trabajo avanzó por fases. Cada una terminó en una **puerta**: se mostró el resultado y se esperó una aprobación explícita antes de seguir. Aprobar una fase no autoriza la siguiente.

1. **Reconocimiento**, solo lectura: herramientas, flujos, datos guardados, dependencias externas, promesas de la app y riesgos.
2. **Estrategia**: riesgos priorizados y lo que queda afuera.
3. **Plan**: qué verifica cada prueba y su resultado esperado, escrito antes de ejecutar.
4. **Implementación**: prueba primero, que falla contra la app con el defecto; arreglo después, y la misma prueba sin tocar pasa.
5. **Integración y verificación**.
6. **Revisión humana**.
7. **Publicación**, solo con permiso explícito.

## Delegación en paralelo

Para paralelizar sin perder control:

- **Un archivo, un dueño.** Cada agente recibió una lista cerrada de archivos que podía modificar. Los archivos compartidos (configuración, documentos consolidados, la versión de caché de la app) quedaron a cargo del director, que los tocó al integrar.
- **Aislamiento.** Cada agente corrió sus pruebas en un puerto propio y con una carpeta de resultados propia, para que las corridas simultáneas no chocaran.
- **Instrucciones escritas con criterios fijados.** Cada agente trabajó con un documento que decía qué hacer, qué archivos tocar, qué resultado esperar de cada prueba y qué tenía prohibido: cambiar un resultado esperado, hacer commit, instalar dependencias, tomar decisiones de producto.
- **Nota por agente.** Cada uno dejó registrado qué hizo, qué encontró y qué no pudo verificar. El director consolidó esas notas en `INFORME_DE_RESULTADOS.md` y `REGISTRO_DE_CAMBIOS.md`.

## Verificación: no confiar en el reporte

El director nunca dio por bueno lo que un agente dijo haber hecho. Lo comprobó: corrió las pruebas, leyó cada cambio y revisó que el trabajo previo siguiera intacto. Lo que no se pudo verificar quedó escrito como "no verificado", con el motivo.

### Un caso real: la prueba 7

La prueba 7 comprueba que, si la app de registro de agua queda abierta al pasar la medianoche, el día nuevo empieza de cero. Falló contra la app original, y un primer informe la dio como "error confirmado". Al revisar el mensaje del fallo apareció otra causa:

- La app calculaba "la fecha de hoy" en horario universal. A las 23:58 de Uruguay ya era el día siguiente en ese horario, así que nunca existía un registro del día 21. La prueba fallaba por **otro** error, el de la fecha, antes de llegar a comprobar el cambio de día.
- Para separarlos, se corrió la misma prueba, sin tocarla, contra tres copias de la app: una con solo el arreglo de fecha, donde siguió fallando y demostró que el error de medianoche era real; y dos con distintos arreglos de medianoche.
- Esa comparación encontró además un hueco en el arreglo propuesto: reiniciaba el día al sumar agua, pero no al cambiar la meta ni al deshacer. Se reemplazó por uno que cubre las tres acciones, y se sumó la prueba 7b para que ese hueco no vuelva.

La lección quedó como regla: **una prueba tiene que fallar por la razón que busca.** Un rojo por la razón equivocada no prueba nada.

## Integridad de los resultados

- Ninguna prueba ni resultado esperado se cambió para que algo pase. Todo cambio a una prueba quedó registrado con su motivo.
- Para las pruebas que pasaban desde el inicio, se rompió a propósito el comportamiento en una copia temporal de la app y se comprobó que la prueba fallaba. Así se descartaron falsos negativos.
- La suite se corrió varias veces seguidas para detectar pruebas inestables.
- La versión publicada de la app no se usó como referencia de lo correcto. La referencia es el plan.

## Privacidad antes de publicar

Antes del primer commit de este repositorio se aplicó un control para que no se filtre información privada (direcciones de sitios, rutas de la computadora, notas internas):

- Los datos privados se reemplazaron por marcadores, como `[BASE_URL]`, con una nota que explica por qué.
- Un **guardián automático** (`tools/verificar-privacidad.mjs`) revisa antes de cada commit lo que se va a subir. Busca términos prohibidos listados en un archivo local que nunca se publica.
- La limpieza la hizo un agente. El resultado se verificó por **tres vías independientes, con tres métodos distintos**: el buscador del agente (Bash con `git grep`), un buscador propio del director (Python, que decodifica el texto en lugar de codificar los términos) y el guardián (Node).

### Resultado de la conciliación (2026-12-22)

| Momento | Agente | Director | Guardián | Resultado |
|---|---|---|---|---|
| Antes de limpiar | 11 apariciones | 11 apariciones | 11 apariciones | Las tres listas, idénticas: mismo archivo, línea y término |
| Después, con un archivo sembrado a propósito | 2 | 2 | 2 | Las tres encontraron solo lo sembrado: un término en el nombre del archivo y otro en el contenido, escrito con mayúsculas mezcladas y codificado para web |
| Después, sin el archivo sembrado | 0 | 0 | 0 | El guardián pasa |

**Lo que encontró el proceso en sí mismo:** al probar su buscador con un archivo sembrado, el agente descubrió que la búsqueda por nombre de archivo no detectaba nada (una incompatibilidad de la herramienta `grep` en Windows) y la reemplazó. Su lista previa de nombres se comprobó aparte con el método corregido. Es el mismo principio que con las pruebas: un control no se da por bueno hasta verlo fallar cuando corresponde.
