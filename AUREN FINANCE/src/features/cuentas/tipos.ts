// =============================================================================
// CUENTAS BANCARIAS · TIPOS DE DATOS
// -----------------------------------------------------------------------------
// Describe qué información guardamos de cada cuenta del usuario.
// =============================================================================

// Importamos el tipo que dice qué nombres de icono son válidos.
import type { NombreIcono } from '@/compartido/componentes/Icono';
// Traducción de los textos de la pantalla al idioma elegido.
import { t } from '@/compartido/idioma/traducir';

// Clases de cuenta que puede tener el usuario.
export type TipoCuenta = 'corriente' | 'ahorro' | 'inversion' | 'efectivo' | 'otra';

// Cada cuánto paga el banco los intereses de una cuenta remunerada.
export type FrecuenciaIntereses = 'diaria' | 'mensual' | 'trimestral' | 'semestral' | 'anual';

// Opciones de frecuencia: texto para el usuario y cuántos abonos hay en un año.
export const FRECUENCIAS_INTERESES: { valor: FrecuenciaIntereses; etiqueta: string; texto: string; abonosAlAnio: number }[] = [
  { valor: 'diaria', get etiqueta() { return t('Cada día'); }, get texto() { return t('cada día'); }, abonosAlAnio: 365 }, // Como Revolut o Trade Republic.
  { valor: 'mensual', get etiqueta() { return t('Cada mes'); }, get texto() { return t('cada mes'); }, abonosAlAnio: 12 }, // Al final de cada mes.
  { valor: 'trimestral', get etiqueta() { return t('Cada 3 meses'); }, get texto() { return t('cada 3 meses'); }, abonosAlAnio: 4 }, // Marzo, junio, septiembre y diciembre.
  { valor: 'semestral', get etiqueta() { return t('Cada 6 meses'); }, get texto() { return t('cada 6 meses'); }, abonosAlAnio: 2 }, // Junio y diciembre.
  { valor: 'anual', get etiqueta() { return t('Cada año'); }, get texto() { return t('una vez al año'); }, abonosAlAnio: 1 }, // Diciembre.
];

// Información de una frecuencia (si no se indica, cada día).
export function infoFrecuencia(frecuencia: FrecuenciaIntereses | undefined) {
  // Buscamos la frecuencia; la primera (cada día) es la de por defecto.
  return FRECUENCIAS_INTERESES.find((f) => f.valor === frecuencia) ?? FRECUENCIAS_INTERESES[0];
}

// Información de una cuenta bancaria (o de dinero en efectivo).
export interface Cuenta {
  id: string; // Identificador único e interno de la cuenta.
  nombre: string; // Nombre que le da el usuario, por ejemplo "Cuenta nómina".
  banco: string; // Entidad, por ejemplo "BBVA" (puede quedar vacío).
  iban?: string; // IBAN sin espacios (opcional): reconoce la cuenta y los traspasos entre tus cuentas al importar extractos.
  tipo: TipoCuenta; // Clase de cuenta (corriente, ahorro...).
  saldo: number; // Dinero que hay ahora mismo en la cuenta.
  color: string; // Color con el que se dibuja la cuenta en las listas.

  // ----- Cuenta remunerada (opcional) -----
  // Las cuentas que dan intereses cada día (como la cuenta remunerada de Revolut).
  tae?: number | null; // TAE anual en % (por ejemplo 2.27). null o ausente = no da intereses.
  interesesHasta?: string | null; // Último día (AAAA-MM-DD) cuyos intereses ya se han sumado al saldo.
  restoIntereses?: number; // Intereses ganados que aún no se han sumado al saldo (fracciones de céntimo o, si se abonan cada cierto tiempo, lo acumulado hasta el próximo abono).
  abonoIntereses?: FrecuenciaIntereses; // Cada cuánto paga el banco los intereses (si no se indica, cada día).

  // ----- Previsión (opcional) -----
  // Solo se usan para calcular la previsión a 3, 6 y 12 meses; no cambian el saldo.
  rentabilidadEsperada?: number | null; // Cuentas de inversión: lo que se espera que crezca al año, en %.
  aportacionMensual?: number | null; // Dinero que se añade a la cuenta cada mes.

  // ----- Impuestos (opcional) -----
  // Si es true, la previsión descuenta el IRPF que habría que pagar por lo ganado
  // (intereses o rentabilidad), según los tramos del ahorro de España.
  irpf?: boolean;

  // ----- Extractos importados (opcional) -----
  // Se rellenan solos al importar el PDF del extracto del banco.
  numeroExtracto?: string; // Últimas 4 cifras del número de cuenta (IBAN) del extracto: así se reconoce la cuenta la próxima vez.
  extractoHasta?: string; // Último día (AAAA-MM-DD) del extracto más reciente importado.
}

// Información para mostrar cada tipo de cuenta en pantalla: su nombre, su icono y
// el color con el que aparece en el gráfico de patrimonio.
export const TIPOS_CUENTA: { valor: TipoCuenta; etiqueta: string; icono: NombreIcono; color: string }[] = [
  { valor: 'corriente', get etiqueta() { return t('Corriente'); }, icono: 'card', color: '#0E7C66' }, // Cuenta del día a día.
  { valor: 'ahorro', get etiqueta() { return t('Ahorro'); }, icono: 'wallet', color: '#2563EB' }, // Cuenta de ahorro.
  { valor: 'inversion', get etiqueta() { return t('Inversión'); }, icono: 'trending-up', color: '#7C3AED' }, // Bróker, fondos...
  { valor: 'efectivo', get etiqueta() { return t('Efectivo'); }, icono: 'cash', color: '#CA8A04' }, // Dinero en mano.
  { valor: 'otra', get etiqueta() { return t('Otra'); }, icono: 'ellipsis-horizontal-circle', color: '#6B7280' }, // Cualquier otra.
];

