"""Importa a Biblioteca inteira para ../conteudo-local (fora do Git).

    python scripts/importador/importar.py [--tudo] [--biblioteca PASTA] [--saida PASTA]

Incremental: cada documento é relido só quando o SHA-256 ou a versão do leitor muda. Determinístico: a mesma
biblioteca produz os mesmos bytes. Os originais nunca são alterados. O que não dá para provar vira pendência.
"""
from __future__ import annotations
import argparse, csv, hashlib, json, pickle, re, sys, time, unicodedata, warnings
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

warnings.filterwarnings("ignore")
sys.path.insert(0, str(Path(__file__).parent))
from leitura import ler, recortar, Linha  # noqa: E402
from caderno import (Vocabulario, separar, itens_cespe, associar_marcas, fechar, RE_FIGURA, Opcao, _com_texto)  # noqa: E402
from taxonomia import classificar  # noqa: E402

VERSAO = "5"
PAI = Path(__file__).resolve().parents[3]
FORA = [
    ("Língua Portuguesa", r"^(?:l[íi]ngua\s+)?portugu[êe]sa?\b|^l[íi]ngua portuguesa"),
    ("Raciocínio lógico e matemática", r"^(?:matem[áa]tica|racioc[íi]nio l[óo]gico)"),
    ("Informática", r"^(?:no[çc][õo]es (?:b[áa]sicas )?de )?inform[áa]tica"),
    ("Conhecimentos gerais", r"^(?:\+?\s*)?(?:conhecimentos gerais(?! de medicina)|no[çc][õo]es de meio ambiente|filosofia e atualidades|atualidades|hist[óo]ria e geografia)"),
    ("SUS, legislação e administração", r"^(?:\+?\s*)?(?:(?:conhecimentos d[eo] )?\(?sus\)?\b|sistema [úu]nico de sa[úu]de|legisla[çc][ãa]o|no[çc][õo]es de (?:legisla|administra)|pol[íi]ticas p[úu]blicas|[ée]tica e legisla|sa[úu]de p[úu]blica)"),
    ("Conhecimentos médicos gerais", r"^(?:\+?\s*)?conhecimentos gerais de medicina"),
    ("Conhecimentos específicos", r"^(?:\+?\s*)?(?:m[óo]dulo ii.*)?(?:conhecimentos? espec[íi]ficos?|espec[íi]fico do cargo|espec[íi]fica|prova n[º°o]?\s*\d+\s*[–-]\s*espec[íi]fica|m[ée]dico\(?a?\)? anestesi|anestesiologia\s*$|clínica médica|parte espec)"),
]
FORA = [(n, re.compile(r, re.I)) for n, r in FORA]
RODAPE = re.compile(r"^(?:_{8,}|\d*\s*secretaria municipal|prova objetiva\b.*p[áa]gina|p[áa]gina \d|.*p[áa]gina \d+\s*(?:de \d+)?$|realiza[çc][ãa]o$|.*\btipo (?:branca|azul|verde|amarela)\b|2º tenente da pol|funda[çc][ãa]o hospitalar do estado|médico\(?a?\)? anestesiologista$|fundação$|constant o é)", re.I)
CONTEXTO = re.compile(r"^(?:aten[çc][ãa]o[.!:]|texto\s*(?:\d|[ivx]+\b|$)|leia (?:o|a|os|as) |considere (?:a seguinte frase|as frases)|com base no caso cl[íi]nico exposto|as quest[õo]es de|para responder|responda [àa]s? quest|o texto (?:a seguir|abaixo)|instru[çc][ãa]o|caso cl[íi]nico para|quest[ãa]o discursiva|quest[ãa]o dissertativa|prova discursiva|analise o texto)", re.I)
DISCURSIVA = re.compile(r"^(?:prova discursiva|quest[ãa]o (?:dissertativa|discursiva))", re.I)
MODALIDADES = {"ME1": "me1", "ME2": "me2", "ME3": "me3", "ME-conjunta": "me", "TEA": "tea", "TSA": "tsa"}


def slug(s): return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower())).strip("-")


