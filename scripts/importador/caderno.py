"""Monta as questões numeradas a partir das linhas lidas. O formato vem do caderno, nunca do ano ou da sigla."""
from __future__ import annotations
import re
from collections import Counter
from dataclasses import dataclass, field
from leitura import Leitura, Linha, Marca

LETRAS = "ABCDE"
RE_QUESTAO = re.compile(r"^(?:quest[ãa]o\s*(?:n[º°o.]*\s*)?)?(\d{1,3})\s*(?:[-–—.):]+\s*|\s+|$)(.*)$", re.I)
RE_QUESTAO_FORTE = re.compile(r"^(?:quest[ãa]o\s*(?:n[º°o.]*\s*)?(\d{1,3})\b\s*[-–—.):]*|(\d{1,3})\s*[-–—.)]+)\s*(.*)$", re.I)
RE_OPCAO = re.compile(r"^\(?\s*([A-Ea-e])\s*(?:[).:⇒→]|[-–—](?=\s))\s*(.*)$")
RE_OPCAO_TABELA = re.compile(r"^([A-E])\s+(\S.*)$")
RE_RESPOSTA = re.compile(r"^(?:resposta|resp\.?|gabarito)\s*[:.\-]?\s*(?:letra\s*)?([A-Ea-e]|anulad[ao]|x)\b[\s.]*(.*)$", re.I)
RE_ANULADA = re.compile(r"[\s\-–(*]*\b(?:quest[ãa]o|item|alternativa)?\s*\(?anulad[ao]\)?[\s)*.]*", re.I)
RE_CABECA_TABELA = re.compile(r"^quest[õo]es(\s+resposta:?)?$", re.I)
RE_FIGURA = re.compile(r"\b(figura|imagem|gr[áa]fico|tra[çc]ado|radiografia|curva abaixo|ilustra[çc][ãa]o|foto(?:grafia)?|esquema|monitoriza[çc][ãa]o a seguir|tabela a seguir|abaixo representad[ao])\b", re.I)


@dataclass
class Opcao:
    letra: str
    linhas: list[Linha] = field(default_factory=list)
    texto: str = ""
    y: float = 0
    pagina: int = 0
    marca: Marca | None = None
    anulada: bool = False


@dataclass
class Bruta:
    numero: int
    inicio: Linha
    enunciado: list[Linha] = field(default_factory=list)
    opcoes: list[Opcao] = field(default_factory=list)
    resposta: str | None = None
    anulada: bool = False
    contexto: str = ""
    fim: tuple[int, float] = (0, 0)
    texto: str = ""
    problemas: list[str] = field(default_factory=list)


class Vocabulario:
    """Decide se o hífen do fim da linha é da palavra (pós-operatório) ou só da quebra."""
    def __init__(self):
        self.palavras: Counter[str] = Counter()

    def aprender(self, linhas: list[Linha]):
        for l in linhas:
            for p in re.findall(r"[A-Za-zÀ-ÿ]+(?:-[A-Za-zÀ-ÿ]+)*", l.texto)[:-1]:
                self.palavras[p.lower()] += 1

    def juntar(self, linhas: list[str]) -> str:
        saida = ""
        for l in linhas:
            l = l.strip()
            if not l:
                continue
            m = re.search(r"([A-Za-zÀ-ÿ]+(?:-[A-Za-zÀ-ÿ]+)*)[-\u00ad\u2010]$", saida)
            n = re.match(r"([a-zà-ÿ]+)", l)
            if m and n:
                a, b = m.group(1).lower(), n.group(1)
                junta, hifen = self.palavras[a + b], self.palavras[a + "-" + b]
                prefixo = a in {"pós", "pré", "anti", "não", "recém", "bem", "mal", "ex", "vice", "intra", "extra", "supra"}
                saida = saida[:-1] + ("-" if hifen > junta or (prefixo and hifen >= junta) else "") + l
            else:
                saida += (" " if saida else "") + l
        saida = re.sub(r"[_]{4,}", "", saida)
        return re.sub(r"[ \t]+", " ", saida).replace(" ,", ",").replace(" ;", ";").strip()


def _margem(linhas: list[Linha]) -> float:
    return min((l.x0 for l in linhas), default=0)


RE_MARCADOR = re.compile(r"(?:(?<=\s)|^)\(?([A-Ea-e])\s*(?:\)|⇒|→|\.(?=\s))\s*")


