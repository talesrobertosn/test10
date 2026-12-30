"""Recorta e compõe os desenhos-mestres (nanquim e aquarela) nos arquivos que o site usa.

Uso: python scripts/arte/montar.py [pasta dos mestres] [filtro]
Os mestres ficam fora do repositório, em ../arte-fonte. Aqui não se desenha nada: só recorte, escala e montagem.
"""
import json,sys,math
from concurrent.futures import ThreadPoolExecutor
from functools import lru_cache
from pathlib import Path
import numpy as np
from PIL import Image,ImageFilter,ImageChops,ImageEnhance
from scipy import ndimage

RAIZ=Path(__file__).resolve().parents[2]; ARTE=RAIZ/"src/arte"; PUBLICO=RAIZ/"public"
FONTE=Path(sys.argv[1]) if len(sys.argv)>1 else RAIZ.parent/"arte-fonte"
FILTRO=sys.argv[2] if len(sys.argv)>2 else ""
LISTA=json.loads((Path(__file__).parent/"lista.json").read_text("utf8"))

def mestre(nome): return Image.open(FONTE/(nome+".png")).convert("RGB")

def recortar(im,borda=.006,fino=False):
    """O papel de fora vira transparência; o de dentro continua papel. Sobra uma borda fina, como recorte a tesoura."""
    a=np.asarray(im).astype(int); tinta=(a.min(2)<236)
    r=max(3,round(max(im.size)*.007)); disco=np.hypot(*np.ogrid[-r:r+1,-r:r+1])<=r
    if not fino: tinta=ndimage.binary_opening(tinta,iterations=1)|(a.min(2)<190)
    else: r*=5
    disco=np.hypot(*np.ogrid[-r:r+1,-r:r+1])<=r
    cheio=ndimage.binary_fill_holes(ndimage.binary_dilation(np.pad(tinta,r*2),disco))
    cheio=ndimage.binary_erosion(cheio,disco)[r*2:-r*2,r*2:-r*2]
    b=max(2,round(max(im.size)*borda)); d2=np.hypot(*np.ogrid[-b:b+1,-b:b+1])<=b
    mascara=ndimage.binary_dilation(cheio,d2)
    rotulos,n=ndimage.label(mascara)
    if n>1:
        t=ndimage.sum(mascara,rotulos,range(1,n+1)); mascara=np.isin(rotulos,[i+1 for i,v in enumerate(t) if v>max(im.size)*1.2])
    alfa=Image.fromarray((mascara*255).astype("uint8")).filter(ImageFilter.GaussianBlur(max(1,b*.3)))
    s=im.convert("RGBA"); s.putalpha(alfa); return s

def aparar(im): return im.crop(im.getbbox() or (0,0,*im.size))

def tingir(im,cor):
    """O mesmo desenho com a aguada do assento em outra tinta. A linha preta e o âmbar não mudam."""
    if cor=="azul": return im
    a=np.asarray(im).astype(float); rgb=a[...,:3]; r,g,b=rgb[...,0],rgb[...,1],rgb[...,2]
    azulado=np.clip((np.maximum(g,b)-r-14)/40,0,1)[...,None]
    v=(rgb.mean(2,keepdims=True)/255)
    alvo=np.array({"verde":(20,118,92),"ambar":(214,150,52)}[cor],float)
    novo=255-(255-alvo)*np.clip((1-v)*1.75,0,1.15)
    a[...,:3]=np.clip(rgb*(1-azulado)+novo*azulado,0,255); return Image.fromarray(a.astype("uint8"),"RGBA")

@lru_cache(None)
def banco(pose,cor="azul"):
    return tingir(recortar(mestre("banco/"+pose)),cor)

