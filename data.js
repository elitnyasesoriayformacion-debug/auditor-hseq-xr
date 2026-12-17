// Datos del escenario «Metalúrgica Andina S.A.S.» — Auditor HSEQ XR
// Basado en la Unidad 1 del Diplomado en Gerencia Integral de Sistemas de Gestión HSEQ (ISO 9001, 14001, 45001, HLS).

export const COMPANY = {
  name: 'Metalúrgica Andina S.A.S.',
  date: '12 de noviembre de 2025',
  ctx: 'Metalúrgica Andina S.A.S. es una empresa colombiana (Soacha, Cundinamarca) de 85 trabajadores que fabrica piezas metálicas estampadas y soldadas con acabado en pintura electrostática en polvo (la línea de pintura se instaló en 2024). Declara un sistema integrado HSEQ (ISO 9001:2015, ISO 14001:2015 e ISO 45001:2018) implementado por etapas con consultores distintos. Hoy se realiza la auditoría interna integrada anual (12 de noviembre de 2025). Las plantas: oficinas (gerencia y SST/HSEQ), recepción, bodega de químicos y materias primas, planta de producción (prensa, soldadura, pintura, ensamble, inspección) y patio de residuos.'
};

export const NORMS = {
  '9001': 'ISO 9001:2015 · Calidad',
  '14001': 'ISO 14001:2015 · Ambiental',
  '45001': 'ISO 45001:2018 · SST'
};

const C = {
  '4.1': 'Comprensión de la organización y de su contexto',
  '4.2': 'Necesidades y expectativas de las partes interesadas',
  '4.3': 'Alcance del sistema de gestión',
  '4.4': 'Sistema de gestión y sus procesos',
  '5.1': 'Liderazgo y compromiso',
  '5.2': 'Política',
  '5.3': 'Roles, responsabilidades y autoridades',
  '6.1': 'Acciones para abordar riesgos y oportunidades',
  '6.2': 'Objetivos y planificación para lograrlos',
  '7.1': 'Recursos',
  '7.2': 'Competencia',
  '7.3': 'Toma de conciencia',
  '7.4': 'Comunicación',
  '7.5': 'Información documentada',
  '7.5.3': 'Control de la información documentada',
  '8.1': 'Planificación y control operacional',
  '9.1': 'Seguimiento, medición, análisis y evaluación',
  '9.2': 'Auditoría interna',
  '9.3': 'Revisión por la dirección',
  '10.2': 'No conformidad y acción correctiva',
  '10.3': 'Mejora continua'
};
function mk(nums, over) { return nums.map(n => [n, (over && over[n]) || C[n]]); }

const base = ['4.1','4.2','4.3','4.4','5.1','5.2','5.3','6.1','6.2','7.1','7.2','7.3','7.4','7.5','8.1','9.1','9.2','9.3','10.2','10.3'];
export const CLAUSES = {
  '9001': mk(['4.1','4.2','4.3','4.4','5.1','5.2','5.3','6.1','6.2','7.1','7.1.5','7.2','7.3','7.4','7.5','7.5.3','8.1','8.4','8.5','8.6','8.7','9.1','9.1.2','9.2','9.3','10.2','10.3'],
    { '7.1.5': 'Recursos de seguimiento y medición', '8.4': 'Control de procesos, productos y servicios suministrados externamente', '8.5': 'Producción y provisión del servicio', '8.6': 'Liberación de productos y servicios', '8.7': 'Control de las salidas no conformes', '9.1.2': 'Satisfacción del cliente' }),
  '14001': mk(['4.1','4.2','4.3','4.4','5.1','5.2','5.3','6.1','6.1.2','6.1.3','6.2','7.1','7.2','7.3','7.4','7.5','8.1','8.2','9.1','9.1.2','9.2','9.3','10.2','10.3'],
    { '6.1.2': 'Aspectos ambientales', '6.1.3': 'Requisitos legales y otros requisitos', '8.2': 'Preparación y respuesta ante emergencias', '9.1.2': 'Evaluación del cumplimiento' }),
  '45001': mk(['4.1','4.2','4.3','4.4','5.1','5.2','5.3','5.4','6.1','6.1.2','6.1.3','6.2','7.1','7.2','7.3','7.4','7.5','8.1','8.1.2','8.1.3','8.1.4','8.2','9.1','9.1.2','9.2','9.3','10.2','10.3'],
    { '5.4': 'Consulta y participación de los trabajadores', '6.1.2': 'Identificación de peligros y evaluación de riesgos', '6.1.3': 'Determinación de requisitos legales y otros', '8.1.2': 'Eliminar peligros y reducir riesgos para la SST', '8.1.3': 'Gestión del cambio', '8.1.4': 'Compras', '8.2': 'Preparación y respuesta ante emergencias', '9.1.2': 'Evaluación del cumplimiento', '10.2': 'Incidentes, no conformidades y acción correctiva' })
};

