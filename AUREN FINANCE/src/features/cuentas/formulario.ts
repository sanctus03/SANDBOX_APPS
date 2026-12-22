// =============================================================================
// FORMULARIO DE CUENTA · REGLAS
// -----------------------------------------------------------------------------
// Convierte lo que se escribe en el formulario de cuenta en una Cuenta lista
// para guardar, con sus errores. Aquí viven las reglas (antes estaban dentro
// de la pantalla y no se podían probar):
//   - Qué campos usa cada tipo de cuenta (TAE, rentabilidad, aportación, IRPF).
//   - Qué se escribe bien y qué no (nombre, IBAN, saldo, porcentajes).
//   - Desde cuándo cuentan los intereses: si la cuenta se acaba de hacer
//     remunerada empiezan hoy; si ya lo era, se conserva lo que llevaba (así
//     nunca se cuentan dos veces ni se pierden). Es la otra mitad de
//     calcularIntereses (intereses.ts).
// La pantalla (FormularioCuenta.tsx) solo guarda lo escrito y lo dibuja.
// =============================================================================

// Sumar días a una fecha.
import { sumarDias } from '@/compartido/fechas';
// Convertir un importe escrito en número.
import { parsearImporte } from '@/compartido/formato';
// Traducción de los mensajes de error al idioma elegido.
import { t } from '@/compartido/idioma/traducir';
// IBAN: limpiar y comprobar.
import { esIbanValido, normalizarIban } from './iban';
// Saber si una cuenta ya era remunerada.
import { esRemunerada } from './intereses';
// Tipos de las cuentas.
import type { Cuenta, FrecuenciaIntereses, TipoCuenta } from './tipos';

// Lo que hay escrito en el formulario (los números, como texto tal cual se escriben).
export interface CamposCuenta {
  nombre: string; // Nombre.
  banco: string; // Banco.
  iban: string; // IBAN (con o sin espacios; vacío = sin IBAN).
  tipo: TipoCuenta; // Tipo de cuenta.
  saldo: string; // Saldo (vacío = 0).
  color: string; // Color elegido.
  remunerada: boolean; // Interruptor «cuenta remunerada».
  tae: string; // TAE.
  frecuencia: FrecuenciaIntereses; // Cada cuánto se abonan los intereses.
  rentabilidad: string; // Rentabilidad anual esperada (vacía = sin ella).
  aportacion: string; // Aportación mensual (vacía = sin ella).
  irpf: boolean; // ¿Descontar el IRPF en la previsión?
}

// Error de cada campo (null = está bien).
export interface ErroresCuenta {
  nombre: string | null; // Nombre vacío.
  iban: string | null; // IBAN mal escrito.
  saldo: string | null; // Saldo que no es un importe.
  tae: string | null; // TAE vacía o fuera de rango.
  rentabilidad: string | null; // Rentabilidad fuera de rango.
  aportacion: string | null; // Aportación no válida o negativa.
}

// Resultado de preparar la cuenta.
export interface CuentaPreparada {
  errores: ErroresCuenta; // Errores de cada campo.
  saldo: number | null; // Saldo como número (null si no es válido).
  cuenta: Cuenta | null; // Cuenta lista para guardar (null si hay algún error).
}

// ¿Este tipo de cuenta puede ser remunerada? (todas menos inversión y efectivo).
export function admiteTae(tipo: TipoCuenta): boolean {
  // Inversión usa la rentabilidad esperada; el efectivo no da intereses.
  return tipo !== 'inversion' && tipo !== 'efectivo';
}

// Convierte el texto de un campo opcional en número (vacío = null; mal escrito = NaN, para marcar error).
function numeroOpcional(texto: string): number | null {
  // Vacío: sin valor.
  if (texto.trim() === '') return null;
  // Escrito: su número o NaN si no es válido.
  return parsearImporte(texto) ?? Number.NaN;
}

