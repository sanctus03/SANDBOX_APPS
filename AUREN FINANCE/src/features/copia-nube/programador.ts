// =============================================================================
// COPIA EN LA NUBE · CUÁNDO SE SUBE LA COPIA
// -----------------------------------------------------------------------------
// No se sube una copia por cada toque: se espera unos segundos desde el último
// cambio (si apuntas tres gastos seguidos, se sube una sola vez al final).
// Además:
//   - Nunca hay dos subidas a la vez: si llega un cambio mientras se sube, se
//     programa otra subida para cuando termine.
//   - "yaMismo" sube sin esperar (por ejemplo, al salir de la app, porque en
//     el iPhone una web app no puede seguir trabajando en segundo plano).
//   - Si la subida falla, se avisa (alFallar) y se vuelve a intentar con el
//     siguiente cambio o la próxima vez que abras la app.
// Es lógica pura: el reloj (temporizador) se puede sustituir en las pruebas.
// =============================================================================

// Temporizador: poner un aviso dentro de X milisegundos y quitarlo.
export interface Temporizador {
  poner(funcion: () => void, milisegundos: number): unknown; // Programa la función y devuelve su identificador.
  quitar(identificador: unknown): void; // Cancela una función programada.
}

// Temporizador real del navegador.
const TEMPORIZADOR_REAL: Temporizador = {
  poner: (funcion, milisegundos) => setTimeout(funcion, milisegundos), // setTimeout normal.
  quitar: (identificador) => clearTimeout(identificador as ReturnType<typeof setTimeout>), // clearTimeout normal.
};

// Opciones del programador.
export interface OpcionesProgramador {
  espera: number; // Milisegundos que se esperan desde el último cambio.
  subir: () => Promise<void>; // La subida en sí.
  alFallar?: (error: unknown) => void; // Qué hacer si la subida falla (mostrar un aviso, por ejemplo).
  temporizador?: Temporizador; // Reloj (el real si no se indica).
}

// Lo que se puede hacer con el programador.
export interface ProgramadorCopias {
  avisarCambio(): void; // Algo ha cambiado: subir dentro de "espera" milisegundos.
  yaMismo(): Promise<void>; // Subir ahora mismo si hay algo pendiente.
  cancelar(): void; // Olvidar lo pendiente (por ejemplo, al desconectar la nube).
}

// Crea un programador de subidas.
export function crearProgramador(opciones: OpcionesProgramador): ProgramadorCopias {
  // Reloj a usar.
  const reloj = opciones.temporizador ?? TEMPORIZADOR_REAL;
  // Identificador de la subida programada (null si no hay ninguna).
  let programada: unknown = null;
  // ¿Hay cambios sin subir?
  let hayCambios = false;
  // Subida en curso (null si no hay ninguna).
  let enCurso: Promise<void> | null = null;

  // Quita la subida programada, si la hay.
  function quitarProgramada(): void {
    // Solo si hay una.
    if (programada !== null) reloj.quitar(programada);
    // Ya no hay ninguna.
    programada = null;
  }

  // Sube ahora si hay cambios y no hay otra subida en marcha.
  async function ejecutar(): Promise<void> {
    // Ya no queda nada programado.
    quitarProgramada();
    // Si ya se está subiendo, esperamos a que termine (al acabar, mirará si hay cambios nuevos).
    if (enCurso) return enCurso;
    // Si no hay nada que subir, terminamos.
    if (!hayCambios) return;
    // Marcamos los cambios como "en camino" (lo que cambie a partir de aquí irá en la siguiente subida).
    hayCambios = false;
    // ¿Ha fallado esta subida?
    let fallo = false;
    // Lanzamos la subida.
    enCurso = (async () => {
      // Intentamos subir.
      try {
        // La subida en sí.
        await opciones.subir();
      } catch (error) {
        // Si falla, los cambios siguen pendientes...
        hayCambios = true;
        // ...lo apuntamos...
        fallo = true;
        // ...y avisamos.
        opciones.alFallar?.(error);
      }
    })();
    // Esperamos a que termine.
    await enCurso;
    // Ya no hay subida en curso.
    enCurso = null;
    // Si llegaron cambios mientras se subía, programamos otra subida. Tras un fallo NO se
    // reintenta sola (sin conexión sería un bucle): espera al siguiente cambio o a "yaMismo".
    if (hayCambios && !fallo && programada === null) programada = reloj.poner(() => void ejecutar(), opciones.espera);
  }

  // Devolvemos las operaciones.
  return {
    // Algo ha cambiado.
    avisarCambio() {
      // Hay cambios pendientes.
      hayCambios = true;
      // Reiniciamos la cuenta atrás (se sube "espera" ms después del ÚLTIMO cambio).
      quitarProgramada();
      // Programamos la subida.
      programada = reloj.poner(() => void ejecutar(), opciones.espera);
    },
    // Subir ya.
    yaMismo: ejecutar,
    // Olvidar lo pendiente.
    cancelar() {
      // Quitamos la subida programada.
      quitarProgramada();
      // Y los cambios pendientes.
      hayCambios = false;
    },
  };
}
