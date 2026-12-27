"""Leitura dos cadernos: palavras com posição, linhas, colunas e marcações de V e F.

Nada aqui decide gabarito por texto solto. A marca de V ou F vem da medida da caixa
impressa na página renderizada; uma marca que não se distingue fica desconhecida.
"""
from __future__ import annotations
import re
import subprocess
import tempfile
from dataclasses import dataclass, field
from pathlib import Path
import numpy as np
import pymupdf

SOBRESCRITO = str.maketrans("0123456789+-−–", "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻⁻⁻")


@dataclass
class Palavra:
    texto: str
    x0: float
    y0: float
    x1: float
    y1: float
    negrito: bool = False


@dataclass
class Linha:
    pagina: int
    x0: float
    y0: float
    x1: float
    y1: float
    texto: str
    negrito: bool = False
    coluna: int = 0


@dataclass
class Marca:
    """Uma linha de resposta do lado direito: V, F ou None quando não se distingue."""
    pagina: int
    y: float
    valor: str | None
    origem: str
    contraste: float = 1.0


@dataclass
class Figura:
    pagina: int
    x0: float
    y0: float
    x1: float
    y1: float
    xref: int = 0


@dataclass
class Leitura:
    linhas: list[Linha] = field(default_factory=list)
    marcas: list[Marca] = field(default_factory=list)
    figuras: list[Figura] = field(default_factory=list)
    ocr: bool = False
    paginas: int = 0


def palavras_da_pagina(pagina) -> list[Palavra]:
    saida: list[Palavra] = []
    for bloco in pagina.get_text("rawdict", flags=pymupdf.TEXT_PRESERVE_WHITESPACE)["blocks"]:
        for linha in bloco.get("lines", []):
            if abs(linha["dir"][0]) < 0.9:  # texto de lado (marca d'água, código do caderno)
                continue
            maior = max((s["size"] for s in linha["spans"]), default=0)
            atual: list = []

            def fechar():
                if atual:
                    texto = "".join(c[0] for c in atual)
                    saida.append(Palavra(texto, min(c[1] for c in atual), min(c[2] for c in atual),
                                         max(c[3] for c in atual), max(c[4] for c in atual), atual[0][5]))
                    atual.clear()

            for trecho in linha["spans"]:
                alto = bool(trecho["flags"] & 1) and trecho["size"] < maior * 0.95
                negrito = bool(trecho["flags"] & 16) or "Bold" in trecho["font"]
                for c in trecho["chars"]:
                    if c["c"].isspace() or c["c"] == "\u200b":
                        fechar()
                        continue
                    letra = c["c"].translate(SOBRESCRITO) if alto else c["c"]
                    x0, y0, x1, y1 = c["bbox"]
                    if atual and x0 - atual[-1][3] > max(2.2, trecho["size"] * 0.28):
                        fechar()
                    atual.append((letra, x0, y0, x1, y1, negrito))
            fechar()
    return saida


def palavras_por_ocr(pagina) -> list[Palavra]:
    escala = 300 / 72
    with tempfile.TemporaryDirectory() as pasta:
        alvo = Path(pasta) / "p.png"
        pagina.get_pixmap(matrix=pymupdf.Matrix(escala, escala), colorspace=pymupdf.csGRAY).save(alvo)
        r = subprocess.run(["tesseract", str(alvo), "stdout", "-l", "por", "--psm", "3", "tsv"],
                           capture_output=True, encoding="utf-8", errors="replace")
    saida = []
    for registro in r.stdout.splitlines()[1:]:
        c = registro.split("\t")
        if len(c) < 12 or c[0] != "5" or not c[11].strip() or float(c[10]) < 20:
            continue
        x, y, w, h = (int(v) / escala for v in c[6:10])
        saida.append(Palavra(c[11].strip(), x, y, x + w, y + h))
    return saida


def texto_legivel(palavras: list[Palavra]) -> bool:
    """Fonte sem mapa de caracteres vira símbolos: poucas palavras comuns do português."""
    if len(palavras) < 25:
        return False
    comuns = {"de", "a", "o", "e", "em", "do", "da", "com", "para", "que", "por", "é", "os", "as", "na", "no", "um", "uma"}
    return sum(p.texto.lower() in comuns for p in palavras) / len(palavras) > 0.08


def _cinza(pagina, escala=3.0):
    pix = pagina.get_pixmap(matrix=pymupdf.Matrix(escala, escala), colorspace=pymupdf.csGRAY)
    return np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.height, pix.stride)[:, :pix.width], escala


