// Página inicial
// Feita por: Roger
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { categorias, icones } from '../dados/profissionais'
import { todosProfissionais } from '../dados/storage'
import CardProfissional from '../components/CardProfissional'

function Home() {
  const [busca, setBusca] = useState('')
  const navigate = useNavigate()

  const profissionais = todosProfissionais()

  // pega os 4 profissionais com a maior nota
  const destaques = [...profissionais].sort((a, b) => b.nota - a.nota).slice(0, 4)

  // quando clica em buscar, vai pra página de serviços com o texto digitado
  function pesquisar(e) {
    e.preventDefault()
    navigate('/servicos?busca=' + busca)
  }

  // conta quantos profissionais tem em cada categoria
  function contarPorCategoria(categoria) {
    return profissionais.filter((p) => p.categoria === categoria).length
  }

  return (
    <div>
      {/* BANNER */}
      <section className="banner text-center">
        <div className="container">
          <h1 className="fw-bold">Precisa de um profissional para sua casa?</h1>
          <p className="lead">Eletricistas, encanadores, diaristas e muito mais em Curitiba.</p>

          <form onSubmit={pesquisar} className="row justify-content-center mt-4">
            <div className="col-md-6 mb-2">
              <input
                type="text"
                className="form-control form-control-lg"
                placeholder="Ex: chuveiro, pintura, limpeza..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <button type="submit" className="btn btn-laranja btn-lg w-100">
                <i className="bi bi-search me-1"></i> Buscar
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* CATEGORIAS */}
      <section className="container py-5">
        <h2 className="text-center mb-4">Categorias</h2>
        <div className="row g-3">
          {categorias.map((categoria) => (
            <div className="col-6 col-md-3" key={categoria}>
              <Link to={'/servicos?categoria=' + categoria} className="card card-categoria text-center p-3 h-100">
                <i className={'bi ' + icones[categoria]}></i>
                <h6 className="mt-2 mb-1">{categoria}</h6>
                <small className="text-muted">{contarPorCategoria(categoria)} profissionais</small>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* COMO FUNCIONA */}
      <section className="bg-white py-5">
        <div className="container">
          <h2 className="text-center mb-4">Como funciona</h2>
          <div className="row text-center">
            <div className="col-md-4 mb-3">
              <i className="bi bi-search fs-1 text-verde"></i>
              <h5 className="mt-2">1. Procure</h5>
              <p className="text-muted">Veja os profissionais, os preços e o que outros clientes acharam.</p>
            </div>
            <div className="col-md-4 mb-3">
              <i className="bi bi-calendar-check fs-1 text-verde"></i>
              <h5 className="mt-2">2. Agende</h5>
              <p className="text-muted">Escolha o serviço, o dia e o horário. É só colocar o CEP.</p>
            </div>
            <div className="col-md-4 mb-3">
              <i className="bi bi-star fs-1 text-verde"></i>
              <h5 className="mt-2">3. Avalie</h5>
              <p className="text-muted">Depois do serviço, deixe sua avaliação para ajudar outras pessoas.</p>
            </div>
          </div>
        </div>
      </section>

      {/* DESTAQUES */}
      <section className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="mb-0">Mais bem avaliados</h2>
          <Link to="/servicos" className="text-verde">Ver todos</Link>
        </div>
        <div className="row g-3">
          {destaques.map((p) => (
            <div className="col-sm-6 col-lg-3" key={p.id}>
              <CardProfissional profissional={p} />
            </div>
          ))}
        </div>
      </section>

      {/* CHAMADA PARA PROFISSIONAIS */}
      <section className="container">
        <div className="bg-white border rounded p-4 d-md-flex justify-content-between align-items-center">
          <div>
            <h4>Você é profissional?</h4>
            <p className="mb-md-0 text-muted">Cadastre-se e receba pedidos de clientes da sua região.</p>
          </div>
          <Link to="/cadastro" className="btn btn-verde btn-lg">Quero me cadastrar</Link>
        </div>
      </section>
    </div>
  )
}

export default Home
