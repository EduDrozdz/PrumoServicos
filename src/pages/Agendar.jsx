// Página de agendamento de serviço
// Feita por: Eduardo
// APIs usadas:
//   - ViaCEP: preenche o endereço a partir do CEP
//   - BrasilAPI (feriados): não deixa agendar em feriado
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { buscarProfissional, pegarPedidos, salvarPedidos } from '../dados/storage'
import { formatarData, formatarPreco, hoje } from '../utils'

function Agendar() {
  const { id } = useParams()
  const navigate = useNavigate()
  const profissional = buscarProfissional(id)

  // dados do formulário
  const [servico, setServico] = useState(0)
  const [cep, setCep] = useState('')
  const [rua, setRua] = useState('')
  const [bairro, setBairro] = useState('')
  const [numero, setNumero] = useState('')
  const [data, setData] = useState('')
  const [horario, setHorario] = useState('')
  const [nome, setNome] = useState('')
  const [telefone, setTelefone] = useState('')
  const [observacao, setObservacao] = useState('')

  const [feriados, setFeriados] = useState([])
  const [erros, setErros] = useState({})
  const [avisoCep, setAvisoCep] = useState('')

  // ===== API BrasilAPI - Feriados =====
  // roda uma vez quando a página abre
  useEffect(() => {
    const ano = new Date().getFullYear()

    // busca os feriados deste ano e do próximo (por causa de dezembro/janeiro)
    Promise.all([
      fetch(`https://brasilapi.com.br/api/feriados/v1/${ano}`).then((r) => r.json()),
      fetch(`https://brasilapi.com.br/api/feriados/v1/${ano + 1}`).then((r) => r.json()),
    ])
      .then(([esteAno, proximoAno]) => {
        setFeriados([...esteAno, ...proximoAno])
      })
      .catch(() => {
        console.log('Não foi possível carregar os feriados')
      })
  }, [])

  // ===== API ViaCEP =====
  async function buscarCep() {
    setAvisoCep('')
    const cepLimpo = cep.replace('-', '')
    if (cepLimpo.length !== 8) {
      setErros({ ...erros, cep: 'CEP precisa ter 8 números' })
      return
    }

    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`)
      const dados = await resposta.json()

      if (dados.erro) {
        setErros({ ...erros, cep: 'CEP não encontrado' })
        return
      }
      if (dados.localidade !== 'Curitiba') {
        setErros({ ...erros, cep: 'Só atendemos Curitiba' })
        return
      }

      setRua(dados.logradouro)
      setBairro(dados.bairro)
      setErros({ ...erros, cep: '' })

      // avisa se o profissional não costuma atender esse bairro
      if (!profissional.bairrosAtendidos.includes(dados.bairro)) {
        setAvisoCep('Atenção: esse profissional normalmente não atende ' + dados.bairro + '. Pode ter taxa de deslocamento.')
      }
    } catch (erro) {
      setErros({ ...erros, cep: 'Erro ao buscar o CEP' })
    }
  }

  if (!profissional) {
    return (
      <div className="container py-5 text-center">
        <h3>Profissional não encontrado</h3>
        <Link to="/servicos" className="btn btn-verde mt-3">Voltar</Link>
      </div>
    )
  }

  // os próximos 4 feriados (só pra mostrar na tela)
  const hojeTexto = hoje()
  const proximosFeriados = feriados.filter((f) => f.date >= hojeTexto).slice(0, 4)

  // verifica se a data escolhida tem algum problema
  function problemaNaData(dataEscolhida) {
    if (dataEscolhida === '') return ''

    const feriado = feriados.find((f) => f.date === dataEscolhida)
    if (feriado) {
      return 'Esse dia é feriado (' + feriado.name + '). Escolha outro dia.'
    }

    // new Date com T12:00 pra não dar problema de fuso horário
    const diaDaSemana = new Date(dataEscolhida + 'T12:00').getDay()
    if (!profissional.dias.includes(diaDaSemana)) {
      return 'O profissional não trabalha nesse dia da semana.'
    }

    return ''
  }

  // horários que já estão ocupados nesse dia
  const horariosOcupados = pegarPedidos()
    .filter((p) => p.profissionalId === profissional.id && p.data === data && p.status === 'agendado')
    .map((p) => p.horario)

  function confirmar(e) {
    e.preventDefault()

    // validação do formulário
    const novosErros = {}
    if (rua === '') novosErros.cep = 'Busque o CEP primeiro'
    if (numero === '') novosErros.numero = 'Digite o número'
    if (data === '') novosErros.data = 'Escolha uma data'
    else if (problemaNaData(data) !== '') novosErros.data = problemaNaData(data)
    if (horario === '') novosErros.horario = 'Escolha um horário'
    if (nome.trim().length < 3) novosErros.nome = 'Digite seu nome'
    if (telefone.length < 10) novosErros.telefone = 'Telefone inválido'

    setErros(novosErros)

    // se tiver algum erro, para aqui
    if (Object.keys(novosErros).length > 0) {
      return
    }

    const novoPedido = {
      id: Date.now(),
      profissionalId: profissional.id,
      profissionalNome: profissional.nome,
      servico: profissional.servicos[servico].nome,
      preco: profissional.servicos[servico].preco,
      endereco: rua + ', ' + numero + ' - ' + bairro,
      data: data,
      horario: horario,
      nomeCliente: nome,
      telefone: telefone,
      observacao: observacao,
      status: 'agendado',
      avaliacao: null,
    }

    const pedidos = pegarPedidos()
    pedidos.push(novoPedido)
    salvarPedidos(pedidos)

    navigate('/pedidos')
  }

  return (
    <div className="container py-4">
      <Link to={'/perfil/' + profissional.id} className="text-verde">
        <i className="bi bi-arrow-left"></i> Voltar para o perfil
      </Link>
      <h1 className="mt-2">Agendar serviço</h1>
      <p className="text-muted">Com {profissional.nome} ({profissional.categoria})</p>

      <div className="row">
        <div className="col-lg-8">
          <form onSubmit={confirmar} className="card p-4 mb-4">
            {/* 1. SERVIÇO */}
            <h5>1. Qual serviço?</h5>
            <select className="form-select mb-3" value={servico} onChange={(e) => setServico(Number(e.target.value))}>
              {profissional.servicos.map((s, index) => (
                <option key={s.nome} value={index}>
                  {s.nome} - {formatarPreco(s.preco)}
                </option>
              ))}
            </select>
            <textarea
              className="form-control mb-4"
              rows="2"
              placeholder="Descreva o problema (opcional)"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
            ></textarea>

            {/* 2. ENDEREÇO */}
            <h5>2. Endereço</h5>
            <div className="row g-2 mb-2">
              <div className="col-md-4">
                <label className="form-label">CEP</label>
                <div className="input-group">
                  <input
                    type="text"
                    className={'form-control ' + (erros.cep ? 'is-invalid' : '')}
                    placeholder="00000-000"
                    maxLength="9"
                    value={cep}
                    onChange={(e) => setCep(e.target.value)}
                  />
                  <button type="button" className="btn btn-outline-secondary" onClick={buscarCep}>
                    Buscar
                  </button>
                  <div className="invalid-feedback">{erros.cep}</div>
                </div>
              </div>
              <div className="col-md-5">
                <label className="form-label">Rua</label>
                <input type="text" className="form-control" value={rua} readOnly />
              </div>
              <div className="col-md-3">
                <label className="form-label">Número</label>
                <input
                  type="text"
                  className={'form-control ' + (erros.numero ? 'is-invalid' : '')}
                  value={numero}
                  onChange={(e) => setNumero(e.target.value)}
                />
                <div className="invalid-feedback">{erros.numero}</div>
              </div>
            </div>
            {bairro && <p className="small text-muted">Bairro: {bairro}</p>}
            {avisoCep && <div className="alert alert-warning py-2">{avisoCep}</div>}

            {/* 3. DATA E HORÁRIO */}
            <h5 className="mt-3">3. Data e horário</h5>
            <div className="row g-2 mb-2">
              <div className="col-md-4">
                <label className="form-label">Data</label>
                <input
                  type="date"
                  className={'form-control ' + (erros.data ? 'is-invalid' : '')}
                  min={hojeTexto}
                  value={data}
                  onChange={(e) => {
                    setData(e.target.value)
                    setHorario('')
                    setErros({ ...erros, data: problemaNaData(e.target.value) })
                  }}
                />
                <div className="invalid-feedback">{erros.data}</div>
              </div>
              <div className="col-md-8">
                <label className="form-label">Horário</label>
                <div>
                  {profissional.horarios.map((h) => (
                    <button
                      type="button"
                      key={h}
                      className={'btn horario-btn me-2 mb-2 ' + (horario === h ? 'btn-verde' : 'btn-outline-secondary')}
                      disabled={horariosOcupados.includes(h)}
                      onClick={() => setHorario(h)}
                    >
                      {h}
                    </button>
                  ))}
                </div>
                {erros.horario && <small className="text-danger">{erros.horario}</small>}
              </div>
            </div>

            {proximosFeriados.length > 0 && (
              <p className="small text-muted">
                <i className="bi bi-calendar-x me-1"></i>
                Próximos feriados (sem atendimento):{' '}
                {proximosFeriados.map((f) => formatarData(f.date) + ' - ' + f.name).join(', ')}
              </p>
            )}

            {/* 4. CONTATO */}
            <h5 className="mt-3">4. Seus dados</h5>
            <div className="row g-2 mb-3">
              <div className="col-md-6">
                <label className="form-label">Nome</label>
                <input
                  type="text"
                  className={'form-control ' + (erros.nome ? 'is-invalid' : '')}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                />
                <div className="invalid-feedback">{erros.nome}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label">Telefone (com DDD)</label>
                <input
                  type="tel"
                  className={'form-control ' + (erros.telefone ? 'is-invalid' : '')}
                  placeholder="41999999999"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                />
                <div className="invalid-feedback">{erros.telefone}</div>
              </div>
            </div>

            <button type="submit" className="btn btn-verde btn-lg">Confirmar agendamento</button>
          </form>
        </div>

        {/* RESUMO */}
        <div className="col-lg-4">
          <div className="card p-4">
            <h5>Resumo</h5>
            <p className="mb-1"><strong>Profissional:</strong> {profissional.nome}</p>
            <p className="mb-1"><strong>Serviço:</strong> {profissional.servicos[servico].nome}</p>
            <p className="mb-1"><strong>Data:</strong> {data ? formatarData(data) : '-'} {horario}</p>
            <p className="mb-1"><strong>Endereço:</strong> {rua ? rua + ', ' + numero : '-'}</p>
            <hr />
            <h4>{formatarPreco(profissional.servicos[servico].preco)}</h4>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Agendar