def _pagina_vazia(pagina) -> bool:
    img, _ = _cinza(pagina, 1.0)
    return float((img < 140).mean()) < 0.012


def _tinta(img, escala, x0, y0, x1, y1) -> float:
    corte = img[max(0, int(y0 * escala)):int(y1 * escala), max(0, int(x0 * escala)):int(x1 * escala)]
    return float((corte < 140).mean()) if corte.size else 0.0


def _caixa_antes(img, escala, letra: Palavra, limite: float):
    """A caixa impressa logo à esquerda da letra, achada pela borda vertical. Devolve o miolo."""
    ym = (letra.y0 + letra.y1) / 2
    faixa = img[int((ym - 2.2) * escala):int((ym + 2.2) * escala), int(limite * escala):int((letra.x0 - 1) * escala)]
    if not faixa.size:
        return None
    escuras = np.where((faixa < 140).mean(axis=0) > 0.85)[0]
    if len(escuras) < 2:
        return None
    x0, x1 = limite + escuras[0] / escala, limite + escuras[-1] / escala
    if not 7 <= x1 - x0 <= 32:
        return None
    return x0 + 1.6, ym - 2.6, x1 - 1.6, ym + 2.6


def marcas_da_pagina(pagina, numero: int, palavras: list[Palavra]) -> tuple[list[Marca], list[Palavra]]:
    largura = pagina.rect.width
    marcas: list[Marca] = []
    usadas: set[int] = set()
    efes = [p for p in palavras if p.texto == "F" and p.x0 > largura * 0.68]
    ves = [p for p in palavras if p.texto == "V" and p.x0 > largura * 0.70]
    img = escala = None
    for f in sorted(efes, key=lambda p: p.y0):
        par = [v for v in ves if abs(v.y0 - f.y0) < 4 and 12 < v.x0 - f.x0 < 70 and id(v) not in usadas]
        if not par:
            continue
        v = min(par, key=lambda q: q.x0 - f.x0)
        usadas |= {id(f), id(v)}
        if img is None:
            img, escala = _cinza(pagina)
        cf = _caixa_antes(img, escala, f, f.x0 - 36)
        cv = _caixa_antes(img, escala, v, f.x1 + 0.5)
        valor, contraste = None, 0.0
        if cf and cv:
            tf, tv = _tinta(img, escala, *cf), _tinta(img, escala, *cv)
            contraste = abs(tf - tv)
            if contraste > 0.10 and min(tf, tv) < 0.10:
                valor = "F" if tf > tv else "V"
        marcas.append(Marca(numero, (f.y0 + f.y1) / 2, valor, "caixa", round(contraste, 3)))
    for p in palavras:
        baixa = p.texto.strip(".:;").lower()
        if p.x0 > largura * 0.70 and baixa in ("falso", "falsa", "verdadeiro", "verdadeira"):
            marcas.append(Marca(numero, (p.y0 + p.y1) / 2, "F" if baixa[0] == "f" else "V", "palavra"))
            usadas.add(id(p))
    # O X da caixa é texto em alguns cadernos.
    if any(m.origem == "caixa" for m in marcas):
        ys = [m.y for m in marcas]
        for p in palavras:
            if p.texto in ("X", "x", "XX") and p.x0 > largura * 0.66 and any(abs((p.y0 + p.y1) / 2 - y) < 8 for y in ys):
                usadas.add(id(p))
    if marcas:
        for p in palavras:
            if p.texto.lower().strip(":") == "resposta" and p.x0 > largura * 0.70:
                usadas.add(id(p))
    return sorted(marcas, key=lambda m: m.y), [p for p in palavras if id(p) not in usadas]