def identificar(x):
    """ID estável da edição, sem versão de arquivo nem revisão de chave."""
    ano, tipo, ident = x["Ano"], x["Tipo"], x["Identificação"]
    m = re.match(r"(ME\d)-(\d\d)$", ident)
    if tipo in ("Trimestral", "Substitutiva", "Quadrimestral") and m:
        me, n = m.group(1), m.group(2)
        periodo = "quadrimestre" if tipo == "Quadrimestral" else "trimestre"
        meio = "quad" if tipo == "Quadrimestral" else "tri"
        fim = "substitutiva" if tipo == "Substitutiva" else "regular"
        nome = f"{me} {ano} · {int(n)}º {periodo}" + (" · substitutiva" if tipo == "Substitutiva" else "")
        return dict(id=f"{me.lower()}-{ano}-{meio}-{n}-{fim}", nome=nome, modalidade=me.lower(), nivel=me, periodo=f"{int(n)}º {periodo}", colecao=tipo, banca="SBA", tipo="objetiva")
    if tipo == "Nacional":
        conj = "conjunta" in ident
        return dict(id=f"nac-{ano}-" + ("conjunta" if conj else ident.lower()), nome=f"Prova Nacional {'dos ME' if conj else ident} {ano}", modalidade="me" if conj else ident.lower(), nivel=None if conj else ident, periodo="Anual", colecao="Nacional", banca="SBA", tipo="objetiva")
    if tipo in ("TEA", "TSA"):
        cor = " · caderno amarelo" if "amarela" in ident else ""
        return dict(id=f"{tipo.lower()}-{ano}" + ("-amarela" if cor else ""), nome=f"{tipo} {ano} · prova escrita{cor}", modalidade=tipo.lower(), nivel=None, periodo="Anual", colecao=tipo, banca="SBA", tipo="objetiva")
    banca = "FGV" if "FGV" in ident else "Cebraspe" if "CESPE" in ident else "Ebserh" if "EBSERH" in ident else ""
    CIDADES = {"JC-27266": "SMS Rio de Janeiro", "JC-50297": "Porto Velho", "JC-50574": "Araruama"}
    lugar = CIDADES.get(ident, re.sub(r"-(FGV|CESPE)$", "", ident).replace("Sao-Jose", "São José").replace("Ararangua", "Araranguá").replace("Itajai", "Itajaí").replace("Gravata", "Gravatá").replace("Ministerio-da-Saude", "Ministério da Saúde").replace("Santo-Agostinho", "Santo Agostinho"))
    lugar = lugar if re.match(r"^(JC|SES|SPDM|FHS|PM|EBSERH)-", lugar) else lugar.replace("-", " ")
    return dict(id=f"conc-{ano}-{slug(ident)}", nome=f"Concurso {lugar} {ano}", modalidade="concurso", nivel=None, periodo="Anual", colecao="Concursos", banca=banca or "Não identificada", tipo="externa")


def revisao(x):
    return int(bool(re.search(r"errata|corrigid|revisad|retificad|final|recurso", x["Observações"] + " " + x["Origem"].rsplit("/", 1)[-1], re.I)))


def ler_documento(args):
    caminho, concurso = args
    try:
        return ler(caminho, com_marcas=not concurso), None
    except Exception as e:  # um documento ruim não derruba os outros
        return None, repr(e)


# ---------- chaves externas ----------
def chave_fgv(caminho, titulo):
    """Número e letra casam pela posição horizontal, não pela ordem do texto extraído."""
    import fitz
    d = fitz.open(caminho)
    for p in d:
        palavras = sorted(p.get_text("words"), key=lambda w: (round(w[1]), w[0]))
        linhas = defaultdict(list)
        for w in palavras:
            y = next((k for k in linhas if abs(k - w[1]) < 3), w[1])
            linhas[y].append(w)
        ordenadas = [sorted(v, key=lambda w: w[0]) for _, v in sorted(linhas.items())]
        for i, l in enumerate(ordenadas):
            if not re.search(titulo, " ".join(w[4] for w in l), re.I):
                continue
            chave, nums, inicio = {}, [], 1
            for l2 in ordenadas[i + 1:i + 24]:
                t = [w[4] for w in l2]
                if all(x.isdigit() for x in t) and int(t[0]) == inicio:
                    nums = l2
                    inicio = int(t[-1]) + 1
                elif nums and all(re.fullmatch(r"[A-E*]", x) for x in t):
                    for n in nums:
                        c = (n[0] + n[2]) / 2
                        w = min(l2, key=lambda w: abs((w[0] + w[2]) / 2 - c))
                        if abs((w[0] + w[2]) / 2 - c) < 8:
                            chave[int(n[4])] = w[4]
                    nums = []
                elif chave and not re.match(r"^\(\*\)", t[0]):
                    break
            if chave:
                return chave
    return {}


def chave_pmsp(caminho):
    import fitz
    t = "".join(p.get_text() for p in fitz.open(caminho))
    trecho = t.split("2º TENENTE MÉDICO ANESTESIOLOGIA - PROVA 1", 1)[1].split("(*", 1)[0]
    return {int(n): l.upper() for n, l in re.findall(r"(\d{1,2})-([A-Ea-e*])", trecho)}


