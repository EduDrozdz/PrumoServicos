// Página "Meus pedidos"
// Feita por: Leandro
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Modal } from 'react-bootstrap'
import { pegarPedidos, salvarPedidos } from '../dados/storage'
import { formatarData, formatarPreco } from '../utils'
import Estrelas from '../components/Estrelas'

function Pedidos() {
  const [pedidos, setPedidos] = useState(pegarPedidos())
  const [filtro, setFiltro] = useState('todos')

  // estados do modal de avaliação
  const [pedidoAvaliando, setPedidoAvaliando] = useState(null)
  const [nota, setNota] = useState(5)
  const [comentario, setComentario] = useState('')

  // atualiza o estado e salva no localStorage ao mesmo tempo
  function atualizarPedidos(novaLista) {
    setPedidos(novaLista)
    salvarPedidos(novaLista)
  }

  function concluir(id) {
    const novaLista = pedidos.map((p) => (p.id === id ? { ...p, status: 'concluido' } : p))
    atualizarPedidos(novaLista)
  }

  function cancelar(id) {
    if (window.confirm('Tem certeza que quer cancelar esse pedido?')) {
      const novaLista = pedidos.map((p) => (p.id === id ? { ...p, status: 'cancelado' } : p))
      atualizarPedidos(novaLista)
    }
  }

  function abrirAvaliacao(pedido) {
    setPedidoAvaliando(pedido)
    setNota(5)
    setComentario('')
  }

  function salvarAvaliacao() {
    if (comentario.trim() === '') {
      alert('Escreva um comentário')
      return
    }
    const avaliacao = { nota: nota, comentario: comentario }
    const novaLista = pedidos.map((p) => (p.id === pedidoAvaliando.id ? { ...p, avaliacao: avaliacao } : p))
    atualizarPedidos(novaLista)
    setPedidoAvaliando(null)
  }

  // filtra a lista de acordo com o botão escolhido
  let lista = pedidos
  if (filtro !== 'todos') {
    lista = pedidos.filter((p) => p.status === filtro)
  }

  // contadores dos cards do topo
  const agendados = pedidos.filter((p) => p.status === 'agendado').length
  const concluidos = pedidos.filter((p) => p.status === 'concluido').length
  const cancelados = pedidos.filter((p) => p.status === 'cancelado').length

  // cor da badge de cada status
  function corDoStatus(status) {
    if (status === 'agendado') return 'bg-primary'
    if (status === 'concluido') return 'bg-success'
    return 'bg-secondary'
  }

  // texto que aparece na badge
  function nomeDoStatus(status) {
    if (status === 'agendado') return 'Agendado'
    if (status === 'concluido') return 'Concluído'
    return 'Cancelado'
  }

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1 className="mb-0">Meus pedidos</h1>
        <Link to="/servicos" className="btn btn-verde">
          <i className="bi bi-plus-lg"></i> Novo pedido
        </Link>
      </div>

      {/* CARDS COM OS NÚMEROS */}
      <div className="row g-3 mb-4">
        <div className="col-4">
          <div className="card text-center p-3">
            <h3 className="text-primary mb-0">{agendados}</h3>
            <small>Agendados</small>
          </div>
        </div>
        <div className="col-4">
          <div className="card text-center p-3">
            <h3 className="text-success mb-0">{concluidos}</h3>
            <small>Concluídos</small>
          </div>
        </div>
        <div className="col-4">
          <div className="card text-center p-3">
            <h3 className="text-secondary mb-0">{cancelados}</h3>
            <small>Cancelados</small>
          </div>
        </div>
      </div>

      {/* BOTÕES DE FILTRO */}
      <div className="btn-group mb-3 flex-wrap">
        <button className={'btn ' + (filtro === 'todos' ? 'btn-verde' : 'btn-outline-secondary')} onClick={() => setFiltro('todos')}>
          Todos
        </button>
        <button className={'btn ' + (filtro === 'agendado' ? 'btn-verde' : 'btn-outline-secondary')} onClick={() => setFiltro('agendado')}>
          Agendados
        </button>
        <button className={'btn ' + (filtro === 'concluido' ? 'btn-verde' : 'btn-outline-secondary')} onClick={() => setFiltro('concluido')}>
          Concluídos
        </button>
        <button className={'btn ' + (filtro === 'cancelado' ? 'btn-verde' : 'btn-outline-secondary')} onClick={() => setFiltro('cancelado')}>
          Cancelados
        </button>
      </div>

      {/* LISTA DE PEDIDOS */}
      {lista.length === 0 && (
        <div className="alert alert-info">
          Nenhum pedido aqui. <Link to="/servicos">Encontre um profissional</Link> e faça seu primeiro agendamento!
        </div>
      )}

      {lista.map((pedido) => (
        <div className="card mb-3" key={pedido.id}>
          <div className="card-body">
            <div className="row align-items-center">
              <div className="col-md-8">
                <span className={'badge mb-2 ' + corDoStatus(pedido.status)}>{nomeDoStatus(pedido.status)}</span>
                <h5 className="mb-1">{pedido.servico}</h5>
                <p className="mb-1 text-muted">
                  <i className="bi bi-person me-1"></i>
                  <Link to={'/perfil/' + pedido.profissionalId}>{pedido.profissionalNome}</Link>
                </p>
                <p className="mb-1 text-muted">
                  <i className="bi bi-calendar me-1"></i>{formatarData(pedido.data)} às {pedido.horario}
                </p>
                <p className="mb-0 text-muted">
                  <i className="bi bi-geo-alt me-1"></i>{pedido.endereco}
                </p>

                {pedido.avaliacao && (
                  <p className="mt-2 mb-0">
                    Sua avaliação: <Estrelas nota={pedido.avaliacao.nota} /> "{pedido.avaliacao.comentario}"
                  </p>
                )}
              </div>

              <div className="col-md-4 text-md-end mt-3 mt-md-0">
                <h5>{formatarPreco(pedido.preco)}</h5>

                {pedido.status === 'agendado' && (
                  <>
                    <button className="btn btn-sm btn-success me-2" onClick={() => concluir(pedido.id)}>
                      Concluído
                    </button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => cancelar(pedido.id)}>
                      Cancelar
                    </button>
                  </>
                )}

                {pedido.status === 'concluido' && !pedido.avaliacao && (
                  <button className="btn btn-sm btn-laranja" onClick={() => abrirAvaliacao(pedido)}>
                    <i className="bi bi-star me-1"></i>Avaliar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* MODAL DE AVALIAÇÃO */}
      <Modal show={pedidoAvaliando !== null} onHide={() => setPedidoAvaliando(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Avaliar serviço</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>{pedidoAvaliando?.servico} com {pedidoAvaliando?.profissionalNome}</p>

          <label className="form-label">Nota</label>
          <div className="mb-3 fs-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <i
                key={n}
                className={'bi estrelas me-1 ' + (n <= nota ? 'bi-star-fill' : 'bi-star')}
                style={{ cursor: 'pointer' }}
                onClick={() => setNota(n)}
              ></i>
            ))}
          </div>

          <label className="form-label">Comentário</label>
          <textarea
            className="form-control"
            rows="3"
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
          ></textarea>
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={() => setPedidoAvaliando(null)}>Fechar</button>
          <button className="btn btn-verde" onClick={salvarAvaliacao}>Enviar avaliação</button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default Pedidos
