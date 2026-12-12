# Leafi

> **English summary:** Leafi is an accessible web communicator (Spanish and English) for people who cannot speak or find speaking difficult, and for those who accompany or assist them. It offers large quick-speak phrases with browser speech synthesis, a symbol board to build messages (with an optional "Build sentence" helper backed by a Vercel function and Nebius Token Factory), and a communication passport shared via QR code or link. Core communication and the passport work locally and offline without accounts or a database. It is not a medical device or an emergency service. Live site: https://leafi-coral.vercel.app

## Qué es Leafi y para quién

Leafi es un comunicador accesible pensado para personas que no pueden hablar o a quienes les cuesta hacerlo, y para quienes las acompañan o atienden. Funciona directamente en el navegador, en español e inglés, sin cuentas ni base de datos. Todas las funciones principales corren de forma local y sin conexión como sitio estático; de manera opcional, incluye una función de servidor (`/api/phrase`) únicamente para la ayuda «Armar la frase» en «Mi voz».

Leafi ayuda a comunicarse, pero **no es un dispositivo médico ni un servicio de emergencia**.

- **Aplicación en línea:** https://leafi-coral.vercel.app

## Funciones

- **Hablar ya (`/`):** 6 frases rápidas principales al entrar («Necesito ayuda» destacada y ancha, «Tengo dolor» con intensidad opcional, «Necesito ir al baño», «Tengo sed», «No entendí» y «Necesito más tiempo») en tarjetas ilustradas (con pictogramas de Mulberry Symbols e íconos SVG propios) y un botón «Más frases (5)» para mostrar u ocultar las otras 5 (frío, calor, molestia, descanso y pregunta), recordando la elección en los ajustes. Al tocar una frase, se muestra en texto grande y se lee en voz alta con la voz del navegador; si el dispositivo no puede leer en voz alta, avisa para mostrar la pantalla.
- **Mi voz (`/voz`):** tablero para armar mensajes tocando palabras en orden. Incluye 42 palabras incorporadas en 7 categorías con fichas de color suave e ícono (34 palabras con pictogramas de Mulberry Symbols y 8 básicas con íconos SVG propios) y una categoría «Mis palabras» para agregar, editar y borrar palabras propias (hasta 40 caracteres, sin pictograma). Permite leer el mensaje en voz alta, mostrarlo en pantalla grande, borrar la última palabra o todo, y guardar, editar o borrar frases favoritas. Cuando está configurada en el servidor, ofrece además el botón opcional **«Armar la frase»**, que propone hasta 3 oraciones en español o en inglés a partir de las palabras elegidas (siempre revisadas y elegidas por la persona antes de hablar).
- **Pasaporte de comunicación (`/pasaporte` y `/p`):** formulario con 9 campos opcionales (cómo llamarme, cómo prefiero que me hablen, qué me ayuda, qué conviene evitar, señales para «sí», «no», «no sé» y «pausa», y una nota), con sugerencias rápidas y vista previa. Genera un código QR (también en pantalla completa) y un link que abre una vista de solo lectura para la otra persona.
- **Ajustes (`/ajustes`):** tamaño de texto (Normal, 125 %, 150 %), alto contraste, cambio de idioma español/inglés (si no se eligió uno a mano, usa el idioma del dispositivo si es español o inglés, o inglés por defecto), selección de voz del sistema por idioma, velocidad de lectura (lenta, normal, rápida) con prueba de voz, estado de uso sin internet e instalación en el celular (PWA), retiro del permiso de «Armar la frase» (cuando corresponde) y borrado completo de los datos locales (que vuelve al idioma del dispositivo y también retira el permiso).
- **Uso sin internet (PWA):** cuenta con manifiesto web y un service worker generado en la compilación que guarda las pantallas y recursos estáticos para usar Leafi sin conexión después de abrirla al menos una vez. El service worker no intercepta ni guarda `/api/`; si se intenta usar «Armar la frase» sin conexión, se avisa en pantalla en vez de fallar.
- **Navegación móvil:** barra fija inferior en pantallas chicas con ícono y texto para «Hablar ya», «Mi voz» y «Pasaporte» respetando las zonas seguras del teléfono; deja de ser fija cuando el texto está ampliado o no hay suficiente alto disponible. «Ajustes» y el cambio de idioma permanecen arriba junto a la marca.