def abrir_grades(linhas: list[Linha]) -> list[Linha]:
    """Alternativas lado a lado ("A) ... B) ..." ou duas por linha) viram uma por linha, em ordem de letra."""
    saida: list[Linha] = []
    grade: list[tuple[str, Linha]] = []

    def soltar():
        letras = "".join(sorted(g[0] for g in grade))
        if letras and "ABCDE".startswith(letras) and len(letras) >= 3:
            saida.extend(l for _, l in sorted(grade, key=lambda g: g[0]))
        else:
            saida.extend(originais)
        grade.clear()
        originais.clear()

    originais: list[Linha] = []
    for i, l in enumerate(linhas):
        achados = list(RE_MARCADOR.finditer(l.texto))
        letras = [m.group(1).upper() for m in achados]
        multipla = len(achados) >= 2 and achados[0].start() == 0 and letras == sorted(set(letras))
        # Depois de "A) x C) y" e "B) z D) w", a última pode vir sozinha ("E) k").
        sozinha = len(achados) == 1 and achados[0].start() == 0 and grade and letras[0] == "ABCDEF"[len(grade)]
        primeira = len(achados) == 1 and achados[0].start() == 0 and letras == ["A"] and i + 1 < len(linhas) and len(RE_MARCADOR.findall(linhas[i + 1].texto)) >= 2
        if (multipla or primeira) and grade and set(letras) & {g[0] for g in grade}:
            soltar()
        if multipla or sozinha or primeira:
            originais.append(l)
            for m, n in zip(achados, achados[1:] + [None]):
                grade.append((m.group(1).upper(), _com_texto(l, l.texto[m.start():n.start() if n else None].strip())))
            continue
        if originais:
            soltar()
        saida.append(l)
    if originais:
        soltar()
    return saida


def separar(leitura: Leitura) -> list[Bruta]:
    """Instruções da capa também são numeradas: tenta cada linha 1 e fica com a leitura mais completa."""
    melhor: list[Bruta] = []
    nota = -1
    for l in leitura.linhas:
        l.texto = re.sub(r"^€\s*\)", "C)", l.texto)  # troca comum do OCR
    linhas = _letras_por_vf(abrir_grades(leitura.linhas))
    for i, l in enumerate(linhas):
        if not re.match(r"^(quest[ãa]o\s*(n[º°o.]*\s*)?)?0?1\b(?!\s*[/,%º°]|\.\d)", l.texto.strip(), re.I):
            continue
        qs = _separar(linhas[i:])
        pontos = sum(len(q.opcoes) >= 4 and sum(any(x.texto.strip() for x in o.linhas) for o in q.opcoes) >= 3 for q in qs) * 10 + len(qs) - sum(bool(q.problemas) for q in qs)
        if pontos > nota or (pontos == nota and re.match(r"^quest", l.texto.strip(), re.I)):
            melhor, nota = qs, pontos
    if not melhor and linhas:
        # O primeiro número saiu errado na impressão: abre como 1 e deixa a pendência registrada.
        for i, l in enumerate(linhas):
            m = re.match(r"^\d{1,2}(\s*[-–).].*)$", l.texto.strip())
            if m:
                melhor = _separar([_com_texto(l, "1" + m.group(1))] + linhas[i + 1:])
                if melhor:
                    melhor[0].problemas.append("número impresso da primeira questão não é 1")
                break
    return melhor


RE_VF_NA_FRENTE = re.compile(r"^\(?\s*([VF])\s*\)?\s*[-–—]\s*(\S.*)$")


def _letras_por_vf(linhas: list[Linha]) -> list[Linha]:
    """Cadernos em que a chave vem na frente da afirmativa ("V - texto"). A letra é dada pela ordem impressa."""
    if sum(bool(RE_VF_NA_FRENTE.match(l.texto)) for l in linhas) < 20:
        return linhas
    saida, n = [], 0
    for l in linhas:
        m = RE_VF_NA_FRENTE.match(l.texto)
        if m and n < 5:
            novo = _com_texto(l, f"{LETRAS[n]}) {m.group(2)}")
            novo.chave = m.group(1)
            saida.append(novo)
            n += 1
        else:
            if RE_QUESTAO_FORTE.match(l.texto):
                n = 0
            saida.append(l)
    return saida


