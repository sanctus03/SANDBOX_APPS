// =============================================================================
// ASISTENTE · PREGUNTAS SOBRE TUS NÚMEROS Y CALCULADORAS
// -----------------------------------------------------------------------------
// Estas entradas no tienen una respuesta fija: se calcula en el momento con tus
// datos (ver ../respuestas.ts) o con los números que escribes (ver
// ../calculadoras.ts). El texto de "respuesta" es lo que se dice si no hay datos.
// =============================================================================

// Ayuda para añadir el tema.
import { conTema } from './crear';

// Entradas que responden con tus datos.
export const TUS_DATOS = conTema('tus-datos', [
  // Capacidad de gasto.
  {
    id: 'capacidad',
    preguntas: ['¿Cuánto puedo gastar hoy?', '¿Cuánto me queda para gastar?', '¿Cuánto puedo gastar este mes?', '¿Cuánto dinero me queda este mes?', 'Lo que me queda para el día a día', '¿Puedo permitirme un capricho?', '¿Cuánto puedo gastar al día?', 'Presupuesto que me queda'],
    claves: ['queda', 'puedo gastar', 'disponible', 'permitirme'],
    respuesta: '',
    calculo: 'capacidad',
    ir: 'resumen',
    relacionadas: ['estado-mes', 'categoria-top', 'capacidad-explicacion'],
  },
  // Dinero total.
  {
    id: 'dinero-total',
    preguntas: ['¿Cuánto dinero tengo?', '¿Cuánto tengo en total?', 'Mi dinero total', 'Saldo total de mis cuentas', '¿Cuánto dinero hay en mis cuentas?', 'Mi patrimonio'],
    claves: ['dinero total', 'saldo total', 'tengo en total'],
    respuesta: '',
    calculo: 'dinero-total',
    ir: 'inicio',
    relacionadas: ['cuentas-lista', 'inversiones', 'evolucion-dinero'],
  },
  // Gasto del mes.
  {
    id: 'gasto-mes',
    preguntas: ['¿Cuánto he gastado este mes?', '¿Cuánto llevo gastado?', 'Gastos de este mes', 'Total gastado en el mes', '¿Cuánto me he gastado?'],
    claves: ['he gastado', 'llevo gastado', 'gastado mes'],
    respuesta: '',
    calculo: 'gasto-mes',
    ir: 'resumen',
    relacionadas: ['categoria-top', 'comparar-mes', 'capacidad'],
  },
  // Ingresos del mes.
  {
    id: 'ingresos-mes',
    preguntas: ['¿Cuánto he ingresado este mes?', 'Ingresos', 'Mis ingresos de este mes', '¿Cuánto he cobrado este mes?', 'Total de ingresos', '¿Cuánto gano al mes?'],
    claves: ['he ingresado', 'ingresos mes', 'he cobrado'],
    respuesta: '',
    calculo: 'ingresos-mes',
    ir: 'resumen',
    relacionadas: ['balance-mes', 'ingresos-fijos'],
  },
  // Balance del mes.
  {
    id: 'balance-mes',
    preguntas: ['¿Cuánto me sobra este mes?', 'Balance del mes', '¿Estoy ahorrando este mes?', '¿Gasto más de lo que ingreso?', '¿Cuánto he ahorrado este mes?'],
    claves: ['sobra', 'balance', 'ahorrado mes'],
    respuesta: '',
    calculo: 'balance-mes',
    ir: 'resumen',
    relacionadas: ['objetivo-ahorro', 'gasto-mes'],
  },
  // Categoría en la que más gasta.
  {
    id: 'categoria-top',
    preguntas: ['¿En qué gasto más?', '¿En qué se me va el dinero?', '¿Cuál es mi mayor gasto?', '¿En qué categoría gasto más?', '¿Dónde se va mi dinero?', 'Mis gastos por categoría', '¿En qué me lo he gastado?', '¿Y en qué?'],
    claves: ['gasto mas', 'mayor gasto', 'se me va', 'por categoria'],
    respuesta: '',
    calculo: 'categoria-top',
    ir: 'resumen',
    relacionadas: ['consejos-ahorrar', 'grafico-quesitos', 'gasto-mes'],
  },
  // Estado del mes.
  {
    id: 'estado-mes',
    preguntas: ['¿Cómo voy este mes?', '¿Voy bien de gastos?', '¿Me estoy pasando?', '¿Cómo van mis finanzas este mes?', '¿Estoy dentro del presupuesto?'],
    claves: ['como voy', 'voy bien', 'pasando'],
    respuesta: '',
    calculo: 'estado-mes',
    ir: 'resumen',
    relacionadas: ['capacidad', 'fin-de-mes', 'categoria-top'],
  },
  // Llegar a fin de mes.
  {
    id: 'fin-de-mes',
    preguntas: ['¿Llegaré a fin de mes?', '¿A este ritmo me paso?', '¿Cuánto gastaré a final de mes?', 'Previsión de gasto del mes', '¿Me alcanza hasta final de mes?'],
    claves: ['fin de mes', 'final de mes', 'ritmo', 'alcanza'],
    respuesta: '',
    calculo: 'fin-de-mes',
    ir: 'resumen',
    relacionadas: ['capacidad', 'me-he-pasado'],
  },
  // Gastos fijos.
  {
    id: 'gastos-fijos',
    preguntas: ['¿Cuáles son mis gastos fijos?', '¿Cuánto pago de gastos fijos?', '¿Qué me queda por pagar este mes?', 'Próximos pagos', 'Recibos pendientes', 'Total de gastos fijos'],
    claves: ['mis gastos fijos', 'por pagar', 'proximos pagos', 'pendientes'],
    respuesta: '',
    calculo: 'gastos-fijos',
    ir: 'plan',
    relacionadas: ['reducir-gastos-fijos', 'fijo-marcar'],
  },
  // Ingresos fijos.
  {
    id: 'ingresos-fijos',
    preguntas: ['¿Cuáles son mis ingresos mensuales?', '¿Cuándo cobro?', '¿Qué día cobro la nómina?', 'Mis ingresos fijos', '¿Me falta por cobrar algo?'],
    claves: ['cuando cobro', 'ingresos mensuales', 'por cobrar'],
    respuesta: '',
    calculo: 'ingresos-fijos',
    ir: 'plan',
    relacionadas: ['ingresos-mes', 'sueldo-cobrado'],
  },
  // Lista de cuentas.
  {
    id: 'cuentas-lista',
    preguntas: ['¿Qué cuentas tengo?', '¿Qué cuenta tiene más dinero?', '¿Cuántas cuentas tengo?', 'Saldo de mis cuentas', 'Lista de mis cuentas', '¿Cuánto hay en cada cuenta?'],
    claves: ['cuentas tengo', 'cada cuenta', 'mas dinero'],
    respuesta: '',
    calculo: 'cuentas-lista',
    ir: 'inicio',
    relacionadas: ['dinero-total', 'cuenta-anadir'],
  },
  // Inversiones.
  {
    id: 'inversiones',
    preguntas: ['¿Cuánto tengo invertido?', '¿Cuánto ganaré con mis inversiones?', 'Mis inversiones', 'Rentabilidad de mi cartera', '¿Cuánto rinden mis inversiones?'],
    claves: ['invertido', 'mis inversiones', 'cartera'],
    respuesta: '',
    calculo: 'inversiones',
    ir: 'inversion',
    relacionadas: ['cuenta-inversion', 'mercados-pantalla'],
  },
  // Intereses del mes.
  {
    id: 'intereses',
    preguntas: ['¿Cuántos intereses he ganado este mes?', 'Intereses', '¿Cuánto me dan mis cuentas remuneradas?', 'Intereses ganados', '¿Cuánto me renta el dinero de la cuenta?'],
    claves: ['intereses ganados', 'remuneradas', 'renta cuenta'],
    respuesta: '',
    calculo: 'intereses',
    ir: 'inicio',
    relacionadas: ['cuenta-remunerada', 'intereses-como'],
  },
  // Últimos movimientos.
  {
    id: 'ultimos-movimientos',
    preguntas: ['¿Cuál fue mi último gasto?', 'Últimos movimientos', '¿Qué he gastado hoy?', 'Lo último que apunté', 'Gastos de hoy'],
    claves: ['ultimo', 'ultimos', 'hoy gastado'],
    respuesta: '',
    calculo: 'ultimos-movimientos',
    ir: 'movimientos',
    relacionadas: ['gasto-mes', 'movimiento-editar'],
  },
  // Comparar con el mes anterior.
  {
    id: 'comparar-mes',
    preguntas: ['¿Gasto más que el mes pasado?', 'Comparar con el mes anterior', '¿Cuánto gasté el mes pasado?', '¿He gastado menos que el mes pasado?', 'Media de gasto de los últimos meses'],
    claves: ['mes pasado', 'mes anterior', 'comparar', 'media'],
    respuesta: '',
    calculo: 'comparar-mes',
    ir: 'resumen',
    relacionadas: ['gasto-mes', 'periodo-elegir'],
  },
  // Reparto actual.
  {
    id: 'reparto-actual',
    preguntas: ['¿Cuál es mi reparto?', '¿Qué porcentajes tengo puestos?', 'Mi reparto actual', '¿Cuánto destino a cada cosa?'],
    claves: ['mi reparto', 'porcentajes tengo'],
    respuesta: '',
    calculo: 'reparto-actual',
    ir: 'ajustes',
    relacionadas: ['reparto-que-es', 'objetivo-ahorro'],
  },
  // Objetivo de ahorro del mes.
  {
    id: 'objetivo-ahorro',
    preguntas: ['¿Cuánto debería ahorrar este mes?', '¿Cuánto tengo que invertir este mes?', 'Mi objetivo de ahorro', '¿Cuánto aparto este mes?', '¿Cuánto me toca ahorrar?'],
    claves: ['deberia ahorrar', 'objetivo ahorro', 'aparto', 'toca'],
    respuesta: '',
    calculo: 'objetivo-ahorro',
    ir: 'resumen',
    relacionadas: ['pagarte-primero', 'reparto-actual'],
  },
  // Resumen general.
  {
    id: 'resumen-general',
    preguntas: ['Resumen de mis finanzas', '¿Cómo están mis finanzas?', 'Dame un resumen', 'Situación de mi dinero', 'Hazme un resumen de todo', 'Informe de mis cuentas', 'Resumen de mis cuentas', 'Resumen de mi dinero', '¿Cómo voy?', 'Mi situación'],
    claves: ['resumen general', 'situacion', 'informe'],
    respuesta: '',
    calculo: 'resumen-general',
    relacionadas: ['capacidad', 'categoria-top', 'salud-financiera'],
  },
]);