export const TYPES = ['NC mayor', 'NC menor', 'Observación', 'Oportunidad de mejora', 'Fortaleza'];

export const ZONES = {
  corredor: { name: 'Recepción', rect: [-8, -14, 8, -2], spawn: [0, -11, Math.PI] },
  oficina: { name: 'Oficinas · Gerencia y SST', rect: [-20, -14, -8, -2], spawn: [-9.2, -8, Math.PI / 2] },
  bodega: { name: 'Bodega de químicos', rect: [8, -14, 20, -2], spawn: [9.2, -8, -Math.PI / 2] },
  planta: { name: 'Planta de producción', rect: [-20, -2, 20, 14], spawn: [0, 0.2, Math.PI] },
  patio: { name: 'Patio de residuos', rect: [8, 14, 20, 26], spawn: [14, 15.5, Math.PI] }
};

export const OPENING = [
  { t: 'Confirmar objetivo, alcance y criterios de la auditoría (ISO 9001, 14001 y 45001)', ok: true },
  { t: 'Explicar que la auditoría es por muestreo y se basa en evidencia objetiva', ok: true },
  { t: 'Acordar guías, acompañantes y disponibilidad de las personas a entrevistar', ok: true },
  { t: 'Definir canales de comunicación y la hora de la reunión de cierre', ok: true },
  { t: 'Aclarar la confidencialidad de la información y cómo se presentarán los hallazgos', ok: true },
  { t: 'Revisar las reglas de seguridad y emergencia que debe cumplir el auditor en planta', ok: true },
  { t: 'Avisar de antemano qué hallazgos va a tener la empresa para que los corrijan hoy', ok: false },
  { t: 'Pedir que «todo esté perfecto» y que el personal responda lo que está en el manual', ok: false },
  { t: 'Anunciar que se revisará el 100 % de los registros de los últimos 10 años', ok: false }
];

