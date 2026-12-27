import {expect,test} from "vitest";
import {cabecalho,erro404} from "../../scripts/sitePublico";
import {paginasPublicas} from "../sitePublico";
import {MARCA} from "../marca";
import {gerar} from "../../scripts/blog";

test("substitui o cabeçalho e protege o título e o JSON",()=>{
  const p=paginasPublicas([{id:"exemplo",titulo:'Exemplo & "</script>',area:"Área"}]).at(-1)!;
  const html=cabecalho("<!-- inicio-ped --><!-- fim-ped -->",p,MARCA.dominio);
  expect(html).toContain("Exemplo &amp; &quot;&lt;/script&gt;");
  expect(JSON.parse(html.match(/ld\+json">(.+?)<\/script>/)![1]).url).toBe(MARCA.dominio+"resumos/exemplo/");
  expect(erro404("http://localhost/")).toContain('href="/"');
});
test("aceita a origem configurada e rejeita outra",()=>{
  const anterior=process.env.ANESTESIO_URL_PUBLICA;
  try{
    process.env.ANESTESIO_URL_PUBLICA="https://exemplo.test/app/";
    expect(gerar(process.env.ANESTESIO_URL_PUBLICA).get("robots.txt")).toContain("https://exemplo.test/app/sitemap.xml");
    expect(()=>gerar("https://outra.test/")).toThrow();
  }finally{
    if(anterior===undefined)delete process.env.ANESTESIO_URL_PUBLICA;
    else process.env.ANESTESIO_URL_PUBLICA=anterior;
  }
});