// Colores que el usuario puede elegir para identificar sus cuentas: doce colores,
// cada uno en tres tonos (claro, medio y oscuro). "marca" es el color de la marca
// de "elegido" que se dibuja encima (oscura sobre los claros para que se vea).
export const TONOS_CUENTA: { tono: string; marca: string; colores: { nombre: string; color: string }[] }[] = [
  {
    get tono() { return t('Claros'); }, // Tonos claros.
    marca: '#1F2937', // Marca oscura.
    colores: [
      { get nombre() { return t('Rojo claro'); }, color: '#F87171' },
      { get nombre() { return t('Naranja claro'); }, color: '#FB923C' },
      { get nombre() { return t('Ámbar claro'); }, color: '#FBBF24' },
      { get nombre() { return t('Lima claro'); }, color: '#A3E635' },
      { get nombre() { return t('Verde claro'); }, color: '#4ADE80' },
      { get nombre() { return t('Verde azulado claro'); }, color: '#2DD4BF' },
      { get nombre() { return t('Turquesa claro'); }, color: '#22D3EE' },
      { get nombre() { return t('Azul claro'); }, color: '#60A5FA' },
      { get nombre() { return t('Índigo claro'); }, color: '#818CF8' },
      { get nombre() { return t('Morado claro'); }, color: '#A78BFA' },
      { get nombre() { return t('Rosa claro'); }, color: '#F472B6' },
      { get nombre() { return t('Gris claro'); }, color: '#9CA3AF' },
    ],
  },
  {
    get tono() { return t('Medios'); }, // Tonos medios (incluyen los colores de siempre).
    marca: '#FFFFFF', // Marca blanca.
    colores: [
      { get nombre() { return t('Rojo'); }, color: '#DC2626' },
      { get nombre() { return t('Naranja'); }, color: '#EA580C' },
      { get nombre() { return t('Mostaza'); }, color: '#CA8A04' },
      { get nombre() { return t('Lima'); }, color: '#65A30D' },
      { get nombre() { return t('Verde'); }, color: '#16A34A' },
      { get nombre() { return t('Verde azulado'); }, color: '#0E7C66' },
      { get nombre() { return t('Turquesa'); }, color: '#0891B2' },
      { get nombre() { return t('Azul'); }, color: '#2563EB' },
      { get nombre() { return t('Índigo'); }, color: '#4F46E5' },
      { get nombre() { return t('Morado'); }, color: '#7C3AED' },
      { get nombre() { return t('Rosa'); }, color: '#DB2777' },
      { get nombre() { return t('Gris'); }, color: '#4B5563' },
    ],
  },
  {
    get tono() { return t('Oscuros'); }, // Tonos oscuros.
    marca: '#FFFFFF', // Marca blanca.
    colores: [
      { get nombre() { return t('Rojo oscuro'); }, color: '#991B1B' },
      { get nombre() { return t('Naranja oscuro'); }, color: '#9A3412' },
      { get nombre() { return t('Mostaza oscuro'); }, color: '#854D0E' },
      { get nombre() { return t('Lima oscuro'); }, color: '#3F6212' },
      { get nombre() { return t('Verde oscuro'); }, color: '#166534' },
      { get nombre() { return t('Verde azulado oscuro'); }, color: '#115E59' },
      { get nombre() { return t('Turquesa oscuro'); }, color: '#155E75' },
      { get nombre() { return t('Azul oscuro'); }, color: '#1E40AF' },
      { get nombre() { return t('Índigo oscuro'); }, color: '#3730A3' },
      { get nombre() { return t('Morado oscuro'); }, color: '#5B21B6' },
      { get nombre() { return t('Rosa oscuro'); }, color: '#9D174D' },
      { get nombre() { return t('Gris oscuro'); }, color: '#334155' },
    ],
  },
];

// Colores que se proponen a las cuentas nuevas (uno distinto para cada una): los de
// siempre primero y después el resto de tonos medios.
export const COLORES_CUENTA = [
  '#0E7C66', // Verde azulado.
  '#2563EB', // Azul.
  '#7C3AED', // Morado.
  '#DB2777', // Rosa.
  '#EA580C', // Naranja.
  '#CA8A04', // Mostaza.
  '#0891B2', // Turquesa.
  '#4B5563', // Gris.
  '#DC2626', // Rojo.
  '#65A30D', // Lima.
  '#16A34A', // Verde.
  '#4F46E5', // Índigo.
];

// Busca la información visual de un tipo de cuenta (si no existe, devuelve "Otra").
export function infoTipoCuenta(tipo: TipoCuenta) {
  // find recorre la lista y devuelve el primer elemento cuyo valor coincide.
  return TIPOS_CUENTA.find((t) => t.valor === tipo) ?? TIPOS_CUENTA[TIPOS_CUENTA.length - 1];
}