## «Armar la frase» (opcional, con Nebius Token Factory)

### Qué hace

Cuando la función `/api/phrase` está configurada en el despliegue, aparece un botón **«Armar la frase»** en «Mi voz» una vez que hay palabras elegidas. Al usarlo:

- Propone hasta 3 oraciones cortas en primera persona usando únicamente las ideas de las palabras elegidas (sin agregar datos, intensidades, horas ni nombres).
- Permite pedir las opciones en español o en inglés dentro del mismo diálogo, pensado para hablar con alguien que usa el otro idioma.
- Muestra junto a las opciones las métricas reales de esa respuesta: modelo usado, latencia en milisegundos y tokens por segundo (solo si el servicio informa los tokens de salida).
- Nunca lee nada en voz alta de forma automática ni reemplaza el mensaje original: la persona elige una opción (que se lee y se muestra en grande como cualquier mensaje) o vuelve sin elegir.

Si las variables de entorno no están configuradas, `GET /api/phrase` responde que no está disponible y la aplicación se ve exactamente igual que sin esta función.

### Cómo configurarlo

La función `api/phrase.ts` es una función de Vercel con firma Web estándar (`Request`/`Response`) que llama al endpoint `/chat/completions` (compatible con OpenAI) de **Nebius Token Factory** (`https://api.tokenfactory.nebius.com/v1` por defecto).

Configurá estas variables de entorno en Vercel (solo del lado del servidor):

- `NEBIUS_API_KEY` **(obligatoria, secreta):** clave de API de Nebius Token Factory. Nunca llega al navegador ni se escribe en los registros.
- `NEBIUS_MODEL_ID` **(obligatoria, sin valor por defecto):** identificador exacto del modelo a usar en Nebius Token Factory.
- `NEBIUS_BASE_URL` **(opcional):** URL base del servicio; por defecto usa `https://api.tokenfactory.nebius.com/v1`.

> En desarrollo local con `npm run dev` corre solo Next.js (exportación estática); para ejecutar `api/phrase.ts` localmente hace falta usar Vercel (por ejemplo `vercel dev`) o desplegar en Vercel.

### Costos y límites

- **Los costos de uso de Nebius Token Factory corren por cuenta de quien despliega la aplicación y configura `NEBIUS_API_KEY`.**
- Para acotar el gasto, `/api/phrase` solo acepta pedidos `POST` del mismo origen, limita el tamaño del cuerpo (2 KB), la cantidad y longitud de palabras (hasta 12 palabras de hasta 40 caracteres y 240 caracteres totales), fija un `max_tokens` bajo (200), aplica tiempo límite al servicio externo (12 s) y aplica un límite de pedidos por IP y por instancia (10 pedidos por minuto).

## Privacidad

- Sin cuentas, sin base de datos y sin analíticas.
- Todas las funciones principales (Hablar ya, Mi voz, Pasaporte y Ajustes) funcionan de forma local: todo lo que guardás (mensaje actual, favoritas, palabras propias, pasaporte, idioma y ajustes) queda únicamente en el navegador de tu dispositivo (`localStorage`).
- **Excepción opcional («Armar la frase»):** antes de enviar nada por primera vez, un diálogo explica que las palabras elegidas se enviarán por internet a Nebius a través de la función de servidor `/api/phrase` y que las frases propuestas pueden equivocarse. Sin tu aceptación explícita no se envía nada. Solo viajan las palabras elegidas y el idioma de salida; Leafi no guarda ni registra esas palabras (su procesamiento en Nebius queda sujeto a las políticas de Nebius). Podés retirar el permiso cuando quieras en **Ajustes** o usando **«Borrar mis datos»**.
- Al compartir el pasaporte, los datos viajan codificados en el fragmento del link (después de `#`), que los navegadores no envían al servidor.
- **Importante:** cualquiera que tenga ese link o código QR puede leer lo que escribiste; el pasaporte compartido no se puede revocar ni vence, incluso si borrás tus datos locales.

## Cómo correrlo y probarlo

Requiere Node.js y npm. Comandos definidos en `package.json`:

```bash
npm install
npm run dev        # Servidor de desarrollo (Next.js)
npm run typecheck  # Verificación de tipos TypeScript (tsc --noEmit)
npm test           # Pruebas unitarias (Vitest)
npm run build      # Exportación estática en out/ y generación de out/sw.js
```