def chave_2018(caminho):
    from bs4 import BeautifulSoup
    s = BeautifulSoup(Path(caminho).read_text("utf8", "replace"), "html.parser")
    chave, nivel = {}, {}
    for r in s.find_all("tr"):
        c = [x.get_text(" ", strip=True) for x in r.find_all(["td", "th"], recursive=False)]
        for i in range(len(c) - 2):
            if c[i].isdigit() and c[i + 1] in "123" and c[i + 1] and re.fullmatch(r"[A-D]|ANULADA", c[i + 2]):
                chave[int(c[i])] = "*" if c[i + 2] == "ANULADA" else c[i + 2]
                nivel[int(c[i])] = "ME" + c[i + 1]
    return chave, nivel


def chave_2023(caminho):
    import fitz
    ws = [w for p in fitz.open(caminho) for w in p.get_text("words")]
    cab = {w[4]: w[0] for w in ws if re.fullmatch(r"ME[123]", w[4])}
    saida = {k: {} for k in cab}
    for w in ws:
        if not re.fullmatch(r"\d{1,2}", w[4]):
            continue
        direita = [v for v in ws if abs(v[1] - w[1]) < 4 and v[0] > w[0] and v[0] - w[0] < 130 and re.fullmatch(r"[A-DX]", v[4])]
        if direita:
            v = min(direita, key=lambda v: v[0])
            me = min(cab, key=lambda k: abs(cab[k] - w[0]))
            saida[me].setdefault(int(w[4]), "*" if v[4] == "X" else v[4])
    return saida


# ---------- arrumação das questões ----------
def seccionar(l, brutas):
    """Tira do fim da última alternativa o que já é título de seção, rodapé ou texto comum das próximas."""
    secao = None
    primeira = brutas[0].inicio if brutas else None
    for x in l.linhas:
        if primeira and (x.pagina, x.coluna, x.y0) >= (primeira.pagina, primeira.coluna, primeira.y0):
            break
        secao = next((n for n, r in FORA if r.match(x.texto.strip()) and len(x.texto) < 80), secao)
    contexto, ate, extras = [], 0, []
    for q in brutas:
        q.secao = secao
        q.contexto_linhas = getattr(q, "contexto_linhas", None) or (list(contexto) if contexto and q.numero <= ate else [])
        if not q.opcoes:
            continue
        ultima = q.opcoes[-1]
        fica, novo, abriu = [], [], False
        for i, x in enumerate(ultima.linhas):
            t = x.texto.strip()
            if i and RODAPE.match(t) and len(t) < 110:
                continue
            titulo = next((n for n, r in FORA if r.match(t) and len(t) < 80), None) if i else None
            if titulo:
                secao, abriu = titulo, True
                novo = []
                continue
            if i and not abriu and CONTEXTO.match(t):
                abriu = True
            (novo if abriu else fica).append(x)
        ultima.linhas = fica
        if abriu:
            texto = " ".join(x.texto for x in novo)
            if novo and DISCURSIVA.match(novo[0].texto.strip()):
                extras.append((q.numero, novo))
                novo = []
            contexto = novo
            ns = [int(n) for n in re.findall(r"\b(\d{1,2})\b", " ".join(re.findall(r"quest[õo]es (?:de )?(?:n[úu]meros? )?((?:\d{1,2}[\s,ea–-]*)+)", texto)))]
            ns = [n for n in ns if q.numero < n < q.numero + 25]
            ate = max(ns) if ns else q.numero + (2 if re.search(r"duas pr[óo]ximas", texto) else 3 if re.search(r"tr[êe]s pr[óo]ximas", texto) else 25 if re.match(r"texto|leia|o texto", texto, re.I) else 1)
    return extras


def figuras_da_questao(q, l):
    """Figuras do PDF na faixa da questão. Se o enunciado cita uma e nada foi achado, recorta o vão do desenho vetorial."""
    pos = lambda p, c, y: (p, c, y)
    a = pos(q.inicio.pagina, q.inicio.coluna, q.inicio.y0 - 6)
    todas = q.enunciado + [x for o in q.opcoes for x in o.linhas]
    if not todas:
        return [], False
    fim = max(todas, key=lambda x: (x.pagina, x.coluna, x.y1))
    achadas = []
    for f in l.figuras:
        meio = (f.x0 + f.x1) / 2
        for p in {x.pagina for x in todas}:
            if f.pagina != p:
                continue
            na_pagina = [x for x in todas if x.pagina == p]
            y0, y1 = min(x.y0 for x in na_pagina), max(x.y1 for x in na_pagina)
            if p == q.inicio.pagina and f.y1 < q.inicio.y0 - 4:
                continue
            colunas = {x.coluna for x in na_pagina}
            lado = [x for x in na_pagina if x.x0 - 30 <= meio <= x.x1 + 60]
            if y0 - 6 <= (f.y0 + f.y1) / 2 <= y1 + 60 and (lado or len(colunas) > 1 or max(x.x1 for x in l.linhas if x.pagina == p) - min(x.x0 for x in l.linhas if x.pagina == p) < 520 and not any(x.coluna for x in l.linhas if x.pagina == p)):
                achadas.append((f.pagina, (f.x0, f.y0, f.x1, f.y1)))
                break
    if achadas:
        return achadas, True
    texto = " ".join(x.texto for x in q.enunciado)
    if RE_FIGURA.search(texto) and q.opcoes and q.opcoes[0].linhas:
        linhas = q.enunciado + q.opcoes[0].linhas[:1]
        vaos = [(b.y0 - a.y1, a, b) for a, b in zip(linhas, linhas[1:]) if a.pagina == b.pagina and a.coluna == b.coluna]
        if vaos:
            v, x, y = max(vaos, key=lambda t: t[0])
            if v > 45:
                cols = [z for z in l.linhas if z.pagina == x.pagina and z.coluna == x.coluna]
                return [(x.pagina, (min(z.x0 for z in cols), x.y1 + 1, max(z.x1 for z in cols), y.y0 - 1))], True
    return [], bool(re.search(r"(figura|imagem|gr[áa]fico|tra[çc]ado|radiografia|ilustra)[^.]{0,40}(abaixo|a seguir|seguinte|acima|ao lado)|(observe|analise) (?:a|o) (?:figura|imagem|gr[áa]fico|tra[çc]ado)", texto, re.I))


