// =============================================================================
// TICKETS ADJUNTOS · ELEGIR Y REDUCIR LA FOTO (VERSIÓN WEB)
// -----------------------------------------------------------------------------
// Abre el selector del sistema (en el iPhone deja hacer una foto o elegirla de
// la fototeca) y reduce la imagen ANTES de guardarla:
//   - Como mucho 1600 píxeles por el lado largo (se sigue leyendo bien un
//     ticket) y en JPEG con calidad 0,72. Si aun así pasa de 450 KB, se vuelve
//     a reducir (1280 píxeles, calidad 0,6).
//   - Al redibujarla en un lienzo se pierden los datos ocultos de la foto
//     (EXIF: la ubicación GPS, el modelo del móvil...). Así la foto guardada
//     solo contiene la imagen.
// Todo pasa en el propio dispositivo: la foto no se envía a ningún sitio.
// La versión para iOS y Android nativos está en imagen.ts.
// =============================================================================

// Traducción de los mensajes.
import { t } from '@/compartido/idioma/traducir';
// Comprobación de que el resultado es un JPEG.
import { esJpeg } from './almacenTickets';

// Tamaño máximo del archivo elegido (30 MB): una foto normal del móvil ocupa mucho menos.
// Píxeles máximos de la foto original (100 megapíxeles: más que cualquier cámara de móvil en su modo normal).
// Una imagen enorme en píxeles puede pesar poco y ocupar gigas al dibujarla (pentest 1.7).
const PIXELES_MAXIMOS_ORIGINAL = 100_000_000;
const TAMANO_MAXIMO_ORIGINAL = 30_000_000;
// Intentos de reducción: lado largo máximo y calidad JPEG.
const INTENTOS = [
  { lado: 1600, calidad: 0.72 }, // Primero, buena calidad.
  { lado: 1280, calidad: 0.6 }, // Si pesa demasiado, algo más pequeña.
  { lado: 1024, calidad: 0.5 }, // Último recurso.
];
// Peso al que se quiere llegar (450 KB).
const PESO_OBJETIVO = 450_000;

// Muestra el selector de fotos del sistema y devuelve el archivo elegido (o null si se cancela).
export function elegirFoto(): Promise<File | null> {
  // Promesa que se resuelve cuando el usuario elige o cancela.
  return new Promise((resolver) => {
    // Campo de archivo invisible.
    const entrada = document.createElement('input');
    // Tipo archivo.
    entrada.type = 'file';
    // Solo imágenes (el iPhone ofrece la cámara y la fototeca; las fotos HEIC llegan ya en JPEG).
    entrada.accept = 'image/*';
    // Al elegir una foto, la devolvemos.
    entrada.addEventListener('change', () => resolver(entrada.files?.[0] ?? null));
    // Si se cierra sin elegir, null.
    entrada.addEventListener('cancel', () => resolver(null));
    // Abrimos el selector.
    entrada.click();
  });
}

// Carga un archivo de imagen en un elemento <img> (el navegador ya la gira según la foto).
function cargarImagen(archivo: File): Promise<HTMLImageElement> {
  // Promesa que se resuelve cuando la imagen está lista.
  return new Promise((resolver, rechazar) => {
    // Dirección temporal que apunta al archivo en memoria.
    const direccion = URL.createObjectURL(archivo);
    // Elemento imagen.
    const imagen = new Image();
    // Al cargar: liberamos la dirección y devolvemos la imagen.
    imagen.onload = () => {
      // Liberamos la memoria de la dirección.
      URL.revokeObjectURL(direccion);
      // Imagen lista.
      resolver(imagen);
    };
    // Si no se puede leer (no es una imagen o está dañada), error.
    imagen.onerror = () => {
      // Liberamos la memoria de la dirección.
      URL.revokeObjectURL(direccion);
      // Error para el usuario.
      rechazar(new Error(t('No se ha podido leer la foto. Prueba con otra.')));
    };
    // Empezamos a cargarla.
    imagen.src = direccion;
  });
}

