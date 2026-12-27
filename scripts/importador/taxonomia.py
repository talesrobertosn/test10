"""Classificação por palavras. É sempre inferida: quem confirma é a conferência editorial."""
import re, unicodedata

def limpo(s: str) -> str:
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if not unicodedata.combining(c))

# área -> tema -> expressões (sem acento). Vale 3 o que aparece no enunciado e 1 o que aparece nas alternativas.
ARVORE = {
 "Avaliação e risco": {
  "Avaliação pré-anestésica": r"pre-anestesic|pre-operatori\w+ (?:e|de|do)|avaliacao pre|jejum|exames? (?:laboratoria\w+ )?pre|suspens\w+ d|estado fisico|classificacao (?:da )?asa\b|consulta ",
  "Risco cardiovascular": r"risco (?:cardi\w+|cirurgico)|indice de (?:lee|goldman)|capacidade funcional|\bmets?\b|stent|goldman",
  "Medicação pré-anestésica": r"medicacao pre-anest|ansiolis|pre-medicacao",
 },
 "Ética, segurança e profissão": {
  "Ética e legislação": r"codigo de etica|resolucao (?:do )?cfm|conselho federal de medicina|\bcfm\b|sigilo|termo de consentimento|prontuario|responsabilidade (?:civil|penal|medica)|atestad|honorari|bioetica|imperici|negligenc",
  "Segurança e qualidade": r"seguranca do paciente|cirurgia segura|checklist|evento adverso|eventos adversos|qualidade (?:em|da) (?:anest|assist)|erro de medicacao|incidente critico",
  "Riscos ocupacionais e bem-estar": r"ocupaciona|burnout|dependencia quimica|poluicao|fadiga d|exposicao (?:a|aos) (?:gases|radiac)",
 },
 "Farmacologia": {
  "Farmacocinética e farmacodinâmica": r"farmacocinet|farmacodinam|biodisponib|meia-vida|volume de distribuicao|ke0|clearance|depuracao|modelo (?:tri|bi|multi)?compartiment|contexto-dependente|contexto dependente|ligacao proteica|citocromo|cyp",
  "Anestésicos inalatórios": r"halogenad|inalatori|sevoflurano|isoflurano|desflurano|enflurano|halotano|oxido nitroso|\bcam\b|concentracao alveolar|xenonio",
  "Hipnóticos venosos": r"propofol|etomidato|cetamina|s-cetamina|quetamina|tiopental|midazolam|benzodiazepin|dexmedetomidina|barbituric|flumazenil|hipnotic|anestesia venosa|alvo-controlad|clonidina",
  "Opioides": r"opioid|morfina|fentanil|remifentanil|sufentanil|alfentanil|metadona|naloxona|tramadol|meperidina|petidina|nalbufina",
  "Bloqueadores neuromusculares": r"neuromuscul|rocuronio|succinilcolina|suxametonio|atracuri|vecuronio|pancuronio|sugamadex|neostigmin|juncao|tof\b|sequencia de quatro",
  "Anestésicos locais": r"anestesic\w+ loca|bupivacaina|ropivacaina|lidocaina|levobupivacaina|cloroprocaina|prilocaina|intoxicacao (?:sistemica )?por anest|emulsao lipidica|tetracaina",
  "Fármacos cardiovasculares": r"vasopress|noradrenalina|norepinefrina|adrenalina|epinefrina|efedrina|fenilefrina|dobutamina|dopamina|milrinona|levosimendan|nitroprussiat|nitroglicerina|esmolol|betabloquead|amiodarona|metaraminol|inotropic|antiarritm|anti-hipertens",
  "Anti-inflamatórios e adjuvantes": r"anti-inflamat|\baines?\b|paracetamol|dipirona|cetoprofeno|cetorolaco|gabapentin|coxib|corticoid|dexametasona|acido acetilsalicilico",
 },
 "Fisiologia": {
  "Cardiovascular": r"debito cardiaco|pre-carga|pos-carga|ciclo cardiaco|contratilidade|frank|circulacao coronari|baroreceptor|barorreceptor|pressao arterial media|resistencia vascular sistemica|eletrofisiolog|curva pressao|retorno venoso",
  "Respiratória": r"capacidade residual|complacencia|surfactante|ventilacao[ /-]*perfusao|v/q|espaco morto|curva de dissociacao|hemoglobina-oxig|volume corrente|capacidade vital|shunt|resistencia das vias|controle da (?:respira|ventila)|vasoconstricao pulmonar hipoxica|fechamento|espirometr|2,3",
  "Sistema nervoso": r"sistema nervoso|autonom|fluxo sanguineo cerebral|pressao intracraniana|liquor|liquido cefalorraquid|barreira hematoencef|sinap|potencial de acao|neurotransmiss|receptor\w* (?:gaba|nmda|adrenerg|muscarin|nicotin)",
  "Renal e hepática": r"filtracao glomerular|renal|nefron|creatinina|hepatic|figado|bilirrubin|cirros",
  "Equilíbrio hidroeletrolítico e ácido-base": r"acido-base|acidose|alcalose|gasometr|anion gap|hiponatremia|hipernatremia|hipocalemia|hipercalemia|hiperpotass|hipopotass|calcemia|magnes|bicarbonat|osmolal|potassio",
  "Endócrina e metabólica": r"diabet|insulina|tireoid|tireotox|cortisol|feocromocitoma|adrena(?:l|is)\b|glicem|cetoacidose|hormoni|acromegal|resposta (?:endocrin|metabolic|ao trauma)|paratireoid|carcinoid",
 },
 "Física, equipamentos e monitorização": {
  "Aparelho de anestesia": r"aparelho de anestesia|aparelhos de anestesia|vaporizador|sistema circular|sistema de anestesia|absorved|cal sodada|composto a\b|rotametro|fluxometro|fluxos? basa|baixo fluxo|cilindro|valvula|circuito (?:circular|respirat|valvular|de bain)|mapleson|canister",
  "Monitorização hemodinâmica": r"pressao arterial invasiva|cateter (?:de|da) (?:arteria pulmonar|swan)|pressao venosa central|variacao d(?:a|e) pressao de pulso|ecocardio|termodiluicao|fluidorrespons|linha arterial|eletrocardiogra|derivac",
  "Monitorização respiratória": r"capnogra|oximetr|co2 expirado|dioxido de carbono expirado|etco2|petco2|curva (?:de )?pressao[ -]volume|pletismogr",
  "Monitorização neurológica e da consciência": r"\bbis\b|indice bispectral|eletroencefal|entropia|potencia\w+ evocad|profundidade (?:da )?anest|despertar (?:intra|trans)|consciencia (?:intra|trans)|consciencia no|nirs|saturacao cerebral",
  "Temperatura": r"hipotermi|normotermi|temperatura corporal|temperatura central|aquecimento|tremor",
  "Física e segurança elétrica": r"lei de|lei dos|fluxo laminar|reynolds|venturi|bernoulli|eletrocautério|bisturi eletrico|microchoque|macrochoque|laser|incendio|pressao parcial|viscosidade|densidade do gas",
  "Estatística e metodologia": r"estatistic|ensaio clinico|sensibilidade e especific|valor preditivo|metanalise|meta-analise|teste t|qui-quadrado|desvio padrao|variavel|p-valor|intervalo de confianca|randomiz|duplo",
 },
 "Via aérea e ventilação": {
  "Via aérea": r"via aerea|vias aereas|intubacao|laringoscop|mallampati|cormack|mascara laring|supraglot|cricotireo|videolaring|fibroscop|broncoscop|extubacao|traqueostom|ventilacao sob mascara|sequencia rapida|tubo traqueal|laringoespasm|laringe",
  "Ventilação mecânica": r"ventilacao mecanica|\bpeep\b|ventilacao protetora|pressao de plato|recrutamento|modo ventilat|pressao controlada|volume controlado|driving|desmame|sdra|desconforto respiratorio agudo|barotrauma",
  "Ventilação monopulmonar e tórax": r"monopulmonar|duplo lumen|cirurgia toracica|toracotom|lobectom|pneumonectom|toracoscop|bloqueador bronquico|mediastin",
 },
 "Anestesia regional": {
  "Neuroeixo": r"raquianestes|subaracnoid|peridural|epidural|neuroeixo|cefaleia pos|puncao (?:dural|lombar)|espinhal|hematoma (?:epi|peri)dural|combinad[ao] raqui|bloqueio simpatico|dermatom",
  "Bloqueios periféricos": r"plexo|bloqueio d[oe]s? nervos?|interescalen|supraclavicular|infraclavicular|axilar|femoral|ciatic|isquiatic|\btap\b|transverso abdominal|eretor da espinha|paravertebral|quadrado lombar|intercosta|safeno|poplite|tornozelo|bier|anestesia regional intravenosa|ultrassom|ultrassonogr|neuroestimula",
  "Anticoagulação e regional": r"heparina|enoxaparina|anticoagul|varfarina|clopidogrel|antiagreg|antiplaquet|rivaroxabana|dabigatrana|apixabana",
 },
 "Anestesia por especialidade": {
  "Obstetrícia": r"gestant|cesarian|cesare|pre-eclamps|eclampsia|parto|parturient|uteroplacent|uterin|placent|obstetr|gravid|ocitocina|puerper|hellp",
  "Pediatria e neonatologia": r"crianca|lactente|recem-nascid|neonat|pediatri|prematur|pilorica|estenose hipertrofica|criancas|hernia diafragmatica|anos de idade, \d+ kg|meses,|apgar|sindrome de down|cardiopatia congenita",
  "Cirurgia cardíaca e vascular": r"circulacao extracorporea|\bcec\b|revascularizacao|estenose (?:aortica|mitral)|insuficiencia (?:aortica|mitral|cardiaca)|aorta|aneurisma|endarterectom|carotid|cardiopatia|valvop|protamina|tamponamento|marca-?passo|cardiomiopat|desfibrilador implant|cirurgia cardiaca|coronarian|infarto|isquemia miocard",
  "Neurocirurgia": r"craniotom|neurocirurg|fossa posterior|hipertensao intracraniana|traumatismo crani|\btce\b|hemorragia subarac|embolia aerea|tumor cerebral|aneurisma cerebral|mielomening|hipofise",
  "Trauma, queimados e urgência": r"trauma|politraumat|queimad|queimadura|choque hemorrag|estomago cheio|atls|esplenectom|acidente (?:de|auto)",
  "Laparoscopia, robótica e urologia": r"laparoscop|videolaparo|pneumoperiton|robotic|resseccao transuretral|prostatectom|rtu|intoxicacao hidrica|colecistectom|nefrectom|litotrip",
  "Oftalmologia e otorrinolaringologia": r"intraocular|oftalm|catarata|estrabismo|oculocardiaco|peribulbar|retrobulbar|amigdal|adenoid|otorrin|timpano|sinusal",
  "Ortopedia": r"artroplast|torniquete|cimento|ortoped|escoliose|embolia gordurosa|quadril|garrote|artroscop|femur|umero",
  "Transplantes": r"transplant|doador|morte encefalica|captacao de orgaos",
  "Obesidade e bariátrica": r"obes|bariatric|apneia (?:obstrutiva )?do sono|saos|gastroplast|\bimc\b",
  "Idoso": r"idos[oa]|geriatr|octogenari|senil|delirium|disfuncao cognitiva|envelhecimento",
  "Ambulatorial e fora do centro cirúrgico": r"ambulatori|fora do centro cirurgico|ressonancia|endoscopia|colonoscop|sedacao|eletroconvuls|hemodinamica\b|alta (?:da|hospitalar)|radiolog",
  "Doenças coexistentes": r"miastenia|distrofia|porfiria|anemia falciforme|falciforme|artrite reumatoide|esclerose|marfan|guillain|parkinson|asma|dpoc|doenca pulmonar obstrut|lupus|miopatia|epilep|hiv\b",
 },
 "Perioperatório e complicações": {
  "Reposição volêmica e hemoterapia": r"hemotransf|transfus|concentrado de hem|plasma fresco|crioprecipitad|plaquet|coloide|cristaloide|hidratacao|volemi|reposicao|coagul|fibrinogen|tromboelast|acido tranexamico|autotransf|jeova|hemorrag|sangramento|hemostas",
  "Recuperação pós-anestésica": r"recuperacao pos-anest|\bsrpa\b|\brpa\b|sala de recuperacao|aldrete|nausea|vomito|ondansetron|\bnvpo\b|\beras\b|recuperacao acelerada",
  "Hipertermia maligna": r"hipertermia maligna|dantrolene|rianodina",
  "Anafilaxia e alergias": r"anafila|alergi|latex|histamina|hipersensib",
  "Parada cardiorrespiratória": r"parada card|reanimacao|ressuscitacao|desfibrila|suporte avancado|compressoes toracicas|fibrilacao ventricular|assistolia|atividade eletrica sem pulso|\bpcr\b",
  "Choque e terapia intensiva": r"choque|sepse|septic|terapia intensiva|\buti\b|lactato|falencia|disfuncao organica|nutricao parenteral",
  "Complicações e posicionamento": r"posicionamento|lesao (?:de|do|dos) nervo|neuropatia|aspiracao (?:pulmonar|gastrica|do conteudo)|broncoespasm|tromboembol|embolia|perda visual|posicao (?:prona|sentada|de lito)|complicac|lesao dentaria",
 },
 "Dor": {
  "Dor aguda": r"dor aguda|dor pos-operat|analgesia (?:multimodal|pos|preemptiva|preventiva|controlada)|\bpca\b|analgesia",
  "Dor crônica": r"dor cronica|dor neuropat|fibromialg|neuralgia|sindrome (?:dolorosa )?complexa? regional|dor oncologic|dor lombar|lombalgia|dor miofasc|membro fantasma|hiperalges|alodini|escada analgesica",
  "Neurofisiologia da dor": r"nocicep|corno (?:dorsal|posterior)|fibras? (?:a-?delta|c\b)|sensibilizacao central|lamina\w* de rexed|substancia gelatinosa|via descendente",
 },
}
COMPILADA = {a: {t: re.compile(r"(?<![a-z])(?:" + r + ")") for t, r in ts.items()} for a, ts in ARVORE.items()}
# Temas de contexto do paciente cedem a um conceito específico empatado.
PESO = {"Obstetrícia": 1.6, "Hipertermia maligna": 2, "Transplantes": 1.5, "Anafilaxia e alergias": 1.3, "Parada cardiorrespiratória": 1.6, "Avaliação pré-anestésica": 0.9,
        "Renal e hepática": 0.8, "Idoso": 0.8, "Doenças coexistentes": 0.9, "Complicações e posicionamento": 0.9, "Cardiovascular": 1.2, "Sistema nervoso": 0.8,
        "Pediatria e neonatologia": 1.2, "Ambulatorial e fora do centro cirúrgico": 0.8, "Estatística e metodologia": 1.1, "Ortopedia": 0.7, "Dor aguda": 0.9}

def classificar(enunciado: str, opcoes: list[str]) -> tuple[str, str, float]:
    e, o = limpo(enunciado), limpo(" \n ".join(opcoes))
    notas = []
    for area, temas in COMPILADA.items():
        for tema, r in temas.items():
            n = 3 * len(set(r.findall(e))) + len(set(r.findall(o))) + 0.3 * len(r.findall(o))
            if n:
                notas.append((n * PESO.get(tema, 1), area, tema))
    if not notas:
        return "Sem classificação", "Sem classificação", 0
    notas.sort(key=lambda x: -x[0])
    margem = notas[0][0] - (notas[1][0] if len(notas) > 1 else 0)
    return notas[0][1], notas[0][2], round(margem, 1)