def montar(x, meta, l, cx, vocab, chave, nivel, correcoes):
    """Do caderno lido às questões publicáveis. Devolve questões e pendências."""
    pend = []
    concurso = x["Tipo"] == "Concursos"
    cespe = "CESPE" in x["Arquivo"]
    brutas = itens_cespe(l) if cespe else separar(l)
    extras = seccionar(l, brutas) if concurso else []
    if not concurso:
        for q in brutas:
            q.secao = None
            q.contexto_linhas = []
        associar_marcas(brutas, l.marcas)
    fechar(brutas, vocab)
    corr = correcoes.get(meta["id"], {}).get("questoes", {})
    saida, numeros = [], set()
    for q in brutas:
        numeros.add(q.numero)
        ctx = vocab.juntar([y.texto for y in getattr(q, "contexto_linhas", []) or []])
        item = dict(numero=q.numero, formato="unica", enunciado=(ctx + "\n\n" + q.texto if ctx else q.texto), alternativas=[o.texto for o in q.opcoes], gabarito=None, estado="pendente", pagina=q.inicio.pagina)
        motivos = list(q.problemas)
        if q.secao:
            item["secao"] = q.secao
            if q.secao != "Conhecimentos específicos":
                item["fora"] = True
        vf = [o for o in q.opcoes if o.marca is not None]
        # O formato sai do caderno: caixas de F e V, ou nenhuma letra impressa como resposta na questão.
        if cespe:
            item.update(formato="julgamento", alternativas=["Certo", "Errado"], letras="CE")
        elif not concurso and (len(vf) >= 2):
            item["formato"] = "vf"
            linhas = []
            for i, o in enumerate(q.opcoes):
                valor = o.marca.valor if o.marca else None
                if q.anulada or o.anulada:
                    linhas.append(dict(gabarito=None, estado="anulada"))
                elif valor in ("V", "F"):
                    linhas.append(dict(gabarito=valor, estado="publicada"))
                else:
                    linhas.append(dict(gabarito=None, estado="pendente"))
            item["itens"] = linhas
        else:
            letra = chave.get(q.numero) or q.resposta
            if q.anulada or letra == "*":
                item.update(estado="anulada", anulada=True)
            elif letra and "ABCDE".find(letra) < max(len(q.opcoes), 1):
                item.update(gabarito=letra, estado="definitiva" if chave.get(q.numero) else "publicada")
            elif letra:
                motivos.append(f"a chave indica {letra} e o caderno só tem {len(q.opcoes)} alternativas lidas")
        figs, cita = figuras_da_questao(q, l)
        if figs:
            item["_figuras"] = figs
        elif cita:
            motivos.append("o enunciado cita uma figura que não foi localizada")
        if item["formato"] != "julgamento" and len(q.opcoes) < (5 if item["formato"] == "vf" and meta["modalidade"] != "tea" else 4):
            motivos.append(f"{len(q.opcoes)} alternativas lidas")
        if l.ocr:
            motivos.append("texto lido por OCR")
        c = corr.get(str(q.numero))
        if c:
            motivos = []
            item.update(enunciado=c["enunciado"], pagina=c.get("pagina", item["pagina"]))
            item.pop("_figuras", None)
            aplicar_correcao(item, c)
        if motivos:
            item["revisar"] = motivos
        saida.append(item)
    for n, c in corr.items():
        if int(n) not in numeros:
            item = dict(numero=int(n), formato="unica", enunciado=c["enunciado"], alternativas=[], gabarito=None, estado="pendente", pagina=c["pagina"])
            aplicar_correcao(item, c)
            if chave.get(int(n)) and item["gabarito"] is None:
                item.update(gabarito=chave[int(n)], estado="definitiva")
            saida.append(item)
    for depois, linhas in extras:
        texto = vocab.juntar([y.texto for y in linhas if not RODAPE.match(y.texto.strip())])
        texto = re.sub(r"^(?:prova discursiva|quest[ãa]o (?:dissertativa|discursiva))\s*", "", texto, flags=re.I)
        for k, parte in enumerate(re.split(r"(?=\bQuest[ãa]o \d\b)", texto)):
            parte = re.sub(r"^Quest[ãa]o \d\s*", "", parte).strip()
            if len(parte) > 60:
                saida.append(dict(numero=max(i["numero"] for i in saida) + 1, formato="discursiva", enunciado=parte, alternativas=[], gabarito=None, estado="pendente", pagina=linhas[0].pagina, secao="Conhecimentos específicos", revisar=["sem resposta de referência publicada"]))
    saida.sort(key=lambda i: i["numero"])
    for i in saida:
        if nivel.get(i["numero"]):
            i["nivel"] = nivel[i["numero"]]
        for m in i.get("revisar", []):
            pend.append((i["numero"], i["pagina"], m))
    return saida, pend


