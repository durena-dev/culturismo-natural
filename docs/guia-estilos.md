# Guía de estilos: Culturismo Natural

> **Estado: aplicada en P4 (octubre de 2026).** La dirección de color (azul petróleo + naranja) fue elegida por el equipo. Los tokens de la sección 7 están en `apps/web/src/app/globals.css` y las clases de los componentes de la sección 5 en `apps/web/src/components/ui.ts`. Por ahora solo modo claro. **Rediseño aplicado en noviembre de 2026** a partir del lienzo de diseño (https://claude.ai/artifact/Xx8kBg7qt9kcHVp8q3DW8f): tipografía de la sección 6, portada, menú lateral en computadora y barra inferior en el celular dentro de `/app`, tarjetas de 12 px y tabla de clientes (sección 5). La vista previa visual está en `preview-paleta.html`.

El diseño se rige por el RNF-08 (interfaz en español, clara y responsiva de 360 a 1920 px, con Tailwind CSS) y por la indicación del profesor de que la app debe poder usarse en móvil.

La estructura de esta guía (jerarquía de color, colores de estado reservados, esquinas y espacios regulares) se tomó como concepto de un kit de UI de referencia. **La paleta, los nombres y los valores son propios de este proyecto.**

## 1. Principios

1. **Jerarquía de color:** blanco, gris, petróleo, naranja. El petróleo es el color principal; el naranja es un acento y se usa poco.
2. **Los colores de estado se reservan para estados.** Verde, amarillo, rojo, azul de información y gris neutro solo comunican el estado de algo (suscripción, solicitud, check-in, cita, mensajes del sistema). El color principal **no es verde ni rojo** a propósito, para que nunca se confunda con "éxito" o "error".
3. **El color nunca es el único indicador.** Todo estado lleva texto ("Activa", "Pago vencido") y, cuando haga falta, un ícono.
4. **Esquinas de 8 px** en botones, campos, tarjetas y alertas (`rounded-lg` en Tailwind). Espacios en **múltiplos de 4 px** (es la unidad por defecto de Tailwind).
5. **Móvil primero:** se diseña desde 360 px de ancho y se amplía. Botones y campos de al menos 40 px de alto.
6. **Contraste:** todo texto cumple AA (4,5:1 o más) salvo el texto de elementos deshabilitados, que queda por debajo a propósito.

## 2. Paleta

Escalas de 50 (más claro) a 900 (más oscuro). Los nombres de token son los de Tailwind: `bg-primary-600`, `text-accent-700`, `border-neutral-200`.

### Petróleo (principal, token `primary`)

| Escala | Hex | Uso |
| --- | --- | --- |
| 50 | `#F0F7F9` | Fondo de fila con hover, fondo de botón secundario |
| 100 | `#DCEDF2` | Hover del botón secundario |
| 200 | `#B5D8E2` | Textos claros sobre fondo petróleo oscuro |
| 300 | `#84BCCB` | Decorativo |
| 400 | `#4C99AE` | Decorativo |
| 500 | `#2A7A90` | Anillo de foco, íconos |
| 600 | `#17627A` | **Botón principal**, barras de progreso, enlaces |
| 700 | `#104E62` | **Títulos**, hover del botón principal |
| 800 | `#0B3B4B` | Barra superior y pie de página |
| 900 | `#082B37` | Decorativo |

### Naranja (acento, token `accent`)

| Escala | Hex | Uso |
| --- | --- | --- |
| 50 | `#FFF4EC` | Fondos de destacados |
| 100 | `#FFE5D1` | Fondos de destacados |
| 200 | `#FFC9A0` | Decorativo |
| 300 | `#FDA566` | Decorativo |
| 400 | `#F98A3D` | Hover del botón de acento |
| 500 | `#F2711C` | **Botón de acento** (texto oscuro encima) |
| 600 | `#C24E0F` | Texto o ícono naranja sobre blanco (mínimo permitido) |
| 700 | `#9C4010` | Texto naranja pequeño sobre blanco |
| 800 | `#7A330F` | Decorativo |
| 900 | `#5C270D` | Decorativo |

**Dónde se usa el naranja:** el llamado a la acción principal de la página pública ("Aplicar", "Quiero aplicar") y destacados puntuales. **Dónde no:** errores, advertencias ni ningún estado. El naranja 500 sobre blanco no llega a 3:1, así que nunca se usa como texto, borde ni ícono sobre fondo blanco; para eso se usan 600 o 700.

### Neutros (token `neutral`)

| Escala | Hex | Uso |
| --- | --- | --- |
| 50 | `#F7F8FA` | Bloques y secciones de fondo |
| 100 | `#F0F2F5` | Pistas de barras de progreso, elementos deshabilitados |
| 200 | `#E3E6EB` | Bordes de tarjetas y tablas |
| 300 | `#CBD2D9` | Separadores decorativos |
| 400 | `#848F9C` | **Borde de campos de formulario**, texto deshabilitado |
| 500 | `#616E7C` | Texto secundario, placeholders |
| 600 | `#4A5663` | Texto de apoyo |
| 700 | `#3A4552` | Etiquetas |
| 800 | `#27303B` | **Texto principal** |
| 900 | `#1A2029` | Texto sobre el botón de acento |

Los neutros de este proyecto reemplazan la escala `neutral` que trae Tailwind.

### Estados

Cada estado tiene un color de texto y un fondo suave. Se usan juntos: `bg-success-bg text-success`.

| Estado | Texto | Fondo | Uso |
| --- | --- | --- | --- |
| Éxito (`success`) | `#1E6B45` | `#E6F4EC` | Aprobado, activo, completado |
| Advertencia (`warning`) | `#7A4E08` | `#FFF1D0` | Pendiente, requiere atención |
| Peligro (`danger`) | `#A3262F` | `#FBE8EA` | Rechazado, error, cancelado |
| Información (`info`) | `#1D5A99` | `#E5F0FA` | Nuevo, enviado, programado |
| Neutro (`neutral-state`) | `#3A4552` | `#EEF0F3` | Inactivo, incompleto, cerrado |

El botón de peligro usa `#A3262F` de fondo y `#8A1F28` (`danger-hover`) al pasar el cursor.

### Contraste medido

Calculado con la fórmula WCAG 2.x. AA exige 4,5:1 para texto normal y 3:1 para elementos de interfaz.

| Combinación | Contraste | Resultado |
| --- | --- | --- |
| Texto principal (neutro 800) sobre blanco | 13,4:1 | Cumple |
| Texto secundario (neutro 500) sobre blanco | 5,2:1 | Cumple |
| Texto secundario (neutro 500) sobre neutro 50 | 4,9:1 | Cumple |
| Título petróleo 700 sobre blanco | 9,2:1 | Cumple |
| Botón principal: blanco sobre petróleo 600 | 6,9:1 | Cumple |
| Hover del botón principal: blanco sobre petróleo 700 | 9,2:1 | Cumple |
| Botón secundario: petróleo 700 sobre petróleo 50 | 8,5:1 | Cumple |
| Botón de acento: neutro 900 sobre naranja 500 | 5,6:1 | Cumple |
| Hover del botón de acento: neutro 900 sobre naranja 400 | 6,8:1 | Cumple |
| Blanco sobre naranja 600 | 4,8:1 | Cumple |
| Barra superior: blanco sobre petróleo 800 | 12,1:1 | Cumple |
| Estado éxito sobre su fondo | 5,7:1 | Cumple |
| Estado advertencia sobre su fondo | 6,4:1 | Cumple |
| Estado peligro sobre su fondo | 6,2:1 | Cumple |
| Estado información sobre su fondo | 6,1:1 | Cumple |
| Estado neutro sobre su fondo | 8,5:1 | Cumple |
| Borde de campo (neutro 400) sobre blanco | 3,3:1 | Cumple (elemento de interfaz, 3:1) |
| Naranja 500 sobre blanco | 2,9:1 | **No cumple**: no se usa como texto, borde ni ícono sobre blanco |
| Texto deshabilitado (neutro 400) sobre neutro 100 | menor a 3:1 | Excepción WCAG para elementos deshabilitados |

## 3. Proporciones por pantalla

Aproximadas, para mantener la jerarquía: **blanco 60 %, gris 25 %, petróleo 10 %, naranja 2 %, estados y contenido visual el resto.** En la práctica: fondo blanco, bloques y separadores grises, el petróleo en títulos, botones principales, barra superior y progresos, y el naranja solo en el llamado a la acción y en destacados.

## 4. Estados del sistema

Cada estado de los enums de `docs/modelo-datos.md` se muestra como una **píldora** (`rounded-full`) con texto. El mapa propuesto:

| Enum | Valor | Texto en pantalla | Estilo |
| --- | --- | --- | --- |
| `LeadStatus` | NEW | Nuevo | info |
| | CONTACTED | Contactado | warning |
| | APPROVED | Aprobado | success |
| | REJECTED | Rechazado | danger |
| `SubscriptionStatus` | ACTIVE | Activa | success |
| | PAST_DUE | Pago vencido | warning |
| | CANCELED | Cancelada | danger |
| | INCOMPLETE | Incompleta | neutral |
| `CheckInStatus` | SUBMITTED | Enviado | info |
| | REVIEWED | Revisado | success |
| `AppointmentStatus` | SCHEDULED | Programada | info |
| | CONFIRMED | Confirmada | success |
| | COMPLETED | Completada | neutral |
| | CANCELED | Cancelada | danger |

Los valores `PAST_DUE` e `INCOMPLETE` de la suscripción son propuesta (RF-08 solo exige "activa" o "inactiva"), igual que en el modelo de datos.

## 5. Componentes

| Componente | Reglas |
| --- | --- |
| Botón principal | Fondo petróleo 600, texto blanco, hover petróleo 700 |
| Botón secundario | Fondo petróleo 50, texto petróleo 700, hover petróleo 100 |
| Botón de acento | Fondo naranja 500, texto neutro 900, hover naranja 400. Solo un llamado a la acción de este tipo por pantalla |
| Botón de contorno | Borde y texto petróleo 600 sobre blanco, hover petróleo 50 |
| Botón de peligro | Fondo `danger`, texto blanco, hover `danger-hover`. Solo para acciones destructivas |
| Botón deshabilitado | Fondo neutro 100, texto neutro 400, cursor `not-allowed` |
| Campo de texto | Borde neutro 400, esquinas 8 px, alto mínimo 40 px. Foco: borde y contorno petróleo 500. Error: borde rojo de 2 px y mensaje debajo en texto `danger`. Deshabilitado: fondo neutro 100 |
| Etiqueta de campo | Encima del campo, neutro 700 en negrita, terminada en dos puntos |
| Tarjeta | Fondo blanco, borde neutro 200, esquinas 12 px, sombra suave, relleno de 20 px (24 px en escritorio). Dentro de `/app` van sobre fondo neutro 50. Título de tarjeta: `ui.cardTitle` |
| Filtro (píldora) | `ui.chip`: fondo petróleo 50 y texto petróleo 700; el activo, `ui.chipActive`: fondo petróleo 600 y texto blanco |
| Cifra destacada | `ui.stat`: Barlow Condensed 48 px, neutro 800, con su etiqueta encima en neutro 600 |
| Formularios de Clerk | `appearance` de `ClerkProvider` (`apps/web/src/app/layout.tsx`): botón petróleo 600, texto neutro 800, bordes neutro 400, foco petróleo 500, Inter, esquinas 8 px y título en Barlow Condensed. `/sign-in` va dentro del encabezado público (`PublicShell`) y oculta «¿No tienes cuenta? Regístrate» porque el registro es solo por invitación |
| Menú de `/app` | Computadora (desde 768 px): menú lateral petróleo 900 de 256 px, sección activa en petróleo 600. Celular: barra superior petróleo 900 y barra inferior blanca fija con ícono y texto (activo en petróleo 600), solo si el rol tiene dos destinos o más |
| Tabla | Dentro de una tarjeta; encabezados en petróleo 700 y negrita; filas separadas por neutro 100; hover en petróleo 50. En móvil, la tabla se desplaza horizontalmente dentro de su tarjeta |
| Alerta | Fondo y texto del estado, esquinas 8 px, título en negrita y descripción a continuación |
| Barra de progreso | Pista neutro 100, relleno petróleo 600, alto 8 px |

El texto de un botón de acción es siempre un verbo ("Guardar", "Registrar comida"), y todo ícono que se agregue acompaña al texto, no lo reemplaza.

## 6. Tipografía

Aplicada en noviembre de 2026 (rediseño). Ambas fuentes se cargan con `next/font` en `apps/web/src/app/layout.tsx`, que las sirve desde el propio sitio.

- **Títulos (H1 y H2):** Barlow Condensed, negrita extra (800), en mayúsculas. Clase `font-display` (token `--font-display`).
- **Texto, etiquetas, botones y H3:** Inter. Es la fuente por defecto (`font-sans`).

| Nivel | Móvil | Escritorio |
| --- | --- | --- |
| H1 (`ui.h1`) | 36 px | 48 px |
| H2 (`ui.h2`) | 30 px | 36 px |
| H3 (`ui.h3`, Inter) | 20 px | 24 px |
| Cuerpo | 16 px | 16 px |
| Texto pequeño | 14 px | 14 px |

El cuerpo mínimo de 16 px en campos evita que los navegadores móviles hagan zoom automático al tocarlos. Los títulos van en petróleo 700 y en negrita.

### 6.1 Números (decidido en P8, 19/11/2026)

Un solo estándar en toda la app, para que nunca se confundan miles y decimales:

| Qué | Regla | Ejemplo |
| --- | --- | --- |
| Separador de miles | **Punto**. | `2.500,00 kcal` |
| Separador decimal | **Coma**. | `62,50 kg` |
| Decimales | **Siempre 2**, redondeados (`62,555` → `62,56`). | `165,00 cm` |
| Mostrar | Con `formatNumber` y `formatMoney` de `apps/web/src/lib/number.ts`, nunca a mano. | `USD 25,00` |
| Escribir | Punto para miles (opcional) y coma para decimales. El campo solo deja escribir dígitos, puntos y una coma. | `1.250,5` o `1250,5` |
| Punto mal usado | Si los puntos no separan grupos de 3 cifras, se rechaza: "El punto solo separa miles (1.250). Para los decimales usa coma: 62,5". | `62.5` ✗ |
| API | Interpreta el texto con `localeNumber` de `apps/api/src/schemas/common.ts` y redondea a 2 decimales. Un número de JSON (`62.5`) también se acepta y se redondea. | `"1.234,567"` → `1234.57` |
| Base | Columnas `numeric(p,2)` (migración 5, `decimales_2`). | `62.50` |

Así cada carácter tiene un solo significado: el punto siempre separa miles y la coma siempre es decimal. Es la misma idea que en .NET: se guarda un `decimal` y solo se le da formato al mostrarlo.

## 7. Tokens para Tailwind 4

Este bloque va en `apps/web/src/app/globals.css`, **después** de la línea `@import "tailwindcss";`. Se validó compilándolo con Tailwind 4.3.3, la misma versión mayor que usa el proyecto.

```css
@theme {
  /* Principal: azul petróleo */
  --color-primary-50: #F0F7F9;
  --color-primary-100: #DCEDF2;
  --color-primary-200: #B5D8E2;
  --color-primary-300: #84BCCB;
  --color-primary-400: #4C99AE;
  --color-primary-500: #2A7A90;
  --color-primary-600: #17627A;
  --color-primary-700: #104E62;
  --color-primary-800: #0B3B4B;
  --color-primary-900: #082B37;

  /* Acento: naranja */
  --color-accent-50: #FFF4EC;
  --color-accent-100: #FFE5D1;
  --color-accent-200: #FFC9A0;
  --color-accent-300: #FDA566;
  --color-accent-400: #F98A3D;
  --color-accent-500: #F2711C;
  --color-accent-600: #C24E0F;
  --color-accent-700: #9C4010;
  --color-accent-800: #7A330F;
  --color-accent-900: #5C270D;

  /* Neutros (reemplazan la escala neutral de Tailwind) */
  --color-neutral-50: #F7F8FA;
  --color-neutral-100: #F0F2F5;
  --color-neutral-200: #E3E6EB;
  --color-neutral-300: #CBD2D9;
  --color-neutral-400: #848F9C;
  --color-neutral-500: #616E7C;
  --color-neutral-600: #4A5663;
  --color-neutral-700: #3A4552;
  --color-neutral-800: #27303B;
  --color-neutral-900: #1A2029;

  /* Estados: texto y fondo suave */
  --color-success: #1E6B45;
  --color-success-bg: #E6F4EC;
  --color-warning: #7A4E08;
  --color-warning-bg: #FFF1D0;
  --color-danger: #A3262F;
  --color-danger-hover: #8A1F28;
  --color-danger-bg: #FBE8EA;
  --color-info: #1D5A99;
  --color-info-bg: #E5F0FA;
  --color-neutral-state: #3A4552;
  --color-neutral-state-bg: #EEF0F3;
}
```

Con esto se escribe `bg-primary-600`, `text-success`, `bg-success-bg`, `border-neutral-200` y así con el resto.

## 8. Cómo se aplicará (cuando toque)

Se hará en un paso aparte y pequeño, con su propio commit:

1. Pegar el bloque de la sección 7 en `globals.css`.
2. Quitar del `globals.css` que generó `create-next-app` las variables de fondo y de texto, y el cambio automático a modo oscuro (ver decisiones abiertas).
3. Reemplazar la página de bienvenida de `apps/web/src/app/page.tsx` por una página propia que use los tokens.
4. Revisar en el navegador a 360 px y a 1280 px.

## 9. Decisiones abiertas

1. **Modo oscuro.** Aplicado en P4: solo modo claro (se quitó el cambio automático a oscuro de la plantilla). El modo oscuro se decide más adelante.
2. **Fuente.** Resuelto en noviembre de 2026: Barlow Condensed para títulos e Inter para el texto (sección 6). En P4 se usaba Geist.
3. **Logo y nombre visual.** Resuelto en P19 (5/12/2026): hexágono `primary-600` con borde `primary-400`, mancuerna blanca y hoja `accent-500` (`components/logo.tsx`, y `app/icon.svg` para la pestaña). El nombre va en Barlow Condensed, en mayúsculas. Las ilustraciones de la galería y de las novedades (`components/illustrations.tsx`) usan solo colores de esta paleta.
4. **Alto contraste.** Esta guía cumple AA. Un modo de alto contraste (AAA) queda fuera del alcance actual.
5. **Íconos.** No se eligió librería. Propuesta: una librería de íconos compatible con React que se agregue cuando haga falta, siempre acompañando al texto.
6. **Imágenes de ejercicios y de comida.** No se definió cómo se mostrarán (depende de las decisiones de catálogos en `modelo-datos.md`).
7. **Formularios de Clerk.** `/sign-in` y el registro usan el estilo propio de Clerk; falta adaptarlos a la paleta.