def calha(palavras: list[Palavra], largura: float, altura: float) -> float | None:
    """A faixa vertical vazia que separa duas colunas, se a página tiver uma."""
    corpo = [p for p in palavras if altura * 0.07 < p.y0 < altura * 0.92]
    if len(corpo) < 40:
        return None
    melhor = None
    for x in np.arange(largura * 0.42, largura * 0.58, 1.5):
        cruzam = sum(p.x0 < x + 3 and p.x1 > x - 3 for p in corpo)
        if melhor is None or cruzam < melhor[0]:
            melhor = (cruzam, x)
    cruzam, x = melhor
    vazias = [y for y in np.arange(largura * 0.42, largura * 0.58, 1.5)
              if sum(p.x0 < y + 3 and p.x1 > y - 3 for p in corpo) <= cruzam + 1]
    x = float(np.median(vazias))
    direita = [p for p in corpo if p.x0 > x]
    alturas = len({round((p.y0 + p.y1) / 2 / 6) for p in corpo})
    if cruzam > max(3, alturas * 0.07) or not 0.18 < len(direita) / len(corpo) < 0.9:
        return None
    # As linhas da direita precisam começar alinhadas; uma tabela larga não faz isso.
    inicios = sum(p.x0 < x + 40 for p in direita)
    if len(corpo) < 80 and cruzam:
        return None
    return x if cruzam == 0 or inicios / len(direita) > 0.10 else None


def subir_rotulos(pagina, palavras: list[Palavra]):
    """Nas tabelas, a letra da linha fica centralizada na altura. Ela sobe para a primeira linha da célula."""
    ys = sorted({round(r.y0, 1) for d in pagina.get_drawings() for r in [d["rect"]] if r.width > 60 and r.height < 2.5}
                | {round(y, 1) for d in pagina.get_drawings() for r in [d["rect"]] if r.width > 60 and r.height > 8 for y in (r.y0, r.y1)})
    if len(ys) < 3:
        return
    for p in palavras:
        if not re.fullmatch(r"[A-E][).]?", p.texto) or p.x0 > pagina.rect.width * 0.2:
            continue
        ym = (p.y0 + p.y1) / 2
        acima, abaixo = [y for y in ys if y <= ym], [y for y in ys if y > ym]
        if not acima or not abaixo or abaixo[0] - acima[-1] > 95:
            continue
        rotulos = [q for q in palavras if q.x0 < p.x1 and acima[-1] < (q.y0 + q.y1) / 2 < abaixo[0]]
        if len(rotulos) != 1:
            continue
        celula = [q for q in palavras if q.x0 > p.x1 + 4 and acima[-1] - 1 < (q.y0 + q.y1) / 2 < abaixo[0] + 1]
        if celula:
            topo = min(celula, key=lambda q: q.y0)
            p.y0, p.y1 = topo.y0, topo.y1


def montar_linhas(palavras: list[Palavra], pagina: int, coluna=0) -> list[Linha]:
    linhas: list[list[Palavra]] = []
    for p in sorted(palavras, key=lambda q: ((q.y0 + q.y1) / 2, q.x0)):
        for grupo in reversed(linhas[-4:]):
            y0, y1 = min(q.y0 for q in grupo), max(q.y1 for q in grupo)
            comum = min(y1, p.y1) - max(y0, p.y0)
            if comum > 0.55 * min(y1 - y0, p.y1 - p.y0):
                grupo.append(p)
                break
        else:
            linhas.append([p])
    saida = []
    for grupo in linhas:
        grupo.sort(key=lambda q: q.x0)
        texto = ""
        for i, p in enumerate(grupo):
            # Sobrescrito encosta na palavra anterior.
            cola = i and p.texto[0] in "⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻" and p.x0 - grupo[i - 1].x1 < 2.5
            texto += ("" if not i or cola else " ") + p.texto
        saida.append(Linha(pagina, grupo[0].x0, min(q.y0 for q in grupo), max(q.x1 for q in grupo),
                           max(q.y1 for q in grupo), texto, sum(q.negrito for q in grupo) > len(grupo) / 2, coluna))
    return sorted(saida, key=lambda l: l.y0)


RUIDO = re.compile(
    r"^(sociedade brasileira de anestesiologia\s*\d*|prova (nacional|tea|trimestral|quadrimestral|escrita)\b.{0,110}|"
    r"(amarela\s+)?prova escrita para obten.*|\d{0,3}\s*a sba preocupada.*|p[áa]gina\s*\d+.*|\d{1,3}\s*/\s*\d{1,3}|"
    r"-\s*\d+\s*-|fgv conhecimento.*|www\.\S+|cet|cca|cec)$", re.I)


