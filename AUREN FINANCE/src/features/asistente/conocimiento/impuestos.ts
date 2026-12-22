// =============================================================================
// ASISTENTE · IMPUESTOS (ESPAÑA): IRPF, TRAMOS Y CONCEPTOS BÁSICOS
// -----------------------------------------------------------------------------
// Explicaciones generales sobre el IRPF (base general y del ahorro), los tramos,
// las retenciones, el mínimo personal y otros impuestos (IVA, patrimonio,
// herencias, vivienda). Las cifras son las de la renta 2025 (las últimas
// publicadas); cada respuesta recuerda confirmarlo en la Agencia Tributaria.
// La declaración de la renta paso a paso está en renta.ts y los impuestos de
// las inversiones, en impuestosInversion.ts.
// =============================================================================

// Ayuda para añadir el tema.
import { conTema } from './crear';

// Aviso que cierran las respuestas de impuestos.
export const AVISO = '\n(Información general para España, con las reglas de la renta 2025. Confírmalo en la web de la Agencia Tributaria o con un asesor.)';

// Entradas de impuestos.
export const IMPUESTOS = conTema('impuestos', [
  // Qué es el IRPF.
  {
    id: 'irpf-que-es',
    preguntas: ['¿Qué es el IRPF?', 'IRPF', 'Impuestos', '¿Cómo funciona el IRPF?', 'Impuesto sobre la renta', 'Base general y base del ahorro', '¿Qué impuestos pago?'],
    claves: ['que es el irpf', 'base general', 'como funciona el irpf'],
    respuesta: 'El **IRPF** es el impuesto sobre lo que ganas en un año. Tiene dos «cajas»:\n• **Base general**: sueldo, pensión, paro, alquileres, actividad de autónomo... Tramos del **19 % al 47 %**.\n• **Base del ahorro**: intereses, dividendos y ganancias al vender inversiones. Tramos del **19 % al 30 %**.\nDurante el año te van **reteniendo** una parte (en la nómina, en los intereses...) y en la **declaración de la renta** se hace la cuenta final: si te retuvieron de más, te devuelven; si de menos, pagas.' + AVISO,
    relacionadas: ['irpf-tramos-general', 'irpf-ahorro', 'calc-irpf-sueldo', 'base-liquidable'],
  },
  // Tramos de la base general.
  {
    id: 'irpf-tramos-general',
    preguntas: ['¿Cuáles son los tramos del IRPF?', 'Tramos del IRPF', 'Escala del IRPF', 'Tabla del IRPF', 'Tramos del IRPF del sueldo', '¿Qué porcentaje de IRPF se paga en cada tramo?', 'Tramos del IRPF 2025'],
    claves: ['tramos', 'escala', 'tabla irpf'],
    respuesta: 'Escala general de la renta 2025 (parte estatal + autonómica, cuando la comunidad usa los mismos tipos que el Estado):\n• Hasta 12.450 €: **19 %**\n• De 12.450 a 20.200 €: **24 %**\n• De 20.200 a 35.200 €: **30 %**\n• De 35.200 a 60.000 €: **37 %**\n• De 60.000 a 300.000 €: **45 %**\n• Más de 300.000 €: **47 %**\nLa mitad es **estatal** (9,5 %, 12 %, 15 %, 18,5 %, 22,5 % y 24,5 %) y la otra mitad la fija **cada comunidad autónoma**, así que cambia algo según dónde vivas. Se aplica a la **base liquidable** (sueldo menos Seguridad Social, gastos y reducciones), no al bruto, y cada porcentaje solo a la parte que cae en su tramo. Pídeme «¿cuánto IRPF pago con un sueldo de 30.000 €?» y lo calculo.' + AVISO,
    relacionadas: ['calc-irpf-sueldo', 'tipo-marginal', 'irpf-ahorro'],
  },
  // Tipo marginal y tipo medio.
  {
    id: 'tipo-marginal',
    preguntas: ['¿Si subo de tramo cobro menos?', '¿Qué es el tipo marginal?', 'Tipo medio y tipo marginal', 'Si me suben el sueldo, ¿pago más por todo?', 'Me han subido el sueldo y cobro menos', 'Subir de tramo', 'Si me suben el sueldo, ¿cobro menos?'],
    claves: ['tipo marginal', 'tipo medio', 'subir de tramo', 'subo de tramo'],
    respuesta: '**Subir de tramo nunca hace que ganes menos**: el porcentaje más alto solo se aplica a los euros que entran en ese tramo, no a todo el sueldo.\n• **Tipo marginal**: lo que pagas por cada euro extra (el porcentaje de tu tramo más alto).\n• **Tipo medio**: el IRPF total dividido entre lo que ganas. Siempre es más bajo.\nSi tras una subida ves la nómina más baja, suele ser porque la empresa **recalcula la retención** para el resto del año; en la renta se ajusta.' + AVISO,
    relacionadas: ['irpf-tramos-general', 'retencion-irpf', 'calc-irpf-sueldo'],
  },
  // Cómo se calcula: bases y cuotas.
  {
    id: 'base-liquidable',
    preguntas: ['¿Qué es la base liquidable?', '¿Cómo se calcula el IRPF?', 'Base imponible y base liquidable', '¿Qué es la cuota íntegra?', 'Cuota líquida y cuota diferencial'],
    claves: ['base liquidable', 'base imponible', 'cuota integra', 'cuota liquida', 'cuota diferencial'],
    respuesta: 'El IRPF se calcula por pasos:\n1. **Ingresos** − gastos deducibles = **rendimientos netos** (del trabajo, del capital, de actividades...).\n2. Todo junto = **base imponible** (general y del ahorro).\n3. − **Reducciones** (plan de pensiones, tributación conjunta...) = **base liquidable**.\n4. Se aplica la escala, descontando el **mínimo personal y familiar** = **cuota íntegra**.\n5. − **Deducciones** (donativos, autonómicas...) = **cuota líquida**.\n6. − Lo que ya te **retuvieron** = **resultado**: a pagar o a devolver.' + AVISO,
    relacionadas: ['irpf-tramos-general', 'minimo-personal', 'gastos-deducibles-trabajo'],
  },
  // Mínimo personal y familiar.
  {
    id: 'minimo-personal',
    preguntas: ['¿Qué es el mínimo personal y familiar?', 'Mínimo personal', 'Mínimo por hijos', '¿Cuánto desgrava un hijo?', 'Mínimo por descendientes', 'Desgravar por hijos', 'Mínimo por ascendientes'],
    claves: ['minimo personal', 'minimo familiar', 'descendientes', 'ascendientes', 'hijos'],
    respuesta: 'Es la parte de tus ingresos que **no paga IRPF** porque se considera necesaria para vivir:\n• **Personal**: **5.550 €** (+1.150 € desde los 65 años y +1.400 € más desde los 75).\n• **Hijos** menores de 25 que viven contigo: **2.400 €** el 1.º, **2.700 €** el 2.º, **4.000 €** el 3.º y **4.500 €** del 4.º en adelante (+2.800 € si tiene menos de 3 años).\n• **Padres o abuelos** mayores de 65 que viven contigo: 1.150 € (+1.400 € si pasan de 75).\n• **Discapacidad**: desde 3.000 €.\nEl de los hijos se reparte a medias entre los dos progenitores si los dos declaran. No es dinero que te devuelvan: es una parte de la base que paga al 0 %.' + AVISO,
    relacionadas: ['maternidad', 'conjunta-individual', 'base-liquidable'],
  },
  // Gastos deducibles del trabajo.
  {
    id: 'gastos-deducibles-trabajo',
    preguntas: ['¿Qué gastos del trabajo se deducen?', 'Gastos deducibles de la nómina', 'Reducción por rendimientos del trabajo', '¿Se desgrava la cuota del colegio profesional?', 'Desgravar la cuota sindical', '¿Por qué los sueldos bajos no pagan IRPF?'],
    claves: ['gastos deducibles', 'reduccion por rendimientos', 'colegio profesional', 'cuota sindical', 'sindicato'],
    respuesta: 'De tu sueldo bruto se restan, antes de aplicar la escala:\n• Las **cotizaciones a la Seguridad Social** (alrededor del 6,5 % del bruto).\n• **2.000 €** fijos de «otros gastos» (más si te mudaste por trabajo o tienes discapacidad).\n• **Cuotas sindicales**, el **colegio profesional** obligatorio (hasta 500 €) y la **defensa jurídica** en pleitos con tu empresa (hasta 300 €).\nAdemás, con sueldos bajos hay una **reducción** extra: en la renta 2025, **7.302 €** si el rendimiento neto no pasa de 14.852 €, y va bajando hasta desaparecer en 19.747,50 €. Por eso los sueldos cercanos al mínimo apenas pagan IRPF.' + AVISO,
    relacionadas: ['calc-irpf-sueldo', 'minimo-personal', 'base-liquidable'],
  },
  // IRPF del ahorro.
  {
    id: 'irpf-ahorro',
    preguntas: ['¿Qué es el IRPF del ahorro?', '¿Cuánto pago de impuestos por mis inversiones?', 'Tramos del IRPF del ahorro', '¿Cómo tributan los intereses?', 'Impuestos de las ganancias', 'Base del ahorro', 'Impuestos de las inversiones'],
    claves: ['irpf ahorro', 'tramos del ahorro', 'base del ahorro'],
    respuesta: 'Lo que ganas con tu dinero (intereses, dividendos, ganancia al vender una inversión) tributa en la **base del ahorro**, por tramos:\n• Hasta 6.000 €: **19 %**\n• De 6.000 a 50.000 €: **21 %**\n• De 50.000 a 200.000 €: **23 %**\n• De 200.000 a 300.000 €: **27 %**\n• Más de 300.000 €: **30 %**\nCada tramo solo se aplica a la parte que cae en él. Ejemplo: 10.000 € de ganancia → 6.000 × 19 % + 4.000 × 21 % = **1.980 €**. Pídeme «¿cuánto IRPF pago si gano 2.500 € en bolsa?» y lo calculo.' + AVISO,
    relacionadas: ['calc-irpf', 'fondos-impuestos', 'compensar-perdidas'],
  },
  // Intereses de la cuenta: retención.
  {
    id: 'retencion-intereses',
    preguntas: ['¿Por qué me quitan dinero de los intereses?', 'Retención de los intereses de la cuenta', 'Me retienen el 19 %', '¿Tengo que declarar los intereses de la cuenta?', '¿Cómo tributan los depósitos?', 'Impuestos de una cuenta remunerada', '¿Cuánto tributan los intereses de la cuenta?'],
    claves: ['retencion', 'retienen', '19', 'depositos', 'cuenta remunerada'],
    respuesta: 'Al pagarte intereses (de una cuenta remunerada o un depósito) o dividendos, el banco te **retiene un 19 %** y lo ingresa a Hacienda por adelantado. Son **rendimientos del capital mobiliario** en la base del ahorro: en la renta aparecen solos (los comunica el banco) y la retención se resta de lo que pagas. Si tus rendimientos del ahorro superan 6.000 €, la parte de arriba paga algo más (21 %). Si el banco es **extranjero y no retiene**, tienes que meter tú los intereses en la renta.' + AVISO,
    relacionadas: ['irpf-ahorro', 'renta-declaracion', 'broker-extranjero-impuestos'],
  },
  // Vender acciones o fondos.
  {
    id: 'ganancia-patrimonial',
    preguntas: ['¿Cuánto pago al vender acciones?', '¿Qué es una ganancia patrimonial?', '¿Cómo tributan las acciones?', 'Impuestos al vender acciones', 'Plusvalías de bolsa', 'Declarar la venta de acciones', '¿Cómo se calcula la ganancia al vender?'],
    claves: ['ganancia patrimonial', 'plusvalia', 'vender', 'fifo'],
    respuesta: 'Cuando vendes una inversión, la **ganancia o pérdida patrimonial** es el precio de venta menos el de compra (sumando las **comisiones** de compra y restando las de venta). Tributa en la **base del ahorro** (19 %, 21 %... por tramos). Si compraste en varias veces, se entiende que vendes primero lo más antiguo (**FIFO**). Al vender **acciones o ETF no te retienen** nada: lo pagas en la renta. Los **fondos de inversión** sí retienen el 19 % y además se pueden **traspasar** sin tributar. Vender derechos de suscripción también es ganancia.' + AVISO,
    relacionadas: ['irpf-ahorro', 'compensar-perdidas', 'fondos-impuestos'],
  },
  // Compensar pérdidas.
  {
    id: 'compensar-perdidas',
    preguntas: ['¿Puedo compensar pérdidas de bolsa?', 'He perdido dinero en bolsa, ¿desgrava?', 'Compensar minusvalías', 'Pérdidas en la declaración', 'Regla de los dos meses', 'Pérdidas en bolsa en la renta'],
    claves: ['compensar', 'minusvalia', 'perdidas', 'dos meses'],
    respuesta: 'Sí: las **pérdidas** al vender se restan de tus ganancias del mismo año. Si sobran, se pueden compensar con intereses y dividendos (hasta un **25 %** de estos) y lo que quede, en los **4 años siguientes**. Ojo con la **regla de los 2 meses**: si recompras el mismo valor en los 2 meses anteriores o posteriores a vender con pérdidas, no puedes usar esa pérdida hasta que vendas lo recomprado. Las pérdidas de **cosas de uso personal** (vender tu coche o tu móvil más barato) no cuentan.' + AVISO,
    relacionadas: ['ganancia-patrimonial', 'irpf-ahorro'],
  },
  // Retención del IRPF en la nómina.
  {
    id: 'retencion-irpf',
    preguntas: ['¿Qué es la retención de IRPF de la nómina?', '¿Por qué me quitan tanto IRPF?', 'Subir la retención', 'Porcentaje de IRPF en la nómina', 'Me retienen muy poco', '¿Por qué me ha cambiado la retención?'],
    claves: ['retencion nomina', 'porcentaje irpf', 'nomina'],
    respuesta: 'Cada mes tu empresa te **retiene una parte del sueldo** a cuenta del IRPF y la ingresa a Hacienda. El porcentaje depende de lo que vas a ganar en el año y de tu familia (lo que le comunicaste con el **modelo 145**). En la declaración se compara lo retenido con lo que realmente te toca pagar: si te retuvieron de más, te devuelven; si de menos, pagas. Si cada año te sale a pagar mucho, pide a tu empresa por escrito que **suba tu retención** (más baja de la que te toca no se puede).' + AVISO,
    relacionadas: ['modelo-145', 'calc-irpf-sueldo', 'renta-pagar'],
  },
  // Comunicar datos a la empresa.
  {
    id: 'modelo-145',
    preguntas: ['¿Qué es el modelo 145?', 'Comunicar mis hijos a la empresa', 'Cambiar mi situación familiar en la nómina', 'Pedir más retención a la empresa', 'Formulario de retenciones de la empresa'],
    claves: ['145', 'situacion familiar', 'comunicar'],
    respuesta: 'Con el **modelo 145** le dices a tu empresa tus datos familiares (hijos, discapacidad, pensión compensatoria a tu ex, hipoteca de antes de 2013...) para que calcule bien tu **retención**. Entrégalo al empezar a trabajar y cada vez que cambie algo (nace un hijo, te separas...). En el mismo papel puedes pedir una **retención mayor** que la que te corresponde, para que la renta no te salga a pagar.' + AVISO,
    relacionadas: ['retencion-irpf', 'minimo-personal'],
  },
  // Deducciones.
  {
    id: 'deducciones',
    preguntas: ['¿Qué me puedo desgravar en la renta?', 'Deducciones de la renta', '¿Qué desgrava?', 'Deducciones autonómicas', 'Desgravar en la declaración'],
    claves: ['desgravar', 'deducciones', 'deduccion', 'autonomicas'],
    respuesta: 'Las más habituales:\n• **Plan de pensiones**: reduce la base (hasta 1.500 € al año).\n• **Donativos** a ONG: 80 % de los primeros 250 €.\n• **Maternidad** (hijos menores de 3 años) y **familia numerosa**.\n• **Hipoteca** solo si compraste antes de 2013.\n• **Cuotas sindicales** y del colegio profesional.\n• **Autonómicas**: alquiler para jóvenes, nacimiento o adopción, guardería, gastos de estudios, gafas o dentista en algunas comunidades... Cambian mucho según dónde vivas y Hacienda no siempre las pone sola: revísalas en el borrador.' + AVISO,
    relacionadas: ['donativos', 'maternidad', 'vivienda-deduccion', 'pensiones-impuestos'],
  },
  // Donativos.
  {
    id: 'donativos',
    preguntas: ['¿Cuánto desgravan los donativos?', 'Desgravar donaciones a ONG', 'Deducción por donativos', 'Si dono 150 € a una ONG, ¿cuánto me devuelven?', 'Donar a una ONG'],
    claves: ['donativos', 'ong', 'donar', 'fundacion', 'mecenazgo'],
    respuesta: 'Las donaciones a **ONG y fundaciones** acogidas a la ley de mecenazgo desgravan en la cuota:\n• **80 %** de los primeros **250 €**.\n• **40 %** del resto (**45 %** si los dos años anteriores donaste a la misma entidad al menos lo mismo).\nCon un límite del 10 % de tu base liquidable. Ejemplo: donas 150 € → se restan **120 €** de tu IRPF, así que te cuesta 30 € (siempre que pagues IRPF suficiente). La entidad lo comunica a Hacienda y suele aparecer solo en el borrador. Algunas comunidades añaden deducciones propias.' + AVISO,
    relacionadas: ['deducciones', 'borrador-revisar'],
  },
  // Maternidad.
  {
    id: 'maternidad',
    preguntas: ['Deducción por maternidad', '¿Qué es la deducción por maternidad?', 'Deducción por guardería', '100 euros al mes por hijo', 'Ayuda de Hacienda por hijos menores de 3 años'],
    claves: ['maternidad', 'guarderia', 'menores de 3'],
    respuesta: 'Las madres (o el padre o tutor en algunos casos) con hijos **menores de 3 años** tienen una deducción de hasta **1.200 € al año** (100 € al mes) si trabajan o, al nacer el hijo, cobraban el paro o habían cotizado; y hasta **1.000 € más** por gastos de **guardería** autorizada. Se puede aplicar en la renta o cobrar **por adelantado** cada mes (modelo 140). Consulta los requisitos exactos en la Agencia Tributaria.' + AVISO,
    relacionadas: ['familia-numerosa', 'minimo-personal', 'deducciones'],
  },
  // Familia numerosa.
  {
    id: 'familia-numerosa',
    preguntas: ['Deducción por familia numerosa', 'Familia numerosa y Hacienda', 'Deducción por hijo con discapacidad', 'Ayudas de Hacienda para familias', 'Modelo 143'],
    claves: ['familia numerosa', '143', 'discapacidad a cargo'],
    respuesta: '**Familia numerosa**: **1.200 €** al año (general) o **2.400 €** (especial), más **600 €** por cada hijo por encima del número mínimo para ser numerosa. Hay deducciones parecidas de **1.200 €** por cada **ascendiente o descendiente con discapacidad** a tu cargo y por ser **ascendiente separado con dos hijos** sin pensión de alimentos. Se pueden cobrar por adelantado cada mes con el **modelo 143** o aplicarlas en la renta.' + AVISO,
    relacionadas: ['maternidad', 'minimo-personal'],
  },
  // Hipoteca y alquiler.
  {
    id: 'vivienda-deduccion',
    preguntas: ['¿Desgrava la hipoteca?', 'Deducción por vivienda habitual', '¿Puedo desgravar mi hipoteca?', 'Desgravar la compra de una casa', 'Deducción por alquiler de vivienda', '¿Desgrava el alquiler?'],
    claves: ['desgrava hipoteca', 'vivienda habitual', 'deduccion alquiler', 'desgrava alquiler'],
    respuesta: '• **Hipoteca**: solo desgrava si compraste tu vivienda habitual **antes del 1 de enero de 2013** (y ya aplicabas la deducción): un 15 % de hasta 9.040 € al año. Si compraste después, no hay deducción estatal (algunas comunidades ayudan a jóvenes).\n• **Alquiler** (como inquilino): la deducción estatal solo vale para contratos **anteriores a 2015**. Hoy lo habitual son las **deducciones autonómicas** por alquiler (sobre todo para jóvenes y rentas bajas): revísalas en el borrador.' + AVISO,
    relacionadas: ['deducciones', 'impuestos-alquiler'],
  },
  // Conjunta o individual.
  {
    id: 'conjunta-individual',
    preguntas: ['¿Conjunta o individual?', 'Declaración conjunta', '¿Me conviene hacer la renta conjunta?', 'Renta con mi pareja', 'Tributación conjunta'],
    claves: ['conjunta', 'individual', 'pareja', 'matrimonio'],
    respuesta: 'En la **conjunta**, la familia (matrimonio con sus hijos, o un progenitor con sus hijos) declara junta y se resta una **reducción de 3.400 €** (matrimonios) o **2.150 €** (familias monoparentales). Suele compensar cuando **uno de los dos gana poco o nada**. Si los dos tienen sueldos parecidos, casi siempre es mejor la **individual**. Las parejas de hecho no pueden declarar juntas entre ellas. Renta WEB te deja **comparar las dos** antes de elegir.' + AVISO,
    relacionadas: ['renta-pasos', 'minimo-personal'],
  },
  // IVA.
  {
    id: 'iva',
    preguntas: ['¿Qué es el IVA?', '¿Cuánto es el IVA?', 'Tipos de IVA', 'IVA reducido', 'Calcular el IVA'],
    claves: ['iva'],
    respuesta: 'El **IVA** es el impuesto que se paga al comprar. En España hay tres tipos: **21 %** general, **10 %** reducido (hostelería, transporte, algunos alimentos) y **4 %** superreducido (pan, leche, frutas, verduras, libros, medicamentos...). Para quitar el IVA del 21 % a un precio, divídelo entre 1,21. Pregúntame «¿cuánto es el 21 % de 80?» y lo calculo.' + AVISO,
    relacionadas: ['calc-porcentaje', 'autonomo-impuestos'],
  },
  // Alquiler cobrado.
  {
    id: 'impuestos-alquiler',
    preguntas: ['¿Cómo tributa el alquiler que cobro?', 'Impuestos por alquilar mi piso', 'Declarar un alquiler', 'Reducción por alquiler de vivienda', 'Alquilar una habitación y Hacienda'],
    claves: ['alquiler cobrado', 'alquilar piso', 'arrendamiento', 'casero'],
    respuesta: 'El alquiler que cobras es **rendimiento del capital inmobiliario** y va a la **base general**: declaras lo cobrado menos los gastos deducibles (IBI, comunidad, seguros, reparaciones, intereses de la hipoteca, amortización del 3 % del valor de la construcción...). Si es la **vivienda habitual del inquilino**, el rendimiento neto puede tener una **reducción** (su porcentaje depende de la fecha del contrato y la zona). Si tienes una segunda vivienda **vacía**, también tributa: se imputa una renta del 1,1 % o 2 % del valor catastral.' + AVISO,
    relacionadas: ['invertir-inmuebles', 'renta-declaracion', 'vender-vivienda-impuestos'],
  },
  // Comprar una vivienda.
  {
    id: 'comprar-vivienda-impuestos',
    preguntas: ['¿Qué impuestos se pagan al comprar una casa?', 'Impuestos al comprar un piso', '¿Qué es el ITP?', 'IVA de una vivienda nueva', 'Gastos de comprar una casa'],
    claves: ['itp', 'transmisiones', 'ajd', 'comprar casa', 'comprar piso'],
    respuesta: '• **Segunda mano**: **Impuesto de Transmisiones Patrimoniales (ITP)**, entre el **6 % y el 10 %** del precio según la comunidad (algo más en viviendas caras y rebajas para jóvenes o familias numerosas en muchas).\n• **Obra nueva**: **IVA del 10 %** + **Actos Jurídicos Documentados** (del 0,5 % al 1,5 %).\nSúmale notaría, registro y, con hipoteca, tasación. Calcula un **10–12 %** del precio aparte de la entrada.' + AVISO,
    relacionadas: ['hipoteca', 'vivienda-deduccion', 'vender-vivienda-impuestos'],
  },
  // Vender una vivienda.
  {
    id: 'vender-vivienda-impuestos',
    preguntas: ['¿Qué impuestos pago al vender mi casa?', 'Vender un piso y Hacienda', 'Plusvalía municipal', 'Ganancia por vender mi casa', 'Reinvertir en vivienda habitual'],
    claves: ['plusvalia municipal', 'vender casa', 'vender piso', 'reinvertir', 'reinversion'],
    respuesta: 'Al vender una vivienda pagas:\n• **IRPF** por la ganancia (precio de venta − precio de compra con sus gastos, impuestos y mejoras), en la **base del ahorro** (19 %–30 %). **No pagas** si tienes **más de 65 años** y es tu vivienda habitual, o si **reinviertes** el dinero en otra vivienda habitual en 2 años (si reinviertes una parte, queda exenta la parte proporcional).\n• **Plusvalía municipal**, al ayuntamiento, que **no se paga si vendes con pérdidas**. Plazo: 30 días hábiles.' + AVISO,
    relacionadas: ['ganancia-patrimonial', 'comprar-vivienda-impuestos'],
  },
  // Herencias y donaciones.
  {
    id: 'herencias-donaciones',
    preguntas: ['¿Cuánto se paga por una herencia?', 'Impuesto de sucesiones', 'Impuesto de donaciones', 'Me han dejado una herencia', 'Donar dinero a un hijo', 'Herencia'],
    claves: ['herencia', 'sucesiones', 'heredar', 'donacion'],
    respuesta: 'El **Impuesto de Sucesiones y Donaciones** lo regula **cada comunidad autónoma** y cambia muchísimo: entre padres, hijos y cónyuges, en varias (Madrid, Andalucía, Comunidad Valenciana...) hay **bonificaciones del 99 %**, y en otras se paga bastante más. Plazos: **6 meses** desde el fallecimiento para una herencia (se puede pedir otros 6) y **30 días hábiles** para una donación. Para aplicar las rebajas a una donación de dinero suele exigirse hacerla **ante notario**. Si heredas acciones o fondos, la ganancia acumulada hasta ese momento **no paga IRPF**.' + AVISO,
    relacionadas: ['patrimonio', 'modelos-hacienda'],
  },
  // Patrimonio.
  {
    id: 'patrimonio',
    preguntas: ['Impuesto sobre el patrimonio', '¿Quién paga el impuesto de patrimonio?', 'Impuesto a las grandes fortunas', 'Modelo 714'],
    claves: ['patrimonio', 'grandes fortunas', '714', '718'],
    respuesta: 'Lo pagan quienes tienen un **patrimonio neto** (bienes menos deudas) de más de **700.000 €**, con la **vivienda habitual exenta hasta 300.000 €**. Es autonómico: algunas comunidades, como Madrid, lo bonifican al 100 %. Pero existe además el **Impuesto Temporal de Solidaridad de las Grandes Fortunas** (modelo 718) para patrimonios de más de **3 millones**. Hay que presentar el **modelo 714** si sale a pagar o si tus bienes valen más de **2 millones**.' + AVISO,
    relacionadas: ['herencias-donaciones', 'patrimonio-neto'],
  },
  // Modelo 720 y 721.
  {
    id: 'modelo-720',
    preguntas: ['¿Qué es el modelo 720?', '¿Tengo que declarar mi cuenta en el extranjero?', 'Modelo 721 de criptomonedas', 'Cuenta en un banco de fuera', 'Bienes en el extranjero'],
    claves: ['720', '721', 'extranjero', 'fuera'],
    respuesta: 'Si tienes en el **extranjero** más de **50.000 €** en cuentas, valores o inmuebles (cada grupo por separado), debes informar con el **modelo 720** (de enero a marzo). Para **criptomonedas** en plataformas extranjeras por encima de 50.000 € existe el **modelo 721**. Es solo informativo: los rendimientos se declaran en la renta como siempre. Solo hay que volver a presentarlo si el valor sube más de 20.000 € respecto al último.' + AVISO,
    relacionadas: ['broker-extranjero-impuestos', 'cripto-impuestos', 'modelos-hacienda'],
  },
]);
