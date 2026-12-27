"""Troca, nos CSS, as cores herdadas pelos papéis da identidade nova. Rodar de novo não muda nada."""
import re,glob
MAPA={
 # tinta e neutros quentes -> petróleo e cinza frio
 '3b2a3a':'18242e','6f6080':'4f616c','8a4b5a':'5a6b75','75563f':'4f616c','fff8ee':'f7f8f8','fffaf1':'f7f8f8','fff9f0':'f7f8f8','fffaf0':'fbfcfc','f7f4ef':'eef2f3','e7e1d8':'d5dee1',
 'f3e4d8':'e4eaec','ede6f7':'e6ecef','e4daf5':'dde6ea','e4d9f2':'dde6ea','f6ead2':'eef2f3','e3cfa6':'cdd8dc','d8c69c':'c3d0d5','b9a77c':'8fa1aa','6a4536':'3b5563','7a5f52':'4f616c',
 # marca
 '2bb3a3':'09685f','12766c':'09685f','14655e':'0b5a55','10695f':'104456','0e5a52':'0b3241','115951':'09685f','0a8f7f':'0c7d72','ddf5f1':'e1efed',
 # âmbar com parcimônia; o coral vira âmbar queimado
 'ffd24d':'e9b44c','ffda78':'efc777','f4cf7c':'e6c07a','ffdd73':'efc777','ffe08a':'f2cf8a','ffe48c':'f2cf8a','ffe3a3':'f5dcae','fff1c7':'fbf0da','ffe8ac':'f7e4bf','ffe7ae':'f7e4bf','ffe6a1':'f7e4bf','ffe292':'f3d79b','ffe18a':'f3d79b',
 'ff9f7a':'d99a4e','e0a21c':'c98a1b','f2b632':'d9a03a','f5b82e':'d9a03a','c99a1e':'b98521','b86732':'9a5b16','d9643a':'b86a1e','e07a52':'d68f45',
 # noite
 '1e1a2e':'0f1a21','2a2440':'18262f','332c4d':'20323d','4a4170':'3a4f5b','5d5388':'4c6472','f5efff':'eef3f5','c7bce0':'b3c3cb','d6c3a8':'b3c3cb','282039':'14212a','342638':'1b2a33','38212f':'16252e','372332':'1a2932','1b0f22':'0b151b','1b1208':'0b151b',
 '4fd1c1':'62cbb9','7fe3d6':'8adccd','2fae9f':'45b8a6','1f3b3e':'17373d','3d3320':'35301f','d8beff':'a9cfe0',
}
padrao=re.compile('#('+'|'.join(MAPA)+r')([0-9a-f]{2})?\b',re.I)
for f in glob.glob('src/**/*.css',recursive=True):
    s=open(f,encoding='utf8',newline='').read()
    n=padrao.sub(lambda m:'#'+MAPA[m[1].lower()]+(m[2] or ''),s).replace('30, 26, 46','15, 26, 33')
    if n!=s: open(f,'w',encoding='utf8',newline='').write(n)
