// Página de perfil do profissional
// Feita por: Roger
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Modal, Tab, Tabs } from 'react-bootstrap'
import { diasDaSemana } from '../dados/profissionais'
import { buscarProfissional, pegarPedidos } from '../dados/storage'
import { formatarPreco } from '../utils'
import Estrelas from '../components/Estrelas'

function Perfil() {
  // pega o id que está na URL (ex: /perfil/3)
  const { id } = useParams()
  const profissional = buscarProfissional(id)

  // estados do modal de mensagem
  const [mostrarModal, setMostrarModal] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [mensagemEnviada, setMensagemEnviada] = useState(false)

  // se não achou o profissional, mostra um aviso
  if (!profissional) {
    return (
      <div className="container py-5 text-center">
        <h3>Profissional não encontrado</h3>
        <Link to="/servicos" className="btn btn-verde mt-3">Voltar para a lista</Link>
      </div>
    )
  }

  // avaliações que os clientes fizeram pelo site (página Meus pedidos)
  const avaliacoesDoSite = pegarPedidos()
    .filter((pedido) => pedido.profissionalId === profissional.id && pedido.avaliacao)
    .map((pedido) => ({
      nome: pedido.nomeCliente + ' (pelo site)',
      nota: pedido.avaliacao.nota,
      texto: pedido.avaliacao.comentario,
    }))

  const todasAvaliacoes = [...avaliacoesDoSite, ...profissional.avaliacoes]

  function enviarMensagem() {
    if (mensagem.trim() === '') {
      return
    }
    setMensagemEnviada(true)
    setMensagem('')
    setMostrarModal(false)
  }

  return (
    <div className="container py-4">
      <Link to="/servicos" className="text-verde">
        <i className="bi bi-arrow-left"></i> Voltar
      </Link>

      {mensagemEnviada && (
        <div className="alert alert-success mt-3">
          Mensagem enviada! {profissional.nome} vai te responder em breve.
        </div>
      )}

      <div className="row mt-3">
        {/* LADO ESQUERDO */}
        <div className="col-lg-8 mb-4">
          <div className="card p-4 mb-4">
            <div className="d-flex align-items-center">
              <div className="avatar avatar-grande me-4">{profissional.nome[0]}</div>
              <div>
                <h2 className="mb-1">
                  {profissional.nome}
                  {profissional.verificado && (
                    <span className="badge bg-success fs-6 ms-2">
                      <i className="bi bi-patch-check-fill"></i> Verificado
                    </span>
                  )}
                </h2>
                <p className="text-muted mb-1">{profissional.categoria} · {profissional.bairro}, Curitiba</p>
                {profissional.numAvaliacoes > 0 ? (
                  <p className="mb-0">
                    <Estrelas nota={profissional.nota} /> {profissional.nota} ({profissional.numAvaliacoes} avaliações)
                  </p>
                ) : (
                  <span className="badge bg-info">Novo no site</span>
                )}
              </div>
            </div>
          </div>

          <div className="card p-4">
            <Tabs defaultActiveKey="servicos" className="mb-3">
              {/* ABA SERVIÇOS */}
              <Tab eventKey="servicos" title="Serviços e preços">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Serviço</th>
                      <th>Preço</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profissional.servicos.map((servico) => (
                      <tr key={servico.nome}>
                        <td>{servico.nome}</td>
                        <td>{formatarPreco(servico.preco)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <small className="text-muted">* O preço pode mudar depois que o profissional ver o serviço.</small>
              </Tab>

              {/* ABA SOBRE */}
              <Tab eventKey="sobre" title="Sobre">
                <p>{profissional.descricao}</p>

                <h6>Dias de atendimento</h6>
                <p>
                  {diasDaSemana.map((dia, numero) => (
                    <span
                      key={dia}
                      className={'badge me-1 ' + (profissional.dias.includes(numero) ? 'bg-success' : 'bg-secondary opacity-50')}
                    >
                      {dia}
                    </span>
                  ))}
                </p>

                <h6>Bairros que atende</h6>
                <p>
                  {profissional.bairrosAtendidos.map((bairro) => (
                    <span key={bairro} className="badge bg-light text-dark border me-1 mb-1">{bairro}</span>
                  ))}
                </p>
              </Tab>

              {/* ABA AVALIAÇÕES */}
              <Tab eventKey="avaliacoes" title={'Avaliações (' + todasAvaliacoes.length + ')'}>
                {todasAvaliacoes.length === 0 && <p className="text-muted">Ainda não tem avaliações.</p>}

                {todasAvaliacoes.map((avaliacao, index) => (
                  <div key={index} className="border-bottom py-2">
                    <strong>{avaliacao.nome}</strong> <Estrelas nota={avaliacao.nota} />
                    <p className="mb-1">{avaliacao.texto}</p>
                  </div>
                ))}
              </Tab>
            </Tabs>
          </div>
        </div>

        {/* LADO DIREITO */}
        <div className="col-lg-4">
          <div className="card p-4">
            <p className="text-muted mb-0">A partir de</p>
            <h3>{formatarPreco(profissional.preco)}</h3>

            <Link to={'/agendar/' + profissional.id} className="btn btn-verde btn-lg w-100 mt-2">
              <i className="bi bi-calendar-plus me-1"></i> Agendar serviço
            </Link>
            <button className="btn btn-outline-secondary w-100 mt-2" onClick={() => setMostrarModal(true)}>
              <i className="bi bi-chat-dots me-1"></i> Mandar mensagem
            </button>

            <hr />
            <ul className="list-unstyled small mb-0">
              <li className="mb-1"><i className="bi bi-cash me-2"></i>Pagamento direto com o profissional</li>
              <li><i className="bi bi-x-circle me-2"></i>Pode cancelar sem custo</li>
            </ul>
          </div>
        </div>
      </div>

      {/* MODAL DE MENSAGEM */}
      <Modal show={mostrarModal} onHide={() => setMostrarModal(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Mensagem para {profissional.nome}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <textarea
            className="form-control"
            rows="4"
            placeholder="Escreva sua dúvida..."
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
          ></textarea>
        </Modal.Body>
        <Modal.Footer>
          <button className="btn btn-secondary" onClick={() => setMostrarModal(false)}>Cancelar</button>
          <button className="btn btn-verde" onClick={enviarMensagem}>Enviar</button>
        </Modal.Footer>
      </Modal>
    </div>
  )
}

export default Perfil
