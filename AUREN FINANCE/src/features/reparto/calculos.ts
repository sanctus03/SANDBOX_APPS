// =============================================================================
// REPARTO DE INGRESOS · CÁLCULOS
// -----------------------------------------------------------------------------
// Funciones "puras" para trabajar con el reparto: comprobar que los porcentajes
// suman 100, pasar de porcentaje a euros y al revés, aplicar plantillas, añadir
// secciones y leer repartos guardados con el formato antiguo.
// =============================================================================

// Redondeo a céntimos.
import { redondear } from '@/compartido/formato';
// Limitar un número entre un mínimo y un máximo.
import { limitar } from '@/compartido/utilidades';
// Tipos y valores del reparto.
import {
  COLORES_BASICOS,
  COLORES_SECCION,
  REPARTO_INICIAL,
  seccionesBasicas,
  type GrupoReparto,
  type PlantillaReparto,
  type Reparto,
  type SeccionReparto,
} from './tipos';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Margen de error permitido al comprobar que la suma es 100 (por los decimales).
export const TOLERANCIA = 0.01;

// Ids de las tres secciones básicas, que siempre existen.
export const IDS_BASICOS: GrupoReparto[] = ['gasto', 'ahorro', 'inversion'];

// Suma los porcentajes de todas las secciones (redondeada a 2 decimales).
export function sumaReparto(reparto: Reparto): number {
  // Sumamos todos los porcentajes y redondeamos para evitar decimales raros.
  return redondear(reparto.reduce((suma, seccion) => suma + seccion.porcentaje, 0));
}

// Un reparto es válido si ningún porcentaje es negativo y la suma es 100.
export function esRepartoValido(reparto: Reparto): boolean {
  // Ningún porcentaje puede ser negativo.
  const sinNegativos = reparto.every((seccion) => seccion.porcentaje >= 0);
  // La suma debe ser 100 (con un margen mínimo por los decimales).
  return sinNegativos && Math.abs(sumaReparto(reparto) - 100) < TOLERANCIA;
}

// Convierte cualquier número en un porcentaje válido entre 0 y 100 (con 4 decimales como mucho).
export function normalizarPorcentaje(valor: number): number {
  // Si no es un número (por ejemplo, el campo está vacío) devolvemos 0.
  if (!Number.isFinite(valor)) return 0;
  // Lo limitamos entre 0 y 100 y lo redondeamos a 4 decimales.
  return Math.round(limitar(valor, 0, 100) * 10000) / 10000;
}

// Porcentaje que supone un importe sobre una base: (300, 2000) → 15.
export function porcentajeDesdeImporte(importe: number, base: number): number {
  // Sin base no se puede calcular: devolvemos 0.
  if (base <= 0) return 0;
  // Regla de tres y lo dejamos entre 0 y 100.
  return normalizarPorcentaje((importe / base) * 100);
}

// Suma los porcentajes de cada grupo (gasto, ahorro e inversión).
export function porcentajesPorGrupo(reparto: Reparto): Record<GrupoReparto, number> {
  // Empezamos con los tres grupos a cero.
  const totales: Record<GrupoReparto, number> = { gasto: 0, ahorro: 0, inversion: 0 };
  // Sumamos cada sección a su grupo.
  for (const seccion of reparto) totales[seccion.grupo] += seccion.porcentaje;
  // Redondeamos a 2 decimales para mostrarlos.
  return { gasto: redondear(totales.gasto), ahorro: redondear(totales.ahorro), inversion: redondear(totales.inversion) };
}

// Resultado de repartir una cantidad de dinero.
export interface ImportesReparto {
  secciones: { id: string; importe: number }[]; // Dinero de cada sección.
  gasto: number; // Total del grupo gasto.
  ahorro: number; // Total del grupo ahorro.
  inversion: number; // Total del grupo inversión.
}

