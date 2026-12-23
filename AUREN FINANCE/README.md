# Auren Prueba · la copia de prueba de Auren Finance

Es **el mismo código que Auren Finance 2.0**, construido con la variable `EXPO_PUBLIC_ENTORNO=prueba`. No hay cambios de código propios de la prueba: solo la variable y los iconos con la banda «PRUEBA».

## Qué tiene separado de la app real

- **Nombre:** «Auren Prueba», con la banda «PRUEBA» en el icono y la insignia «Prueba» dentro de la app.
- **Almacenamiento:** el navegador guarda sus datos con otros nombres (`auren-prueba-…`). No toca los de la app real.
- **Cuentas:** usa el mismo proyecto de Supabase (la base de datos en internet), pero la app añade por dentro «+prueba» antes de la `@` del correo. Por eso son cuentas distintas. En pantalla ves tu correo normal.
- **Sin Dropbox:** la copia automática en Dropbox está apagada.

## Para qué sirve

A partir de ahora, **cada versión nueva y cada cambio se prueban primero aquí**. Solo pasan a la app real cuando **santiago lo confirma**.

**Usa solo datos inventados.**

## Crear una cuenta

La cuenta de la prueba es nueva aunque ya tengas una en la app real, así que **necesita su propia invitación** (de un solo uso, caduca a los 7 días). Te la da alguien que pueda invitar, desde Ajustes, o se crea en Supabase como explica [`supabase/README.md`](supabase/README.md). Si la creas en Supabase para dar permiso de invitar a una cuenta de la prueba, su correo es el que lleva «+prueba».

Los correos de la cuenta (por ejemplo, el de contraseña olvidada) llegan a la dirección con «+prueba». Usa un correo que admita ese añadido (Gmail y Outlook lo admiten).

## Abrirla en el ordenador

Necesitas [Node.js](https://nodejs.org). Desde esta carpeta:

```bash
npm install
EXPO_PUBLIC_ENTORNO=prueba npm run web
```

**No olvides la variable:** sin ella arranca con los nombres y las cuentas de la app real.

## Pasar las pruebas

```bash
npm test            # pruebas automáticas (sin la variable)
npm run typecheck   # tipos
npm run lint        # estilo del código
```

Las pruebas en el navegador están explicadas en [`pruebas/README.md`](pruebas/README.md) y las de la base de datos en [`supabase/README.md`](supabase/README.md). Hazlas siempre contra un Supabase local, nunca contra el proyecto real.

## Ponerla al día con la app real

Desde la raíz de este repositorio, con el de la app real al lado (`../Auren_Finance`; cambia la ruta si está en otro sitio):

```bash
APP=../Auren_Finance
PRUEBA="AUREN FINANCE"
NUEVO=$(mktemp -d)
git -C "$APP" fetch origin main
git -C "$APP" archive origin/main | tar -x -C "$NUEVO"
# Iconos: se guardan los originales (la banda se pone al final).
cp "$NUEVO"/web-app/iconos/*.png "$PRUEBA/web-app/iconos-originales/"
cp "$NUEVO/assets/favicon.png" "$PRUEBA/web-app/iconos-originales/favicon.png"
# Lo que no se copia.
(cd "$NUEVO" && rm -rf .github .claude CHANGELOG.md README.md docs/capturas docs/arquitectura docs/revisiones web-app/iconos assets/favicon.png)
# Se quita lo anterior, menos lo propio de la prueba, y se copia lo nuevo.
(cd "$PRUEBA" && git ls-files -z -- . ':!README.md' ':!publicar-web.sh' ':!web-app/iconos' ':!web-app/iconos-originales' ':!web-app/marcar-iconos-prueba.py' ':!assets/favicon.png' | xargs -0 rm -f)
cp -a "$NUEVO/." "$PRUEBA/"
rm -rf "$NUEVO"
python3 "$PRUEBA/web-app/marcar-iconos-prueba.py"   # necesita Pillow
git status
```

Después, comprueba que se construye: `bash "AUREN FINANCE/publicar-web.sh" /tmp/salida-prueba /SANDBOX_APPS/AUREN-FINANCE`.

## Más información

- Cómo funciona la sincronización: [`docs/sincronizacion.md`](docs/sincronizacion.md).
- Seguridad: [`docs/seguridad/README.md`](docs/seguridad/README.md).
- La web app (iconos, uso sin conexión): [`web-app/README.md`](web-app/README.md).
