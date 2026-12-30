import type {SupabaseClient,User} from "@supabase/supabase-js";
import {limparRanking} from "./api";
import {escolherNome} from "../nome";

const tarefas=new Set<string>();
export async function iniciarRanking(c:SupabaseClient,u:User,ativa:()=>boolean){
  if(tarefas.has(u.id)||!ativa())return;
  // Toda conta entra uma única vez. Quem saiu, ou desmarcou a opção quando ela existia no cadastro, continua fora.
  if(["processado","fora"].includes(u.user_metadata?.ped_ranking_inicio))return;
  const nome=escolherNome(u.user_metadata??{},"").replaceAll("’","'")||"Anestesista";
  tarefas.add(u.id);
  try{
    const {data,error}=await c.rpc("ped_ranking",{periodo:"geral"});
    if(error||!ativa()||!data?.voce)return;
    // Consumir a escolha uma única vez. Sair pelo perfil nunca dispara nova inscrição.
    const salvo=await c.auth.updateUser({data:{ped_ranking_inicio:"processado"}});
    if(salvo.error||data.voce.apelido!==null||!ativa())return;
    for(let n=0;n<4&&ativa();n++){
      const apelido=n?nome+" "+(100+Math.floor(Math.random()*900)):nome;
      const r=await c.rpc("ped_ranking_participar",{participa:true,apelido});
      if(!r.error){limparRanking();window.dispatchEvent(new Event("anestesio:ranking"));return}
      if(r.error.code!=="23505")return;
    }
  }finally{tarefas.delete(u.id)}
}