// Prepara la cuenta a partir de lo escrito. `existente` es la cuenta que se edita (undefined al crear),
// `hoy` la fecha de hoy (AAAA-MM-DD) y `nuevoId` crea el id de una cuenta nueva.
export function prepararCuenta(campos: CamposCuenta, existente: Cuenta | undefined, hoy: string, nuevoId: () => string): CuentaPreparada {
  // ¿Se usa la TAE? Solo si el tipo lo admite y el interruptor está activado.
  const usaTae = admiteTae(campos.tipo) && campos.remunerada;
  // ¿Se usa la rentabilidad esperada? Solo en cuentas de inversión.
  const usaRentabilidad = campos.tipo === 'inversion';
  // ¿Se usa la aportación mensual (y el IRPF)? En cuentas de inversión y remuneradas.
  const usaAportacion = usaTae || usaRentabilidad;

  // Saldo como número (vacío cuenta como 0; null si no es un importe).
  const saldo = campos.saldo.trim() === '' ? 0 : parsearImporte(campos.saldo);
  // IBAN limpio (sin espacios).
  const iban = normalizarIban(campos.iban);
  // TAE como número (solo si se usa).
  const tae = usaTae ? parsearImporte(campos.tae) : null;
  // Rentabilidad como número (solo en inversión; vacía = null).
  const rentabilidad = usaRentabilidad ? numeroOpcional(campos.rentabilidad) : null;
  // Aportación como número (solo si se usa; vacía = null).
  const aportacion = usaAportacion ? numeroOpcional(campos.aportacion) : null;

  // Errores de cada campo.
  const errores: ErroresCuenta = {
    // El nombre es obligatorio.
    nombre: campos.nombre.trim() === '' ? t('Escribe un nombre para la cuenta') : null,
    // Si se escribe IBAN, tiene que ser válido.
    iban: iban !== '' && !esIbanValido(iban) ? t('Revisa el IBAN: falta algún número o hay alguno cambiado') : null,
    // El saldo debe ser un importe.
    saldo: saldo === null ? t('Escribe un importe válido, por ejemplo 1250,50') : null,
    // La TAE es obligatoria en una remunerada: mayor que 0 y como mucho 100.
    tae: usaTae && (tae === null || tae <= 0 || tae > 100) ? t('Escribe la TAE, por ejemplo 2,27') : null,
    // La rentabilidad, si se escribe, entre −100 y 100.
    rentabilidad: rentabilidad !== null && !(rentabilidad >= -100 && rentabilidad <= 100) ? t('Escribe un porcentaje, por ejemplo 5') : null,
    // La aportación, si se escribe, un importe válido y no negativo.
    aportacion: aportacion !== null && !(aportacion >= 0) ? t('Escribe un importe válido, por ejemplo 100') : null,
  };
  // Con algún error (o saldo no válido) no hay cuenta que guardar.
  if (saldo === null || Object.values(errores).some((error) => error !== null)) return { errores, saldo, cuenta: null };

  // ¿La cuenta ya daba intereses antes de este cambio?
  const yaRemunerada = existente ? esRemunerada(existente) : false;
  // Cuenta lista para guardar.
  const cuenta: Cuenta = {
    ...existente, // Conservamos cualquier otro dato que ya tuviera.
    id: existente?.id ?? nuevoId(), // Id.
    nombre: campos.nombre.trim(), // Nombre sin espacios sobrantes.
    banco: campos.banco.trim(), // Banco sin espacios sobrantes.
    iban: iban || undefined, // IBAN sin espacios (o nada).
    tipo: campos.tipo, // Tipo elegido.
    saldo, // Saldo como número.
    color: campos.color, // Color elegido.
    tae: usaTae ? tae : null, // TAE (null si no es remunerada).
    // Desde cuándo se calculan intereses: si ya era remunerada, se mantiene; si se acaba de
    // activar, empieza hoy (los intereses de hoy se suman mañana).
    interesesHasta: usaTae ? (yaRemunerada && existente?.interesesHasta ? existente.interesesHasta : sumarDias(hoy, -1)) : null,
    // Intereses ganados aún sin sumar (fracciones de céntimo o lo acumulado hasta el abono): se conservan si ya era remunerada.
    restoIntereses: usaTae && yaRemunerada ? (existente?.restoIntereses ?? 0) : 0,
    abonoIntereses: usaTae ? campos.frecuencia : undefined, // Cada cuánto se abonan los intereses.
    rentabilidadEsperada: usaRentabilidad ? rentabilidad : null, // Rentabilidad esperada (inversión).
    aportacionMensual: usaAportacion ? aportacion : null, // Aportación mensual.
    irpf: usaAportacion ? campos.irpf : false, // IRPF (solo en remuneradas e inversión).
  };
  // Cuenta sin errores.
  return { errores, saldo, cuenta };
}
