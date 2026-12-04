# Contrato de diseño visual: colores, fondos, tipografía y sombras

| Campo | Valor |
|---|---|
| Documento | Contrato de atributos visuales (tema claro) |
| Versión | 1.0 |
| Estado | Vigente |
| Fecha | 2026-05-13 |
| Sistema origen (fuente de verdad) | `paez` — frontend React + Vite + Tailwind CSS v4 |
| Alcance | Colores de texto, fondos, bordes, sombras, overlays, estados de foco/hover y reglas de uso |

## 1. Propósito

Este contrato define los atributos visuales del sistema origen para que puedan:

1. **Documentar** de forma verificable cómo se usan colores, fondos, sombras y colores de fuente.
2. **Evaluar** si otro sistema puede adoptar el mismo lenguaje visual.
3. **Portar** el tema a otro sistema sin perder consistencia, legibilidad ni jerarquía.

Un cambio de color/fondo en otro sistema se considera **compatible** con este contrato solo si cumple las reglas obligatorias de las secciones 4 a 9 y pasa la checklist de la sección 10.

## 2. Alcance

Incluye:

- Paleta y tokens cromáticos usados.
- Fondos de aplicación, superficies, navegación, modales y overlays.
- Colores de fuente por jerarquía (título, cuerpo, secundario, meta, inverso).
- Bordes, divisores y anillos de foco.
- Sombras y elevación.
- Estados semánticos: neutro, primario/marca, éxito, advertencia, peligro, información.
- Estados de interacción: hover, disabled, focus-visible, activo/seleccionado.

No incluye:

- Tipografía tipográfica (familia) salvo la declarada en el tema (`Inter`).
- Espaciado, layout, iconografía o copy.
- Tema oscuro (el sistema origen opera en tema claro).
- Reglas de negocio.

## 3. Fuente técnica en el sistema origen

| Archivo / patrón | Rol |
|---|---|
| `frontend/src/index.css` | Tokens base de Tailwind v4 (`@theme`), fondo global del `body`, color base de texto, color base de borde, escala tipográfica base. |
| `frontend/src/components/ui/*` | Primitivas que materializan el contrato: `Button`, `Card`, `Badge`, `Alert`, `Input`, `Select`, `TextArea`, `Modal`, `Pagination`, `EmptyState`, `Spinner`, `ConfirmDialog`. |
| `frontend/src/components/layout/*` | Aplicación del contrato en shell: sidebar oscuro, header claro, overlay móvil. |
| `frontend/src/features/auth/LoginPage.jsx` | Superficie de marca/hero (fondo oscuro + acentos). |

Regla: ante conflicto entre una pantalla y una primitiva UI, la primitiva UI prevalece. Ante conflicto entre código y este contrato, se actualiza este contrato en el mismo cambio (regla de documentación).

## 4. Tokens base

### 4.1 Paleta (familias Tailwind)

El sistema usa la paleta por defecto de Tailwind CSS con estas familias:

| Familia | Rol principal |
|---|---|
| `slate` | Neutros: fondos, texto, bordes, estructura. |
| `indigo` | Marca/acción primaria, foco, enlaces activos, acentos. |
| `emerald` | Éxito, confirmación, estado activo positivo. |
| `rose` | Peligro, error, acción destructiva, alertas críticas. |
| `amber` | Advertencia / precaución. |
| `sky` | Información. |
| `blue` | Acento secundario puntual (reportes/submenú) y acciones informativas locales. |
| `orange` | Resaltado puntual de fila/estado (uso excepcional, no semántico global). |
| `white` | Superficies y texto inverso. |

### 4.2 Fondos

