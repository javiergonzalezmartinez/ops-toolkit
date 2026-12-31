"""kit/catalog.py: one line per tool. file | title ES | title EN | question ES | question EN | search words | options
Options: k = which key figure leads (0 = first), kp = id of the key-figure block, sv = id of the chart that goes on the stage."""

GROUPS = [
    ("diag", "Diagnóstico y estrategia", "Diagnosis and strategy"),
    ("flow", "Flujo, capacidad y línea", "Flow, capacity and line"),
    ("inv", "Inventario y planificación", "Inventory and planning"),
    ("qual", "Calidad y control de proceso", "Quality and process control"),
    ("rel", "Fiabilidad y mantenimiento", "Reliability and maintenance"),
    ("stat", "Estadística para decidir", "Statistics for decisions"),
    ("doe", "Diseño de experimentos", "Design of experiments"),
    ("dig", "Digital, datos y regulación", "Digital, data and regulation"),
    ("chg", "Negocio, proyecto y cambio", "Business, project and change"),
]

ROUTES = [
    ("Diagnóstico de planta", "Plant diagnosis", ["B01_OEE_Perdidas", "X36_Pareto", "B02_VSM", "B03_Capacidad", "A06_Caso_Negocio"]),
    ("Proceso capaz y estable", "Capable, stable process", ["X56_Gage_RR", "X34_IMR", "X35_Western_Electric", "X30_Cp_Cpk_intervalo", "B07_PFMEA"]),
    ("Plan de fiabilidad", "Reliability plan", ["B10_Criticidad", "X03_Fiabilidad_Mantenimiento", "X23_Weibull", "X26_MTBF_intervalo", "X44_Fiabilidad_serie_paralelo"]),
    ("Selección y validación de MES", "MES selection and validation", ["C02_RTM", "C03_RFP_MES", "H05_TCO", "G01_GxP_CSA", "G02_ALCOA"]),
    ("Hoja de ruta digital", "Digital roadmap", ["A02_SIRI", "A03_Capacidades", "A05_Casos_Uso", "H01_Hoja_Ruta", "H03_Cambio"]),
]

# Home page: what people say on the shop floor, and the three tools that answer it. The first one lends its picture.
PROBLEMS = [
    ("La línea se para cada dos por tres", "The line keeps stopping", ["X36_Pareto", "X03_Fiabilidad_Mantenimiento", "X23_Weibull"]),
    ("Siempre hay cola delante de la misma máquina", "There is always a queue at the same machine", ["B03_Capacidad", "X21_Kingman", "X09_Colas"]),
    ("Cambiar de formato se come el turno", "Changeovers eat the shift", ["X04_Takt_Balanceo_SMED", "X50_EPEI", "X17_Lote_produccion"]),
    ("Sobra stock y aun así falta lo que piden", "Too much stock, and still not what they order", ["X05_Inventario_ABC_XYZ", "X43_Kanban", "X16_Lote_economico"]),
    ("Salen defectos y nadie sabe por qué", "Defects appear and nobody knows why", ["B08_SPC_MSA", "X53_Chi_cuadrado", "X58_DOE_2k"]),
    ("El cliente pide un Cpk y no me fío del calibre", "The customer wants a Cpk and I do not trust the gauge", ["X30_Cp_Cpk_intervalo", "X56_Gage_RR", "X45_Cadena_tolerancias"]),
    ("Hay que justificar una máquina nueva", "We have to justify a new machine", ["A06_Caso_Negocio", "X48_Punto_equilibrio", "X14_Escenarios_encadenados"]),
    ("Toca elegir un MES", "It is time to choose an MES", ["C03_RFP_MES", "C02_RTM", "H05_TCO"]),
    ("Quieren meter IA en la planta", "They want AI in the plant", ["A05_Casos_Uso", "E01_Gobierno_IA", "X08_Datos_I40"]),
]

