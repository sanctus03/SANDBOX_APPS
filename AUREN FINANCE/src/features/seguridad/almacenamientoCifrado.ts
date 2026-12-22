// =============================================================================
// ALMACENAMIENTO CIFRADO DE LOS DATOS
// -----------------------------------------------------------------------------
// El almacén de datos (src/datos/almacen.ts) guarda todo automáticamente cada
// vez que algo cambia. Este archivo es el "cajón" donde lo guarda en la web:
//
//   - LEER: espera a que la app esté desbloqueada, descifra los datos y los
//     entrega. Si encuentra datos de la versión 1.5 o anterior (sin cifrar),
//     los cifra, comprueba que se pueden leer y entonces borra la copia sin
//     cifrar.
//   - GUARDAR: no guarda a cada pulsación. Espera un instante (0,4 s) y guarda
//     solo el último estado. Así la app va más fluida con muchos movimientos.
//     Al salir de la app (pasar a segundo plano) se guarda al momento.
//   - Nunca guarda nada antes de haber leído bien los datos: así un fallo al
//     leer no puede acabar sobrescribiendo tus datos con una app vacía.
// =============================================================================

// Tipo del "cajón" que espera el almacén de datos (zustand).
import type { StateStorage } from 'zustand/middleware';

// Bóveda: llave, cola y datos cifrados.
import {
  alDesbloquear,
  enCola,
  esperarLlave,
  guardarDatos,
  leerDatos,
  llaveActual,
  registrarDescarte,
  registrarVaciado,
} from './boveda';

// De dónde se leen (y borran) los datos antiguos sin cifrar.
export interface FuenteDatosAntiguos {
  leer: () => string | null; // Texto guardado sin cifrar (o null).
  borrar: () => void; // Borra la copia sin cifrar.
}

// Opciones del almacenamiento.
interface Opciones {
  antiguos: FuenteDatosAntiguos; // Datos antiguos sin cifrar.
  esperaMs?: number; // Milisegundos que se espera antes de guardar (400 por defecto).
}

// Almacenamiento cifrado con una función extra para guardar ya lo pendiente.
export type AlmacenamientoCifrado = StateStorage & { vaciar: () => Promise<void> };

// Crea el almacenamiento cifrado.
export function crearAlmacenamientoCifrado({ antiguos, esperaMs = 400 }: Opciones): AlmacenamientoCifrado {
  // ¿Se han leído ya bien los datos? Hasta entonces no se guarda nada.
  let leido = false;
  // Último estado pendiente de guardar (null = nada pendiente).
  let pendiente: string | null = null;
  // Temporizador del guardado diferido.
  let temporizador: ReturnType<typeof setTimeout> | null = null;

  // Para el temporizador si está en marcha.
  function pararTemporizador() {
    // Si hay temporizador, lo cancelamos.
    if (temporizador) clearTimeout(temporizador);
    // Ya no hay temporizador.
    temporizador = null;
  }

  // Guarda ya lo pendiente (si la app está bloqueada, se guardará al desbloquear).
  async function vaciar(): Promise<void> {
    // Paramos el temporizador: guardamos ahora.
    pararTemporizador();
    // Si no hay nada pendiente, terminamos.
    if (pendiente === null) return;
    // Tomamos el texto pendiente.
    const texto = pendiente;
    // Ya no está pendiente (si llega otro cambio mientras guardamos, quedará pendiente él).
    pendiente = null;
    // Guardamos por la cola, con la llave que haya en ese momento (puede haber cambiado de código).
    await enCola(async () => {
      // Llave actual.
      const llave = llaveActual();
      // Si la app está bloqueada, lo dejamos pendiente para cuando se desbloquee.
      if (!llave) {
        // Solo si no ha llegado un cambio más nuevo.
        if (pendiente === null) pendiente = texto;
        // Terminamos sin guardar.
        return;
      }
      // Intentamos guardar.
      try {
        // Ciframos y guardamos.
        await guardarDatos(llave, texto);
      } catch (error) {
        // Si falla, lo dejamos pendiente para el siguiente intento (si no hay otro más nuevo).
        if (pendiente === null) pendiente = texto;
        // Avisamos del error.
        throw error;
      }
    });
  }

  // La bóveda puede pedirnos guardar ya (antes de bloquear) o tirar lo pendiente (al borrarlo todo).
  registrarVaciado(vaciar);
  // Tirar lo pendiente sin guardar.
  registrarDescarte(() => {
    // Paramos el temporizador.
    pararTemporizador();
    // Nada pendiente.
    pendiente = null;
  });
  // Al desbloquear, guardamos lo que hubiera quedado pendiente.
  alDesbloquear(() => {
    // Guardamos sin esperar (los errores se reintentan en el siguiente cambio).
    vaciar().catch(() => undefined);
  });

  // Devolvemos el almacenamiento.
  return {
    // Lee los datos (espera a que la app se desbloquee).
    getItem: async () => {
      // Esperamos a tener la llave.
      await esperarLlave();
      // Leemos por la cola para no cruzarnos con otra escritura.
      return enCola(async () => {
        // Llave actual (la de después de desbloquear).
        const llave = llaveActual() ?? (await esperarLlave());
        // Datos cifrados (si no se pueden descifrar, lanza un error y "leido" sigue en false).
        const texto = await leerDatos(llave);
        // Si hay datos cifrados, los devolvemos.
        if (texto !== null) {
          // Ya se pueden guardar cambios.
          leido = true;
          // Datos.
          return texto;
        }
        // Si no, miramos si hay datos antiguos sin cifrar (versión 1.5 o anterior).
        const antiguo = antiguos.leer();
        // Si los hay, los pasamos al cifrado.
        if (antiguo !== null) {
          // Los ciframos y guardamos.
          await guardarDatos(llave, antiguo);
          // Comprobamos que se leen bien desde lo cifrado.
          const comprobado = await leerDatos(llave);
          // Solo si coinciden borramos la copia sin cifrar (si no, se reintentará la próxima vez).
          if (comprobado === antiguo) antiguos.borrar();
          // Ya se pueden guardar cambios.
          leido = true;
          // Devolvemos los datos antiguos (la app los adapta si hace falta).
          return antiguo;
        }
        // No hay datos: app nueva. Ya se pueden guardar cambios.
        leido = true;
        // Nada.
        return null;
      });
    },

    // Apunta el nuevo estado para guardarlo en un instante.
    setItem: (_nombre, valor) => {
      // Si aún no se han leído bien los datos, no guardamos nada (protege los datos existentes).
      if (!leido) return;
      // Nos quedamos con el último estado.
      pendiente = valor;
      // Reiniciamos la espera.
      pararTemporizador();
      // Guardamos cuando pase el tiempo sin más cambios.
      temporizador = setTimeout(() => {
        // Guardamos (los errores se reintentan en el siguiente cambio).
        vaciar().catch(() => undefined);
      }, esperaMs);
    },

    // Borrar los datos guardados: no se usa (borrar todo deja la app vacía y se guarda cifrada).
    removeItem: () => {
      // Tiramos lo pendiente.
      pendiente = null;
    },

    // Guardar ya lo pendiente.
    vaciar,
  };
}