def _separar(linhas: list[Linha]) -> list[Bruta]:
    """Percorre as linhas em ordem. Um número só abre questão se for o próximo da sequência."""
    questoes: list[Bruta] = []
    atual: Bruta | None = None
    esperado = 1
    margens = {}
    for l in linhas:
        chave = (l.pagina, l.coluna)
        margens[chave] = min(margens.get(chave, 9999), l.x0)
    fila = list(linhas)
    for i, l in enumerate(fila):
        texto = l.texto.strip()
        # Número da próxima questão grudado no fim da linha anterior ("...foram réus.8"): vira uma linha própria.
        colado = re.match(r"^(.*[.?!;])\s?(\d{1,2})$", texto)
        if colado and int(colado.group(2)) == esperado and atual and len(atual.opcoes) >= 3:
            numero_solto = _com_texto(l, colado.group(2))
            numero_solto.x0 = margens[(l.pagina, l.coluna)]
            fila.insert(i + 1, numero_solto)
            l = _com_texto(l, colado.group(1))
            texto = colado.group(1)
        if not texto or RE_CABECA_TABELA.match(texto):
            continue
        forte = RE_QUESTAO_FORTE.match(texto)
        m = forte or RE_QUESTAO.match(texto)
        numero = int(m.group(1) or (m.group(2) if forte else 0) or 0) if m else 0
        resto = m.group(m.lastindex or 0) if m else ""
        if forte:
            resto = forte.group(3)
        perto = l.x0 - margens[(l.pagina, l.coluna)] < 42
        pronta = atual is None or len(atual.opcoes) >= 2 or atual.resposta or atual.anulada
        abre = False
        rotulada = bool(re.match(r"^quest[ãa]o\b", texto, re.I))
        if rotulada and forte and esperado <= numero <= esperado + 2:
            abre = True
        elif m and perto and numero == esperado:
            # Número sozinho na linha (FGV) ou com sinal; número seguido só de espaço exige questão anterior completa.
            abre = (pronta or bool(re.fullmatch(r"\d{2}\.", texto))) if (forte or not resto) else bool(pronta and atual is not None and resto[:1].isupper() and re.match(r"^0?\d+\s", texto))
        elif m and perto and forte and atual and esperado < numero <= esperado + 2 and len(atual.opcoes) >= 4 and resto[:1].isupper():
            abre = True
        if abre:
            if atual and numero > esperado:
                for falta in range(esperado, numero):
                    atual.problemas.append(f"numeração pula a questão {falta}")
            atual = Bruta(numero, l)
            questoes.append(atual)
            esperado = numero + 1
            if resto.strip():
                atual.enunciado.append(_com_texto(l, resto))
            continue
        if atual is None:
            continue
        r = RE_RESPOSTA.match(texto)
        if r and len(texto) < 60 and (len(atual.opcoes) >= 2):
            letra = r.group(1).upper()
            if letra.startswith("ANULAD") or letra == "X" or "anulad" in r.group(2).lower():
                atual.anulada = True
            if len(letra) == 1 and letra != "X":
                atual.resposta = letra
            continue
        proxima = LETRAS[len(atual.opcoes)] if len(atual.opcoes) < 5 else ""
        o = RE_OPCAO.match(texto) or RE_OPCAO_TABELA.match(texto)
        solta = re.fullmatch(r"\(?([A-Ea-e])\)?[).]?", texto)
        if atual.resposta is None and proxima and ((o and o.group(1).upper() == proxima) or (solta and solta.group(1).upper() == proxima)):
            tabela = o is not None and not RE_OPCAO.match(texto)
            # "A seguir..." e "E ..." no enunciado não são alternativas: a forma de tabela pede a próxima letra logo adiante.
            if not tabela or _vem_letra(linhas, i, LETRAS[len(atual.opcoes) + 1:len(atual.opcoes) + 2], l.x0) or (atual.opcoes and abs(atual.opcoes[-1].linhas[0].x0 - l.x0) < 4):
                opcao = Opcao(proxima, y=(l.y0 + l.y1) / 2, pagina=l.pagina)
                if getattr(l, "chave", None):
                    opcao.marca = Marca(l.pagina, opcao.y, l.chave, "texto")
                opcao.linhas.append(_com_texto(l, o.group(2) if o else ""))
                atual.opcoes.append(opcao)
                continue
        (atual.opcoes[-1].linhas if atual.opcoes else atual.enunciado).append(l)
    for a, b in zip(questoes, questoes[1:]):
        a.fim = (b.inicio.pagina, b.inicio.y0)
    if questoes:
        questoes[-1].fim = (linhas[-1].pagina, linhas[-1].y1 + 5)
    return questoes


def _vem_letra(linhas, i, letra, x):
    return bool(letra) and any(abs(p.x0 - x) < 5 and re.match(rf"^{letra}\s", p.texto) for p in linhas[i + 1:i + 9])


def _com_texto(l: Linha, texto: str) -> Linha:
    return Linha(l.pagina, l.x0, l.y0, l.x1, l.y1, texto, l.negrito, l.coluna)