// Dibuja la imagen reducida en un lienzo y la guarda como JPEG.
function aJpeg(imagen: HTMLImageElement, ladoMaximo: number, calidad: number): Promise<Blob> {
  // Escala para que el lado largo no pase del máximo (nunca se agranda).
  const escala = Math.min(1, ladoMaximo / Math.max(imagen.naturalWidth, imagen.naturalHeight));
  // Ancho y alto finales (al menos 1 píxel).
  const ancho = Math.max(1, Math.round(imagen.naturalWidth * escala));
  // Alto final.
  const alto = Math.max(1, Math.round(imagen.naturalHeight * escala));
  // Lienzo del tamaño final.
  const lienzo = document.createElement('canvas');
  // Ancho.
  lienzo.width = ancho;
  // Alto.
  lienzo.height = alto;
  // Contexto de dibujo.
  const contexto = lienzo.getContext('2d');
  // Sin contexto no se puede dibujar.
  if (!contexto) return Promise.reject(new Error(t('No se ha podido preparar la foto.')));
  // Fondo blanco (por si la imagen tiene partes transparentes).
  contexto.fillStyle = '#FFFFFF';
  // Rellenamos todo el lienzo.
  contexto.fillRect(0, 0, ancho, alto);
  // Dibujamos la foto reducida (con buen suavizado).
  contexto.imageSmoothingQuality = 'high';
  // Dibujo.
  contexto.drawImage(imagen, 0, 0, ancho, alto);
  // Convertimos el lienzo en un JPEG.
  return new Promise((resolver, rechazar) => {
    // toBlob crea el archivo en segundo plano.
    lienzo.toBlob((blob) => (blob ? resolver(blob) : rechazar(new Error(t('No se ha podido preparar la foto.')))), 'image/jpeg', calidad);
  });
}

// Reduce una foto elegida y devuelve sus bytes JPEG listos para cifrar.
export async function reducirFoto(archivo: File): Promise<Uint8Array> {
  // Solo imágenes.
  if (!archivo.type.startsWith('image/')) throw new Error(t('El archivo elegido no es una foto.'));
  // Nada desmesurado.
  if (archivo.size > TAMANO_MAXIMO_ORIGINAL) throw new Error(t('La foto es demasiado grande.'));
  // Cargamos la imagen.
  const imagen = await cargarImagen(archivo);
  // Si tiene demasiados píxeles, no la dibujamos (podría colgar el móvil).
  if (imagen.naturalWidth * imagen.naturalHeight > PIXELES_MAXIMOS_ORIGINAL) throw new Error(t('La foto es demasiado grande.'));
  // Último resultado.
  let bytes = new Uint8Array();
  // Probamos cada intento hasta que pese poco.
  for (const intento of INTENTOS) {
    // JPEG reducido.
    const blob = await aJpeg(imagen, intento.lado, intento.calidad);
    // Sus bytes.
    bytes = new Uint8Array(await blob.arrayBuffer());
    // Si ya pesa poco, paramos.
    if (bytes.length <= PESO_OBJETIVO) break;
  }
  // Comprobamos que el resultado es un JPEG de verdad.
  if (!esJpeg(bytes)) throw new Error(t('No se ha podido preparar la foto.'));
  // Devolvemos los bytes.
  return bytes;
}

// Crea una dirección temporal para ver una foto en pantalla (hay que liberarla después con liberarVista).
export function crearVista(bytes: Uint8Array): string {
  // Archivo en memoria con tipo JPEG (copiamos los bytes en un ArrayBuffer propio).
  const blob = new Blob([bytes.slice().buffer as ArrayBuffer], { type: 'image/jpeg' });
  // Dirección "blob:" que solo existe en esta pestaña.
  return URL.createObjectURL(blob);
}

// Libera la memoria de una dirección temporal.
export function liberarVista(direccion: string): void {
  // La quitamos.
  URL.revokeObjectURL(direccion);
}
