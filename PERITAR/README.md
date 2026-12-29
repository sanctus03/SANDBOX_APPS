# PERITAR SANDBOX

**Versión de pruebas** de PERITAR, para probar la sincronización por internet entre la web y el programa de Windows sin tocar la app real (que vive en el repositorio PERITACIONES). Lleva una franja morada «SANDBOX · pruebas».

**Pruébala:** <https://sanctus03.github.io/SANDBOX_APPS/PERITAR/> · Cómo se usa y cómo sincroniza: [SANDBOX.md](SANDBOX.md).

PERITAR lleva los **coches pendientes de cerrar**, agrupados por taller. Sustituye a la hoja de cálculo «COCHES PARA CERRAR» con las mismas funciones, en una interfaz escueta y rápida que funciona en el ordenador y en el móvil.

## Qué hace

- **Coches** y **Por taller**: «Coches» es una única tabla con todos los coches abiertos (siniestro, taller y teléfono, modelo, matrícula, taxi, entrada, cita, aviso, observaciones). Pulsa el título de una columna para ordenar (▲/▼); por defecto, por taller. «Por taller»: una banda por taller (A–Z) con sus coches por fecha de entrada, orden fijo (se puede ocultar los talleres sin coches). Total de coches arriba.
- **Avisos** de 1 semana, 14 días y 1 mes desde la fecha de la cita (si se entiende) o, si no, desde la entrada. La pantalla **Avisos** reúne los coches que han llegado a 1 semana («+1 mes», «+14 días» y «+1 semana», separados por número de días, los más antiguos primero). No hay recordatorios de citas.
- Apuntar, editar y cerrar coches (con «Deshacer»); crear, editar y borrar talleres.
- Buscador, copia de seguridad (guardar/recuperar) y exportar a CSV para Excel.
- **Importar** talleres y coches desde un archivo Excel (.xlsx y .xls), LibreOffice (.ods), CSV o PDF, también el listado de encargos de la aseguradora (Datos → Importar), añadiéndolos a los datos o sustituyéndolos.

## Tus datos

Se guardan en el dispositivo, aparte de los de la app real. Si entras en una cuenta en **Datos → Internet** (solo correo y contraseña), se sincronizan además por internet (ver [SANDBOX.md](SANDBOX.md)); los archivos de los documentos también, en privado. También se pueden pasar con **Datos → Guardar copia de seguridad** y **Recuperar copia**.

## Instalarla en el iPhone

Abre la dirección en Safari, pulsa **Compartir → Añadir a pantalla de inicio**.

## Programa para Windows

Instalador y `.exe` portable «PERITAR SANDBOX» con la app dentro, que se instala aparte del real: ver [escritorio/README.md](escritorio/README.md).

## Para desarrolladores

Desde la carpeta `PERITAR/`:

```bash
npm install
npm run web          # abrir en el navegador
npm test             # pruebas
npm run typecheck    # tipos
npm run lint         # estilo
npm run web:exportar # generar la web app en dist/
```

Reglas del proyecto en [AGENTS.md](AGENTS.md) y reparto de modelos de Claude Code en [CLAUDE.md](CLAUDE.md). Versiones en [CHANGELOG.md](CHANGELOG.md).