| Token / clase | Uso | Obligatorio |
|---|---|---|
| `bg-slate-100` | Fondo global de la aplicación (`body`, loaders de página, login). | Sí |
| `bg-white` | Superficies de contenido: cards, inputs, selects, textareas, modales, header. | Sí |
| `bg-slate-50` | Fondo sutil: cabecera de tabla, pie de modal, zonas secundarias. | Sí |
| `bg-slate-900` | Superficie oscura de marca: sidebar, hero de login. | Sí |
| `bg-slate-900/50` | Overlay de modal/drawer sobre contenido. | Sí |
| `bg-slate-900/90` | Overlay de visor de imagen (énfasis máximo). | Sí |
| `bg-white/10` | Superficie translúcida sobre fondo oscuro (avatar/logo en hero, controles sobre imagen). | Sí, en superficies oscuras |
| `bg-white/90` | Header con transparencia + `backdrop-blur`. | Sí |
| `bg-indigo-500/15` | Estado activo en navegación oscura. | Sí |
| `bg-indigo-600` | Marca sólida (avatar empresa, logo login, botón primario base). | Sí |
| `bg-indigo-100` | Fondo suave de acento (icono de página, avatar usuario). | Sí |

### 4.3 Colores de fuente (texto)

| Token / clase | Uso | Contraste esperado |
|---|---|---|
| `text-slate-900` | Título principal, texto fuerte, valores en inputs. | Alto sobre fondos claros |
| `text-slate-700` | Texto de cuerpo/etiquetas secundarias, botones secundarios. | Alto |
| `text-slate-600` | Texto de apoyo, iconos neutrales. | Medio-alto |
| `text-slate-500` | Meta, descripciones, placeholders visuales, ayuda, texto deshabilitado suave. | Medio |
| `text-slate-400` | Placeholder (`placeholder:text-slate-400`), iconos sutiles, separadores textuales. | Bajo-medio (solo apoyo) |
| `text-slate-300` | Texto secundario sobre fondo oscuro (sidebar). | Medio sobre oscuro |
| `text-white` | Texto principal sobre fondo oscuro/sólido de marca. | Alto sobre oscuro/indigo/rose |
| `text-indigo-700` | Acento de marca sobre fondo claro (`bg-indigo-100`). | Alto |
| `text-indigo-600` | Spinner/acento de acción sobre fondo claro. | Alto |
| `text-emerald-700` / `800` | Texto de éxito. | Alto |
| `text-rose-600` / `700` / `800` | Texto de error/peligro. | Alto |
| `text-amber-800` | Texto de advertencia. | Alto (usar tono oscuro, no `amber-500`). |
| `text-sky-700` / `800` | Texto informativo. | Alto |
| `text-blue-400` / `text-blue-300/90` / `text-blue-700` | Acento azul puntual (submenú reportes, acción local). | Verificar contraste según fondo |

Regla: no usar textos claros (`slate-300/400`) para contenido principal sobre fondo blanco; se reservan para meta, placeholder o fondos oscuros.

### 4.4 Bordes y divisores

| Token / clase | Uso |
|---|---|
| `border-slate-200` | Borde por defecto global (`*`), cards, header, contenedores. |
| `border-slate-100` | Divisores internos suaves (header de card, footer de modal, filas). |
| `border-slate-300` | Controles de formulario y botones secundarios. |
| `border-white/10` | Divisores sobre fondo oscuro (sidebar). |
| `border-{tono}-200` | Borde semántico de alertas/bloques (sky/emerald/amber/rose). |
| `border-rose-400` | Borde de input en error. |

### 4.5 Sombras y elevación

| Token / clase | Nivel | Uso |
|---|---|---|
| `shadow-sm` | Bajo | Cards, inputs, selects, textareas, botones primario/secundario/peligro. |
| `shadow-lg` | Medio | Elementos flotantes sobre hero oscuro (avatar/logo login). |
| `shadow-2xl` | Alto | Modal, visor de imagen. |
| `shadow-[0_0_0_2px_rgba(16,185,129,0.25)]` | Indicador | Estado "activo/en línea" (verde). |
| `shadow-[0_0_0_2px_rgba(244,63,94,0.25)]` | Indicador | Estado "inactivo/error" (rojo). |

Regla: la elevación crece con la distancia contextual (base < control < flotante < modal). No usar sombras decorativas fuertes en contenido tabular.

### 4.6 Foco, anillo y overlay

