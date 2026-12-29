import {Peca} from './componentes/Sprite'
import {MARCA} from '../../marca'
import './cripta.css'

export function CartaoCripta(){
  return <section className="ox-cripta">
    <a className="ox-cartao" href="#/cripta">
      <Peca nome="banco-azul"/>
      <span><strong>Cripta e Torre</strong><br/>Jogue com seus flashcards do {MARCA.nome}.</span>
    </a>
  </section>
}