def associar_marcas(questoes: list[Bruta], marcas: list[Marca]):
    """Cada marca pertence à questão que contém a sua altura; dentro dela, casa pela ordem e confere a contagem."""
    pos = lambda pagina, y: pagina * 10000 + y
    for q in questoes:
        a = pos(q.opcoes[0].pagina, q.opcoes[0].y) - 14 if q.opcoes else pos(q.inicio.pagina, q.inicio.y0) - 4
        b = pos(*q.fim) - 2
        minhas = [m for m in marcas if a <= pos(m.pagina, m.y) < b]
        if not minhas or not q.opcoes:
            continue
        if len(minhas) == len(q.opcoes):
            for o, m in zip(q.opcoes, minhas):
                o.marca = m
            continue
        # Contagem diferente: só associa o que estiver na mesma altura do começo da afirmativa.
        q.problemas.append(f"{len(minhas)} marcas para {len(q.opcoes)} afirmativas")
        for o in q.opcoes:
            perto = [m for m in minhas if m.pagina == o.pagina and abs(m.y - o.y) < 9]
            if len(perto) == 1:
                o.marca = perto[0]


def fechar(questoes: list[Bruta], vocab: Vocabulario):
    for q in questoes:
        q.texto = vocab.juntar([l.texto for l in q.enunciado])
        for o in q.opcoes:
            o.texto = vocab.juntar([l.texto for l in o.linhas])
            dita = re.search(r"\s+(verdadeir[oa]|fals[oa])\s*[.]?$", o.texto, re.I)
            if dita and o.marca is None and sum(bool(re.search(r"\s(verdadeir[oa]|fals[oa])\s*[.]?$", vocab.juntar([l.texto for l in x.linhas]), re.I)) for x in q.opcoes) >= len(q.opcoes) - 1:
                o.marca = Marca(o.pagina, o.y, "V" if dita.group(1)[0] in "Vv" else "F", "texto")
                o.texto = o.texto[:dita.start()].strip()
            if re.search(r"quest[ãa]o\s+anulada", o.texto, re.I) and not any(x.marca for x in q.opcoes):
                q.anulada = True
                o.texto = re.sub(r"[\s\-–(]*quest[ãa]o\s+anulada\)?[.\s]*", " ", o.texto, flags=re.I).strip()
            if re.search(r"\banulad[ao]\b", o.texto, re.I) and RE_ANULADA.search(o.texto):
                limpo = RE_ANULADA.sub(" ", o.texto).strip()
                # Aviso impresso do lado de uma afirmativa anula a linha, não o bloco.
                if len(limpo) < len(o.texto) - 5:
                    o.texto, o.anulada = limpo, True
        if re.search(r"quest[ãa]o\s+anulada", q.texto, re.I):
            q.anulada = True
            q.texto = re.sub(r"[\s\-–(]*quest[ãa]o\s+anulada\)?", " ", q.texto, flags=re.I).strip()


def itens_cespe(leitura: Leitura) -> list[Bruta]:
    """Julgamento isolado: cada número é um item de certo ou errado, com o texto comum que o antecede."""
    questoes: list[Bruta] = []
    contexto: list[Linha] = []
    atual: Bruta | None = None
    iniciou = False
    for l in leitura.linhas:
        t = l.texto.strip()
        m = re.match(r"^(\d{1,3})\s*(?:[-–.)]\s*)?(.*)$", t)
        n = int(m.group(1)) if m else 0
        if m and (n == questoes[-1].numero + 1 if questoes else 20 <= n <= 130 and iniciou):
            texto_contexto = contexto if contexto else None
            atual = Bruta(n, l)
            atual.contexto_linhas = texto_contexto if texto_contexto is not None else getattr(questoes[-1], "contexto_linhas", []) if questoes else []
            atual.recuo = None
            if m.group(2):
                atual.enunciado.append(_com_texto(l, m.group(2)))
            questoes.append(atual)
            contexto = []
            continue
        if re.search(r"julgue|conhecimentos espec[íi]ficos|considere|homem|mulher|paciente|acerca|com rela[çc][ãa]o|a respeito", t, re.I):
            iniciou = True
        if atual is not None and not contexto:
            anterior = atual.enunciado[-1] if atual.enunciado else None
            terminou = anterior is not None and re.search(r"[.!?]$", anterior.texto.strip())
            recuado = l.x0 > atual.inicio.x0 + 6
            if not terminou or (recuado and l.coluna == atual.inicio.coluna and l.y0 - (anterior.y1 if anterior else 0) < 8 and l.pagina == atual.inicio.pagina):
                atual.enunciado.append(l)
                continue
        contexto.append(l)
    return questoes
