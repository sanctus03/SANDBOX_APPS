// =============================================================================
// ASISTENTE · IMPUESTOS DEL DINERO INVERTIDO (ESPAÑA)
// -----------------------------------------------------------------------------
// Cómo tributan fondos, ETF, dividendos (también extranjeros), criptomonedas,
// Letras del Tesoro, brókers extranjeros y los pocos productos con ventajas
// fiscales. Lo general de la base del ahorro (tramos, ganancias, pérdidas) está
// en impuestos.ts.
// =============================================================================

// Ayuda para añadir el tema.
import { conTema } from './crear';
// Aviso común de las respuestas de impuestos.
import { AVISO } from './impuestos';

// Entradas sobre impuestos de las inversiones.
export const IMPUESTOS_INVERSION = conTema('impuestos', [
  // Fondos de inversión.
  {
    id: 'fondos-impuestos',
    preguntas: ['¿Cómo tributan los fondos de inversión?', 'Impuestos de los fondos indexados', '¿Cuándo pago impuestos por un fondo?', 'Vender un fondo de inversión', 'Retención al vender un fondo', 'Reembolso de un fondo'],
    claves: ['fondo', 'fondos', 'reembolso', 'reembolsar', 'gestora'],
    respuesta: 'Un fondo **no paga nada mientras no vendas** (y si es de acumulación, tampoco por los dividendos que reinvierte dentro). Al **reembolsar**, la ganancia (lo que recibes − lo que pagaste) va a la **base del ahorro** (19 %–30 %) y la gestora te **retiene el 19 %** a cuenta. Se vende primero lo más antiguo (**FIFO**). Además puedes **traspasar** a otro fondo sin tributar: el impuesto se aplaza hasta que saques el dinero de verdad. Si la gestora o la comercializadora es española, todo aparece en tus datos fiscales.' + AVISO,
    relacionadas: ['traspaso-fondos', 'etf-impuestos', 'calc-irpf'],
  },
  // ETF.
  {
    id: 'etf-impuestos',
    preguntas: ['¿Cómo tributan los ETF?', 'Impuestos de un ETF', 'ETF de acumulación y Hacienda', '¿Puedo traspasar un ETF sin pagar?', 'ETF de distribución e impuestos'],
    claves: ['etf', 'acumulacion', 'distribucion'],
    respuesta: 'Al **vender** un ETF, la ganancia tributa en la **base del ahorro**, igual que una acción. Diferencias con los fondos:\n• **No se pueden traspasar** sin pagar: cada cambio es una venta.\n• Al venderlos **no te retienen** nada: lo pagas en la renta.\nSi es de **distribución**, los dividendos que reparte tributan cada año; si es de **acumulación**, no pagas nada hasta vender. Con un bróker extranjero tendrás que meter tú las ventas en la renta.' + AVISO,
    relacionadas: ['fondos-impuestos', 'broker-extranjero-impuestos', 'etf'],
  },
  // Dividendos.
  {
    id: 'dividendos-impuestos',
    preguntas: ['¿Cómo tributan los dividendos?', '¿Tributan los dividendos?', 'Dividendos extranjeros e impuestos', 'Dividendos de Estados Unidos', 'Doble imposición internacional', 'Formulario W-8BEN', 'Dividendos de USA'],
    claves: ['dividendos', 'doble imposicion', 'w8ben', 'w-8ben', 'estados unidos'],
    respuesta: 'Los dividendos van a la **base del ahorro** (19 %–30 %).\n• **Empresa española**: te retienen el **19 %** y casi todo queda pagado.\n• **Empresa extranjera**: pagas en su país y en España. EE. UU. retiene el **15 %** si tu bróker tiene firmado el formulario **W-8BEN** (si no, el 30 %). Para no pagar dos veces, en la renta aplicas la **deducción por doble imposición internacional** (como máximo lo que pagarías en España por ese dividendo; en la práctica, hasta un 15 %).\nAlgunos países retienen más (Suiza, Alemania...) y el exceso solo se recupera reclamándolo allí.' + AVISO,
    relacionadas: ['dividendos', 'broker-extranjero-impuestos', 'irpf-ahorro'],
  },
  // Criptomonedas.
  {
    id: 'cripto-impuestos',
    preguntas: ['¿Cómo tributan las criptomonedas?', 'Impuestos de bitcoin', '¿Cambiar una cripto por otra tributa?', 'Staking y Hacienda', 'Declarar criptomonedas', 'Hacienda y las criptomonedas', 'Tengo más de 50.000 € en cripto en Binance', 'Modelo 721'],
    claves: ['cripto', 'staking', 'permuta', 'airdrop', 'binance', '721'],
    respuesta: '• **Vender** cripto por euros, **cambiarla por otra** (permuta) o pagar con ella: **ganancia o pérdida** en la base del ahorro (19 %–30 %), aunque nunca pases a euros.\n• **Staking**, préstamos o «earn»: rendimientos del capital mobiliario, también base del ahorro.\n• **Airdrops** y regalos de la plataforma: Hacienda suele llevarlos a la base general.\n• Con más de **50.000 €** en plataformas extranjeras a 31 de diciembre, presenta el **modelo 721** (de enero a marzo).\nLas plataformas que operan en España ya informan a Hacienda, y desde 2026 también las del resto de la UE.' + AVISO,
    relacionadas: ['criptomonedas', 'modelo-720', 'compensar-perdidas'],
  },
  // Letras del Tesoro.
  {
    id: 'letras-impuestos',
    preguntas: ['¿Cómo tributan las Letras del Tesoro?', 'Impuestos de las Letras del Tesoro', '¿Las Letras tienen retención?', 'Declarar las Letras del Tesoro', 'Bonos del Estado y Hacienda'],
    claves: ['letras', 'tesoro', 'bonos', 'obligaciones'],
    respuesta: 'La ganancia de una Letra (lo que te devuelven − lo que pagaste) es **rendimiento del capital mobiliario**, en la base del ahorro (19 %–30 %). **No tienen retención**, así que pagas todo en la renta del año en que **vence** (o la vendes). Los **bonos y obligaciones** del Estado sí retienen el 19 % de los cupones. Ojo: si las Letras te dan más de **1.000 €** al año, ya estás obligado a declarar.' + AVISO,
    relacionadas: ['letras-tesoro', 'obligado-declarar'],
  },
  // Bróker extranjero.
  {
    id: 'broker-extranjero-impuestos',
    preguntas: ['¿Cómo declaro un bróker extranjero?', 'Bróker extranjero y la renta', 'Mi bróker no me da informe fiscal', 'Declarar Interactive Brokers', 'Declarar DEGIRO'],
    claves: ['broker', 'extranjero', 'informe fiscal', 'interactive', 'degiro'],
    respuesta: 'Los brókers sin sucursal en España **no informan a Hacienda** ni retienen, así que **lo metes tú** en la renta:\n• **Ventas** de acciones o ETF: fechas y valores de compra y venta, con comisiones → ganancias y pérdidas patrimoniales.\n• **Dividendos e intereses**: rendimientos del capital mobiliario, con la retención extranjera para la doble imposición.\nUsa su **informe anual** (activity statement) y pasa los importes a **euros** con el cambio de cada día. Si a 31 de diciembre tienes allí más de **50.000 €**, presenta también el **modelo 720**.' + AVISO,
    relacionadas: ['modelo-720', 'dividendos-impuestos', 'ganancia-patrimonial'],
  },
  // Productos con ventajas fiscales.
  {
    id: 'productos-exentos',
    preguntas: ['¿Hay inversiones que no paguen impuestos?', '¿Qué es un PIAS?', '¿Qué es una SIALP?', 'Plan de ahorro 5', 'Invertir sin pagar impuestos', 'Seguro de ahorro', 'Inversiones sin impuestos'],
    claves: ['pias', 'sialp', 'cialp', 'plan de ahorro 5', 'exento', 'sin pagar impuestos'],
    respuesta: 'Pocas, y con condiciones:\n• **SIALP / CIALP** («plan de ahorro 5»): hasta **5.000 € al año**; si mantienes el dinero **5 años**, la ganancia no paga IRPF. Garantizan al menos el 85 % de lo aportado.\n• **PIAS**: seguro para cobrar una **renta vitalicia**; hasta **8.000 € al año** (240.000 € en total) y, si pasan 5 años y lo cobras como renta vitalicia, la ganancia queda exenta.\n• **Plan de pensiones** y **traspasos de fondos**: no eximen, solo aplazan el impuesto.\nSuelen rentar poco: mira bien las comisiones.' + AVISO,
    relacionadas: ['pensiones-impuestos', 'traspaso-fondos'],
  },
]);