// Reparte una cantidad de dinero según los porcentajes: (2000, 70/20/10) → 1400/400/200.
export function repartirImporte(base: number, reparto: Reparto): ImportesReparto {
  // Si la base es negativa (gastos fijos mayores que ingresos), no hay nada que repartir.
  const baseValida = Math.max(0, base);
  // Dinero de cada sección: base × porcentaje / 100, redondeado a céntimos.
  const secciones = reparto.map((seccion) => ({ id: seccion.id, importe: redondear((baseValida * seccion.porcentaje) / 100) }));
  // Totales por grupo, empezando a cero.
  const grupos: Record<GrupoReparto, number> = { gasto: 0, ahorro: 0, inversion: 0 };
  // Sumamos el dinero de cada sección a su grupo.
  reparto.forEach((seccion, indice) => (grupos[seccion.grupo] += secciones[indice].importe));
  // Devolvemos las secciones y los totales redondeados.
  return { secciones, gasto: redondear(grupos.gasto), ahorro: redondear(grupos.ahorro), inversion: redondear(grupos.inversion) };
}

// Dinero de la base que queda sin asignar a ninguna sección: (2000, 70/20/5) → 100.
// Si es positivo, falta por asignar; si es negativo, se ha asignado de más.
export function importeSinAsignar(base: number, reparto: Reparto): number {
  // Si la base es negativa (gastos fijos mayores que ingresos), no hay nada que repartir.
  const baseValida = Math.max(0, base);
  // Dinero ya asignado: la suma de lo que recibe cada sección (lo mismo que se ve en sus filas).
  const asignado = repartirImporte(baseValida, reparto).secciones.reduce((suma, seccion) => suma + seccion.importe, 0);
  // Lo que queda (o lo que sobra, en negativo), redondeado a céntimos.
  return redondear(baseValida - asignado);
}

// Ajusta la sección "Gasto" para que el total sea 100, respetando las demás.
// Si las demás ya pasan de 100, se recortan empezando por la última.
export function completarConGasto(reparto: Reparto): Reparto {
  // Copiamos las secciones normalizando cada porcentaje.
  const copia = reparto.map((seccion) => ({ ...seccion, porcentaje: normalizarPorcentaje(seccion.porcentaje) }));
  // Lo que suman todas las secciones menos la de gasto.
  let otras = copia.filter((s) => s.id !== 'gasto').reduce((suma, s) => suma + s.porcentaje, 0);
  // Si pasan de 100, recortamos desde la última sección hacia la primera.
  for (let i = copia.length - 1; i >= 0 && otras > 100; i -= 1) {
    // La sección de gasto no se recorta aquí.
    if (copia[i].id === 'gasto') continue;
    // Cuánto hay que quitar como mucho a esta sección.
    const quitar = Math.min(copia[i].porcentaje, otras - 100);
    // Se lo quitamos.
    copia[i] = { ...copia[i], porcentaje: normalizarPorcentaje(copia[i].porcentaje - quitar) };
    // Y lo restamos del total.
    otras -= quitar;
  }
  // La sección de gasto se queda con lo que falta para 100.
  return copia.map((s) => (s.id === 'gasto' ? { ...s, porcentaje: normalizarPorcentaje(100 - otras) } : s));
}

// Aplica una plantilla: pone sus porcentajes en las tres secciones básicas y deja a 0
// las secciones personalizadas (no se borran, por si el usuario quiere volver a usarlas).
export function aplicarPlantilla(reparto: Reparto, plantilla: PlantillaReparto): Reparto {
  // Recorremos las secciones cambiando su porcentaje.
  return reparto.map((seccion) => ({
    ...seccion, // Mantenemos el resto de datos.
    porcentaje: seccion.personalizada ? 0 : plantilla[seccion.grupo], // Básicas: la plantilla; personalizadas: 0.
  }));
}

// Crea una sección nueva (con 0 %) para añadirla al reparto.
export function crearSeccion(reparto: Reparto, id: string, nombre = t('Nueva sección'), grupo: GrupoReparto = 'ahorro'): SeccionReparto {
  // Número de secciones personalizadas que ya hay (para elegir un color distinto).
  const personalizadas = reparto.filter((s) => s.personalizada).length;
  // Devolvemos la sección.
  return {
    id, // Id único.
    nombre, // Nombre provisional.
    grupo, // Grupo (ahorro por defecto).
    porcentaje: 0, // Empieza sin porcentaje.
    color: COLORES_SECCION[personalizadas % COLORES_SECCION.length], // Color según el orden.
    personalizada: true, // La ha creado el usuario.
  };
}

