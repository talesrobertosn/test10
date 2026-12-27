const simbolos={x:'×',coracao:'♡',coracaoCheio:'♥',balao:'…',enviar:'↗',salvar:'☆',salvarCheio:'★',bandeira:'⚐',ajuste:'≡',play:'▶',cima:'↑',baixo:'↓',esq:'‹',dir:'›',visto:'✓',cadeado:'▣',lupa:'⊕',chama:'↑',livro:'▤',revisao:'↻',pular:'⇥'}
export type NomeIconeSh=keyof typeof simbolos
export function IconeSh({nome,className}:{nome:NomeIconeSh;className?:string}){return <span className={className} aria-hidden="true" style={{fontSize:'1.3em'}}>{simbolos[nome]}</span>}
export function SimboloShorts({tamanho=24,className}:{tamanho?:number;className?:string}){return <span className={className} aria-hidden="true" style={{fontSize:tamanho}}>▶</span>}
