// Define variáveis de ambiente do mesmo jeito no Windows, no macOS e no Linux: NOME=valor -- comando.
import {spawnSync} from "node:child_process";
const corte=process.argv.indexOf("--"),pares=process.argv.slice(2,corte),[comando,...resto]=process.argv.slice(corte+1);
const env={...process.env,...Object.fromEntries(pares.map(p=>[p.slice(0,p.indexOf("=")),p.slice(p.indexOf("=")+1)]))};
const r=spawnSync(comando==="node"?"node":"npx",comando==="node"?resto:["--no-install",comando,...resto],{stdio:"inherit",env,shell:process.platform==="win32"});
process.exit(r.status??1);
