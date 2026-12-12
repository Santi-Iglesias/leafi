# Leafi

> **English summary:** Leafi is an accessible web communicator (Spanish and English) for people who cannot speak or find speaking difficult, and for those who accompany or assist them. It offers large quick-speak phrases with browser speech synthesis, a symbol board to build messages, and a communication passport shared via QR code or link without any backend. It is not a medical device or an emergency service. Live site: https://leafi-coral.vercel.app

## Qué es Leafi y para quién

Leafi es un comunicador accesible pensado para personas que no pueden hablar o a quienes les cuesta hacerlo, y para quienes las acompañan o atienden. Funciona directamente en el navegador, en español e inglés, y está diseñado como sitio estático sin servidores ni cuentas.

Leafi ayuda a comunicarse, pero **no es un dispositivo médico ni un servicio de emergencia**.

- **Aplicación en línea:** https://leafi-coral.vercel.app

## Funciones

- **Hablar ya (`/`):** 6 frases rápidas principales al entrar («Necesito ayuda» destacada y ancha, «Tengo dolor» con intensidad opcional, «Necesito ir al baño», «Tengo sed», «No entendí» y «Necesito más tiempo») en tarjetas ilustradas (con pictogramas de Mulberry Symbols e íconos SVG propios) y un botón «Más frases (5)» para mostrar u ocultar las otras 5 (frío, calor, molestia, descanso y pregunta), recordando la elección en los ajustes. Al tocar una frase, se muestra en texto grande y se lee en voz alta con la voz del navegador; si el dispositivo no puede leer en voz alta, avisa para mostrar la pantalla.
- **Mi voz (`/voz`):** tablero para armar mensajes tocando palabras en orden. Incluye 42 palabras incorporadas en 7 categorías con fichas de color suave e ícono (34 palabras con pictogramas de Mulberry Symbols y 8 básicas con íconos SVG propios) y una categoría «Mis palabras» para agregar, editar y borrar palabras propias (hasta 40 caracteres, sin pictograma). Permite leer el mensaje en voz alta, mostrarlo en pantalla grande, borrar la última palabra o todo, y guardar, editar o borrar frases favoritas.
- **Pasaporte de comunicación (`/pasaporte` y `/p`):** formulario con 9 campos opcionales (cómo llamarme, cómo prefiero que me hablen, qué me ayuda, qué conviene evitar, señales para «sí», «no», «no sé» y «pausa», y una nota), con sugerencias rápidas y vista previa. Genera un código QR (también en pantalla completa) y un link que abre una vista de solo lectura para la otra persona.
- **Ajustes (`/ajustes`):** tamaño de texto (Normal, 125 %, 150 %), alto contraste, cambio de idioma español/inglés (si no se eligió uno a mano, usa el idioma del dispositivo si es español o inglés, o inglés por defecto), selección de voz del sistema por idioma, velocidad de lectura (lenta, normal, rápida) con prueba de voz, estado de uso sin internet e instalación en el celular (PWA), y borrado completo de los datos locales (que vuelve al idioma del dispositivo).
- **Uso sin internet (PWA):** cuenta con manifiesto web y un service worker generado en la compilación que guarda las pantallas y recursos estáticos para usar Leafi sin conexión después de abrirla al menos una vez.
- **Navegación móvil:** barra fija inferior en pantallas chicas con ícono y texto para «Hablar ya», «Mi voz» y «Pasaporte» respetando las zonas seguras del teléfono; deja de ser fija cuando el texto está ampliado o no hay suficiente alto disponible. «Ajustes» y el cambio de idioma permanecen arriba junto a la marca.

## Privacidad

- Sin backend, sin cuentas, sin base de datos y sin analíticas.
- Todo lo que escribís (mensaje actual, favoritas, palabras propias, pasaporte, idioma y ajustes) queda guardado únicamente en el navegador de tu dispositivo (`localStorage`).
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

- `src/app/` — rutas de Next.js App Router (`/`, `/voz`, `/pasaporte`, `/p`, `/ajustes`), layout raíz, página 404 propia (`not-found.tsx`), manifiesto web (`manifest.ts`) y estilos globales (`globals.css`).
- `src/components/` — componentes de interfaz de cada pantalla, navegación, diálogos y enlace para saltar al contenido.
- `src/lib/` — lógica separada de la interfaz (diccionario es/en, frases, vocabulario, tablero, codificación del pasaporte, QR, síntesis de voz, ajustes, PWA, almacenamiento local y pruebas unitarias).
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
- No conjuga ni arma la gramática: muestra y lee las palabras en el orden en que se tocan.
- Las palabras propias y los textos escritos en el pasaporte no se traducen al cambiar el idioma de la interfaz.
- Los datos no se sincronizan entre dispositivos y se pierden si se borran los datos del navegador (y en navegadores que bloquean `localStorage`, los cambios no persisten al cerrar).

## Cómo se hizo

Proyecto de Santiago Iglesias para Merry Shipmas 2026. La idea partió de un documento previo de propuesta (llamado «CLARO»), sin código.

El código lo escribió Antigravity CLI (Gemini 4 Neon) siguiendo instrucciones paso a paso, y Claude Code (Anthropic) planificó, escribió las instrucciones, revisó, probó y publicó; también escribió `vercel.json`. No hay inteligencia artificial dentro de la app.

## Licencias

- **Código de Leafi:** todavía no tiene licencia (todos los derechos reservados por ahora). El ícono de la hoja-globo de diálogo y los íconos SVG propios pertenecen al proyecto.
- **Pictogramas:** Mulberry Symbols de Steve Lee, bajo licencia [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (detalle de archivos en `public/symbols/ATTRIBUTION.txt`).
- **Dependencias:** Next.js, React, Tailwind CSS, Vitest y `qrcode-generator` (Kazuhiko Arase) bajo licencia MIT; TypeScript bajo licencia Apache 2.0.