// Entradas que calculan con los números de la pregunta.
export const CALCULADORAS = conTema('calculadoras', [
  // IRPF de una ganancia.
  {
    id: 'calc-irpf',
    preguntas: ['¿Cuánto IRPF pago si gano 10.000 €?', 'Calcular el IRPF de una ganancia', '¿Cuántos impuestos pago por ganar 3000 euros en bolsa?', 'Impuestos de 5000 € de intereses', 'Calculadora de IRPF del ahorro'],
    claves: ['calcular irpf', 'calculadora irpf', 'impuestos de', 'pago si gano'],
    respuesta: '',
    calculo: 'calc-irpf',
    relacionadas: ['irpf-ahorro', 'compensar-perdidas'],
  },
  // IRPF de un sueldo.
  {
    id: 'calc-irpf-sueldo',
    preguntas: ['¿Cuánto IRPF pago con un sueldo de 30.000 €?', 'Calcular el IRPF de mi sueldo', '¿Qué porcentaje de IRPF me corresponde?', '¿Cuánto cobro neto si gano 25.000 € brutos?', 'Calculadora de sueldo neto', 'Calcular el neto de mi nómina', 'IRPF de mi nómina'],
    claves: ['sueldo neto', 'irpf sueldo', 'irpf nomina', 'me corresponde', 'calculadora sueldo'],
    respuesta: '',
    calculo: 'calc-irpf-sueldo',
    relacionadas: ['irpf-tramos-general', 'tipo-marginal', 'retencion-irpf'],
  },
  // Interés compuesto.
  {
    id: 'calc-interes',
    preguntas: ['Interés compuesto de 10.000 € al 5 % durante 10 años', '¿Cuánto tendré si invierto 200 € al mes al 6 % durante 20 años?', 'Calcular interés compuesto', 'Calculadora de inversión', '¿Cuánto valdrán 5000 euros en 15 años al 7 %?'],
    claves: ['calcular interes', 'calculadora inversion', 'cuanto tendre', 'cuanto valdran'],
    respuesta: '',
    calculo: 'calc-interes',
    relacionadas: ['interes-compuesto', 'regla-72'],
  },
  // Objetivo de ahorro.
  {
    id: 'calc-objetivo',
    preguntas: ['¿Cuánto tengo que ahorrar al mes para tener 5.000 € en 10 meses?', 'Quiero ahorrar 3000 euros en un año', 'Quiero tener 3000 euros en 12 meses', 'Calcular cuánto ahorrar para un objetivo', '¿Cuánto aparto al mes para llegar a 10.000 €?'],
    claves: ['para tener', 'para llegar', 'objetivo de', 'quiero ahorrar'],
    respuesta: '',
    calculo: 'calc-objetivo',
    relacionadas: ['objetivos-financieros', 'reparto-seccion-propia'],
  },
  // Porcentaje.
  {
    id: 'calc-porcentaje',
    preguntas: ['¿Cuánto es el 21 % de 80?', 'Calcular un porcentaje', '¿Qué es el 15 por ciento de 200?', '¿Qué porcentaje es 30 de 120?'],
    claves: ['por ciento', 'calcular porcentaje', 'cuanto es el'],
    respuesta: '',
    calculo: 'calc-porcentaje',
    relacionadas: ['iva'],
  },
]);