// Hotspots: kind = 'finding' (hay una no conformidad), 'ok' (buena práctica), 'clue' (pista), 'archive' (abre la carpeta)
export const HOTSPOTS = [
  { id: 'h_cartelera', name: 'Cartelera institucional', kind: 'clue', pos: [0, -4.8], shape: 'cartelera',
    obs: 'Cartelera en recepción con el organigrama, el mapa de evacuación y la «Política Integrada de Gestión HSEQ». La política exhibida tiene fecha 12/03/2019, versión 1, y el espacio de la firma del Gerente General está en blanco.' },
  { id: 'h_archivo', name: 'Archivo de gestión documental', kind: 'archive', pos: [-12, -3.4], shape: 'archivo',
    obs: 'Archivador de la oficina HSEQ. Aquí puedes solicitar los documentos y registros del sistema. Se abre la carpeta de evidencias.' },
  { id: 'h_botiquin', name: 'Botiquín de primeros auxilios (oficina)', kind: 'ok', pos: [-19.6, -8], shape: 'botiquin',
    obs: 'Botiquín tipo B señalizado, con inventario firmado mensualmente (última revisión: 04/11/2025), elementos vigentes y camilla rígida a un lado.' },
  { id: 'h_derrame', name: 'Zona de canecas de aceite (bodega)', kind: 'finding', pos: [16, -10], shape: 'derrame',
    obs: 'Charco de aceite hidráulico de ≈ 1 m² junto a las canecas de 55 gal. Hay marcas de goteo en el piso y no existe bandeja de contención. No se ve material absorbente; el kit antiderrames está abierto y vacío (sin sepiolita).' },
  { id: 'h_sds', name: 'Estantería de químicos y hojas de seguridad', kind: 'ok', pos: [19.3, -5.5], shape: 'sds',
    obs: 'Estantería de químicos segregada por compatibilidad, con rotulado SGA/GHS y una carpeta de hojas de seguridad (SDS) accesible en la entrada, con índice y fechas de 2024–2025.' },
  { id: 'h_prensa', name: 'Prensa de columna', kind: 'finding', pos: [-12, 4], shape: 'prensa',
    obs: 'Prensa de columna en operación. La guarda fija del punto de operación está desmontada y apoyada contra la pared. No hay cortina de luz ni mando a dos manos, y el piso sin demarcación de zona segura. Una calcomanía dice «No operar sin guarda».' },
  { id: 'h_soldadura', name: 'Puesto de soldadura MIG', kind: 'ok', pos: [-16, 10], shape: 'soldadura',
    obs: 'Puesto de soldadura con extracción localizada operando, pantalla de protección contra radiación, soldador con careta, guantes de carnaza, peto, polainas y respirador. Cilindros asegurados con cadena y válvula con capuchón.' },
  { id: 'h_procedimiento', name: 'Puesto de ensamble', kind: 'finding', pos: [-6, 7], shape: 'procedimiento',
    obs: 'En el puesto de ensamble hay impreso «PR-PRO-07 Ensamble de conjuntos», versión 2 (año 2022), con anotaciones a mano y sin sello de «copia controlada».' },
  { id: 'h_pintura', name: 'Línea de pintura electrostática', kind: 'clue', pos: [-2, 10], shape: 'pintura',
    obs: 'Cabina de pintura en polvo y horno de curado. Placa de los equipos: instalación 2024. En estantes: cuñetes de pintura y solvente para limpieza; trapos usados en una caneca metálica abierta. Hay un ducto de extracción que sale al exterior.' },
  { id: 'h_lavaojos', name: 'Ducha y lavaojos de emergencia', kind: 'ok', pos: [2.5, 12.6], shape: 'lavaojos',
    obs: 'Estación de ducha y lavaojos cerca de la cabina de pintura: señalizada, sin obstáculos, con registro de prueba semanal al día (última: 10/11/2025).' },
  { id: 'h_extintor', name: 'Columna central · extintor', kind: 'finding', pos: [6, 2], shape: 'extintor',
    obs: 'Extintor multipropósito de 10 lb sobre la columna. La etiqueta de recarga indica vencimiento 03/2025. Frente a él hay estibas apiladas con producto en proceso, a unos 40 cm del equipo, que impiden el acceso rápido.' },
  { id: 'h_pnc', name: 'Zona de inspección final', kind: 'finding', pos: [4, 10], shape: 'pnc',
    obs: 'Estiba de ≈ 120 piezas. 18 de ellas, con rebabas y desviación dimensional según la hoja de inspección, están mezcladas con las conformes. No tienen tarjeta roja ni área de segregación; la tarjeta de «producto no conforme» está en blanco.' },
  { id: 'h_calibre', name: 'Mesa de metrología · calibrador pie de rey', kind: 'finding', pos: [13.5, 3.5], shape: 'calibre',
    obs: 'Calibrador pie de rey digital en uso para inspeccionar el lote actual. Etiqueta de calibración: «Próxima calibración: 15/08/2025».' },
  { id: 'h_micro', name: 'Micrómetro de exteriores', kind: 'ok', pos: [17, 3.5], shape: 'calibre',
    obs: 'Micrómetro de exteriores en su estuche, con certificado de calibración trazable y etiqueta vigente hasta 02/2026.' },
  { id: 'h_salida', name: 'Salida de emergencia (planta)', kind: 'ok', pos: [-19.5, 12], shape: 'salida',
    obs: 'Salida de emergencia con barra antipánico, señal fotoluminiscente, ruta demarcada en piso y libre de obstáculos. La puerta abre en el sentido de la evacuación.' },
  { id: 'h_residuos', name: 'Contenedores del patio', kind: 'finding', pos: [14, 19.5], shape: 'residuos',
    obs: 'En los contenedores del patio se ven trapos impregnados con solvente y envases vacíos de pintura mezclados con basura ordinaria. No hay demarcación, cubierta ni cuarto de residuos peligrosos. Hay algo de líquido en el piso, bajo los contenedores.' },
  { id: 'h_reciclaje', name: 'Punto ecológico (aprovechables)', kind: 'ok', pos: [10.5, 22.5], shape: 'reciclaje',
    obs: 'Punto ecológico techado con recipientes identificados por color (blanco, negro, verde, azul), planilla de pesaje mensual de aprovechables y certificado de entrega a una asociación de recicladores.' }
];

