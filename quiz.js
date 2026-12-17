// Preguntas de selección múltiple (A-D) por inspección.
// Cada pregunta: correcta (10 pts), parcial (5 pts) y dos incorrectas (0 pts). Las notas explican el porqué de cada opción.
const ORDERS = [[2, 0, 3, 1], [1, 3, 0, 2], [3, 2, 1, 0], [0, 3, 1, 2], [2, 1, 3, 0], [1, 0, 2, 3], [3, 0, 2, 1]];
let k = 0;
function mk(q, ok, part, w1, w2, exp) {
  const base = [[ok[0], 10, ok[1] || ''], [part[0], 5, part[1]], [w1[0], 0, w1[1]], [w2[0], 0, w2[1]]];
  const ord = ORDERS[k++ % ORDERS.length];
  return { q, o: ord.map(i => base[i]), exp };
}
// atajo para evidencias conformes (fortalezas)
function fort(q, good, clause, partialTxt, partialWhy, w1, w1why, w2, w2why, exp) {
  return mk(q, [good], [partialTxt, partialWhy], [w1, w1why], [w2, w2why], exp);
}

export const QUIZ = {
  /* ---------- puntos de inspección ---------- */
  h_cartelera: mk('La política exhibida es la versión 1 del 12/03/2019, sin firma del Gerente General. ¿Qué determinas?',
    ['No conformidad menor · numeral 5.2 (Política) de las tres normas: sin firma de la alta dirección ni revisión desde 2019'],
    ['Observación · 5.2: la política está desactualizada, pero no es un incumplimiento', 'La falta de firma y de revisión sí incumple 5.2; «observación» subestima el hallazgo.'],
    ['Conforme: está visible en la cartelera, por lo tanto cumple', 'Estar visible no basta: 5.2 exige una política apropiada, vigente y establecida por la alta dirección.'],
    ['No conformidad mayor · 7.5 (Información documentada) por falta de logo', 'El problema no es el formato del documento sino la falta de liderazgo y revisión de la política (5.1 y 5.2).'],
    'La política tiene fecha 2019, versión 1, sin firma y sin historial de revisiones. El numeral 5.2 (igual en ISO 9001, 14001 y 45001) exige que la alta dirección la establezca, implemente y mantenga, y que sea apropiada y revisada. Que esté en la cartelera solo demuestra comunicación, no vigencia. Es una NC menor: el sistema opera, pero falta el control de la política.'),

  h_botiquin: fort('Botiquín tipo B señalizado, con inventario firmado el 04/11/2025 y elementos vigentes. ¿Qué concluyes?',
    'Fortaleza · 45001 8.2: la organización está preparada para brindar primeros auxilios', '8.2',
    'Conforme, pero se ubica en 7.2 (Competencia)', 'Es cierto que cumple, pero el requisito que lo respalda es la preparación ante emergencias (8.2), no la competencia.',
    'No conformidad menor · 8.2: la camilla debería estar dentro del botiquín', 'La camilla rígida va aparte; no hay incumplimiento.',
    'Oportunidad de mejora: comprar un botiquín tipo C', 'Sin evidencia de que el tipo B sea insuficiente para el riesgo; no corresponde.',
    'Botiquín señalizado, completo, con inventario firmado y vigente: evidencia conforme de preparación ante emergencias (ISO 45001, 8.2). Se registra como fortaleza.'),

  h_derrame: mk('Charco de aceite hidráulico junto a las canecas, sin bandeja de contención y con el kit antiderrames vacío. ¿Qué determinas?',
    ['No conformidad menor · ISO 14001 8.2: derrame sin contención y kit antiderrames sin material absorbente'],
    ['Observación · ISO 14001 8.2: es solo un derrame puntual', 'La falta de contención y de kit repone es un incumplimiento sistémico, no un hecho aislado.'],
    ['No conformidad mayor · ISO 9001 8.5: afecta la producción', 'El derrame no afecta la conformidad del producto; el requisito aplicable es ambiental.'],
    ['Conforme: el personal limpió el derrame con trapos', 'Limpiar no basta: faltan medidas de contención y recursos para responder al derrame.'],
    'El aceite sin bandeja de contención y el kit antiderrames vacío muestran que no se mantienen los controles para prevenir y responder a un derrame. Corresponde a ISO 14001, 8.2 (preparación y respuesta ante emergencias) y 8.1 (control operacional). Es NC menor porque el alcance es localizado y no hubo daño al suelo drenado.'),

  h_sds: fort('Estantería de químicos segregada por compatibilidad, con rotulado SGA y carpeta de hojas de seguridad (SDS) accesible. ¿Qué concluyes?',
    'Fortaleza · ISO 14001 8.1 / ISO 45001 8.1.2: control operacional de químicos eficaz', '8.1',
    'Conforme, ubicada en 9001 8.5.4 (Preservación)', 'Preservar es un aspecto, pero el requisito principal es el control operacional ambiental y de SST.',
    'No conformidad menor · 14001 8.1: faltan SDS en cada estante', 'Ya hay una carpeta accesible con índice y fechas; no hay incumplimiento.',
    'Oportunidad de mejora · 45001 5.4: consultar a los trabajadores sobre químicos', 'No hay evidencia que lo sustente; el hallazgo no se apoya en lo observado.',
    'Segregación por compatibilidad, rotulado SGA y SDS a la mano evidencian el control de peligros químicos y aspectos ambientales (14001 8.1, 45001 8.1.2). Se registra como fortaleza.'),

  h_prensa: mk('La prensa opera con la guarda del punto de operación desmontada y apoyada en la pared; no hay cortina de luz ni mando a dos manos. ¿Qué determinas?',
    ['No conformidad mayor · ISO 45001 8.1.2: riesgo de amputación sin control; se eliminó una protección existente'],
    ['No conformidad menor · ISO 45001 8.1.2: falta la guarda', 'El numeral es correcto, pero el riesgo (amputación) y el hecho de retirar la protección hacen que sea mayor.'],
    ['Observación · 45001 7.3: capacitar al operario en EPP', 'El EPP no sustituye una protección colectiva; el hallazgo central es la guarda retirada.'],
    ['Oportunidad de mejora: poner un letrero más grande de «No operar sin guarda»', 'La señalización es el control más débil; aquí hay un incumplimiento, no una mejora opcional.'],
    'La jerarquía de controles de 45001 8.1.2 exige eliminar peligros y proteger antes que usar EPP o señalizar. Con la guarda retirada (y aval del supervisor) hay riesgo de amputación inmediato y un control existente anulado. Es NC mayor.'),

  h_soldadura: fort('Puesto de soldadura con extracción localizada operando, pantalla, EPP completo y cilindros asegurados con cadena. ¿Qué concluyes?',
    'Fortaleza · ISO 45001 8.1.2: controles de ingeniería, administrativos y EPP aplicados', '8.1.2',
    'Conforme, pero sustentada en 9001 7.1.3 (Infraestructura)', 'Es conforme, pero el requisito de fondo es controlar los peligros (45001 8.1.2).',
    'No conformidad menor: falta protección auditiva del soldador', 'No hay evidencia observada de ello; no se puede registrar un hallazgo sin evidencia.',
    'Observación: los cilindros deberían estar dentro de un carro', 'Asegurados con cadena y capuchón cumplen la buena práctica; no hay incumplimiento.',
    'Extracción localizada, pantalla, EPP completo y cilindros asegurados evidencian el uso correcto de la jerarquía de controles (45001 8.1.2). Fortaleza.'),

  h_procedimiento: mk('En el puesto se usa el PR-PRO-07 versión 2 (2022), con anotaciones a mano y sin sello de «copia controlada». ¿Qué determinas?',
    ['No conformidad menor · ISO 9001 7.5.3: se usa información documentada obsoleta sin control de copias'],
    ['Observación · 9001 7.5.3: solo es una anotación a mano', 'El problema es la versión obsoleta sin control, no las anotaciones.'],
    ['No conformidad mayor · 9001 8.7: hay producto no conforme', 'No hay evidencia de producto no conforme en este punto; el hallazgo es documental.'],
    ['Conforme: las anotaciones muestran que los operarios se apropian del procedimiento', 'Modificaciones a mano sin control son justamente un incumplimiento.'],
    'El listado maestro indica la versión 4 como vigente; en el puesto se usa la 2, sin sello de copia controlada. ISO 9001, 7.5.3 exige que los documentos estén disponibles en su versión vigente y se prevenga el uso no intencionado de obsoletos. NC menor.'),

  h_pintura: mk('Línea de pintura y horno instalados en 2024; hay solventes en estantes y trapos usados en una caneca abierta. ¿Cómo procedes como auditor?',
    ['Pista clave: contrastar con la matriz IPEVR y la de aspectos ambientales para verificar la gestión del cambio (45001 6.1.2 / 8.1.3, 14001 6.1.2)'],
    ['Registrar de inmediato una NC mayor por instalar la línea sin autorización', 'Sin haber verificado los documentos el hallazgo no tiene evidencia suficiente; se afirma antes de comprobar.'],
    ['Conforme: la línea tiene ducto de extracción', 'Un solo control no demuestra que los peligros y aspectos de la línea estén identificados y gestionados.'],
    ['Ignorarlo: la pintura es un tema solo de calidad (9001 8.5)', 'Una nueva línea con químicos afecta SST y ambiente; se audita el sistema integrado.'],
    'Un auditor no concluye con una sola observación: la línea nueva obliga a verificar si se actualizó la identificación de peligros (45001 6.1.2), se gestionó el cambio (8.1.3) y se evaluaron los aspectos ambientales (14001 6.1.2). Los documentos confirmarán el hallazgo.'),

  h_lavaojos: fort('Ducha y lavaojos de emergencia señalizados, sin obstáculos y con registro de prueba semanal al día. ¿Qué concluyes?',
    'Fortaleza · ISO 45001 8.2: equipos de emergencia disponibles y verificados', '8.2',
    'Conforme, pero ubicada en 7.1.3 (Infraestructura)', 'Cumple, pero el requisito específico es la preparación ante emergencias (8.2).',
    'No conformidad menor: debería estar dentro de la cabina de pintura', 'La ubicación cercana y accesible es adecuada; no hay incumplimiento.',
    'Oportunidad de mejora: probarla mensualmente en lugar de semanalmente', 'La frecuencia semanal es buena práctica; reducirla empeoraría el control.',
    'Estación accesible, señalizada y con prueba semanal registrada: evidencia de preparación ante emergencias (45001 8.2). Fortaleza.'),

  h_extintor: mk('Extintor de 10 lb con recarga vencida (03/2025) y estibas a ~40 cm que bloquean su acceso. ¿Qué determinas?',
    ['No conformidad menor · ISO 45001 8.2: extintor vencido y con acceso obstruido'],
    ['Observación · 45001 8.2: las estibas deberían moverse', 'El extintor vencido ya incumple el requisito de estar disponible y operativo; no es solo una observación.'],
    ['No conformidad mayor · ISO 14001 8.2: emergencia ambiental', 'El extintor protege personas e instalaciones (SST); el requisito ambiental no es el aplicable.'],
    ['Conforme: el extintor está instalado en una columna visible', 'Instalado no es lo mismo que disponible: está vencido y obstruido.'],
    'Un extintor vencido y con acceso obstruido no garantiza la respuesta ante emergencias de incendio: ISO 45001, 8.2 (y 8.1). Es NC menor al ser un equipo puntual, con otros equipos disponibles.'),

  h_pnc: mk('18 piezas con rebabas y desviación dimensional están mezcladas con las conformes, sin tarjeta roja ni área de segregación. ¿Qué determinas?',
    ['No conformidad menor · ISO 9001 8.7: salidas no conformes sin identificar ni controlar'],
    ['Observación · 9001 8.7: conviene mejorar el orden', 'Mezclar no conformes con conformes ya incumple el requisito; no es solo orden.'],
    ['No conformidad mayor · 9001 7.1.5: calibración', 'No se trata de equipos de medición sino de control de producto no conforme.'],
    ['Conforme: la hoja de inspección registra las 18 piezas', 'Registrar no basta: deben identificarse y segregarse para evitar su uso o entrega no intencionados.'],
    'ISO 9001, 8.7 exige identificar y controlar las salidas no conformes para prevenir su uso o entrega no intencionados. Sin tarjeta roja ni segregación, existe riesgo de enviar piezas defectuosas al cliente. NC menor.'),

  h_calibre: mk('El calibrador pie de rey en uso para inspeccionar el lote tiene etiqueta «Próxima calibración: 15/08/2025» (hoy 12/11/2025). ¿Qué determinas?',
    ['No conformidad menor · ISO 9001 7.1.5: equipo de medición con calibración vencida'],
    ['Observación · 9001 7.1.5: programar la calibración', 'El equipo ya está vencido y en uso: es un incumplimiento, no una simple recomendación.'],
    ['No conformidad menor · 9001 8.6: liberación del producto', 'La liberación se ve afectada, pero la causa y el requisito directo son los recursos de medición (7.1.5).'],
    ['Conforme: el equipo tiene etiqueta de calibración', 'Tener etiqueta no basta: debe estar vigente.'],
    'ISO 9001, 7.1.5 exige que los equipos de medición estén calibrados o verificados a intervalos definidos. El equipo venció en agosto y se sigue usando para decisiones de aceptación. NC menor (se corrige con calibración y evaluación de lotes afectados).'),

  h_micro: fort('Micrómetro con certificado de calibración trazable y etiqueta vigente hasta 02/2026, guardado en su estuche. ¿Qué concluyes?',
    'Fortaleza · ISO 9001 7.1.5: equipo calibrado y bien conservado', '7.1.5',
    'Conforme, pero ubicado en 8.6 (Liberación del producto)', 'Cumple, pero el requisito específico del equipo es 7.1.5.',
    'No conformidad menor: la calibración debería ser anual, no a 15 meses', 'La periodicidad la define la organización según el riesgo; no hay incumplimiento.',
    'Oportunidad de mejora: calibrarlo ahora mismo', 'Está vigente hasta 02/2026; no hay necesidad ni evidencia de mejora.',
    'Certificado trazable y etiqueta vigente: cumple 9001 7.1.5. Se registra como fortaleza y sirve de contraste con el pie de rey vencido.'),

  h_salida: fort('Salida de emergencia con barra antipánico, señal fotoluminiscente, ruta demarcada y libre de obstáculos. ¿Qué concluyes?',
    'Fortaleza · ISO 45001 8.2: evacuación señalizada y libre', '8.2',
    'Conforme, pero sustentada en 7.4 (Comunicación)', 'Es conforme, pero el numeral aplicable a la evacuación es 8.2.',
    'No conformidad menor: la puerta debería abrir hacia adentro', 'Abrir en el sentido de la evacuación (hacia afuera) es lo correcto.',
    'Observación: faltan luces estroboscópicas', 'No es un requisito y no hay evidencia de que sea necesario.',
    'Barra antipánico, señal fotoluminiscente y ruta libre: evidencia de preparación ante emergencias (45001 8.2). Fortaleza.'),

  h_residuos: mk('Trapos con solvente y envases de pintura mezclados con basura ordinaria, sin demarcación ni cubierta; líquido bajo los contenedores. ¿Qué determinas?',
    ['No conformidad mayor · ISO 14001 8.1: residuos peligrosos sin segregación ni control operacional'],
    ['No conformidad menor · ISO 14001 8.1: falta señalización', 'Es más que señalización: hay mezcla de residuos peligrosos y posible contaminación del suelo.'],
    ['Observación · 14001 7.3: capacitar al personal', 'La capacitación es una causa posible, pero el incumplimiento observable es el manejo del residuo.'],
    ['Conforme: el contenedor del patio está en un sitio alejado', 'Estar alejado no controla el riesgo: no hay segregación, cubierta ni contención.'],
    'Residuos peligrosos (solventes, envases de pintura) junto con ordinarios, sin cubierta y con líquido en el piso, implican riesgo real de contaminación y desconocimiento de aspectos ambientales significativos. ISO 14001, 8.1 (y 6.1.2). Es NC mayor.'),

  h_reciclaje: fort('Punto ecológico techado, recipientes por color, planilla de pesaje y certificado de entrega a recicladores. ¿Qué concluyes?',
    'Fortaleza · ISO 14001 8.1: gestión de residuos aprovechables con trazabilidad', '8.1',
    'Conforme, ubicado en 9.1 (Seguimiento y medición)', 'Hay seguimiento, pero el requisito principal es el control operacional (8.1).',
    'No conformidad menor: debería haber más colores de recipientes', 'No hay requisito que lo exija; la segregación observada es adecuada.',
    'Oportunidad de mejora: eliminar la planilla de pesaje', 'La planilla es evidencia valiosa de seguimiento; eliminarla empeoraría el control.',
    'Recipientes identificados, pesaje y certificados de entrega demuestran control operacional y seguimiento de residuos aprovechables (14001 8.1). Fortaleza.'),

  /* ---------- documentos ---------- */
  doc_politica: mk('Política integrada HSEQ: v1, 12/03/2019, sin firma, sin historial de revisiones y sin compromiso de prevención de la contaminación. ¿Qué determinas?',
    ['No conformidad menor · 5.2 de las tres normas: política sin firma, sin revisión y con compromisos incompletos'],
    ['Observación · 5.2: actualizar cuando sea posible', 'Incumple elementos obligatorios de 5.2 (compromisos, revisión); no es opcional.'],
    ['Conforme: incluye compromiso de cumplir requisitos legales y mejora continua', 'Tiene algunos compromisos, pero faltan otros obligatorios (prevención de la contaminación, consulta y participación en SST).'],
    ['No conformidad mayor · 7.5.3: no está en el listado maestro', 'El hallazgo no es de control documental sino del contenido y vigencia de la política.'],
    'La política debe incluir compromisos específicos (14001: protección del medio ambiente y prevención de la contaminación; 45001: consulta y participación, eliminar peligros) y mantenerse revisada. Esta es de 2019, sin firma y sin revisiones: NC menor a 5.2.'),

  doc_ipevr: mk('IPEVR actualizada en 02/2021; procesos cubiertos: corte, estampado, soldadura, ensamble y bodega. ¿Qué determinas?',
    ['No conformidad mayor · ISO 45001 6.1.2 (y 8.1.3): no incluye la línea de pintura y horno instalados en 2024'],
    ['Observación · 6.1.2: actualizar la matriz anualmente', 'Falta un proceso completo con peligros graves (químicos, inflamables); es una NC, no una recomendación.'],
    ['Conforme: la matriz incluye controles para cada peligro', 'Que los peligros listados tengan controles no demuestra que estén todos los peligros.'],
    ['No conformidad menor · 7.5: la matriz no tiene firmas', 'La falta de firmas no es lo relevante; es la ausencia de peligros de procesos reales.'],
    'ISO 45001, 6.1.2 exige identificar peligros de forma continua y proactiva, incluyendo cambios (8.1.3 Gestión del cambio). La matriz es de 2021 y no incluye pintura electrostática (2024). Es NC mayor porque los peligros más relevantes no están evaluados.'),

  doc_aspectos: mk('Matriz de aspectos e impactos (rev. 2022): consumo de agua y energía, residuos ordinarios y ruido. ¿Qué determinas?',
    ['No conformidad mayor · ISO 14001 6.1.2: no incluye residuos peligrosos, emisiones ni vertimientos de la línea de pintura'],
    ['No conformidad menor · 14001 6.1.2: la matriz es de 2022', 'La fecha no es el problema principal: faltan aspectos significativos, lo que la hace mayor.'],
    ['Conforme: considera los principales consumos de recursos', 'Consumos sí; pero omite aspectos críticos (residuos peligrosos y emisiones).'],
    ['Observación · 7.5: agregar versión y firma', 'Es un detalle formal; el hallazgo es de fondo (6.1.2).'],
    'ISO 14001, 6.1.2 exige determinar los aspectos ambientales y los significativos, considerando actividades nuevas. Con la línea de pintura (2024) aparecen emisiones, residuos peligrosos y posibles vertimientos que no están en la matriz: NC mayor.'),

  doc_legal: mk('Matriz legal (rev. 03/2020) que cita la Resolución 1111 de 2017 como vigente y sin evaluación de cumplimiento. ¿Qué determinas?',
    ['No conformidad menor · 14001 6.1.3 / 45001 6.1.3: matriz desactualizada (la 1111/2017 fue sustituida por la 0312/2019) y sin evaluación del cumplimiento'],
    ['Observación · 6.1.3: revisar la matriz', 'Citar una norma derogada como vigente es un incumplimiento, no solo una recomendación.'],
    ['No conformidad mayor · 9001 8.2.2', 'El requisito de requisitos legales ambientales/SST está en 6.1.3; el numeral 8.2.2 trata de requisitos del producto.'],
    ['Conforme: incluye el Decreto 1072 de 2015', 'Incluir esa norma no compensa la desactualización ni la falta de evaluación.'],
    'ISO 14001 y 45001, 6.1.3 exigen determinar y tener acceso a los requisitos legales vigentes y mantener la información actualizada (y evaluar el cumplimiento, 9.1.2). La matriz de 2020 cita una resolución ya derogada. NC menor.'),

  doc_copasst: mk('Acta COPASST No. 3: asistieron 2 de 6 miembros; compromisos sin responsable ni fecha; 3 reuniones en el año. ¿Qué determinas?',
    ['No conformidad menor · ISO 45001 5.4: consulta y participación de los trabajadores no eficaz'],
    ['Observación · 5.4: motivar más la asistencia', 'Hay evidencia objetiva de incumplimiento (quórum, seguimiento); no es solo motivación.'],
    ['No conformidad mayor · 7.2 (Competencia)', 'Las reuniones no se relacionan con la competencia; el numeral es 5.4.'],
    ['Conforme: existe un acta con orden del día', 'Existir un acta no demuestra participación eficaz ni seguimiento.'],
    'ISO 45001, 5.4 exige procesos para la consulta y participación de los trabajadores. Sin quórum, sin seguimiento y con solo 3 reuniones en el año, la participación no es eficaz. NC menor.'),

  doc_revdir: mk('Revisión por la dirección 2024: 1 hora; temas tratados sin satisfacción del cliente ni desempeño de proveedores; sin decisiones ni recursos. ¿Qué determinas?',
    ['No conformidad menor · ISO 9001 9.3: no considera todas las entradas ni genera salidas (decisiones y recursos)'],
    ['Observación · 9.3: ampliar la duración', 'El problema no es la duración sino la ausencia de entradas obligatorias y de salidas.'],
    ['No conformidad mayor · 5.1: liderazgo', 'El liderazgo está relacionado, pero la evidencia directa es el incumplimiento de 9.3.2 y 9.3.3.'],
    ['Conforme: se trataron acciones previas y auditoría interna', 'Se trataron algunas entradas, pero faltan otras obligatorias y las salidas.'],
    'ISO 9001, 9.3.2 lista las entradas (incluida satisfacción del cliente y desempeño de proveedores) y 9.3.3 las salidas (decisiones, recursos). El acta no cumple ninguna de las dos. NC menor.'),

  doc_procs: mk('Listado maestro: tres procedimientos de control documental y tres formatos de acción correctiva (calidad, ambiental y SST). ¿Qué determinas?',
    ['Oportunidad de mejora · 7.5 (estructura de alto nivel): integrar el sistema documental y de acciones correctivas'],
    ['No conformidad menor · 7.5.3: no hay control documental', 'Sí hay control (tres); el problema es la duplicidad, que es una oportunidad de integración.'],
    ['No conformidad mayor · 10.2', 'Existen formatos de acción correctiva; no hay evidencia de incumplimiento.'],
    ['Conforme: cada sistema tiene sus propios procedimientos', 'Cumple, pero es una duplicidad que va contra el principio de integración de los sistemas.'],
    'La estructura de alto nivel (HLS) permite integrar el control documental y las acciones correctivas. Mantener tres procedimientos y tres formatos duplica esfuerzos y riesgo de inconsistencias: es una oportunidad de mejora, no un incumplimiento.'),

  doc_emerg: fort('Plan de emergencias v5 (2025), análisis de vulnerabilidad actualizado, brigada de 12 capacitados y simulacro el 18/09/2025 con plan de acción cerrado. ¿Qué concluyes?',
    'Fortaleza · 45001 8.2 / 14001 8.2: preparación y respuesta ante emergencias eficaz', '8.2',
    'Conforme, pero sustentada en 7.2 (Competencia)', 'La brigada capacitada ayuda, pero el requisito del plan es 8.2.',
    'No conformidad menor: debería hacerse un simulacro por trimestre', 'No hay requisito de esa frecuencia; el simulacro anual cerrado cumple.',
    'Oportunidad de mejora: eliminar el análisis de vulnerabilidad', 'Es un insumo esencial del plan; eliminarlo sería un error.',
    'Plan vigente, análisis de vulnerabilidad, brigada capacitada y simulacro cerrado: evidencia sólida de 8.2. Fortaleza.'),

  /* ---------- entrevistas ---------- */
  p_gerente: mk('Tras entrevistar al Gerente General, ¿qué conclusión es la más sólida para tu informe?',
    ['El liderazgo no está demostrado: política sin firma ni revisión y revisión por la dirección superficial (5.1, 5.2 y 9.3); se sustentan con los documentos, no solo con su dicho'],
    ['Existe un problema de liderazgo, pero se registra como NC mayor solo por la entrevista', 'La entrevista orienta, pero un hallazgo se sustenta con evidencia objetiva (documentos o registros).'],
    ['Todo está conforme: el gerente dijo que la política la conocen todos', 'Lo dicho por el auditado debe verificarse; no es evidencia suficiente.'],
    ['Registrar un hallazgo de ISO 14001 8.2 por lo que dijo del presupuesto', 'No hay evidencia que relacione esa frase con un incumplimiento de 8.2.'],
    'Las entrevistas sirven para orientar y corroborar. La conclusión sólida combina lo dicho (compromiso débil, revisión de una hora) con evidencia documental (política 2019 sin firma, acta de revisión incompleta). Así se sustentan 5.2 y 9.3.'),

  p_sst: mk('Tras entrevistar a la Coordinadora HSEQ (sobrecargada, admite documentos desactualizados y duplicados), ¿qué concluyes?',
    ['Confirma desactualización (IPEVR, legal, COPASST) y la duplicidad entre sistemas; se verifica con los documentos y se registra la oportunidad de integrar (7.5) y los recursos (7.1)'],
    ['Su sobrecarga es el único problema: se registra solo una oportunidad de mejora', 'La falta de actualización en IPEVR/legal es un incumplimiento, además de la oportunidad de integración.'],
    ['Es una excelente colaboradora, por lo tanto no hay hallazgos', 'La buena disposición no sustituye la evidencia; hay hallazgos documentados.'],
    ['Responsabilizarla personalmente en el informe', 'El auditor evalúa el sistema, no a las personas.'],
    'La coordinadora confirma lo que se ve en los documentos: IPEVR de 2021, matriz legal de 2020, COPASST sin quórum y tres sistemas documentales distintos. El auditor evalúa el sistema (recursos 7.1, integración 7.5), no culpa a individuos.'),

  p_operario: mk('Tras entrevistar al operario de prensa (desconoce la política, no sabe el punto de encuentro, retiró la guarda con aval del supervisor), ¿qué concluyes?',
    ['NC menor 7.3 (toma de conciencia) y corrobora la NC mayor de la prensa sin guarda (45001 8.1.2)'],
    ['Solo se registra 7.3: el tema de la guarda es decisión del operario', 'La guarda se retiró con aval del supervisor: es una falla del control operacional, no individual.'],
    ['Registrar una acción disciplinaria contra el operario', 'El auditor no sanciona; evalúa el sistema.'],
    ['Conforme: el operario respondió con respeto y buena actitud', 'La actitud no demuestra competencia ni toma de conciencia.'],
    'Que el operario no conozca la política ni el punto de encuentro incumple 7.3 (toma de conciencia). Además su testimonio corrobora la guarda retirada con aval del supervisor: una falla de control operacional (45001 8.1.2).'),

  p_almacen: mk('Tras entrevistar a la almacenista (trapos y envases al contenedor común; derrame hace 8 días; kit sin reponer; SDS al día), ¿qué concluyes?',
    ['Corrobora las NC de residuos peligrosos (14001 8.1) y del derrame (14001 8.2) y reconoce la fortaleza de SDS y segregación (8.1)'],
    ['Todo es culpa del gestor de residuos, no de la empresa', 'La responsabilidad del control operacional es de la organización aunque tercerice el servicio.'],
    ['Solo registrar la fortaleza porque la bodega está ordenada', 'El orden es una fortaleza, pero no elimina los incumplimientos de residuos y derrames.'],
    ['Cerrar sin hallazgos: ella limpió el derrame', 'Limpiar no corrige la falta de contención ni la reposición del kit.'],
    'La almacenista confirma el manejo inadecuado de residuos peligrosos y el kit sin reponer, y a la vez muestra una buena práctica (SDS y segregación). Un informe completo recoge ambas cosas.'),

  p_calidad: mk('Tras entrevistar al Jefe de Calidad (pie de rey vencido en uso, no conformes mezclados, procedimiento v2 en planta, tres quejas), ¿qué concluyes?',
    ['Corrobora 7.1.5 (calibración), 8.7 (no conformes) y 7.5.3 (documentos obsoletos), y señala que las quejas deben llegar a la revisión por la dirección (9.1.2 / 9.3)'],
    ['Solo se registra el equipo vencido; lo demás es detalle', 'Hay tres incumplimientos distintos con evidencia; omitirlos subestima el riesgo de calidad.'],
    ['Conforme: él admitió los problemas, entonces ya están resueltos', 'Admitirlos no los corrige; hay que registrarlos y pedir acciones.'],
    ['Registrar solo una oportunidad de mejora de capacitación', 'Hay incumplimientos concretos, no solo una necesidad de capacitación.'],
    'El Jefe de Calidad confirma el pie de rey vencido (7.1.5), la mezcla de producto no conforme (8.7), el procedimiento obsoleto (7.5.3) y quejas que no llegan a la revisión por la dirección (9.1.2, 9.3).')
};

export const QUIZ_META = { max: 10 };
