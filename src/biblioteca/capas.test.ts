import {existsSync,statSync} from "node:fs";
import {expect,it} from "vitest";
import {AREAS,areaDaCapa} from "./dados";
import {pinturaDaCapa} from "./capas";

const arquivo=(nome:string)=>"src/arte/estudo/"+nome+".webp";
const ids=["a","exemplo","um-resumo-comprido","outro-assunto","x9"];

it("toda área tem tecido e objetos, de dia e de noite, até 45 kB",()=>{
  for(const area of [...Object.keys(AREAS),"Área que ainda não existe"])for(const id of ids)for(const noite of [false,true]){
    const arte=pinturaDaCapa(area,id,noite);
    for(const nome of [arte.tecido,arte.objeto])expect(existsSync(arquivo(nome)),nome).toBe(true);
    expect(statSync(arquivo(arte.tecido)).size+statSync(arquivo(arte.objeto)).size).toBeLessThanOrEqual(45000);
  }
});
it("o objeto não muda para o mesmo resumo, e as duas grafias da área dão a mesma pintura",()=>{
  for(const {tema} of Object.values(AREAS))for(const id of ids)
    expect(pinturaDaCapa(tema,id)).toEqual(pinturaDaCapa(areaDaCapa(tema),id));
});