### Estructura de carpetas

- `api/` — función de Vercel (`/api/phrase`) para la ayuda opcional «Armar la frase» con Nebius Token Factory.
- `src/app/` — rutas de Next.js App Router (`/`, `/voz`, `/pasaporte`, `/p`, `/ajustes`), layout raíz, página 404 propia (`not-found.tsx`), manifiesto web (`manifest.ts`) y estilos globales (`globals.css`).
- `src/components/` — componentes de interfaz de cada pantalla, navegación, diálogos y enlace para saltar al contenido.
- `src/lib/` — lógica separada de la interfaz (diccionario es/en, frases, vocabulario, tablero, cliente y lógica de servidor de «Armar la frase», codificación del pasaporte, QR, síntesis de voz, ajustes, PWA, almacenamiento local y pruebas unitarias).
- `public/` — pictogramas (`public/symbols/` y `ATTRIBUTION.txt`) e íconos de la app (`public/icons/`).
- `scripts/` — generación del service worker para la exportación estática (`build-sw.mjs`, `sw-manifest.mjs` y pruebas).

## Accesibilidad

Revisado en un navegador de escritorio a 320 y 375 px de ancho, con teclado, texto al 150 % y alto contraste.

Lo que está implementado en el código:

- HTML semántico, nombres accesibles, foco visible (`:focus-visible`) y manejo completo con teclado.
- Enlace «Saltar al contenido» como primer elemento enfocable en todas las pantallas, visible al recibir foco y sin modificar `location.hash` (para no romper `/p`).
- Botones de al menos 64 px de alto (`min-h-16`), siempre con texto visible.
- Contraste mínimo WCAG AA (4,5:1) y modo de alto contraste (7:1).
- Tamaños en `rem` pensados para escalar sin romper el diseño, más ajuste propio de texto al 125 % y 150 %.
- Sin animaciones decorativas, temporizadores ni cambios automáticos.
- Idioma del documento (`lang`), título de la pestaña y página 404 adaptados al idioma activo (el elegido a mano o, si no se eligió, el del dispositivo entre español e inglés, con inglés por defecto).

## Limitaciones conocidas

- No se probó con personas usuarias de comunicación aumentativa ni lo evaluaron profesionales.
- No se probó con lectores de pantalla ni de forma sistemática en iPhone.
- La voz depende de las voces instaladas en el dispositivo (puede no haber voces en español, o no funcionar sin internet).
- El vocabulario incorporado es chico y fijo (42 palabras), y las palabras propias no tienen pictograma.
- Sin conexión o sin configurar «Armar la frase», el tablero no conjuga ni arma la gramática: muestra y lee las palabras en el orden en que se tocan. Cuando «Armar la frase» está activa, las oraciones propuestas por el modelo pueden equivocarse y siempre requieren revisión antes de elegirse.
- Las palabras propias y los textos escritos en el pasaporte no se traducen al cambiar el idioma de la interfaz.
- Los datos no se sincronizan entre dispositivos y se pierden si se borran los datos del navegador (y en navegadores que bloquean `localStorage`, los cambios no persisten al cerrar).

## Cómo se hizo

Proyecto de Santiago Iglesias para Merry Shipmas 2026. La idea partió de un documento previo de propuesta (llamado «CLARO»), sin código.

El código lo escribió Antigravity CLI (Gemini 4 Neon) siguiendo instrucciones paso a paso, y Claude Code (Anthropic) planificó, escribió las instrucciones, revisó, probó y publicó; también escribió `vercel.json`. Las funciones principales de Leafi no usan inteligencia artificial; solo la ayuda opcional «Armar la frase» consulta un modelo externo en Nebius Token Factory cuando está configurada y la persona acepta su uso.

## Licencias

- **Código de Leafi:** todavía no tiene licencia (todos los derechos reservados por ahora). El ícono de la hoja-globo de diálogo y los íconos SVG propios pertenecen al proyecto.
- **Pictogramas:** Mulberry Symbols de Steve Lee, bajo licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (detalle de archivos en `public/symbols/ATTRIBUTION.txt`).
- **Dependencias:** Next.js, React, Tailwind CSS, Vitest y `qrcode-generator` (Kazuhiko Arase) bajo licencia MIT; TypeScript bajo licencia Apache 2.0.