// ¿Son iguales dos repartos? (mismas secciones con los mismos datos).
export function repartosIguales(a: Reparto, b: Reparto): boolean {
  // Deben tener las mismas secciones, en el mismo orden y con los mismos datos.
  return (
    a.length === b.length &&
    a.every((s, i) => {
      // Sección del otro reparto en la misma posición.
      const otra = b[i];
      // Comparamos cada dato.
      return s.id === otra.id && s.nombre === otra.nombre && s.grupo === otra.grupo && s.porcentaje === otra.porcentaje && s.color === otra.color;
    })
  );
}

// Comprueba que un valor es un número normal.
function esNumero(valor: unknown): valor is number {
  // Number.isFinite descarta texto, NaN e infinito.
  return typeof valor === 'number' && Number.isFinite(valor);
}

// Lee un reparto guardado (de una copia de seguridad o de una versión antigua de la app)
// y lo devuelve con el formato actual. Si no es válido, devuelve null.
//   - Formato antiguo: { gasto: 70, ahorro: 20, inversion: 10 }
//   - Formato actual:  [{ id: 'gasto', ... }, { id: 'ahorro', ... }, ...]
export function leerReparto(valor: unknown): Reparto | null {
  // Formato antiguo: un objeto con los tres números.
  if (typeof valor === 'object' && valor !== null && !Array.isArray(valor)) {
    // Lo tratamos como un objeto de texto → valor.
    const antiguo = valor as Record<string, unknown>;
    // Deben ser tres números.
    if (!esNumero(antiguo.gasto) || !esNumero(antiguo.ahorro) || !esNumero(antiguo.inversion)) return null;
    // Creamos las secciones básicas con esos porcentajes.
    const convertido = seccionesBasicas(antiguo.gasto, antiguo.ahorro, antiguo.inversion);
    // Solo lo aceptamos si suma 100.
    return esRepartoValido(convertido) ? convertido : null;
  }
  // Formato actual: debe ser una lista.
  if (!Array.isArray(valor)) return null;
  // Revisamos cada sección.
  const secciones: SeccionReparto[] = [];
  // Recorremos los elementos de la lista.
  for (const elemento of valor) {
    // Cada elemento debe ser un objeto.
    if (typeof elemento !== 'object' || elemento === null) return null;
    // Lo tratamos como un objeto de texto → valor.
    const s = elemento as Record<string, unknown>;
    // Grupo válido (si no, la sección no sirve).
    const grupo = IDS_BASICOS.find((g) => g === s.grupo);
    // Comprobamos los datos imprescindibles.
    if (typeof s.id !== 'string' || typeof s.nombre !== 'string' || !grupo || !esNumero(s.porcentaje)) return null;
    // ¿Es una de las tres básicas?
    const basica = IDS_BASICOS.includes(s.id as GrupoReparto);
    // Guardamos la sección limpia.
    secciones.push({
      id: s.id, // Id.
      nombre: s.nombre, // Nombre.
      grupo: basica ? (s.id as GrupoReparto) : grupo, // Las básicas siempre van en su propio grupo.
      porcentaje: normalizarPorcentaje(s.porcentaje), // Porcentaje entre 0 y 100.
      color: typeof s.color === 'string' ? s.color : basica ? COLORES_BASICOS[s.id as GrupoReparto] : COLORES_SECCION[0], // Color.
      personalizada: !basica, // Solo las no básicas son personalizadas.
    });
  }
  // Las tres secciones básicas tienen que estar.
  if (!IDS_BASICOS.every((id) => secciones.some((s) => s.id === id))) return null;
  // Y la suma tiene que ser 100.
  return esRepartoValido(secciones) ? secciones : null;
}

// Igual que leerReparto, pero si el valor no es válido devuelve el reparto inicial.
export function leerRepartoOInicial(valor: unknown): Reparto {
  // Intentamos leerlo y, si falla, usamos el de por defecto.
  return leerReparto(valor) ?? REPARTO_INICIAL;
}