def ler(caminho: Path, com_marcas=True, forcar_ocr=False) -> Leitura:
    """`com_marcas`: cadernos da SBA, que trazem caixas de V e F do lado direito. Concursos não têm."""
    doc = pymupdf.open(caminho)
    r = Leitura(paginas=len(doc))
    repeticao: dict[int, int] = {}
    imagens = []
    for n, pagina in enumerate(doc, 1):
        for info in pagina.get_image_info(xrefs=True):
            x0, y0, x1, y1 = info["bbox"]
            repeticao[info["xref"]] = repeticao.get(info["xref"], 0) + 1
            if (x1 - x0) > 60 and (y1 - y0) > 35:
                imagens.append(Figura(n, x0, y0, x1, y1, info["xref"]))
    for n, pagina in enumerate(doc, 1):
        palavras = [] if forcar_ocr else palavras_da_pagina(pagina)
        if forcar_ocr or not (texto_legivel(palavras) or (len(palavras) < 25 and _pagina_vazia(pagina))):
            lidas = palavras_por_ocr(pagina)
            if len(lidas) > len(palavras) * 0.5:
                palavras, r.ocr = lidas, True
        marcas = []
        if com_marcas:
            marcas, palavras = marcas_da_pagina(pagina, n, palavras)
            r.marcas += marcas
        altura, largura = pagina.rect.height, pagina.rect.width
        palavras = [p for p in palavras if 0 <= p.x0 <= largura and 0 <= p.y0 <= altura]
        if marcas:
            meio = None
        else:
            subir_rotulos(pagina, palavras)
            meio = calha(palavras, largura, altura)
        topo = 0.0
        if meio is None and not marcas:
            # Cabeçalho ou texto-base na largura toda e, abaixo dele, duas colunas.
            for corte in (0.25, 0.35, 0.45, 0.55, 0.65):
                abaixo = [p for p in palavras if p.y0 > altura * corte]
                meio = calha(abaixo, largura, altura) if len(abaixo) >= 60 else None
                if meio and sum(p.x0 < meio + 3 and p.x1 > meio - 3 for p in abaixo if p.y1 < altura * 0.92) == 0:
                    topo = altura * corte
                    break
                meio = None
        if meio:
            em_cima = [p for p in palavras if p.y0 <= topo]
            resto = [p for p in palavras if p.y0 > topo]
            grupos = [[p for p in resto if (p.x0 + p.x1) / 2 < meio], [p for p in resto if (p.x0 + p.x1) / 2 >= meio]]
            linhas = montar_linhas(em_cima, n) + [l for i, g in enumerate(grupos) for l in montar_linhas(g, n, i)]
        else:
            linhas = montar_linhas(palavras, n)
        for l in linhas:
            if RUIDO.match(l.texto.strip()) or (l.y1 > altura * 0.925 and re.fullmatch(r"[\W\d]*", l.texto)):
                continue
            r.linhas.append(l)
    # Logotipo e fundo se repetem ou ocupam a página inteira.
    for f in imagens:
        p = doc[f.pagina - 1].rect
        inteira = (f.x1 - f.x0) * (f.y1 - f.y0) > 0.75 * p.width * p.height
        if not inteira and (f.xref == 0 or repeticao[f.xref] <= max(1, len(doc) // 4)) and f.y0 > p.height * 0.05:
            r.figuras.append(f)
    # Cabeçalho e rodapé: a mesma linha, sem os números, em mais da metade das páginas.
    if len(doc) >= 4:
        conta: dict[str, set[int]] = {}
        chave = lambda t: re.sub(r"\d+", "#", t.strip().lower())
        for l in r.linhas:
            alt = doc[l.pagina - 1].rect.height
            if (l.y0 < alt * 0.13 or l.y1 > alt * 0.90) and not re.match(r"^\W*(quest[ãa]o\s*)?\d+\W*$", l.texto.strip(), re.I):
                conta.setdefault(chave(l.texto), set()).add(l.pagina)
        fixas = {k for k, v in conta.items() if len(v) > len(doc) * 0.4}
        r.linhas = [l for l in r.linhas if not (chave(l.texto) in fixas and (
            l.y0 < doc[l.pagina - 1].rect.height * 0.13 or l.y1 > doc[l.pagina - 1].rect.height * 0.90))]
    return r


def recortar(caminho: Path, pagina: int, caixa, destino: Path, escala=2.2) -> tuple[int, int]:
    doc = pymupdf.open(caminho)
    pag = doc[pagina - 1]
    clip = pymupdf.Rect(*caixa) & pag.rect
    pix = pag.get_pixmap(matrix=pymupdf.Matrix(escala, escala), clip=clip, colorspace=pymupdf.csRGB)
    destino.parent.mkdir(parents=True, exist_ok=True)
    pix.save(destino)
    return pix.width, pix.height