| Token / clase | Uso |
|---|---|
| `focus-visible:outline` + `focus-visible:outline-2` + `focus-visible:outline-offset-2` | Foco de botones. |
| `focus:outline-none focus:ring-2` | Foco de inputs/selects/textareas. |
| `focus:ring-indigo-100` + `focus:border-indigo-500` | Foco normal de campos. |
| `focus:ring-rose-100` + `focus:border-rose-500` | Foco/error de campos inválidos. |
| `focus-visible:outline-indigo-600` | Outline de botón primario. |
| `focus-visible:outline-rose-600` | Outline de botón peligro. |
| `backdrop-blur` / `backdrop-blur-sm` | Header translúcido / overlay modal. |

## 5. Roles semánticos

| Rol | Fondo suave | Fondo sólido | Texto | Borde | Uso |
|---|---|---|---|---|---|
| Neutro | `slate-50/100` | `slate-900` | `slate-500..900` | `slate-100..300` | Estructura, texto, superficies. |
| Primario / marca | `indigo-100`, `indigo-500/15` | `indigo-600` | `indigo-700`, `white` | `indigo-500/600` | Acciones principales, navegación activa, identidad. |
| Éxito | `emerald-50/100` | `emerald-500` (indicador) | `emerald-700/800` | `emerald-200` | Confirmación, estado positivo. |
| Advertencia | `amber-50/100` | — | `amber-800` | `amber-200` | Precaución, atención. |
| Peligro / error | `rose-50/100` | `rose-600` | `rose-600/700/800` | `rose-200/400` | Error, destructivo, bloqueo. |
| Información | `sky-50/100` | — | `sky-700/800` | `sky-200` | Mensajes informativos neutros. |

Regla: un mismo color semántico no debe cambiar de significado entre módulos.

## 6. Reglas por componente/superficie

### 6.1 App shell

- Fondo de app: `bg-slate-100`.
- Contenido sobre cards blancas o superficies slate claras.
- Header: `bg-white/90`, borde inferior `border-slate-200`, `backdrop-blur`, sticky.
- Sidebar: `bg-slate-900`, texto `text-slate-300`, títulos `text-white`, meta `text-slate-400/500`, divisores `border-white/10`.
- Item activo sidebar: `bg-indigo-500/15 text-white`.
- Hover sidebar: `hover:bg-white/5 hover:text-white`.

### 6.2 Botones

| Variante | Fondo | Texto | Borde | Hover | Disabled |
|---|---|---|---|---|---|
| Primario | `indigo-600` | `white` | — | `indigo-700` | `indigo-300` + cursor no permitido |
| Secundario | `white` | `slate-700` | `slate-300` | `slate-50` | `slate-400` texto |
| Ghost | transparente | `slate-600` | — | `slate-100` | hereda disabled |
| Peligro | `rose-600` | `white` | — | `rose-700` | `rose-300` |

Regla: la acción destructiva/irreversible usa solo `danger` (confirmación). No usar primario para eliminar/anular.

### 6.3 Campos de formulario

- Fondo: `bg-white`.
- Texto: `text-slate-900`.
- Placeholder: `placeholder:text-slate-400`.
- Borde normal: `border-slate-300`.
- Foco normal: `focus:border-indigo-500 focus:ring-indigo-100`.
- Error: `border-rose-400`, foco `focus:border-rose-500 focus:ring-rose-100`, mensaje `text-rose-600`.
- Ayuda: `text-slate-500`.
- Etiqueta: `text-slate-700`.

### 6.4 Cards y contenedores

- Card: `bg-white border-slate-200 rounded-2xl shadow-sm`.
- Header de card: borde inferior `border-slate-100`.
- Título: `text-slate-900`; descripción: `text-slate-500`.

### 6.5 Tablas/listados

- Cabecera: `bg-slate-50`, texto `text-slate-500` o tono semántico de columna.
- Filas: fondo blanco por defecto; hover `hover:bg-slate-50/70`.
- Resaltado excepcional: `bg-orange-100` / `hover:bg-orange-200/70` (solo cuando exista regla de negocio explícita).
- Divisores: `border-slate-100`.

### 6.6 Badges

- Forma: píldora (`rounded-full`), fondo suave + texto oscuro del mismo rol.
- Neutro: `bg-slate-100 text-slate-700`.
- Info: `bg-sky-100 text-sky-700`.
- Éxito: `bg-emerald-100 text-emerald-700`.
- Advertencia: `bg-amber-100 text-amber-800`.
- Peligro: `bg-rose-100 text-rose-700`.