TOOLS = """
A02_SIRI|diag|Madurez Smart Manufacturing|Smart manufacturing maturity|¿Dónde estás y dónde quieres estar en 16 dimensiones?|Where are you and where do you want to be across 16 dimensions?|siri madurez assessment industria 4.0 radar evaluación
A03_Capacidades|diag|Capacidades de transformación|Transformation capabilities|¿Qué capacidad frena más tu transformación?|Which capability holds your transformation back the most?|madurez brecha mapa calor readiness
A05_Casos_Uso|diag|Priorización de casos de uso|Use case prioritisation|¿Qué casos lanzas primero y cuáles descartas?|Which use cases go first and which do you drop?|portfolio valor viabilidad backlog piloto matriz
A06_Caso_Negocio|chg|Caso de negocio|Business case|¿Cuándo recuperas la inversión y cuánto deja?|When does the investment pay back and how much does it leave?|van tir payback roi inversión capex npv irr|k=0
A08_Industria5|diag|Industria 5.0|Industry 5.0|¿Cómo vas en personas, sostenibilidad y resiliencia?|How are you doing on people, sustainability and resilience?|human centric sostenible resiliente
B01_OEE_Perdidas|flow|OEE por línea y seis pérdidas|OEE by line and six losses|¿En qué se va el tiempo planificado de cada línea?|Where does the planned time of each line go?|oee disponibilidad rendimiento paradas tpm eficiencia
B02_VSM|flow|Mapa de flujo de valor|Value stream map|¿Dónde espera el material y qué proceso no llega al takt?|Where does material wait and which process misses the takt?|vsm takt lead time stock gemba lean
B03_Capacidad|flow|Capacidad y cuello de botella|Capacity and bottleneck|¿Qué recurso limita lo que la planta puede entregar?|Which resource limits what the plant can deliver?|toc restricción carga throughput saturación
B05_KPIs|diag|Panel y diccionario de KPIs|KPI board and dictionary|¿Qué indicadores están fuera de objetivo y qué hacer?|Which indicators are off target and what to do?|sqdcp indicadores andon semáforo objetivo|k=3
B07_PFMEA|qual|PFMEA y plan de control|PFMEA and control plan|¿Cuánto riesgo quitan de verdad tus acciones?|How much risk do your actions really remove?|amfe rpn riesgo severidad detección|k=1
B08_SPC_MSA|qual|SPC, capacidad y sistema de medida|SPC, capability and measurement system|¿Tu proceso es estable, es capaz y lo mides bien?|Is your process stable, capable and well measured?|xbarra r cpk ppk msa control estadístico|k=4
B10_Criticidad|rel|Criticidad de activos|Asset criticality|¿A qué equipos dedicas el mantenimiento caro?|Which assets deserve the expensive maintenance?|rcm iso 55001 estrategia mantenimiento pdm
B11_Competencias|chg|Matriz de competencias|Skills matrix|¿Quién sabe hacer qué y dónde dependes de una persona?|Who can do what, and where do you depend on one person?|polivalencia ilu formación personas turno
C02_RTM|dig|Trazabilidad de requisitos|Requirements traceability|¿Qué requisito se queda sin prueba o sin evidencia?|Which requirement has no test or no evidence?|rtm urs validación oq pq mes|k=3
C03_RFP_MES|dig|Selección de proveedor MES|MES vendor selection|¿Qué proveedor gana y en qué dominio flojea?|Which vendor wins and where is it weak?|rfp scorecard mom software comparativa|k=1
C08_Ciber_OT|dig|Ciberseguridad OT|OT cybersecurity|¿Qué zona de planta está más lejos de su nivel de seguridad?|Which plant zone is furthest from its security level?|iec 62443 nist csf zonas conductos riesgo
D02_Planificacion|inv|Plan de fabricación e IBP|Manufacturing plan and IBP|¿En qué meses no cabe la demanda?|In which months does demand not fit?|rccp s&op mps capacidad inventario mrp
D03_Resiliencia|inv|Resiliencia de suministro|Supply resilience|¿Qué nodo se rompe antes de que puedas recuperarte?|Which node fails before you can recover?|tts ttr proveedor único riesgo cadena
E01_Gobierno_IA|dig|Gobierno de IA industrial|Industrial AI governance|¿Qué modelos pueden pasar a operación y qué les falta?|Which models can go live and what is missing?|ai act iso 42001 modelos deriva riesgos|k=1
F01_Energia_CO2|chg|Energía y carbono|Energy and carbon|¿Dónde se concentra tu consumo y qué medidas compensan?|Where is your consumption and which measures pay off?|mwh co2 emisiones alcance eficiencia iso 50001
F02_Circularidad|chg|Circularidad y pasaporte digital|Circularity and digital passport|¿Cuánto material entra reciclado y cuánto se pierde?|How much material comes in recycled and how much is lost?|dpp residuo scrap reciclado materiales
G01_GxP_CSA|dig|Aseguramiento GxP y CSA|GxP and CSA assurance|¿Qué sistemas tienen funciones críticas sin evidencia?|Which systems have critical functions with no evidence?|gamp validación csv anexo 11 farma|k=1
G02_ALCOA|dig|Integridad de datos ALCOA+|ALCOA+ data integrity|¿Qué principio incumple cada sistema?|Which principle does each system fail?|audit trail registro electrónico part 11 farma
G03_Regulatorio|dig|Radar regulatorio|Regulatory radar|¿Qué normas te aplican, cuánto falta y cómo de listo estás?|Which rules apply, how long is left and how ready are you?|nis2 cra ai act data act reglamento cumplimiento|k=3
H01_Hoja_Ruta|chg|Hoja de ruta|Roadmap|¿Qué va antes, qué va después y qué se está retrasando?|What goes first, what comes next and what is slipping?|gantt olas programa iniciativas raci|k=2
H02_RAID|chg|Registro RAID|RAID log|¿Qué riesgos te pueden parar el programa?|Which risks can stop your programme?|riesgos acciones incidencias decisiones proyecto
H03_Cambio|chg|Preparación al cambio ADKAR|ADKAR change readiness|¿En qué etapa se atasca cada grupo?|At which stage does each group get stuck?|gestión del cambio adopción grupos interés|k=1
H05_TCO|chg|TCO: comprar, SaaS o desarrollar|TCO: buy, SaaS or build|¿Qué opción sale mejor a cinco años?|Which option comes out best over five years?|coste total propiedad make or buy software|k=1
X01_RCM_QA|rel|Test de RCM|RCM quiz|¿Dominas los siete pasos del RCM?|Do you know the seven steps of RCM?|preguntas formación mantenimiento quiz
X02_A3|chg|Generador A3|A3 builder|Cuenta un problema, su causa y su plan en una sola hoja.|Tell a problem, its cause and its plan on one sheet.|lean 5 porqués resolución problemas informe
X03_Fiabilidad_Mantenimiento|rel|MTBF, MTTR y disponibilidad|MTBF, MTTR and availability|¿Qué equipo te roba más horas?|Which asset steals the most hours?|averías repuestos preventivo pareto|k=2
X04_Takt_Balanceo_SMED|flow|Takt, balanceo y SMED|Takt, balancing and SMED|¿Cuántos puestos necesitas y cuánto baja el cambio de formato?|How many stations do you need and how much does changeover drop?|cambio formato línea puestos operarios|kp=k2;k=3
X05_Inventario_ABC_XYZ|inv|Stock de seguridad y ABC/XYZ|Safety stock and ABC/XYZ|¿Cuándo pides y qué artículos merecen atención?|When do you order and which items deserve attention?|punto pedido inventario almacén clasificación|k=3
X06_Desviaciones_CAPA|qual|Desviaciones y CAPA|Deviations and CAPA|¿Qué se está quedando abierto demasiado tiempo?|What has been open for too long?|farma gmp causa raíz antigüedad|k=2
X07_Calidad_en_coste|qual|FPY, RTY y coste de no calidad|FPY, RTY and cost of poor quality|¿Cuánto te cuesta no hacerlo bien a la primera?|What does not getting it right first time cost you?|copq retrabajo scrap rendimiento|k=5
X08_Datos_I40|dig|Calidad de señales de planta|Shop-floor signal quality|¿Tus datos sirven para analítica?|Are your data fit for analytics?|completitud validez nombres uns historian|k=2
X09_Colas|flow|Colas: Little y M/M/c|Queues: Little and M/M/c|¿Cuántos puestos evitan la cola?|How many servers prevent the queue?|espera erlang servidores teoría de colas|k=2
X10_EHS|rel|Seguridad: riesgo, LOTO e inspecciones|Safety: risk, LOTO and inspections|¿Qué peligros altos siguen sin control?|Which high hazards still have no control?|prl matriz bloqueo etiquetado|k=1
X11_Auditoria|qual|Auditoría interna|Internal audit|¿Qué has auditado y qué hallazgos quedan?|What have you audited and which findings remain?|iso 9001 no conformidad cobertura|k=1
X12_Proveedores|inv|Evaluación de proveedores|Supplier scorecard|¿Qué proveedor es A y cuál es un riesgo?|Which supplier is an A and which is a risk?|compras otif ppm ponderado|k=1
X13_Valor_esfuerzo|diag|Matriz valor y esfuerzo|Value and effort matrix|¿Qué da más por menos?|What gives more for less?|priorizar ideas quick win|k=7
X14_Escenarios_encadenados|flow|Escenarios encadenados|Chained scenarios|¿Qué pasa en toda la planta si cambia la demanda o la calidad?|What happens across the plant if demand or quality changes?|what if simulación cola inventario copq|k=4
X15_Muestreo_aceptacion|qual|Muestreo de aceptación|Acceptance sampling|¿Tu plan de muestreo deja pasar lotes malos?|Does your sampling plan let bad lots through?|curva oc aql ltpd aoql recepción|k=2
X16_Lote_economico|inv|Lote económico de pedido|Economic order quantity|¿Qué cantidad pedir cuesta menos?|Which order size costs least?|eoq wilson compras|k=1
X17_Lote_produccion|inv|Lote económico de producción|Economic production quantity|¿Qué tamaño de tanda cuesta menos?|Which batch size costs least?|epq tanda preparación setup|k=1
X18_Curva_aprendizaje|flow|Curva de aprendizaje|Learning curve|¿Cuánto tardará la unidad 200?|How long will unit 200 take?|wright arranque producto nuevo horas|k=1
X19_Vendedor_periodicos|inv|Pedido único|Single-period order|¿Cuánto pides si no podrás volver a pedir?|How much to order if you cannot reorder?|newsvendor campaña caducidad temporada|k=1
X20_Proporcion_intervalos|stat|Proporción defectuosa|Defective proportion|¿Entre qué valores está de verdad tu tasa de defectos?|What range does your true defect rate fall in?|wilson wald clopper intervalo confianza|k=3
X21_Kingman|flow|Cola con variabilidad: Kingman|Queue with variability: Kingman|¿Cuánta espera te causa ir al límite?|How much waiting does running near capacity cause?|g/g/1 utilización variabilidad vut|k=2
X22_Dos_proporciones|stat|Comparar dos proporciones|Compare two proportions|¿Ha bajado de verdad el defecto o es azar?|Did the defect rate really drop, or is it chance?|antes después mejora test z|k=1
X23_Weibull|rel|Weibull|Weibull|¿Tus fallos son infantiles, aleatorios o de desgaste?|Are your failures early, random or wear-out?|vida b10 forma escala bañera|k=4
X24_Tamano_muestra_medias|stat|Tamaño de muestra|Sample size|¿Cuántas piezas mides para no engañarte?|How many parts must you measure to avoid fooling yourself?|potencia dos medias ensayo
X25_ARL_carta_control|qual|ARL de una carta de control|Control chart ARL|¿Cuánto tarda tu carta en avisar?|How long does your chart take to warn you?|racha falsa alarma sensibilidad
X26_MTBF_intervalo|rel|Intervalo del MTBF|MTBF interval|¿Cuánto te puedes fiar de tu MTBF?|How far can you trust your MTBF?|chi cuadrado confianza fallos
X27_Taguchi_perdida|qual|Pérdida de Taguchi|Taguchi loss|¿Cuánto cuesta estar dentro de tolerancia pero descentrado?|What does being in tolerance but off target cost?|nominal tolerancia coste|k=1
X28_DPMO_sigma|qual|DPMO y nivel sigma|DPMO and sigma level|¿A cuántos sigmas está tu proceso?|How many sigmas is your process at?|seis sigma six sigma defectos oportunidades|k=2
X29_Cartas_p_c|qual|Cartas p, np, c y u|p, np, c and u charts|¿Tus defectos varían por azar o ha pasado algo?|Do your defects vary by chance, or did something happen?|atributos control defectuosas|k=2
X30_Cp_Cpk_intervalo|qual|Cp y Cpk con su incertidumbre|Cp and Cpk with uncertainty|¿Tu Cpk es de verdad mayor que 1,33?|Is your Cpk really above 1.33?|capacidad proceso tolerancia|k=1
X31_EWMA|qual|Carta EWMA|EWMA chart|¿Hay una deriva pequeña que no ves?|Is there a small drift you cannot see?|media móvil exponencial control|k=2
X32_CUSUM|qual|Carta CUSUM|CUSUM chart|¿Cuándo empezó a desviarse el proceso?|When did the process start to shift?|suma acumulada deriva control|k=1
X33_Taguchi_SN|doe|Razón señal/ruido|Signal-to-noise ratio|¿Qué ajuste es más robusto frente al ruido?|Which setting is most robust to noise?|taguchi robusto decibelios|k=1
X34_IMR|qual|Carta I-MR|I-MR chart|¿Está bajo control una medida de una en una?|Is a one-at-a-time measurement in control?|individuales rango móvil spc|k=5
X35_Western_Electric|qual|Reglas de Western Electric|Western Electric rules|¿Hay un patrón raro aunque nada salga de límites?|Is there an odd pattern even with nothing out of limits?|rachas zonas control nelson|k=1
X36_Pareto|qual|Pareto|Pareto|¿Qué pocas causas explican la mayoría?|Which few causes explain most of it?|80/20 causas defectos paradas|k=2
X37_Intervalo_t|stat|Intervalo para una media|Interval for a mean|¿Entre qué valores está la media real?|What range does the true mean fall in?|t student confianza|k=3
X38_Intervalo_desviacion|stat|Intervalo para la desviación|Interval for the deviation|¿Cuánta variación tienes de verdad?|How much variation do you really have?|varianza chi cuadrado sigma|k=2
X39_Correlacion_Fisher|stat|Correlación|Correlation|¿Se mueven juntas dos variables?|Do two variables move together?|pearson fisher dispersión|k=1
X40_Welch|stat|Comparar dos medias|Compare two means|¿Son distintas dos máquinas o dos turnos?|Are two machines or two shifts different?|welch t test máquina turno|k=2
X41_Regresion_lineal|stat|Regresión lineal|Linear regression|¿Cuánto cambia Y cuando mueves X?|How much does Y change when you move X?|pendiente ajuste mínimos cuadrados|k=1
X42_Poisson_recuento|stat|Recuentos: averías o incidentes|Counts: breakdowns or incidents|Has contado pocos sucesos: ¿qué puedes afirmar?|You counted few events: what can you claim?|poisson intervalo exacto accidentes|k=1
X43_Kanban|inv|Tarjetas kanban|Kanban cards|¿Cuántas tarjetas pones en el circuito?|How many cards go in the loop?|pull contenedor reposición lean
X44_Fiabilidad_serie_paralelo|rel|Fiabilidad del sistema|System reliability|¿Qué etapa tumba el sistema y cuánto da la redundancia?|Which stage brings the system down and what does redundancy give?|serie paralelo rbd bloques
X45_Cadena_tolerancias|qual|Cadena de tolerancias|Tolerance stack-up|¿Montará siempre el conjunto?|Will the assembly always fit?|rss caso peor holgura cotas|k=2
X46_Takt_equilibrado|flow|Equilibrado de línea|Line balancing|¿Cómo repartes las tareas para cumplir el takt?|How do you split tasks to meet the takt?|estaciones precedencias eficiencia|k=3
X47_AMFE_RPN|qual|AMFE rápido|Quick FMEA|¿Qué modo de fallo atacas primero?|Which failure mode do you tackle first?|rpn severidad ocurrencia detección|k=1
X48_Punto_equilibrio|chg|Punto de equilibrio|Break-even point|¿Desde cuántas unidades ganas dinero y cuándo cambiar de opción?|From how many units do you make money, and when to switch option?|break even coste fijo variable make buy|k=1
X49_Cero_defectos|stat|Cero defectos en la muestra|Zero defects in the sample|Has visto cero defectos: ¿qué puedes prometer?|You saw zero defects: what can you promise?|regla de tres confianza muestreo
X50_EPEI|flow|EPEI: cada pieza, cada cuánto|EPEI: every part, every interval|¿Cada cuánto puedes fabricar todas las referencias?|How often can you make every part number?|heijunka lote cambio nivelado
X51_Intervalo_tolerancia|stat|Intervalo de tolerancia|Tolerance interval|¿Qué rango cubre a casi todas tus piezas?|What range covers nearly all your parts?|normal cobertura especificación|k=1
X52_OEE|flow|OEE en un minuto|OEE in a minute|¿Cuánto del turno acabó en piezas buenas?|How much of the shift ended up as good parts?|disponibilidad rendimiento calidad turno
X53_Chi_cuadrado|stat|Chi-cuadrado|Chi-square|¿Depende el defecto del turno, la máquina o el proveedor?|Does the defect depend on shift, machine or supplier?|independencia categorías cramér tabla|k=4
X54_ANOVA|stat|ANOVA|ANOVA|¿Hay algún grupo distinto de los demás?|Is any group different from the rest?|medias grupos f varianza|k=4
X55_Mann_Whitney|stat|Mann-Whitney|Mann-Whitney|¿Una muestra tiende a dar valores mayores, sin suponer normalidad?|Does one sample tend to run higher, without assuming normality?|no paramétrico rangos dos muestras|k=4
X56_Gage_RR|qual|Gage R&R|Gage R&R|¿Mides el producto o mides tu error de medida?|Are you measuring the product or your measurement error?|msa repetibilidad reproducibilidad calibre
X57_Wilcoxon|stat|Wilcoxon pareado|Paired Wilcoxon|¿Cambiaron las mismas piezas entre antes y después?|Did the same parts change between before and after?|rangos signo pareado no paramétrico|k=5
X58_DOE_2k|doe|DOE factorial 2^k|Factorial DOE 2^k|¿Qué factores mueven el resultado y cuáles sobran?|Which factors move the result and which do not?|experimento efectos interacción daniel|k=1
X59_DOE_fraccionado|doe|DOE fraccionado|Fractional DOE|¿Cómo cribas muchos factores con pocas pruebas?|How do you screen many factors with few runs?|resolución alias generadores cribado|k=1
X60_Kruskal_Wallis|stat|Kruskal-Wallis|Kruskal-Wallis|¿Difieren tres o más grupos, sin suponer normalidad?|Do three or more groups differ, without assuming normality?|no paramétrico rangos grupos
X61_Friedman|stat|Friedman|Friedman|¿Difieren tres o más mediciones sobre los mismos sujetos?|Do three or more measurements on the same subjects differ?|no paramétrico kendall repetidas
X62_Bloques_2k|doe|Bloques en diseños 2^k|Blocking in 2^k designs|¿Cómo repartes las pruebas en días sin estropear el experimento?|How do you split runs across days without spoiling the experiment?|confusión lote turno experimento|k=2
X63_Ascenso_pendiente|doe|Ascenso por la máxima pendiente|Steepest ascent|¿Hacia dónde mover los factores para mejorar antes?|Which way do you move the factors to improve fastest?|optimización superficie respuesta ruta
"""


def tools():
    out = []
    for line in TOOLS.strip().splitlines():
        p = line.split("|")
        o = {"file": p[0], "code": p[0][:3], "g": p[1], "t": {"es": p[2], "en": p[3]}, "q": {"es": p[4], "en": p[5]}, "s": p[6]}
        if len(p) > 7:
            for kv in p[7].split(";"):
                k, v = kv.split("=")
                o[k] = int(v) if v.isdigit() else v
        out.append(o)
    return out
