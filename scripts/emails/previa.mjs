import {MARCA} from "../../src/marca.ts";
import {mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {conferir} from "./conferir.mjs";

const saida = new URL("../../divulgacao/emails/", import.meta.url);
const exemplos = {
  Email: "estudante@example.org",
  SiteURL: MARCA.dominio,
  Token: "123456",
  ConfirmationURL: "https://projeto.example.org/auth/v1/verify?token="+"a".repeat(64)+"&amp;type=email&amp;redirect_to="+encodeURIComponent(MARCA.dominio),
};
mkdirSync(saida, {recursive:true});
for (const nome of conferir()) {
  const modelo = new URL("../../supabase/modelos-email/"+nome+".html", import.meta.url);
  const html = readFileSync(modelo,"utf8")
    .replace(/{{ \.(\w+) }}/g, (_, chave) => exemplos[chave])
    .replace(MARCA.dominio+"icone-192.png","../../public/icone-192.png");
  writeFileSync(new URL(nome+".html", saida), html);
  console.log("divulgacao/emails/"+nome+".html");
}
