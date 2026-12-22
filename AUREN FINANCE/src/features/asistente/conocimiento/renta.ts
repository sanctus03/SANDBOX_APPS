// =============================================================================
// ASISTENTE · DECLARACIÓN DE LA RENTA, MODELOS Y SITUACIONES HABITUALES
// -----------------------------------------------------------------------------
// Cómo se hace la renta paso a paso, cómo entrar, plazos, pagar o cobrar,
// corregir errores, qué formularios (modelos) existen y dudas frecuentes: paro,
// autónomos, Bizum, efectivo, Wallapop, lotería, plan de pensiones...
// Cifras de la renta 2025 (presentada en 2026), comprobadas en la Agencia
// Tributaria. Cada respuesta recuerda confirmarlo.
// =============================================================================

// Ayuda para añadir el tema.
import { conTema } from './crear';
// Aviso común de las respuestas de impuestos.
import { AVISO } from './impuestos';

// Entradas sobre la declaración de la renta.
export const RENTA = conTema('impuestos', [
  // Qué es la declaración.
  {
    id: 'renta-declaracion',
    preguntas: ['¿Qué es la declaración de la renta?', 'Renta', 'La renta', 'Declaración de la renta', 'Hacer la renta', 'Ayuda con la renta'],
    claves: ['declaracion de la renta', 'renta'],
    respuesta: 'La **declaración de la renta** es la cuenta anual del IRPF: se suma lo que ganaste el año anterior (sueldo, paro, intereses, alquileres, ventas de inversiones...), se calcula el impuesto que te toca y se compara con lo que ya te **retuvieron**. Sale **a devolver** o **a pagar**. Se hace en primavera en la web o app de la **Agencia Tributaria** (Renta WEB). Puedo explicarte cómo hacerla paso a paso, los plazos, si estás obligado, cómo pagar, cómo corregir un error o qué revisar del borrador.' + AVISO,
    relacionadas: ['renta-pasos', 'renta-plazos', 'obligado-declarar', 'borrador-revisar'],
  },
  // Paso a paso.
  {
    id: 'renta-pasos',
    preguntas: ['¿Cómo hago la declaración de la renta paso a paso?', 'Pasos para hacer la renta', 'Hacer la renta yo mismo', '¿Cómo presento la renta?', 'Guía para hacer la declaración', 'Hacer la declaración por internet', 'Renta WEB'],
    claves: ['paso a paso', 'pasos', 'presentar', 'renta web'],
    respuesta: '1. Entra en la web o la app de la **Agencia Tributaria** → Renta → **Renta WEB**.\n2. Identifícate con **Cl@ve**, **certificado digital** o **número de referencia**.\n3. Revisa tus **datos personales** (estado civil, hijos, vivienda) y los **datos fiscales**: sueldos, retenciones, intereses, inmuebles...\n4. Añade lo que falte: alquileres, ventas en brókers extranjeros, donativos, plan de pensiones, **deducciones autonómicas**.\n5. Si estás casado o tienes hijos, compara **individual y conjunta**.\n6. Mira el resultado: **a devolver** (pon tu IBAN) o **a pagar** (domiciliar, pagar ya o en dos plazos).\n7. Pulsa **Presentar** y guarda el **justificante** en PDF.' + AVISO,
    relacionadas: ['renta-acceso', 'borrador-revisar', 'renta-plazos'],
  },
  // Cómo entrar.
  {
    id: 'renta-acceso',
    preguntas: ['¿Cómo entro en la renta?', '¿Qué es el número de referencia?', '¿Cómo consigo la Cl@ve?', 'Certificado digital para la renta', 'No puedo entrar en la renta', 'Cl@ve PIN', '¿Cómo entro en Renta WEB?'],
    claves: ['numero de referencia', 'clave', 'cl@ve', 'certificado', 'casilla 0505', 'entrar'],
    respuesta: 'Hay tres formas de identificarte:\n• **Cl@ve** (Cl@ve Móvil o PIN): te registras una vez (por internet con el DNI, por videollamada o en una oficina) y después entras con la app.\n• **Certificado digital** o **DNI electrónico**.\n• **Número de referencia**: solo sirve para la renta. Se pide en la web con tu **DNI**, su **fecha de validez o de expedición** y el importe de la **casilla 0505** de la renta del año anterior (si no la hiciste, tu **IBAN**).' + AVISO,
    relacionadas: ['renta-pasos'],
  },
  // Plazos.
  {
    id: 'renta-plazos',
    preguntas: ['¿Cuándo empieza la renta?', 'Plazos de la renta', '¿Hasta cuándo puedo presentar la renta?', 'Calendario de la renta', 'Fecha límite de la renta', 'Hacer la renta por teléfono', 'Cita previa para la renta', '¿Cuándo se hace la renta?'],
    claves: ['plazo', 'plazos', 'cuando empieza', 'calendario', 'fecha limite', 'cita previa', 'telefono'],
    respuesta: 'La campaña es en la **primavera del año siguiente**. Como referencia, la de la renta 2025 fue:\n• Por internet: del **8 de abril al 30 de junio de 2026**.\n• Por teléfono: desde el 6 de mayo (cita desde el 29 de abril).\n• En oficinas: desde el 1 de junio (cita desde el 29 de mayo).\n• Si sale a pagar y la **domicilias**: hasta el **25 de junio**.\nLa renta de lo que ganas este año se presentará entre abril y junio del año que viene; la Agencia Tributaria publica las fechas exactas a principios de año.' + AVISO,
    relacionadas: ['renta-pasos', 'renta-pagar', 'renta-fuera-plazo'],
  },
  // Obligación de declarar.
  {
    id: 'obligado-declarar',
    preguntas: ['¿Estoy obligado a hacer la renta?', '¿Tengo que declarar?', 'Límite para hacer la declaración', 'Si gano menos de 22.000 €, ¿declaro?', 'Dos pagadores', 'Segundo pagador', '¿Tengo que hacer la renta si gano 18.000 €?'],
    claves: ['obligado', 'tengo que declarar', '22000', 'pagadores', 'pagador'],
    respuesta: 'En la renta 2025 **no estás obligado** si solo tuviste, por ejemplo:\n• Sueldo o pensión de **un pagador** de hasta **22.000 €** brutos al año.\n• De **varios pagadores**, hasta **15.876 €** (o hasta 22.000 € si el segundo y siguientes te pagaron en total 1.500 € o menos). El **paro** cuenta como otro pagador.\n• Intereses, dividendos y ganancias **con retención** de hasta **1.600 €**.\n• Rentas de inmuebles imputadas o **Letras del Tesoro** de hasta **1.000 €**.\n**Siempre** tienen que declarar los **autónomos**, quienes cobran el **ingreso mínimo vital** y quien quiera aplicar ciertas deducciones o reducciones (plan de pensiones, hipoteca de antes de 2013...). Aunque no estés obligado, **puede salirte a devolver**: mira el borrador.' + AVISO,
    relacionadas: ['renta-declaracion', 'irpf-paro-prestaciones', 'borrador-revisar'],
  },
  // Revisar el borrador.
  {
    id: 'borrador-revisar',
    preguntas: ['¿Qué tengo que revisar del borrador?', '¿Confirmo el borrador sin mirarlo?', 'Borrador de la renta', '¿Qué son los datos fiscales?', 'Errores típicos de la renta', 'Datos fiscales'],
    claves: ['borrador', 'datos fiscales', 'revisar', 'errores'],
    respuesta: 'Nunca confirmes el borrador sin mirarlo. Revisa:\n• **Familia**: hijos, discapacidad, ascendientes, estado civil.\n• **Vivienda**: inmuebles a tu nombre (una segunda vivienda imputa renta) y alquileres.\n• **Sueldos y retenciones** de todos los pagadores (y el paro).\n• **Inversiones**: ventas de acciones, fondos o cripto (los brókers extranjeros no informan).\n• **Deducciones** que Hacienda puede no saber: autonómicas (alquiler joven, guardería, estudios...), maternidad, familia numerosa.\n• **Plan de pensiones**, donativos y cuotas sindicales.\nLos **datos fiscales** son lo que Hacienda ya sabe de ti (lo que le informan empresas, bancos, notarios...); el borrador se hace con ellos.' + AVISO,
    relacionadas: ['deducciones', 'renta-pasos', 'conjunta-individual'],
  },
  // Pagar.
  {
    id: 'renta-pagar',
    preguntas: ['Me sale a pagar la renta, ¿qué hago?', '¿Puedo pagar la renta en dos plazos?', 'Fraccionar el pago de la renta', 'Domiciliar el pago de la renta', 'Aplazar el pago de la renta', 'No puedo pagar la renta', 'Me sale a pagar'],
    claves: ['a pagar', 'fraccionar', 'dos plazos', 'domiciliar', 'aplazar', 'aplazamiento'],
    respuesta: 'Si te sale **a pagar** puedes:\n• **Domiciliarlo**: presentas antes del **25 de junio** y te lo cobran el **30 de junio**.\n• Pagar al momento con tarjeta o con un **NRC** de tu banco.\n• **Dividirlo en dos plazos sin intereses**: el **60 %** al presentar y el **40 %** restante el **5 de noviembre** (domiciliado).\n• Si no puedes, pedir un **aplazamiento** (con intereses de demora).\nPara que no se repita, pide a tu empresa que **suba tu retención**.' + AVISO,
    relacionadas: ['retencion-irpf', 'renta-plazos', 'renta-fuera-plazo'],
  },
  // Devolución.
  {
    id: 'renta-devolucion',
    preguntas: ['¿Cuándo me devuelven la renta?', '¿Cuánto tarda la devolución de la renta?', 'Estado de mi devolución', 'No me han devuelto la renta', 'Me sale a devolver'],
    claves: ['devolucion', 'devuelven', 'a devolver', 'tarda'],
    respuesta: 'Hacienda tiene hasta **6 meses** desde el final de la campaña (o desde que presentas, si fue fuera de plazo) para devolverte. Las declaraciones sencillas suelen cobrarse en **días o pocas semanas**. Puedes ver cómo va en la web o app de la Agencia Tributaria → «Consultar estado de tramitación». Si se pasan de los 6 meses, te pagan también **intereses de demora**. Si la revisan, te llegará una carta pidiendo justificantes.' + AVISO,
    relacionadas: ['renta-corregir', 'renta-pagar'],
  },
  // Corregir un error.
  {
    id: 'renta-corregir',
    preguntas: ['Me he equivocado en la renta', '¿Cómo corrijo la declaración presentada?', 'Rectificar la renta', 'Declaración complementaria', 'Se me olvidó algo en la renta', 'Modificar la renta presentada', 'Me equivoqué en la declaración'],
    claves: ['equivocado', 'corregir', 'rectificar', 'rectificativa', 'complementaria', 'modificar'],
    respuesta: 'Se corrige desde **Renta WEB** con una **autoliquidación rectificativa**, tanto si el error es a tu favor como en tu contra: entra en «Modificar declaración», cambia lo necesario, marca la **casilla 103** y preséntala.\n• Si ahora te devuelven más o pagas menos, Hacienda lo revisa y te devuelve la diferencia.\n• Si ahora pagas más, ingresas la diferencia (si es tras el plazo, con un pequeño recargo).\nNo hay límite de correcciones. Hacerlo **antes de que Hacienda te escriba** evita sanciones.' + AVISO,
    relacionadas: ['renta-fuera-plazo', 'renta-devolucion'],
  },
  // Fuera de plazo.
  {
    id: 'renta-fuera-plazo',
    preguntas: ['Se me ha pasado el plazo de la renta', 'Presentar la renta fuera de plazo', '¿Qué pasa si no hago la renta?', 'Recargo por presentar tarde la renta', 'Multa por no presentar la renta'],
    claves: ['fuera de plazo', 'tarde', 'recargo', 'multa', 'sancion', 'se me ha pasado'],
    respuesta: 'Preséntala igual, cuanto antes, desde Renta WEB.\n• Si sale **a pagar**: **recargo** del 1 % más un 1 % por cada mes completo de retraso (hasta 12 meses); a partir del año, un 15 % más intereses. Sin sanción, si lo haces antes de que Hacienda te lo pida.\n• Si sale **a devolver** y estabas obligado, puede haber una multa fija pequeña (100 € si la presentas por tu cuenta).\nSi no la presentas y Hacienda lo descubre, la **sanción** es mucho mayor (del 50 % al 150 % de lo que debías).' + AVISO,
    relacionadas: ['renta-corregir', 'renta-plazos'],
  },
  // Formularios (modelos).
  {
    id: 'modelos-hacienda',
    preguntas: ['¿Qué formularios tengo que presentar a Hacienda?', 'Modelos de Hacienda', '¿Qué es el modelo 100?', 'Formularios de Hacienda', 'Lista de modelos de Hacienda', 'Formularios', '¿Qué modelos hay que presentar?'],
    claves: ['modelo', 'modelos', 'formulario', 'formularios', '100'],
    respuesta: 'Los más habituales para particulares:\n• **100**: declaración de la renta (IRPF).\n• **145**: tus datos familiares para que la empresa calcule la retención.\n• **140** y **143**: cobrar por adelantado la deducción por maternidad o familia numerosa.\n• **720**: bienes en el extranjero de más de 50.000 €; **721**: criptomonedas en el extranjero de más de 50.000 €.\n• **714**: patrimonio; **718**: solidaridad de las grandes fortunas.\n• Herencias, donaciones y compra de vivienda usada: modelos de tu **comunidad autónoma**.\nSi eres autónomo: **036** (alta), **130** (IRPF trimestral), **303** (IVA trimestral), **390** (resumen anual del IVA) y **111/115** (retenciones que practicas).' + AVISO,
    relacionadas: ['renta-pasos', 'autonomo-impuestos', 'modelo-720'],
  },
  // Autónomos.
  {
    id: 'autonomo-impuestos',
    preguntas: ['¿Qué impuestos paga un autónomo?', 'Soy autónomo, ¿qué tengo que presentar?', 'Modelo 130 y 303', 'Trimestres del autónomo', 'IVA trimestral', 'Retención en las facturas'],
    claves: ['autonomo', 'autonomos', '130', '303', 'trimestre', 'trimestral', 'facturas'],
    respuesta: 'Cada trimestre (del 1 al 20 de abril, julio y octubre, y del 1 al 30 de enero):\n• **Modelo 303**: el **IVA** que cobraste menos el que pagaste en gastos del negocio.\n• **Modelo 130**: un **20 %** de tu beneficio del año hasta ese trimestre, a cuenta del IRPF (no lo presentas si al menos el 70 % de tus ingresos ya llevan retención).\nEn enero, además, el **390** (resumen del IVA). Si eres profesional, en las facturas a empresas aplicas una **retención del 15 %** (**7 %** los primeros años). En la renta declaras la actividad aunque ganes poco: los autónomos **siempre** están obligados. Y cada mes pagas la **cuota de autónomos** a la Seguridad Social, según tus ingresos.' + AVISO,
    relacionadas: ['modelos-hacienda', 'iva', 'ingresos-irregulares'],
  },
  // Paro, bajas, despido, becas.
  {
    id: 'irpf-paro-prestaciones',
    preguntas: ['¿El paro tributa en la renta?', '¿Tengo que declarar el paro?', '¿La baja por maternidad paga IRPF?', '¿Tributa la indemnización por despido?', 'Prestaciones exentas', 'Becas y Hacienda'],
    claves: ['paro', 'desempleo', 'sepe', 'despido', 'indemnizacion', 'becas', 'baja'],
    respuesta: '• **Paro**: sí tributa, como un sueldo. El SEPE cuenta como **otro pagador**: si te pagó más de 1.500 €, el límite para no declarar baja a **15.876 €**.\n• **Prestación por nacimiento** (maternidad o paternidad): **exenta**.\n• **Indemnización por despido**: exenta hasta lo que marca la ley, con un máximo de **180.000 €**; lo que pase, tributa.\n• **Becas públicas** para estudiar: exentas en general.\n• **Ingreso mínimo vital**: exento, pero obliga a declarar a toda la familia.' + AVISO,
    relacionadas: ['obligado-declarar', 'renta-declaracion'],
  },
  // Plan de pensiones.
  {
    id: 'pensiones-impuestos',
    preguntas: ['¿Cómo tributa el rescate del plan de pensiones?', 'Rescatar el plan de pensiones', 'Impuestos al cobrar el plan de pensiones', '¿Cuánto me ahorro con el plan de pensiones?', 'Sacar el dinero del plan de pensiones'],
    claves: ['rescate', 'rescatar', 'plan de pensiones', 'sacar'],
    respuesta: 'Lo que aportas (hasta **1.500 €** al año en un plan individual; hasta 10.000 € en total contando el de empresa, y los autónomos hasta 5.750 € con planes simplificados) **se resta de tu base general**: ese año te ahorras tu tipo marginal (24 %, 30 %, 37 %...). Pero al **rescatarlo**, todo lo que sacas (aportaciones + ganancias) tributa como **sueldo**, no como ahorro. Trucos: rescatarlo **poco a poco** en varios años para no subir de tramo; lo aportado antes de 2007 puede tener una **reducción del 40 %** si lo cobras de una vez (con plazos). Desde 2025 puedes sacar lo aportado hace **más de 10 años**.' + AVISO,
    relacionadas: ['plan-pensiones', 'tipo-marginal', 'productos-exentos'],
  },
  // Wallapop, Vinted.
  {
    id: 'ingresos-extra-declarar',
    preguntas: ['¿Tengo que declarar lo que vendo en Wallapop?', 'Vender cosas de segunda mano y Hacienda', 'Vinted y Hacienda', '¿Hacienda sabe lo que vendo por internet?', 'Ingresos extra en la renta'],
    claves: ['wallapop', 'vinted', 'ebay', 'segunda mano', 'dac7'],
    respuesta: 'Plataformas como **Wallapop, Vinted o eBay** informan a Hacienda de quien vende **30 o más artículos o más de 2.000 €** al año. Vender **tus cosas usadas** casi nunca paga impuestos: normalmente las vendes por menos de lo que te costaron (y esa pérdida no se puede compensar). Pero si **compras para revender** o lo haces de forma habitual, es una **actividad económica**: hay que declararla y quizá darte de alta como autónomo.' + AVISO,
    relacionadas: ['bizum-hacienda', 'autonomo-impuestos'],
  },
  // Bizum.
  {
    id: 'bizum-hacienda',
    preguntas: ['¿Hacienda controla los Bizum?', 'Bizum y Hacienda', '¿Tengo que declarar los Bizum?', 'Me han hecho muchos Bizum', 'Bizum entre amigos'],
    claves: ['bizum'],
    respuesta: 'Desde 2026, los bancos informan a Hacienda cada mes del total cobrado por **Bizum** por **empresas, autónomos y profesionales**. Los Bizum **entre particulares** (pagar la cena a medias, devolver dinero a un amigo) **no se comunican** y no hay que declararlos. Otra cosa es cobrar por Bizum un **alquiler** o un **trabajo**: eso es un ingreso que va en la renta, se pague como se pague.' + AVISO,
    relacionadas: ['efectivo-hacienda', 'ingresos-extra-declarar'],
  },
  // Efectivo.
  {
    id: 'efectivo-hacienda',
    preguntas: ['¿Hacienda controla el dinero en efectivo?', 'Ingresar efectivo en el banco', 'Límite de pagos en efectivo', 'Sacar mucho dinero del banco', 'Billetes de 500'],
    claves: ['efectivo', 'ingresar efectivo', 'billetes', '3000'],
    respuesta: '• Los bancos informan a Hacienda de los **ingresos y retiradas de efectivo de más de 3.000 €** y de los movimientos con **billetes de 500 €**.\n• Los **pagos en efectivo** están limitados a **1.000 €** cuando una de las partes es empresa o autónomo.\n• Ingresar dinero que no puedes justificar puede considerarse **ganancia no justificada** y tributar en la base general. Guarda justificantes (venta de un coche, una herencia, ahorros de casa...).' + AVISO,
    relacionadas: ['bizum-hacienda'],
  },
  // Lotería.
  {
    id: 'premios-loteria',
    preguntas: ['¿Cuánto se lleva Hacienda de la lotería?', 'Impuestos de un premio de lotería', 'Me ha tocado la lotería', '¿Se declaran los premios?', 'Premio del Gordo'],
    claves: ['loteria', 'premio', 'gordo', 'once', 'apuestas'],
    respuesta: 'Los premios de **Loterías y Apuestas del Estado, ONCE y Cruz Roja** están exentos hasta **40.000 €** por décimo o apuesta; lo que pase paga un **gravamen especial del 20 %**, que te retienen al cobrar, y no se incluyen en la renta. Ejemplo: 100.000 € → 20 % de 60.000 = **12.000 €**. Otros premios (concursos, sorteos de empresas, apuestas en casas privadas) sí van a la renta, en la base general.' + AVISO,
    relacionadas: ['renta-declaracion'],
  },
]);