export const PERSONAS = [
  { id: 'p_gerente', name: 'Carlos Mejía', role: 'Gerente General', pos: [-11, -11], color: 0x2c3e66, skin: 0xe0b08c, pitch: 0.8, zone: 'oficina',
    greeting: 'Buenos días. Tengo poco tiempo, pero adelante, pregunte lo que necesite.',
    facts: 'Dirige la empresa hace 12 años. Mantiene ISO por exigencia de clientes grandes del sector automotriz. Cree que SST y ambiente son costos. La política integrada la hizo una consultora en 2019 y nunca se ha revisado ni él la ha firmado. La revisión por la dirección de 2024 la hizo en una hora, solo con producción y auditoría; las quejas de clientes (9 en 2024, 3 por rebabas) las lleva ventas en Excel y no se analizaron ahí. No maneja numerales. Le molesta que le quiten tiempo.',
    style: 'Directo, algo impaciente, orientado a producción y costos. Se pone a la defensiva si lo acusan, pero reconoce si le muestran evidencia clara.',
    canned: [
      [/(pol[ií]tica|firma)/i, 'La política la hizo la consultora en 2019. Está en la cartelera, todos la conocen... o deberían. Marcela se encarga de eso.'],
      [/(queja|cliente|satisfacci)/i, 'Quejas siempre hay. Ventas las lleva en un Excel. En la revisión miramos lo de producción y las auditorías.'],
      [/(revisi[oó]n por la direcci[oó]n|acta)/i, 'La hicimos en enero, rapidito, porque el tiempo es oro. Marcela tiene el acta.'],
      [/(presupuesto|recurso|inversi)/i, 'Presupuesto hay el justo; lo de seguridad y ambiente es costoso, pero lo necesario lo hacemos.']
    ] },
  { id: 'p_sst', name: 'Marcela Rojas', role: 'Coordinadora HSEQ', pos: [-15, -6], color: 0x6d2e6d, skin: 0xd8a47f, pitch: 1.25, zone: 'oficina',
    greeting: 'Hola, bienvenido(a). Soy Marcela, coordino calidad, ambiente y SST. ¿Por dónde quiere empezar?',
    facts: 'Ingeniera industrial, 2 años en la empresa, lleva sola los tres sistemas con un auxiliar de medio tiempo y se siente sobrecargada. Sabe que el IPEVR y la matriz de aspectos no se actualizan desde 2021–2022 y que la línea de pintura (2024) se instaló sin gestión del cambio por un pedido urgente. La matriz legal es de 2020 y aún cita la Resolución 1111 de 2017 (derogada por la 0312 de 2019). El COPASST solo se ha reunido 3 veces este año por falta de quórum: los operarios temen perder producción. Los tres sistemas tienen procedimientos de control documental y formatos de acción correctiva distintos porque se montaron en épocas distintas con consultores distintos. Está orgullosa del plan de emergencias vigente y del simulacro de septiembre. Colabora, pero pide apoyo de la gerencia.',
    style: 'Colaboradora, técnica, algo agotada; admite fallas con franqueza si le preguntan con respeto, y pide recursos.',
    canned: [
      [/(ipevr|peligro|matriz de riesgo)/i, 'La matriz de peligros es de 2021. Sé que hay que actualizarla, pero estoy sola con los tres sistemas.'],
      [/(copasst|comit[eé])/i, 'Nos hemos reunido tres veces. Cuesta el quórum, los muchachos no quieren salir de la línea.'],
      [/(legal|normativ|1111|0312)/i, 'La matriz legal la hizo la consultora en 2020; toca revisarla.'],
      [/(documento|procedimiento|formato)/i, 'Cada sistema tiene su procedimiento de documentos; se montaron en épocas distintas. Es un enredo, lo sé.'],
      [/(emergencia|simulacro)/i, 'Tenemos plan de emergencias vigente y el simulacro fue en septiembre. De eso sí estoy orgullosa.']
    ] },
  { id: 'p_operario', name: 'Jhon Bermúdez', role: 'Operario de prensa', pos: [-9.6, 5.2], color: 0xe8a317, skin: 0xb98563, pitch: 1.1, zone: 'planta',
    greeting: '¿Sí? Dígame, señor/señora... estoy en turno, no me puedo demorar mucho.',
    facts: 'Lleva 8 meses, bachiller, tuvo una inducción de 1 hora y nunca una capacitación específica de riesgos de la prensa. Hace dos semanas quitó la guarda de la prensa «porque estorbaba para sacar las piezas», con aval verbal del supervisor por cumplir la producción; casi se atrapa la mano. No sabe qué dice la política HSEQ ni cuáles son los objetivos. En emergencia sabe que hay que salir por la puerta pero no conoce el punto de encuentro. Usa tapones auditivos a veces. Es amable, pero teme que lo regañen o lo despidan.',
    style: 'Amable, nervioso, habla coloquial y sencillo; no conoce términos técnicos ni normas. Si el auditor es amable y tranquilizador, se abre; si lo presionan, se cierra.',
    canned: [
      [/(guarda|protecci[oó]n|prensa)/i, 'Eh... la guarda la quité hace unos días porque estorbaba. El jefe me dijo que mientras sacábamos el pedido, pues, que sí.'],
      [/(pol[ií]tica|objetivo)/i, '¿La política? Pues... no sé, creo que está en la cartelera, nunca la he leído.'],
      [/(capacit|inducci)/i, 'Me dieron una inducción de una hora cuando entré. De la prensa me enseñó un compañero.'],
      [/(emergencia|evacua|encuentro)/i, 'Si suena la alarma uno sale por la puerta. El punto de encuentro... no sé bien dónde queda.']
    ] },
  { id: 'p_almacen', name: 'Luz Dary Pardo', role: 'Almacenista', pos: [11, -5], color: 0x2e6d57, skin: 0xc99070, pitch: 1.3, zone: 'bodega',
    greeting: 'Buenas. La bodega es mi responsabilidad, pregunte con confianza.',
    facts: 'Lleva 3 años como almacenista. Los trapos con solvente y los envases de pintura los lleva al contenedor del patio, junto con la basura, porque «el gestor viene cada 3 meses» y no hay cuarto de residuos peligrosos. Hace 8 días se regó aceite hidráulico de una caneca; lo limpió con trapos y con la sepiolita del kit, que se acabó y nadie ha repuesto. Mantiene las hojas de seguridad al día y la bodega segregada por compatibilidad (está orgullosa). No sabe qué es un aspecto ambiental ni lo que es un impacto ambiental.',
    style: 'Trabajadora, orgullosa del orden de su bodega, un poco a la defensiva con lo ambiental; responde con detalles prácticos.',
    canned: [
      [/(residuo|desecho|basura|patio|trapo)/i, 'Los trapos y envases de pintura van al contenedor del patio. El gestor viene cada tres meses, y no hay dónde guardarlos aparte.'],
      [/(derrame|aceite|kit|absorbente)/i, 'Hace ocho días se regó aceite; limpié con trapos. La sepiolita del kit se acabó y nadie la ha repuesto.'],
      [/(hoja|sds|segrega|compatib)/i, 'Eso sí lo tengo al día: las hojas de seguridad y todo separado por compatibilidad.'],
      [/(aspecto|impacto)/i, '¿Aspecto ambiental? Eso lo maneja Marcela, yo no manejo ese tema.']
    ] },
  { id: 'p_calidad', name: 'Andrés Cifuentes', role: 'Jefe de Calidad y Producción', pos: [10, 5.5], color: 0x2e4a6d, skin: 0xd9a984, pitch: 0.9, zone: 'planta',
    greeting: 'Hola. Soy Andrés, de calidad y producción. ¿Qué quiere revisar?',
    facts: 'Cinco años en la empresa. Sabe que el calibrador pie de rey digital está vencido desde agosto (el contrato con el laboratorio se retrasó) pero lo siguen usando para liberar lotes porque «es muy preciso». El micrómetro sí está vigente. Las piezas no conformes se mezclan con las conformes porque el área de cuarentena se ocupó para almacenar producto en proceso. El procedimiento de ensamble impreso es la versión 2; la versión 4 vigente está en el computador pero no se imprimió ni distribuyó. Hay 3 quejas de clientes por rebabas. Defiende la calidad de su equipo, pero admite si le muestran evidencia.',
    style: 'Seguro de sí mismo, técnico, algo defensivo; justifica con la presión de producción y admite si hay evidencia concreta.',
    canned: [
      [/(calibr|pie de rey|medici[oó]n|micr[oó]metro)/i, 'El pie de rey se vencía en agosto; el laboratorio se atrasó con el contrato. El micrómetro sí está vigente.'],
      [/(no conforme|rechaz|rebaba|segreg|cuarentena)/i, 'La zona de cuarentena la ocupamos con producto en proceso. Las piezas con rebaba se apartan, más o menos, pero a veces se mezclan.'],
      [/(procedimiento|versi[oó]n|documento)/i, 'El de ensamble vigente es la versión 4, está en el computador. En planta sigue el impreso viejo porque no hemos repartido el nuevo.'],
      [/(queja|cliente)/i, 'Han llegado tres quejas por rebabas este año. Las llevo en un registro propio.']
    ] }
];