def aplicar_correcao(item, c):
    if c.get("secao"):
        item["secao"] = c["secao"]
        item.pop("fora", None)
        if c["secao"] != "Conhecimentos específicos":
            item["fora"] = True
    if "itens" in c:
        item.update(formato="vf", alternativas=[t for t, _ in c["itens"]], itens=[dict(gabarito=v if v in ("V", "F") else None, estado="publicada" if v in ("V", "F") else "anulada" if v == "*" else "pendente") for _, v in c["itens"]], conferida=True)
    if "alternativas" in c:
        item.update(alternativas=c["alternativas"], conferida=True)
    if "gabarito" in c:
        item.update(gabarito=c["gabarito"], estado=c.get("estado", "publicada"))
    if c.get("figura"):
        item["_figuras"] = [(c.get("pagina", 1), tuple(c["figura"]))]


def assinatura(i):
    return "".join(k["gabarito"] or ("*" if k["estado"] == "anulada" else "-") for k in i["itens"]) if "itens" in i else ("*" if i.get("anulada") else i["gabarito"] or "-")


def gravar(caminho: Path, dados):
    texto = json.dumps(dados, ensure_ascii=False, separators=(",", ":"), sort_keys=False)
    if not caminho.exists() or caminho.read_text("utf8") != texto:
        caminho.parent.mkdir(parents=True, exist_ok=True)
        tmp = caminho.with_suffix(".tmp")
        tmp.write_text(texto, "utf8", newline="\n")
        tmp.replace(caminho)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--biblioteca", type=Path, default=PAI / "Biblioteca")
    ap.add_argument("--saida", type=Path, default=PAI / "conteudo-local")
    ap.add_argument("--tudo", action="store_true", help="ignora o cache")
    a = ap.parse_args()
    t0 = time.time()
    B, S = a.biblioteca, a.saida
    cache = S / ".cache"
    cache.mkdir(parents=True, exist_ok=True)
    abrir = lambda p: list(csv.DictReader(open(p, encoding="utf-8-sig"), delimiter=";"))
    acervo = abrir(B / "planilhas/acervo.csv")
    contagem = {x["Caderno"]: int(x["Questões objetivas"] or 0) for x in abrir(B / "planilhas/contagem-questoes.csv")}
    correcoes = {}
    for f in sorted((S / "correcoes").glob("*.json")):
        if f.name == "secoes.json":
            continue
        for k, v in json.loads(f.read_text("utf8")).items():
            correcoes.setdefault(k, dict(questoes={}))["questoes"].update(v["questoes"])
    secoes = json.loads((S / "correcoes/secoes.json").read_text("utf8")) if (S / "correcoes/secoes.json").exists() else {}
    versao = VERSAO + hashlib.sha256((Path(__file__).parent / "leitura.py").read_bytes()).hexdigest()[:8]
    provas = [x for x in acervo if x["Documento"].startswith("Prova")]
    situacao, lidos, fila = {}, {}, []
    for x in acervo:
        caminho = B / x["Arquivo"]
        if not caminho.exists():
            situacao[x["Arquivo"]] = "arquivo ausente"
            continue
        real = hashlib.sha256(caminho.read_bytes()).hexdigest()
        if real != x["SHA256"].lower():
            situacao[x["Arquivo"]] = "SHA-256 diferente do catálogo"
        x["_sha"] = real
    for x in provas:
        if "_sha" not in x:
            continue
        guardado = cache / f"{x['_sha'][:24]}-{versao}.pkl"
        if guardado.exists() and not a.tudo:
            lidos[x["Arquivo"]] = pickle.loads(guardado.read_bytes())
        else:
            fila.append((x, guardado))
    if fila:
        with ProcessPoolExecutor() as ex:
            for (x, guardado), (l, erro) in zip(fila, ex.map(ler_documento, [(B / x["Arquivo"], x["Tipo"] == "Concursos") for x, _ in fila], chunksize=2)):
                if erro:
                    situacao[x["Arquivo"]] = "falha na leitura: " + erro
                else:
                    tmp = guardado.with_suffix(".tmp")
                    tmp.write_bytes(pickle.dumps(l))
                    tmp.replace(guardado)
                    lidos[x["Arquivo"]] = l
    vocab = Vocabulario()
    for nome in sorted(lidos):
        vocab.aprender(lidos[nome].linhas)

    # Chaves separadas: só entram na edição, no nível e no tipo de caderno que declaram.
    chaves, niveis, usadas = {}, {}, {}
    def achar(ano, tipo, trecho):
        return next((x for x in acervo if x["Ano"] == ano and x["Tipo"] == tipo and x["Documento"] == "Gabarito" and trecho in x["Identificação"] and x["Versão"] == "Principal"), None)
    TITULOS = {"conc-2022-manaus-fgv": r"Anestesiologista.*Tipo 1", "conc-2023-fhemig-fgv": r"Anestesiologia.*TIPO 1", "conc-2024-ses-mt-fgv": r"Anestesiologista.*TIPO 1", "conc-2025-ebserh-fgv": r"Anestesiologia.*TIPO 1", "conc-2025-pm-rj-fgv": r"Anestesiologia.*TIPO 1", "conc-2026-ebserh-fgv": r"ANESTESIOLOGIA.*TIPO 1", "conc-2026-ses-to-fgv": r"RQE\s*-\s*Anestesiologista"}
    for x in acervo:
        if x["Documento"] != "Gabarito" or x["Versão"] != "Principal" or "_sha" not in x:
            continue
        i = identificar(x)["id"]
        c = B / x["Arquivo"]
        if i in TITULOS:
            chaves[i] = chave_fgv(c, TITULOS[i])
            if "ebserh" in i:
                chaves[i + ":tipo-2"] = chave_fgv(c, TITULOS[i].replace("1", "2"))
        elif "pm-sp" in i:
            chaves[i] = chave_pmsp(c)
        elif i == "nac-2018-conjunta":
            chaves[i], niveis[i] = chave_2018(c)
        elif "ME1-ME2-ME3" in x["Identificação"]:
            for me, k in chave_2023(c).items():
                chaves[f"nac-{x['Ano']}-{me.lower()}"] = k
                usadas[f"nac-{x['Ano']}-{me.lower()}"] = x["Arquivo"]
            continue
        else:
            continue
        usadas[i] = x["Arquivo"]

    por_edicao = defaultdict(list)
    for x in provas:
        por_edicao[identificar(x)["id"]].append(x)
    catalogo, temas, pendencias, relatorio, itens_prova = [], {}, [], [], {}
    recortes = {}
    for pid in sorted(por_edicao):
        docs = sorted(por_edicao[pid], key=lambda x: (x["Documento"] != "Prova", x["Versão"] != "Principal", x["Arquivo"]))
        x = docs[0]
        l = lidos.get(x["Arquivo"])
        if not l:
            pendencias.append((x["Arquivo"], "", "", situacao.get(x["Arquivo"], "não lido"), "reler o documento"))
            continue
        meta = identificar(x)
        qs, pend = montar(x, meta, l, None, vocab, chaves.get(pid, {}), niveis.get(pid, {}), correcoes)
        # Questões anuladas anunciadas na capa.
        capa = " ".join(y.texto for y in l.linhas if y.pagina <= 1)
        m = re.search(r"quest[õo]es?\s+anuladas?\s*:?\s*((?:\d{1,3}\s*(?:,|e|\s)\s*)*\d{1,3})", capa, re.I)
        if m and meta["modalidade"] != "concurso":
            for n in map(int, re.findall(r"\d+", m.group(1))):
                for q in qs:
                    if q["numero"] == n and q["formato"] == "unica":
                        q.update(anulada=True, gabarito=None, estado="anulada")
        final = bool(re.search(r"final|recurso|corrigid|revisad|retificad", x["Observações"] + x["Origem"], re.I))
        variantes = []
        for v in docs[1:]:
            lv = lidos.get(v["Arquivo"])
            if not lv:
                continue
            tipo2 = v["Documento"] == "Prova-tipo-2"
            vq, _ = montar(v, meta, lv, None, vocab, chaves.get(pid + ":tipo-2", {}) if tipo2 else {}, {}, {})
            dif = []
            if not tipo2:
                outro = {i["numero"]: i for i in vq}
                for q in qs:
                    o = outro.get(q["numero"])
                    if o and "-" not in assinatura(o) and "-" not in assinatura(q) and assinatura(o) != assinatura(q) and o["formato"] == q["formato"]:
                        dif.append(q["numero"])
                        nome = v["Arquivo"].split("/")[-1]
                        # A decisão final da banca vence: errata, versão corrigida ou final prevalece sobre o arquivo comum.
                        if revisao(v) > revisao(x):
                            antes = assinatura(q)
                            for campo in ("gabarito", "estado", "anulada", "itens"):
                                q.pop(campo, None)
                                if campo in o:
                                    q[campo] = o[campo]
                            q["divergencia"] = f"A versão principal traz {antes}; vale a errata {nome}, {assinatura(o)}."
                            q["_final"] = True
                        elif not q.get("_final"):
                            q["divergencia"] = f"A versão {nome} traz {assinatura(o)}; vale a principal, {assinatura(q)}."
                        pend.append((q["numero"], q["pagina"], "chave diferente entre versões: " + q["divergencia"]))
            variantes.append(dict(arquivo=v["Arquivo"], sha256=v["_sha"], tipo="tipo 2" if tipo2 else "versão adicional", questoes=len(vq), divergencias=dif))
        for q in qs:
            for de, ate, nome in secoes.get(pid, []):
                if de <= q["numero"] <= ate:
                    q["secao"] = nome
                    q.pop("fora", None)
                    if nome != "Conhecimentos específicos":
                        q["fora"] = True
            if final and q["estado"] == "publicada":
                q["estado"] = "retificada" if q.get("divergencia") else "definitiva"
            q.pop("_final", None)
            for it in q.get("itens", []):
                if final and it["estado"] == "publicada":
                    it["estado"] = "definitiva"
            if "itens" in q:
                q["gabarito"] = assinatura(q)
                if set(q["gabarito"]) <= {"-", "*"}:
                    q["gabarito"] = None
                q["estado"] = "anulada" if all(k["estado"] == "anulada" for k in q["itens"]) else "pendente" if any(k["estado"] == "pendente" for k in q["itens"]) else "definitiva" if final else "publicada"
                if q["estado"] == "anulada":
                    q["anulada"] = True
                    q["gabarito"] = None
            figs = q.pop("_figuras", [])
            for k, (pag, caixa) in enumerate(figs[:4]):
                nome = f"figuras/{pid}-{q['numero']:03d}" + (f"-{k + 1}" if k else "") + ".png"
                recortes[nome] = (B / x["Arquivo"], pag, caixa)
                if k == 0:
                    q["imagem"] = nome
                else:
                    q.setdefault("figuras", []).append(dict(arquivo=nome, legenda=f"Figura {k + 1} da questão"))
            if q.get("fora"):
                area, tema, margem = "Fora da especialidade", q["secao"], 9
            else:
                area, tema, margem = classificar(q["enunciado"], q["alternativas"] if q["formato"] != "julgamento" else [])
            temas[f"{pid}:{q['numero']:03d}"] = dict(area="Anestesiologia", tema=area, subtema=tema, origem="inferida", margem=margem)
        corrigidas = sum(1 for q in qs if q["gabarito"])
        exercicios = sum(len(q["itens"]) if "itens" in q else 1 for q in qs)
        esperado = contagem.get(x["Arquivo"])
        if esperado and esperado != sum(q["formato"] != "discursiva" for q in qs):
            pendencias.append((x["Arquivo"], "", "", f"{len(qs)} questões lidas; a triagem contou {esperado}", "conferir o caderno pela imagem"))
        nums = [q["numero"] for q in qs]
        for falta in sorted(set(range(1 if meta["modalidade"] != "concurso" or nums[:1] == [1] else nums[0], (max(nums) if nums else 0) + 1)) - set(nums)):
            pendencias.append((x["Arquivo"], falta, "", "questão não localizada na leitura", "transcrever pela página e gravar em correcoes/"))
        for n, pag, motivo in pend:
            pendencias.append((x["Arquivo"], n, pag, motivo, "conferir com o original"))
        semchave = sum(1 for q in qs if not q["gabarito"] and not q.get("anulada"))
        catalogo.append(dict(**meta, ano=int(x["Ano"]), total=len(qs), corrigidas=corrigidas, anuladas=sum(bool(q.get("anulada")) for q in qs), exercicios=exercicios, formatos=sorted({q["formato"] for q in qs}), fonte=x["Origem"], arquivo=x["Arquivo"], sha256=x["_sha"], paginas=int(x["Páginas"] or 0), chave=usadas.get(pid), variantes=variantes, observacao=x["Observações"] or None))
        itens_prova[pid] = qs
        relatorio.append((pid, x["Arquivo"], len(qs), esperado or "", exercicios, corrigidas, sum(bool(q.get("anulada")) for q in qs), semchave, sum(bool(q.get("fora")) for q in qs), sum("imagem" in q for q in qs), len(variantes)))

    catalogo.sort(key=lambda p: (-p["ano"], p["id"]))
    # Reconciliação: todo documento do catálogo tem um destino declarado.
    destino = {}
    for p in catalogo:
        destino[p["arquivo"]] = ("caderno importado", p["id"])
        for v in p["variantes"]:
            destino[v["arquivo"]] = ("variante preservada para auditoria", p["id"])
    for pid, arq in usadas.items():
        if any(p["id"] == pid for p in catalogo):
            destino[arq] = ("chave aplicada", pid)
    for x in acervo:
        if x["Arquivo"] in destino:
            continue
        if "atualizado.html" in x["Arquivo"]:
            destino[x["Arquivo"]] = ("não usado", "lista de participantes; dado pessoal")
            continue
        destino[x["Arquivo"]] = ("chave sem caderno", "") if "Gabarito" in x["Documento"] else (situacao.get(x["Arquivo"], "sem destino"), "")
        pendencias.append((x["Arquivo"], "", "", "gabarito sem o caderno correspondente na Biblioteca", "localizar o caderno oficial; nada foi inventado"))

    P = S / "provas"
    (P / "figuras").mkdir(parents=True, exist_ok=True)
    carimbo_f = cache / "figuras.json"
    feito = json.loads(carimbo_f.read_text()) if carimbo_f.exists() and not a.tudo else {}
    novo = {}
    for nome, (arq, pag, caixa) in recortes.items():
        marca = hashlib.sha256(repr((arq.name, pag, [round(c, 1) for c in caixa])).encode()).hexdigest()[:16]
        novo[nome] = marca
        if feito.get(nome) != marca or not (P / nome).exists():
            recortar(arq, pag, caixa, P / nome)
    for f in (P / "figuras").glob("*.png"):
        if "figuras/" + f.name not in recortes:
            f.unlink()
    carimbo_f.write_text(json.dumps(novo))
    vivos = {"catalogo", "temas"} | set(itens_prova)
    for f in P.glob("*.json"):
        if f.stem not in vivos:
            f.unlink()
    for pid, qs in itens_prova.items():
        gravar(P / f"{pid}.json", qs)
    gravar(P / "temas.json", dict(sorted(temas.items())))
    gravar(P / "catalogo.json", catalogo)

    def tabela(nome, cab, linhas):
        with open(S / nome, "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f, delimiter=";", lineterminator="\n")
            w.writerow(cab)
            w.writerows(linhas)
    tabela("pendencias.csv", ["Documento", "Questão", "Página", "Motivo", "Ação"], sorted(pendencias, key=lambda p: (p[0], int(p[1] or 0), p[3])))
    tabela("relatorio-edicoes.csv", ["Edição", "Arquivo", "Questões", "Triagem", "Exercícios", "Com chave", "Anuladas", "Sem chave", "Fora da especialidade", "Com figura", "Variantes"], relatorio)
    tabela("reconciliacao.csv", ["Documento", "Destino", "Detalhe", "SHA256 confere"], [(x["Arquivo"], *destino[x["Arquivo"]], "sim" if x["Arquivo"] not in situacao else situacao[x["Arquivo"]]) for x in acervo])
    todas = [q for qs in itens_prova.values() for q in qs]
    numeros = dict(documentos=len(acervo), cadernos=len(catalogo), sba=sum(p["modalidade"] != "concurso" for p in catalogo), concursos=sum(p["modalidade"] == "concurso" for p in catalogo),
        questoes=len(todas), exercicios=sum(p["exercicios"] for p in catalogo), comChave=sum(bool(q["gabarito"]) for q in todas), anuladas=sum(bool(q.get("anulada")) for q in todas),
        semChave=sum(not q["gabarito"] and not q.get("anulada") for q in todas), foraDaEspecialidade=sum(bool(q.get("fora")) for q in todas), comFigura=sum("imagem" in q for q in todas),
        semClassificacao=sum(t["tema"] == "Sem classificação" for t in temas.values()), formatos=dict(sorted(Counter(q["formato"] for q in todas).items())),
        destinos=dict(sorted(Counter(d[0] for d in destino.values()).items())), pendencias=len(pendencias))
    gravar(S / "resumo.json", numeros)
    print(json.dumps(numeros, ensure_ascii=False, indent=1))
    print(f"lidos agora: {len(fila)}; do cache: {len(provas) - len(fila)}; {time.time() - t0:.0f} s", file=sys.stderr)


if __name__ == "__main__":
    main()
