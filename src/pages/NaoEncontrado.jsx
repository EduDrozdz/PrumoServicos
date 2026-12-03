import { Link } from 'react-router-dom'

function NaoEncontrado() {
  return (
    <div className="container text-center py-5">
      <h1 className="display-4">404</h1>
      <p>Página não encontrada.</p>
      <Link to="/" className="btn btn-verde">Voltar para o início</Link>
    </div>
  )
}

export default NaoEncontrado