### 6.7 Alertas

- Contenedor: fondo suave + borde + texto del mismo rol semántico.
- Info: `bg-sky-50 border-sky-200 text-sky-800`.
- Éxito: `bg-emerald-50 border-emerald-200 text-emerald-800`.
- Advertencia: `bg-amber-50 border-amber-200 text-amber-800`.
- Error: `bg-rose-50 border-rose-200 text-rose-800`.

### 6.8 Modales

- Overlay: `bg-slate-900/50` + `backdrop-blur-sm`.
- Contenedor: `bg-white`, `rounded-2xl`, `shadow-2xl`.
- Header: borde `border-slate-100`, título `text-slate-900`, descripción `text-slate-500`.
- Botón cerrar: `text-slate-400 hover:bg-slate-100 hover:text-slate-700`.
- Footer: `bg-slate-50 border-slate-100`.

### 6.9 Estados vacíos / carga

- Icono vacío: contenedor `bg-slate-100 text-slate-500`.
- Texto principal: `text-slate-900`; descripción: `text-slate-500`.
- Spinner: `text-indigo-600`; etiqueta de carga `text-slate-500`.

## 7. Tipografía y color (base global)

Definido en `frontend/src/index.css`:

- Fuente: `Inter`, `ui-sans-serif`, `system-ui`, `sans-serif`.
- Base: `html` con `antialiased`.
- Tamaño base: `calc(16px - 2pt)` móvil; `calc(16px - 1pt)` desde `1024px`.
- Body: `bg-slate-100 text-slate-900`.
- Borde por defecto: `border-slate-200`.
- Encabezados/pies mantienen tamaños explícitos (h1 24px, h2/h3/header/footer 16px, th 12px).

## 8. Accesibilidad y consistencia

1. **Contraste**: texto principal debe mantener contraste alto (slate-900/700 sobre fondos claros; white sobre fondos oscuros/sólidos). No usar `slate-400/300` como texto de cuerpo.
2. **No color-only**: error, éxito, advertencia y peligro deben acompañarse de texto/icono (ya aplicado en Alert/ConfirmDialog).
3. **Foco visible**: todo control interactivo debe tener foco visible (`ring` u `outline`).
4. **Estados**: hover y disabled deben ser distinguibles; disabled no debe parecer activo.
5. **Semántica estable**: rojo/rose = error/peligro; verde/emerald = éxito/activo positivo; ámbar = advertencia; índigo = acción primaria/marca.
6. **Capas**: overlay oscuro solo para bloquear contexto (modal/drawer/visor); no para contenido normal.
7. **Consistencia**: no introducir un nuevo color de marca sin actualizar este contrato y las primitivas UI.

## 9. Reglas de portabilidad a otro sistema

Para aplicar este contrato en otro sistema, mapear primero los tokens, no copiar clases sueltas.

| Atributo origen | Requisito en sistema destino |
|---|---|
| Fondo app `slate-100` | Un neutro claro de fondo general, distinto de la superficie. |
| Superficie `white` | Superficie principal de lectura/formularios. |
| Texto principal `slate-900` | Texto de alto contraste para títulos y valores. |
| Texto secundario `slate-500/600/700` | Escala neutra de 3 niveles mínimo. |
| Marca `indigo-600/700` | Un solo color primario para acción principal, foco y estado activo. |
| Peligro `rose-*` | Color de peligro independiente de la marca. |
| Éxito `emerald-*` | Color de éxito independiente de la marca. |
| Advertencia `amber-*` | Color de advertencia con texto oscuro. |
| Info `sky-*` | Color informativo independiente de primario/peligro. |
| Borde base `slate-200/300` | Neutros para contenedor y control. |
| Overlay `slate-900/50..90` | Oscurecimiento de fondo con opacidad. |
| Sombra `sm/lg/2xl` | Escala de elevación de 3 niveles. |
| Focus ring indigo/rose | Foco visible con variante de error. |

Si el sistema destino usa otra tecnología (CSS variables, MUI, Bootstrap, Chakra, etc.), debe crear tokens equivalentes con estos nombres semánticos mínimos:

```text
color.bg.app
color.bg.surface
color.bg.surface-muted
color.bg.inverse
color.bg.overlay
color.text.primary
color.text.secondary
color.text.muted
color.text.inverse
color.text.link/brand
color.border.default
color.border.muted
color.border.input
color.brand.solid
color.brand.solid-hover
color.brand.soft
color.brand.focus
color.success.*
color.warning.*
color.danger.*
color.info.*
shadow.sm
shadow.lg
shadow.xl
radius.control
radius.surface
radius.pill
```

## 10. Checklist de aceptación (portabilidad)

Marcar PASS/FAIL antes de dar por válido el cambio en otro sistema:

- [ ] El fondo general no es blanco puro cuando hay cards blancas; mantiene separación visual.
- [ ] Las superficies de contenido son blancas o equivalentes de alta legibilidad.
- [ ] El texto principal usa un neutro oscuro de alto contraste.
- [ ] El texto secundario/meta no se usa para contenido crítico.
- [ ] El color primario es único y consistente (botón principal, foco, activo).
- [ ] El color de peligro no se usa para acciones neutras.
- [ ] Los inputs tienen estado normal, foco y error diferenciados.
- [ ] Los botones tienen estados normal, hover, focus-visible y disabled.
- [ ] Los modales tienen overlay, superficie elevada y cierre visible.
- [ ] Las alertas/badges usan la misma semántica de color.
- [ ] El sidebar/superficie oscura mantiene contraste de texto.
- [ ] No hay colores hardcodeados fuera de tokens/primitivas (salvo excepción documentada).
- [ ] Se validó contraste visual en textos pequeños y estados de error/advertencia.
- [ ] Se actualizó la documentación del sistema destino con el mapeo de tokens.

## 11. Inventario de atributos observados (sistema origen)

### Fondos
`bg-slate-100`, `bg-white`, `bg-slate-50`, `bg-slate-900`, `bg-slate-900/50`, `bg-slate-900/90`, `bg-white/10`, `bg-white/90`, `bg-indigo-600`, `bg-indigo-500/30`, `bg-indigo-500/15`, `bg-indigo-100`, `bg-emerald-500/10`, `bg-emerald-100`, `bg-emerald-50`, `bg-rose-100`, `bg-rose-50`, `bg-rose-600`, `bg-amber-50`, `bg-amber-100`, `bg-sky-50`, `bg-sky-100`, `bg-blue-100`, `bg-orange-100`.

### Texto
`text-slate-900`, `text-slate-800`, `text-slate-700`, `text-slate-600`, `text-slate-500`, `text-slate-400`, `text-slate-300`, `text-white`, `text-white/90`, `text-white/60`, `text-indigo-700`, `text-indigo-600`, `text-emerald-700`, `text-emerald-800`, `text-rose-600`, `text-rose-700`, `text-rose-800`, `text-amber-800`, `text-sky-700`, `text-sky-800`, `text-blue-700`, `text-blue-400`, `text-blue-300/90`.

### Bordes
`border-slate-200`, `border-slate-100`, `border-slate-300`, `border-white/10`, `border-rose-200`, `border-rose-300`, `border-rose-400`, `border-amber-200`, `border-emerald-200`, `border-sky-200`.

### Sombras / foco / overlay
`shadow-sm`, `shadow-lg`, `shadow-2xl`, `shadow-[0_0_0_2px_rgba(16,185,129,0.25)]`, `shadow-[0_0_0_2px_rgba(244,63,94,0.25)]`, `focus:ring-2`, `focus:ring-indigo-100`, `focus:ring-rose-100`, `focus:ring-rose-500`, `focus:border-indigo-500`, `focus:border-rose-500`, `focus-visible:outline-indigo-600`, `focus-visible:outline-rose-600`, `focus-visible:outline-slate-400`, `backdrop-blur`, `backdrop-blur-sm`.

## 12. Control de cambios

Cualquier cambio que afecte estos atributos debe:

1. Actualizar la primitiva UI correspondiente (no solo una página).
2. Actualizar este contrato.
3. Indicar impacto visual (pantallas afectadas) y validación de contraste/estados.
4. Si el cambio rompe compatibilidad visual con sistemas consumidores, versionar el contrato (v2.0).