@lru_cache(None)
def folha_mestra(nome,col,lin):
    im=mestre("objetos/"+nome); w,h=im.size; s=[]
    if nome in("medalhoes","semana"):
        # Peças grandes, fora da grade exata: cada mancha isolada é uma peça.
        junto=ndimage.binary_dilation(np.asarray(im).min(2)<225,iterations=11); rot,_=ndimage.label(junto)
        cx=sorted((o for o in ndimage.find_objects(rot)),key=lambda o:-(o[0].stop-o[0].start)*(o[1].stop-o[1].start))[:6]
        cx.sort(key=lambda o:((o[0].start+o[0].stop)//2//(h//2),o[1].start))
        return [aparar(recortar(im.crop((max(0,o[1].start-12),max(0,o[0].start-12),min(w,o[1].stop+12),min(h,o[0].stop+12))),.008,nome=="semana" and i==0)) for i,o in enumerate(cx)]
    for i in range(col*lin):
        x,y=i%col,i//col; cel=im.crop((x*w//col,y*h//lin,(x+1)*w//col,(y+1)*h//lin)); s.append(aparar(recortar(cel,.012)))
    return s
A="ampola seringa frasco monitor laringo mascara tubo soro estetoscopio pulmao coracao cerebro bloqueio balanca cilindro bomba".split()
B="livro livros cartoes caneta lupa prancheta calendario relogio grafico ouro prata bronze taca chama bau luminaria".split()
C="porta cama ampulheta chave bussola mapa telescopio xicara escudo estrela alvo aviao calculadora quadro megafone envelope".split()
METAL=dict(ouro=(222,160,52),prata=(150,166,176),bronze=(176,104,58))
def objeto(nome):
    if nome in METAL:
        im=folha_mestra("folha-b",4,4)[B.index(nome)]; a=np.asarray(im).astype(float); rgb=a[...,:3]; az=np.clip((rgb[...,2]-rgb[...,0]-14)/40,0,1)[...,None]
        v=rgb.mean(2,keepdims=True)/255; n=255-(255-np.array(METAL[nome],float))*np.clip((1-v)*2.1,0,1.2); a[...,:3]=np.clip(rgb*(1-az)+n*az,0,255); return Image.fromarray(a.astype("uint8"),"RGBA")
    for folha,nomes in (("folha-a",A),("folha-b",B),("folha-c",C)):
        if nome in nomes: return folha_mestra(folha,4,4)[nomes.index(nome)]
    raise KeyError(nome)

def caber(im,w,h,margem=.04,base=False):
    im=aparar(im); e=min(w*(1-2*margem)/im.width,h*(1-2*margem)/im.height)
    im=im.resize((max(1,round(im.width*e)),max(1,round(im.height*e))),Image.LANCZOS); t=Image.new("RGBA",(w,h))
    t.alpha_composite(im,((w-im.width)//2,round(h*(1-margem))-im.height if base else (h-im.height)//2)); return t

def grade(w,h,col,lin,celula):
    t=Image.new("RGBA",(w,h))
    for i in range(col*lin):
        x0,x1=round(i%col*w/col),round((i%col+1)*w/col); y0,y1=round(i//col*h/lin),round((i//col+1)*h/lin)
        t.alpha_composite(celula(i,x1-x0,y1-y0),(x0,y0))
    return t

def pose(p,cor,w,h,giro=0,sobe=0):
    im=caber(banco(p,cor),w,h,.05,True)
    if giro: im=im.rotate(giro,Image.BICUBIC,center=(w/2,h*.95))
    if sobe: im=ImageChops.offset(im,0,-round(h*sobe))
    return im

LUGAR=dict(sala="sala observatorio rio aquario quarto patio treinar menu quintal celular estacao dia noite fundo investiga quadro geral dificeis faixa mapa exantemas mesa-investiga",
    biblioteca="biblioteca biblioteca-alta resumos me2 trimestral",mesa="revisao flashcards cronograma convite plano caderneta-capa semana quadrimestral temas simulado",
    plantao="varanda cronograma-capa vacinas me1",podio="ranking podio podio-alto nacional desempenho-mesa tsa",carro="calculadoras armario me3 substitutiva",
    provas="prova concurso tea desempenho capa",atlas="atlas")
DE={n:c for c,ns in LUGAR.items() for n in ns.split()}

@lru_cache(None)
def cena_mestra(nome):
    """O desenho, a caixa do assunto e um pedaço de papel vazio da mesma folha."""
    tem=(FONTE/("cenas/"+nome+".png")).exists(); im=mestre("cenas/"+nome) if tem else noturno(mestre("cenas/"+nome.replace("-noite","-dia"))); a=np.asarray(im).astype(int); W,H=im.size; papel=np.median(a[:,:W//4].reshape(-1,3),0)
    tinta=ndimage.binary_opening(np.abs(a-papel).max(2)>34,iterations=1); ys,xs=np.where(tinta)
    x0,x1=np.percentile(xs,[.05,99.95]).astype(int); y0,y1=np.percentile(ys,[.05,99.95]).astype(int)
    return im,(x0,y0 if y0>H*.03 else 0,x1,y1),im.crop((8,8,round(W*.24),H-8))
def cena(nome,luz,w,h):
    im,(x0,y0,x1,y1),papel=cena_mestra(f"{nome}-{luz}"); sw,sh=x1-x0,y1-y0; largo=w/h
    centro=nome=="podio" or largo<1.25
    e=min(h*(.84 if largo>1.25 else .62)/sh,w*(.8 if centro else .5 if largo<2 else .36)/sw)
    t=Image.new("RGB",(w,h)); ep=max(e,h/papel.height*.6); p=papel.resize((max(8,round(papel.width*ep)),max(8,round(papel.height*ep))),Image.LANCZOS)
    for i in range(w//p.width+1):
        for j in range(h//p.height+1):
            q=p.transpose(Image.FLIP_LEFT_RIGHT) if i%2 else p; t.paste(q.transpose(Image.FLIP_TOP_BOTTOM) if j%2 else q,(i*p.width,j*p.height))
    # O recorte leva uma margem de papel com a beira esfumada, para não aparecer emenda.
    m=round(min(60,im.width-x1-1,x0)); m=max(m,6); cy0,cy1=max(0,y0-m),min(im.height,y1+m); c=im.crop((x0-m,cy0,x1+m,cy1)); k=np.ones((c.height,c.width))
    r=np.minimum(1,(np.arange(c.width)+.5)/m); k*=np.minimum(r,r[::-1])[None]; ry=np.arange(c.height)+.5
    if y0>0: k*=np.minimum(1,ry/m)[:,None]
    k*=np.minimum(1,ry[::-1]/m)[:,None]
    tam=(max(1,round(c.width*e)),max(1,round(c.height*e))); c=c.resize(tam,Image.LANCZOS); k=Image.fromarray((k*255).astype("uint8")).resize(tam,Image.LANCZOS)
    cx=w*.5 if centro else w-max(sw*e/2+w*.05,w*(.24 if largo>2 else .3)); x=round(cx-(m+sw/2)*e)
    y=0 if y0==0 else round((h-sh*e)*(.55)-(y0-cy0)*e)
    t.paste(c,(x,y),k)
    return branquear(t) if luz=="dia" else t
def branquear(im):
    """Papel branco puro: na página, o desenho cai direto sobre a quadrícula."""
    a=np.asarray(im.convert("RGB")).astype(float); papel=np.percentile(a.reshape(-1,3),60,0)-3
    return Image.fromarray(np.clip(a*255/papel,0,255).astype("uint8"))

AREAS="ampola mascara coracao pulmao monitor tubo bloqueio balanca cerebro prancheta livros lupa livro frasco soro seringa".split()
CAPAS="farmacologia anestesia-por-especialidade perioperatorio fisiologia equipamentos via-aerea anestesia-regional etica dor avaliacao-e-risco outros-temas simulado".split()
OBJETOS="prancheta livros calendario grafico monitor coracao ampola livro balanca soro mascara cerebro relogio pulmao laringo livro".split()
MENU="relogio grafico livro cartoes lupa caneta coracao ouro livros prancheta lupa cerebro pulmao prancheta relogio cartoes".split()
EMBLEMAS=A+B[:12]+C
# Os novos (49 em diante): a moldura (0 a 5) e o objeto de cada um. Os dez primeiros são os grandes temas da especialidade.
NOVOS=[(2,"frasco"),(3,"porta"),(4,"cama"),(0,"coracao"),(1,"monitor"),(5,"laringo"),(2,"bloqueio"),(3,"balanca"),(4,"chama"),(1,"prancheta"),
  (0,"cartoes"),(3,"livros"),(1,"livro"),(4,"calendario"),(2,"chama"),(5,"alvo"),(0,"estrela"),(2,"taca"),(3,"relogio"),(1,"lupa"),(4,"ouro"),(0,"grafico"),(3,"xicara"),(5,"taca"),
  # 73 a 96
  (3,"luminaria"),(4,"estetoscopio"),(2,"ampulheta"),(4,"seringa"),(5,"megafone"),(0,"balanca"),(4,"bomba"),(2,"escudo"),(1,"porta"),(4,"quadro"),(4,"mapa"),(4,"ampulheta"),
  (4,"mascara"),(1,"bussola"),(5,"telescopio"),(2,"envelope"),(0,"monitor"),(3,"coracao"),(1,"cilindro"),(5,"seringa"),(4,"caneta"),(2,"cama"),(0,"lupa"),(4,"aviao")]
QUEM=("azul","verde","ambar")
POSES=dict(aceno="aceno",festa="festa",pensando="pensa",esconde="biombo",soneca="soneca",leitura="livro",consulta="prancheta",jardim="lupa",estudando="pilha",trofeu="trofeu",caderno="prancheta",retrato="parado",estrela="festa",
    curiosa="pensa",oculos="pilha",orelhas="parado",palmas="festa",bola="soneca",farejo="lupa",passos="aceno",comemora="festa",pensa="pensa",aponta="prancheta",fareja="lupa",lupa="lupa",estetoscopio="prancheta",podio="trofeu")

def area(nome,luz,w,h):
    im=mestre("areas/"+nome); W,H=im.size; lw=min(W,round(H*w/h)); lh=min(H,round(lw*h/w)); im=im.crop(((W-lw)//2,(H-lh)//2,(W+lw)//2,(H+lh)//2)).resize((w,h),Image.LANCZOS)
    return branquear(im) if luz=="dia" else noturno(im)
def noturno(im):
    """O mesmo desenho em papel petróleo: a linha preta vira tinta clara e a aguada continua petróleo ou âmbar."""
    a=np.asarray(im.convert("RGB")).astype(float); m=a.mean(2,keepdims=True); escuro=np.clip((248-m)/210,0,1); cor=a-m
    papel=np.array((18,34,43.)); claro=np.array((226,234,233.)); n=papel+(claro-papel)*escuro+np.clip(cor*2.1,-60,150)*(1-escuro*.3)
    return Image.fromarray(np.clip(n,0,255).astype("uint8"))
def disco(im,w,h):
    im=im.resize((w,h),Image.LANCZOS).convert("RGBA"); y,x=np.ogrid[:h,:w]; r=np.hypot((x-w/2)/(w/2),(y-h/2)/(h/2)); th=np.arctan2(y-h/2,x-w/2)
    lim=.95+.012*np.sin(th*7)+.008*np.sin(th*13+1); im.putalpha(Image.fromarray((np.clip((lim-r)*w/3,0,1)*255).astype("uint8"))); return im

def montar(arquivo,w,h,alfa):
    sem=arquivo[:-5]; pasta,_,nome=sem.rpartition("/"); luz="noite" if "noite" in nome else "dia"
    base="-".join(p for p in nome.split("-") if p not in("dia","noite","cel","800") and not(p.isdigit() and len(p)>2)) or nome
    quem=next((q for q in QUEM if q in sem.replace("/","-").split("-")),None); cor=quem or "azul"
    if nome.startswith("cena-"): return cena({"caderno":"mesa"}.get(nome.split("-")[1],nome.split("-")[1]),luz,w,h)
    if nome.startswith("marca"): return marca(w,h,luz=="noite")
    if pasta=="carregar":
        p={"azul-livro":"livro","verde-ambulancia":"prancheta","ambar-pistas":"lupa"}.get(nome,"pilha"); ang=[0,2,3,2,0,-2,-3,-2]
        return grade(w,h,8,1,lambda i,a,b:pose(p,cor,a,b,ang[i],[0,.01,.02,.01,0,.01,.02,.01][i]))
    if pasta=="cronograma":
        if nome=="mini-simulado": return caber(objeto("relogio"),w,h)
        n=nome[5:]; return area(n if n in CAPAS else "outros-temas","dia",w,h).convert("RGBA")
    if pasta=="emblemas":
        if nome=="bau-secreto": return caber(objeto("bau"),w,h)
        i=int(nome)-1; moldura,peca=NOVOS[i-48] if i>=48 else (i%6,EMBLEMAS[i%len(EMBLEMAS)])
        t=caber(folha_mestra("medalhoes",3,2)[moldura],w,h,.01); o=caber(objeto(peca),round(w*.5),round(h*.5),.02); t.alpha_composite(o,(w//4,h//4)); return t
    if pasta=="capas": return disco(area(nome,"dia",w,h),w,h)
    if pasta=="estudo" and base!="sala":
        return area(base,luz,w,h) if base in CAPAS else caber(objeto("ouro" if nome=="medalha" else nome),w,h)
    if pasta=="ranking":
        if nome in("medalha-1","medalha-2","medalha-3","fogueira","subiu"): return caber(objeto(dict(zip(("medalha-1","medalha-2","medalha-3","fogueira","subiu"),("ouro","prata","bronze","chama","estrela")))[nome]),w,h)
        if quem: return pose("trofeu",cor,w,h)
    if pasta=="turma":
        if nome in("objetos","objetos-800","objetos-menu","areas"):
            ns=MENU if nome=="objetos-menu" else AREAS if nome=="areas" else OBJETOS; return grade(w,h,4,4,lambda i,a,b:caber(objeto(ns[i]),a,b,.08))
        if nome=="atalhos": return grade(w,h,5,1,lambda i,a,b:caber(objeto("relogio caneta lupa grafico coracao".split()[i]),a,b,.06))
        if base=="sequencia":
            def luzes(i,a,b):
                o=caber(objeto("luminaria"),a,b,.08); return o if i==4 else ImageEnhance.Color(o).enhance(i/4)
            return grade(w,h,5,1,luzes)
        if base=="semana":
            f=folha_mestra("semana",3,2); ordem=[0,1,2,4,3,0]; return grade(w,h,3,2,lambda i,a,b:caber(f[ordem[i]],a,b,.08))
        if nome=="icones-barra": return None
        if base=="passos" or nome=="passos-rodape": return grade(w,h,4,3,lambda i,a,b:pose("parado",QUEM[i//4],a,b,[-2,1,3,1][i%4],[0,.015,0,.015][i%4]))
        if base=="lombadas": return caber(folha_mestra("lombadas",1,1)[0],w,h,.005,True)
        if nome.endswith("quadros"): return grade(w,h,4,3,lambda i,a,b:pose("parado",cor,a,b,3*math.sin(i/12*2*math.pi),0))
        if nome in("dia","noite"): return cena("sala",luz,w,h)
        if nome=="etica": return caber(objeto("balanca"),w,h)
        if nome=="chegada": return caber(objeto("ouro"),w,h)
        if nome=="telescopio-turma": return caber(objeto("telescopio"),w,h)
        if base=="temas-vazio" or "vazia" in nome: return pose("parado",cor,w,h)
        if nome.startswith("cronograma"): return pose({"feito":"festa","folga":"soneca","marca":"prancheta"}[nome.split("-")[-1]],cor,w,h)
        if nome.startswith("temas"): return pose("pensa",cor,w,h)
    if pasta.startswith("turma") or pasta=="turma": return pose(POSES.get(nome.split("-")[0],"parado"),cor,w,h,3 if nome.endswith("-1") else 0)
    if nome=="esqueleto": return caber(recortar(mestre("objetos/esqueleto"),.004),w,h,.01)
    if alfa:
        if quem: return pose(POSES.get(nome.split("-")[-1],"parado"),cor,w,h)
        o=dict(alfinete="caneta",cartao="envelope",pasta="prancheta",mesa="cama",roupinhas="livros",prateleira="livros").get(base.split("-")[0],"prancheta"); return caber(objeto(o),w,h)
    return cena(DE.get(base) or DE.get(base.split("-")[0]) or "sala",luz,w,h)

def marca(w,h,claro=False):
    from PIL import ImageDraw,ImageFont
    E=4; t=Image.new("RGBA",(w*E,h*E)); s=caber(recortar(mestre("objetos/marca"),.004),round(h*E*1.0),h*E,.03); t.alpha_composite(s,(0,0)); d=ImageDraw.Draw(t)
    f=ImageFont.truetype(str(FONTE/"fonte-marca.ttf"),round(h*E*.4))
    f.set_variation_by_axes([680 if "eight" in str(e["name"]) else 82 for e in f.get_variation_axes()])
    d.text((h*E*1.02,h*E*.47),"Banco do",font=f,fill="#EEF3F5" if claro else "#18242E",anchor="ls"); d.text((h*E*1.02,h*E*.86),"Anestesista",font=f,fill="#8ADCCD" if claro else "#104456",anchor="ls"); return t.resize((w,h),Image.LANCZOS)

def soltar(im):
    """Tira o papel: sobra só a tinta, transparente, para o desenho cair em qualquer fundo sem caixa em volta."""
    a=np.asarray(im.convert("RGB")).astype(float); papel=np.median(a[:,:max(1,a.shape[1]//5)].reshape(-1,3),0); d=a-papel
    k=np.max(np.where(d>0,d/np.maximum(255-papel,1),-d/np.maximum(papel,1)),2); k=np.clip((k-.035)/.965,0,1)
    cor=np.clip(papel+d/np.maximum(k,.02)[...,None],0,255)
    return Image.fromarray(np.dstack([cor,k*255]).astype("uint8"),"RGBA")
def salvar(item):
    c,w,h,a=item
    im=montar(c,w,h,bool(a))
    if im is None: return
    # O tecido da capa dos livros precisa cobrir o que está atrás.
    if im.mode=="RGB" and not c.startswith("estudo/"): im=soltar(im)
    d=ARTE/c; d.parent.mkdir(parents=True,exist_ok=True); im.save(d,"WEBP",quality=82,method=4,alpha_quality=90)

def icones():
    s=recortar(mestre("objetos/marca"),.002)
    def icone(l,m):
        t=Image.new("RGBA",(512,512),"#F7F6F2"); t.alpha_composite(caber(s,512,512,m)); 
        if m<.15:
            k=Image.new("L",(2048,2048)); from PIL import ImageDraw; ImageDraw.Draw(k).rounded_rectangle((0,0,2047,2047),440,fill=255); t.putalpha(k.resize((512,512),Image.LANCZOS))
        return t.resize((l,l),Image.LANCZOS)
    for l in(16,32,48,180,192,512): icone(l,.06).save(PUBLICO/f"icone-{l}.png",optimize=True)
    icone(512,.2).convert("RGB").save(PUBLICO/"icone-mascaravel-512.png",optimize=True)
    c=cena("sala","dia",1200,630); m=marca(600,200); c.paste(m,(60,215),m); c.save(PUBLICO/"compartilhar.jpg",quality=86)

if __name__=="__main__":
    # O Banco grande, em cada pose e tecido, para o componente Animado.
    lista=[i for i in LISTA if FILTRO in i[0] and not i[0].endswith("icones-barra.webp")]
    erros=[]
    def tentar(i):
        try: salvar(i)
        except Exception as e: erros.append(f"{i[0]}: {type(e).__name__} {e}")
    with ThreadPoolExecutor(8) as p: list(p.map(tentar,lista))
    if not FILTRO or "banco" in FILTRO:
        (ARTE/"banco").mkdir(exist_ok=True)
        for f in sorted((FONTE/"banco").glob("*.png")):
            for q in QUEM: caber(banco(f.stem,q),480,480,.04,True).save(ARTE/"banco"/f"{f.stem}-{q}.webp","WEBP",quality=82,alpha_quality=90)
    if not FILTRO or "heroi" in FILTRO:
        for n in ("parado","pensa","biombo","soneca"): caber(banco(n),760,760,.04,True).save(ARTE/"banco"/f"heroi-{n}.webp","WEBP",quality=84,alpha_quality=90)
    if not FILTRO: icones()
    print(len(lista)-len(erros),"imagens;",len(erros),"erros"); print("\n".join(erros[:30]))
