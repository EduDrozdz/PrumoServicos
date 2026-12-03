// Página com a lista de profissionais e os filtros
// Feita por: Leandro
// API usada: ViaCEP (para filtrar quem atende o bairro do cliente)
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { categorias } from '../dados/profissionais'
import { todosProfissionais } from '../dados/storage'
import CardProfissional from '../components/CardProfissional'

function Servicos() {
  // pega o que veio na URL (ex: /servicos?categoria=Pintura)
  const [params] = useSearchParams()

  const [busca, setBusca] = useState(params.get('busca') || '')
  const [categoria, setCategoria] = useState(params.get('categoria') || '')
  const [precoMaximo, setPrecoMaximo] = useState(700)
  const [soVerificados, setSoVerificados] = useState(false)
  const [ordem, setOrdem] = useState('nota')

  // estados da busca por CEP
  const [cep, setCep] = useState('')
  const [bairroCliente, setBairroCliente] = useState('')
  const [erroCep, setErroCep] = useState('')
  const [carregando, setCarregando] = useState(false)

  // ===== API ViaCEP =====
  async function buscarCep() {
    setErroCep('')
    const cepLimpo = cep.replace('-', '')

    if (cepLimpo.length !== 8) {
      setErroCep('Digite um CEP com 8 números')
      return
    }

    setCarregando(true)
    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
      const dados = await resposta.json()

      if (dados.erro) {
        setErroCep('CEP não encontrado')
      } else if (dados.localidade !== 'Curitiba') {
        setErroCep('Por enquanto só atendemos Curitiba (esse CEP é de ' + dados.localidade + ')')
      } else {
        setBairroCliente(dados.bairro)
      }
    } catch (erro) {
      setErroCep('Erro ao buscar o CEP, tente de novo')
    }
    setCarregando(false)
  }

  function limparFiltros() {
    setBusca('')
    setCategoria('')
    setPrecoMaximo(700)
    setSoVerificados(false)
    setBairroCliente('')
    setCep('')
  }

  // ===== FILTROS =====
  let lista = todosProfissionais()

  if (busca !== '') {
    const texto = busca.toLowerCase()
    lista = lista.filter((p) =>
      p.nome.toLowerCase().includes(texto) ||
      p.categoria.toLowerCase().includes(texto) ||
      p.descricao.toLowerCase().includes(texto) ||
      p.servicos.some((s) => s.nome.toLowerCase().includes(texto))
    )
  }

  if (categoria !== '') {
    lista = lista.filter((p) => p.categoria === categoria)
  }

  if (precoMaximo < 700) {
    lista = lista.filter((p) => p.preco <= precoMaximo)
  }

  if (soVerificados) {
    lista = lista.filter((p) => p.verificado)
  }

  if (bairroCliente !== '') {
    lista = lista.filter((p) => p.bairrosAtendidos.includes(bairroCliente))
  }

  // ===== ORDENAÇÃO =====
  if (ordem === 'nota') {
    lista.sort((a, b) => b.nota - a.nota)
  } else if (ordem === 'menorPreco') {
    lista.sort((a, b) => a.preco - b.preco)
  } else if (ordem === 'maiorPreco') {
    lista.sort((a, b) => b.preco - a.preco)
  }

  return (
    <div className="container py-4">
      <h1 className="mb-1">Encontre um profissional</h1>
      <p className="text-muted mb-4">Use os filtros para achar o profissional ideal.</p>

      <div className="row">
        {/* COLUNA DOS FILTROS */}
        <div className="col-lg-3 mb-4">
          <div className="card p-3">
            <h5>Filtros</h5>

            <label className="form-label mt-2">Buscar</label>
            <input
              type="text"
              className="form-control"
              placeholder="Nome ou serviço"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />

            <label className="form-label mt-3">Categoria</label>
            <select className="form-select" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
              <option value="">Todas</option>
              {categorias.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <label className="form-label mt-3">
              Preço até: {precoMaximo >= 700 ? 'qualquer valor' : 'R$ ' + precoMaximo}
            </label>
            <input
              type="range"
              className="form-range"
              min="50"
              max="700"
              step="10"
              value={precoMaximo}
              onChange={(e) => setPrecoMaximo(Number(e.target.value))}
            />

            <div className="form-check mt-2">
              <input
                className="form-check-input"
                type="checkbox"
                id="verificados"
                checked={soVerificados}
                onChange={(e) => setSoVerificados(e.target.checked)}
              />
              <label className="form-check-label" htmlFor="verificados">Só verificados</label>
            </div>

            <hr />

            <label className="form-label">Seu CEP</label>
            <div className="input-group">
              <input
                type="text"
                className={'form-control ' + (erroCep ? 'is-invalid' : '')}
                placeholder="00000-000"
                maxLength="9"
                value={cep}
                onChange={(e) => setCep(e.target.value)}
              />
              <button className="btn btn-outline-secondary" onClick={buscarCep} disabled={carregando}>
                {carregando ? '...' : 'OK'}
              </button>
              <div className="invalid-feedback">{erroCep}</div>
            </div>
            <small className="text-muted">Mostra só quem atende o seu bairro.</small>

            <button className="btn btn-link mt-3 p-0" onClick={limparFiltros}>Limpar filtros</button>
          </div>
        </div>

        {/* COLUNA DOS RESULTADOS */}
        <div className="col-lg-9">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <span>{lista.length} profissionais encontrados</span>
            <select className="form-select w-auto" value={ordem} onChange={(e) => setOrdem(e.target.value)}>
              <option value="nota">Melhor avaliados</option>
              <option value="menorPreco">Menor preço</option>
              <option value="maiorPreco">Maior preço</option>
            </select>
          </div>

          {bairroCliente && (
            <div className="alert alert-success d-flex justify-content-between align-items-center">
              <span><i className="bi bi-geo-alt-fill me-1"></i> Mostrando quem atende <strong>{bairroCliente}</strong></span>
              <button className="btn btn-sm btn-outline-success" onClick={() => setBairroCliente('')}>Remover</button>
            </div>
          )}

          {lista.length === 0 ? (
            <div className="alert alert-warning">
              Nenhum profissional encontrado com esses filtros.
            </div>
          ) : (
            <div className="row g-3">
              {lista.map((p) => (
                <div className="col-md-6 col-xl-4" key={p.id}>
                  <CardProfissional profissional={p} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Servicos
