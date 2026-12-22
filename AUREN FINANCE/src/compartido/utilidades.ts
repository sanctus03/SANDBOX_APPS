// =============================================================================
// UTILIDADES GENERALES
// -----------------------------------------------------------------------------
// Pequeñas funciones de ayuda que usan varias partes de la app.
// =============================================================================

// Importamos Alert (ventanas de aviso en el móvil) y Platform (para saber si es web).
import { Alert, Platform } from 'react-native';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Crea un identificador único para cada cuenta, movimiento, etc.
// Si el dispositivo lo permite, es un UUID aleatorio de verdad (imposible de adivinar):
// así, el día que los datos se sincronicen con un servidor, nadie podrá probar
// identificadores "parecidos" para colarse en los datos de otra persona.
export function crearId(): string {
  // Generador criptográfico del dispositivo (existe en todos los navegadores modernos).
  const aleatorio = globalThis.crypto as Crypto | undefined;
  // UUID aleatorio, por ejemplo "3b241101-e2bb-4255-8caf-4136c566a962".
  if (typeof aleatorio?.randomUUID === 'function') return aleatorio.randomUUID();
  // Sin él (muy raro): la hora actual y un número al azar, ambos en base 36 (letras y números).
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

// Limita un número entre un mínimo y un máximo: (150, 0, 100) → 100.
export function limitar(valor: number, minimo: number, maximo: number): number {
  // Math.max sube el valor hasta el mínimo y Math.min lo baja hasta el máximo.
  return Math.min(Math.max(valor, minimo), maximo);
}

// Pregunta al usuario si quiere continuar (por ejemplo, antes de borrar algo).
// Devuelve una promesa que se resuelve con true si acepta y false si cancela.
export function confirmar(titulo: string, mensaje: string, textoAceptar = t('Eliminar')): Promise<boolean> {
  // En la versión web usamos la ventana de confirmación del navegador.
  if (Platform.OS === 'web') {
    // globalThis.confirm muestra la ventana nativa del navegador con Aceptar/Cancelar.
    return Promise.resolve(globalThis.confirm(`${titulo}\n\n${mensaje}`));
  }
  // En iOS y Android mostramos una alerta del sistema con dos botones.
  return new Promise((resolver) => {
    // Alert.alert recibe título, mensaje, botones y opciones.
    Alert.alert(
      titulo, // Título de la ventana.
      mensaje, // Texto explicativo.
      [
        // Botón para cancelar: resuelve la promesa con false.
        { text: t('Cancelar'), style: 'cancel', onPress: () => resolver(false) },
        // Botón para aceptar (en rojo): resuelve la promesa con true.
        { text: textoAceptar, style: 'destructive', onPress: () => resolver(true) },
      ],
      // Si el usuario cierra la ventana tocando fuera (Android), lo tomamos como cancelar.
      { cancelable: true, onDismiss: () => resolver(false) },
    );
  });
}

// Mezcla dos colores '#RRGGBB': t = 0 da el primero, t = 1 el segundo y 0,5 el punto medio.
export function mezclarColores(desde: string, hasta: string, t: number): string {
  // Proporción entre 0 y 1.
  const p = limitar(t, 0, 1);
  // Lee el componente (rojo, verde o azul) que empieza en la posición indicada.
  const leer = (color: string, posicion: number) => parseInt(color.slice(posicion, posicion + 2), 16);
  // Mezcla cada componente y lo pasa a dos cifras hexadecimales.
  const mezcla = [1, 3, 5].map((posicion) =>
    Math.round(leer(desde, posicion) + (leer(hasta, posicion) - leer(desde, posicion)) * p)
      .toString(16)
      .padStart(2, '0'),
  );
  // Color resultante.
  return `#${mezcla.join('')}`;
}