export const DOCS = [
  { id: 'doc_politica', title: 'Política Integrada HSEQ', icon: '📜',
    html: '<h4>POLÍTICA INTEGRADA DE GESTIÓN HSEQ</h4><p class="meta">Código PO-GER-01 · Versión 1 · Fecha: 12 de marzo de 2019</p><p>Metalúrgica Andina S.A.S. se compromete a fabricar piezas metálicas que satisfagan los requisitos de sus clientes, a cumplir la legislación aplicable y a mejorar continuamente su desempeño.</p><p>Para ello destinará los recursos necesarios y capacitará a su personal.</p><p class="meta">Firma: ______________ (Gerente General)<br>Historial de revisiones: ninguno.</p>' },
  { id: 'doc_ipevr', title: 'Matriz de peligros y riesgos (IPEVR)', icon: '⚠️',
    html: '<h4>MATRIZ DE IDENTIFICACIÓN DE PELIGROS, EVALUACIÓN Y VALORACIÓN DE RIESGOS</h4><p class="meta">Elaborada: febrero de 2021 · Última actualización: febrero de 2021 · Responsable: SST</p><table><tr><th>Proceso</th><th>Peligro</th><th>Riesgo</th><th>Control</th></tr><tr><td>Corte</td><td>Ruido</td><td>Hipoacusia</td><td>Protección auditiva</td></tr><tr><td>Estampado</td><td>Atrapamiento</td><td>Amputación</td><td>Guardas, capacitación</td></tr><tr><td>Soldadura</td><td>Humos metálicos</td><td>Enf. respiratoria</td><td>Extracción, respirador</td></tr><tr><td>Ensamble</td><td>Postura / repetitividad</td><td>Desórdenes osteomusculares</td><td>Pausas activas</td></tr><tr><td>Bodega</td><td>Carga manual</td><td>Lesión lumbar</td><td>Capacitación manejo de cargas</td></tr></table>' },
  { id: 'doc_aspectos', title: 'Matriz de aspectos e impactos ambientales', icon: '🌿',
    html: '<h4>IDENTIFICACIÓN DE ASPECTOS Y VALORACIÓN DE IMPACTOS AMBIENTALES</h4><p class="meta">Revisión: 2022</p><table><tr><th>Actividad</th><th>Aspecto</th><th>Impacto</th><th>Significancia</th></tr><tr><td>Oficinas</td><td>Consumo de agua</td><td>Agotamiento del recurso</td><td>Bajo</td></tr><tr><td>Planta</td><td>Consumo de energía</td><td>Agotamiento de recursos</td><td>Medio</td></tr><tr><td>Planta</td><td>Generación de residuos ordinarios</td><td>Contaminación del suelo</td><td>Bajo</td></tr><tr><td>Estampado</td><td>Ruido</td><td>Afectación a la comunidad</td><td>Bajo</td></tr></table>' },
  { id: 'doc_legal', title: 'Matriz de requisitos legales', icon: '⚖️',
    html: '<h4>MATRIZ DE REQUISITOS LEGALES Y OTROS REQUISITOS</h4><p class="meta">Última revisión: marzo de 2020 · Responsable: consultor externo</p><table><tr><th>Norma</th><th>Tema</th><th>Estado</th></tr><tr><td>Decreto 1072 de 2015</td><td>Decreto Único Reglamentario del Sector Trabajo</td><td>Aplica</td></tr><tr><td>Resolución 1111 de 2017</td><td>Estándares mínimos del SG-SST</td><td>Aplica · cumple</td></tr><tr><td>Decreto 4741 de 2005</td><td>Gestión de residuos peligrosos</td><td>Aplica</td></tr><tr><td>Ley 9 de 1979</td><td>Código Sanitario</td><td>Aplica</td></tr></table><p class="meta">Evaluación periódica del cumplimiento: sin registro.</p>' },
  { id: 'doc_copasst', title: 'Acta COPASST No. 3', icon: '👥',
    html: '<h4>ACTA DE REUNIÓN COPASST No. 3</h4><p class="meta">Fecha: 14 de mayo de 2025 · Lugar: oficina HSEQ</p><p><b>Asistentes:</b> 2 de 6 miembros (representante del empleador y secretaria).</p><p><b>Orden del día:</b> 1. Verificación del quórum. 2. Lectura de acta anterior. 3. Varios.</p><p><b>Compromisos:</b> «Revisar condiciones de la prensa» — sin responsable ni fecha.</p><p class="meta">Reuniones realizadas en el año: 3 · No hay constancia de seguimiento a compromisos de actas anteriores.</p>' },
  { id: 'doc_revdir', title: 'Acta de revisión por la dirección 2024', icon: '📋',
    html: '<h4>ACTA DE REVISIÓN POR LA DIRECCIÓN — VIGENCIA 2024</h4><p class="meta">Fecha: 20 de enero de 2025 · Duración: 1 hora · Asistentes: Gerente General, Coordinadora HSEQ</p><p><b>Temas tratados:</b></p><ul><li>Estado de las acciones de la revisión anterior</li><li>Cambios en cuestiones internas y externas</li><li>Resultados de la auditoría interna</li><li>Desempeño de producción (unidades, entregas a tiempo)</li></ul><p><b>Decisiones y recursos asignados:</b> ninguno.</p>' },
  { id: 'doc_procs', title: 'Listado maestro de documentos', icon: '🗂️',
    html: '<h4>LISTADO MAESTRO DE DOCUMENTOS</h4><p class="meta">Corte: octubre de 2025</p><table><tr><th>Código</th><th>Título</th><th>Versión</th><th>Sistema</th></tr><tr><td>PR-CAL-01</td><td>Control de documentos y registros</td><td>3</td><td>Calidad</td></tr><tr><td>PR-AMB-01</td><td>Control de documentos ambientales</td><td>1</td><td>Ambiental</td></tr><tr><td>PR-SST-01</td><td>Control documental del SG-SST</td><td>2</td><td>SST</td></tr><tr><td>PR-PRO-07</td><td>Ensamble de conjuntos</td><td><b>4</b> (2024)</td><td>Calidad</td></tr><tr><td>FO-CAL-05</td><td>Acción correctiva (calidad)</td><td>2</td><td>Calidad</td></tr><tr><td>FO-AMB-03</td><td>Acción correctiva ambiental</td><td>1</td><td>Ambiental</td></tr><tr><td>FO-SST-04</td><td>Acción correctiva SST</td><td>1</td><td>SST</td></tr></table>' },
  { id: 'doc_emerg', title: 'Plan de emergencias 2025', icon: '🚨',
    html: '<h4>PLAN DE PREPARACIÓN Y RESPUESTA ANTE EMERGENCIAS</h4><p class="meta">Versión 5 · Vigente 2025 · Análisis de vulnerabilidad actualizado en agosto de 2025</p><p>Brigada de emergencias: 12 personas capacitadas (primeros auxilios, contra incendio y evacuación). Simulacro de evacuación realizado el 18 de septiembre de 2025 con lecciones aprendidas y plan de acción cerrado.</p>' }
];

// Hallazgos esperados (ocultos para el estudiante hasta cerrar la auditoría)
export const FINDINGS = [
  { id: 'F1', sources: ['h_extintor'], refs: [['45001', '8.2'], ['45001', '8.1']], type: 'NC menor',
    title: 'Extintor vencido y con acceso obstruido',
    model: 'Se evidenció en la columna central de la planta un extintor multipropósito con recarga vencida (03/2025) y estibas de producto en proceso a ~40 cm que obstruyen su acceso, incumpliendo la preparación y respuesta ante emergencias (ISO 45001:2018, 8.2).' },
  { id: 'F2', sources: ['h_prensa', 'p_operario'], refs: [['45001', '8.1.2'], ['45001', '8.1']], type: 'NC mayor',
    title: 'Prensa operando sin guarda de protección',
    model: 'Se evidenció que la prensa excéntrica de 40 t opera con la guarda del punto de operación desmontada, sin dispositivos alternos de protección, con aval del supervisor, incumpliendo la jerarquía de controles para eliminar peligros y reducir riesgos (ISO 45001:2018, 8.1.2). Riesgo de amputación.' },
  { id: 'F3', sources: ['p_operario'], refs: [['45001', '7.3'], ['45001', '5.2'], ['9001', '7.3'], ['14001', '7.3']], type: 'NC menor',
    title: 'El operario no conoce la política ni su contribución',
    model: 'En entrevista, el operario de prensa no conocía la política HSEQ ni la forma en que contribuye al sistema, ni el punto de encuentro de emergencia, incumpliendo la toma de conciencia (ISO 45001:2018, 7.3; ISO 9001 / 14001, 7.3).' },
  { id: 'F4', sources: ['doc_ipevr', 'h_pintura'], refs: [['45001', '6.1.2'], ['45001', '8.1.3']], type: 'NC mayor',
    title: 'IPEVR sin actualizar tras la nueva línea de pintura',
    model: 'La matriz IPEVR (última actualización 02/2021) no incluye los peligros de la línea de pintura y horno instalados en 2024 (químicos, inflamabilidad, emisiones), incumpliendo la identificación de peligros y la gestión del cambio (ISO 45001:2018, 6.1.2 y 8.1.3).' },
  { id: 'F5', sources: ['doc_copasst', 'p_sst'], refs: [['45001', '5.4']], type: 'NC menor',
    title: 'COPASST sin quórum ni seguimiento',
    model: 'El acta No. 3 del COPASST registra asistencia de 2 de 6 miembros, compromisos sin responsable ni fecha y solo 3 reuniones en el año, incumpliendo la consulta y participación de los trabajadores (ISO 45001:2018, 5.4).' },
  { id: 'F6', sources: ['h_residuos', 'p_almacen'], refs: [['14001', '8.1'], ['14001', '6.1.2']], type: 'NC mayor',
    title: 'Residuos peligrosos mezclados con ordinarios',
    model: 'Se evidenció en el patio que los trapos con solvente y los envases de pintura se disponen junto con residuos ordinarios, sin demarcación, cubierta ni área de residuos peligrosos, incumpliendo los controles operacionales definidos (ISO 14001:2015, 8.1).' },
  { id: 'F7', sources: ['h_derrame', 'p_almacen'], refs: [['14001', '8.2'], ['14001', '8.1']], type: 'NC menor',
    title: 'Derrame de aceite sin contención y kit vacío',
    model: 'En la bodega se evidenció un derrame de aceite hidráulico sin bandeja de contención y un kit antiderrames sin material absorbente, incumpliendo la preparación y respuesta ante emergencias ambientales (ISO 14001:2015, 8.2).' },
  { id: 'F8', sources: ['doc_aspectos', 'h_pintura'], refs: [['14001', '6.1.2']], type: 'NC mayor',
    title: 'Aspectos ambientales incompletos',
    model: 'La matriz de aspectos e impactos (revisión 2022) no considera los residuos peligrosos, vertimientos ni emisiones de la línea de pintura, incumpliendo la determinación de aspectos ambientales significativos (ISO 14001:2015, 6.1.2).' },
  { id: 'F9', sources: ['doc_legal'], refs: [['14001', '6.1.3'], ['45001', '6.1.3']], type: 'NC menor',
    title: 'Matriz legal desactualizada',
    model: 'La matriz de requisitos legales (revisión 03/2020) cita la Resolución 1111 de 2017 como vigente (sustituida por la 0312 de 2019) y no registra evaluación del cumplimiento, incumpliendo la determinación y evaluación de requisitos legales (ISO 14001:2015 / ISO 45001:2018, 6.1.3).' },
  { id: 'F10', sources: ['h_calibre', 'p_calidad'], refs: [['9001', '7.1.5']], type: 'NC menor',
    title: 'Equipo de medición con calibración vencida',
    model: 'El calibrador pie de rey utilizado para la inspección del lote presenta etiqueta de calibración vencida (15/08/2025), incumpliendo los recursos de seguimiento y medición (ISO 9001:2015, 7.1.5).' },
  { id: 'F11', sources: ['h_pnc', 'p_calidad'], refs: [['9001', '8.7']], type: 'NC menor',
    title: 'Producto no conforme sin identificar ni segregar',
    model: 'En la inspección final se evidenciaron 18 piezas no conformes mezcladas con conformes, sin identificación ni segregación, incumpliendo el control de las salidas no conformes (ISO 9001:2015, 8.7).' },
  { id: 'F12', sources: ['h_procedimiento'], refs: [['9001', '7.5.3'], ['9001', '7.5']], type: 'NC menor',
    title: 'Procedimiento obsoleto en el puesto de trabajo',
    model: 'En el puesto de ensamble se usa el PR-PRO-07 versión 2 (2022) mientras el listado maestro indica la versión 4 vigente, sin control de copia, incumpliendo el control de la información documentada (ISO 9001:2015, 7.5.3).' },
  { id: 'F13', sources: ['doc_revdir', 'p_gerente'], refs: [['9001', '9.3'], ['9001', '9.1.2']], type: 'NC menor',
    title: 'Revisión por la dirección incompleta',
    model: 'El acta de revisión por la dirección 2024 no incluye satisfacción del cliente/quejas, desempeño de proveedores ni decisiones y recursos, incumpliendo las entradas y salidas requeridas (ISO 9001:2015, 9.3).' },
  { id: 'F14', sources: ['doc_procs', 'p_sst'], refs: [['9001', '7.5'], ['14001', '7.5'], ['45001', '7.5'], ['9001', '7.5.3']], type: 'Oportunidad de mejora',
    title: 'Documentación y acciones correctivas duplicadas (integración)',
    model: 'Existen tres procedimientos de control documental y tres formatos de acción correctiva para calidad, ambiente y SST. Se recomienda integrar el sistema documental (estructura de alto nivel, ISO 9001/14001/45001, 7.5) para reducir duplicidad.' },
  { id: 'F15', sources: ['doc_politica', 'h_cartelera', 'p_gerente'], refs: [['9001', '5.2'], ['14001', '5.2'], ['45001', '5.2']], type: 'NC menor',
    title: 'Política sin firma ni revisión desde 2019',
    model: 'La política integrada HSEQ (versión 1, 2019) no está firmada por la alta dirección ni ha sido revisada, y no incluye el compromiso con la prevención de la contaminación ni con la consulta y participación de los trabajadores, incumpliendo el numeral 5.2 de las tres normas.' }
];

export const STRENGTHS = [
  { id: 'S1', sources: ['h_soldadura'], refs: [['45001', '8.1.2']], title: 'Soldadura con controles y EPP completos' },
  { id: 'S2', sources: ['h_lavaojos'], refs: [['45001', '8.2']], title: 'Ducha y lavaojos operativos' },
  { id: 'S3', sources: ['h_salida'], refs: [['45001', '8.2']], title: 'Salida de emergencia señalizada y libre' },
  { id: 'S4', sources: ['h_micro'], refs: [['9001', '7.1.5']], title: 'Micrómetro con calibración vigente' },
  { id: 'S5', sources: ['h_botiquin'], refs: [['45001', '8.2']], title: 'Botiquín completo y vigente' },
  { id: 'S6', sources: ['h_sds'], refs: [['14001', '8.1'], ['45001', '8.1.2']], title: 'Químicos segregados y SDS accesibles' },
  { id: 'S7', sources: ['h_reciclaje'], refs: [['14001', '8.1']], title: 'Punto ecológico con segregación de aprovechables' },
  { id: 'S8', sources: ['doc_emerg'], refs: [['45001', '8.2'], ['14001', '8.2']], title: 'Plan de emergencias vigente con simulacro' }
];
