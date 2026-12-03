// Página de cadastro de profissional ("Sou profissional")
// Feita por: Eduardo
// API usada: BrasilAPI (consulta de CNPJ)
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Accordion } from 'react-bootstrap'
import { bairros, categorias } from '../dados/profissionais'
import { pegarCadastrados, salvarCadastrados } from '../dados/storage'

function Cadastro() {
  // dados do formulário
  const [cnpj, setCnpj] = useState('')
  const [empresa, setEmpresa] = useState(null)
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [telefone, setTelefone] = useState('')
  const [categoria, setCategoria] = useState('')
  const [preco, setPreco] = useState('')
  const [bairro, setBairro] = useState('')
  const [bairrosAtendidos, setBairrosAtendidos] = useState([])
  const [descricao, setDescricao] = useState('')

  const [erroCnpj, setErroCnpj] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erros, setErros] = useState({})
  const [cadastrado, setCadastrado] = useState(null)

  // ===== API BrasilAPI - CNPJ =====
  async function consultarCnpj() {
    setErroCnpj('')
    setEmpresa(null)

    // tira pontos, barra e traço
    const cnpjLimpo = cnpj.replace(/\D/g, '')
    if (cnpjLimpo.length !== 14) {
      setErroCnpj('O CNPJ precisa ter 14 números')
      return
    }

    setCarregando(true)
    try {
      let resposta = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpjLimpo}`).catch(() => null)

      // se a BrasilAPI não responder, tenta a Minha Receita (retorna os mesmos campos)
      if (!resposta || resposta.status >= 500) {
        resposta = await fetch(`https://minhareceita.org/${cnpjLimpo}`)
      }

      if (!resposta.ok) {
        setErroCnpj('CNPJ não encontrado')
      } else {
        const dados = await resposta.json()
        setEmpresa(dados)
        // já preenche o nome com o nome fantasia (se tiver)
        if (nome === '') {
          setNome(dados.nome_fantasia || dados.razao_social)
        }
      }
    } catch (erro) {
      setErroCnpj('Erro ao consultar o CNPJ, tente de novo')
    }
    setCarregando(false)
  }

  // marca ou desmarca um bairro
  function marcarBairro(nomeBairro) {
    if (bairrosAtendidos.includes(nomeBairro)) {
      setBairrosAtendidos(bairrosAtendidos.filter((b) => b !== nomeBairro))
    } else {
      setBairrosAtendidos([...bairrosAtendidos, nomeBairro])
    }
  }

  function cadastrar(e) {
    e.preventDefault()

    // validação
    const novosErros = {}
    if (!empresa) novosErros.cnpj = 'Consulte o CNPJ antes de cadastrar'
    else if (empresa.descricao_situacao_cadastral !== 'ATIVA') novosErros.cnpj = 'O CNPJ precisa estar ATIVO'
    if (nome.trim().length < 3) novosErros.nome = 'Digite seu nome'
    if (!email.includes('@')) novosErros.email = 'E-mail inválido'
    if (telefone.length < 10) novosErros.telefone = 'Telefone inválido'
    if (categoria === '') novosErros.categoria = 'Escolha uma categoria'
    if (preco === '' || Number(preco) <= 0) novosErros.preco = 'Digite um preço'
    if (bairro === '') novosErros.bairro = 'Escolha seu bairro'
    if (descricao.trim().length < 20) novosErros.descricao = 'Escreva pelo menos 20 caracteres'

    setErros(novosErros)
    if (Object.keys(novosErros).length > 0) {
      window.scrollTo(0, 0)
      return
    }

    // monta o profissional no mesmo formato dos que estão em dados/profissionais.js
    const novoProfissional = {
      id: Date.now(),
      nome: nome,
      categoria: categoria,
      bairro: bairro,
      bairrosAtendidos: bairrosAtendidos.includes(bairro) ? bairrosAtendidos : [bairro, ...bairrosAtendidos],
      preco: Number(preco),
      nota: 0,
      numAvaliacoes: 0,
      verificado: true,
      dias: [1, 2, 3, 4, 5],
      horarios: ['08:00', '10:00', '14:00', '16:00'],
      descricao: descricao,
      servicos: [{ nome: 'Visita / orçamento', preco: Number(preco) }],
      avaliacoes: [],
    }

    const lista = pegarCadastrados()
    lista.push(novoProfissional)
    salvarCadastrados(lista)

    setCadastrado(novoProfissional)
    window.scrollTo(0, 0)
  }

  // depois de cadastrar, mostra só a mensagem de sucesso
  if (cadastrado) {
    return (
      <div className="container py-5 text-center">
        <i className="bi bi-check-circle-fill text-success" style={{ fontSize: '4rem' }}></i>
        <h2 className="mt-3">Cadastro feito!</h2>
        <p>Seu perfil já aparece na lista de profissionais.</p>
        <Link to={'/perfil/' + cadastrado.id} className="btn btn-verde me-2">Ver meu perfil</Link>
        <Link to="/" className="btn btn-outline-secondary">Voltar ao início</Link>
      </div>
    )
  }

  return (
    <div className="container py-4">
      <h1>Seja um profissional Prumo</h1>
      <p className="text-muted">Cadastre seu CNPJ ou MEI e receba pedidos de clientes da sua região.</p>

      {Object.keys(erros).length > 0 && (
        <div className="alert alert-danger">Tem campos com erro, confira abaixo.</div>
      )}

      <div className="row">
        <div className="col-lg-8 mb-4">
          <form onSubmit={cadastrar} className="card p-4">
            {/* CNPJ */}
            <h5>Dados da empresa</h5>
            <label className="form-label">CNPJ</label>
            <div className="input-group mb-2">
              <input
                type="text"
                className={'form-control ' + (erroCnpj || erros.cnpj ? 'is-invalid' : '')}
                placeholder="00.000.000/0000-00"
                value={cnpj}
                onChange={(e) => setCnpj(e.target.value)}
              />
              <button type="button" className="btn btn-outline-secondary" onClick={consultarCnpj} disabled={carregando}>
                {carregando ? 'Consultando...' : 'Consultar'}
              </button>
              <div className="invalid-feedback">{erroCnpj || erros.cnpj}</div>
            </div>

            {empresa && (
              <div className={'alert ' + (empresa.descricao_situacao_cadastral === 'ATIVA' ? 'alert-success' : 'alert-danger')}>
                <strong>{empresa.razao_social}</strong>
                <br />
                Situação: {empresa.descricao_situacao_cadastral}
                <br />
                Atividade: {empresa.cnae_fiscal_descricao}
                <br />
                Cidade: {empresa.municipio} - {empresa.uf}
              </div>
            )}

            {/* DADOS PESSOAIS */}
            <h5 className="mt-3">Seus dados</h5>
            <div className="row g-2">
              <div className="col-md-12">
                <label className="form-label">Nome que vai aparecer no site</label>
                <input
                  type="text"
                  className={'form-control ' + (erros.nome ? 'is-invalid' : '')}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                />
                <div className="invalid-feedback">{erros.nome}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label">E-mail</label>
                <input
                  type="email"
                  className={'form-control ' + (erros.email ? 'is-invalid' : '')}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <div className="invalid-feedback">{erros.email}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label">Telefone</label>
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

            {/* SERVIÇO */}
            <h5 className="mt-4">Seu serviço</h5>
            <div className="row g-2">
              <div className="col-md-6">
                <label className="form-label">Categoria</label>
                <select
                  className={'form-select ' + (erros.categoria ? 'is-invalid' : '')}
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                >
                  <option value="">Selecione</option>
                  {categorias.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
                <div className="invalid-feedback">{erros.categoria}</div>
              </div>
              <div className="col-md-6">
                <label className="form-label">Preço da visita (R$)</label>
                <input
                  type="number"
                  className={'form-control ' + (erros.preco ? 'is-invalid' : '')}
                  value={preco}
                  onChange={(e) => setPreco(e.target.value)}
                />
                <div className="invalid-feedback">{erros.preco}</div>
              </div>
              <div className="col-md-12">
                <label className="form-label">Descrição</label>
                <textarea
                  className={'form-control ' + (erros.descricao ? 'is-invalid' : '')}
                  rows="3"
                  placeholder="Fale da sua experiência..."
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                ></textarea>
                <div className="invalid-feedback">{erros.descricao}</div>
              </div>
            </div>

            {/* BAIRROS */}
            <h5 className="mt-4">Onde você atende</h5>
            <label className="form-label">Seu bairro</label>
            <select
              className={'form-select mb-3 ' + (erros.bairro ? 'is-invalid' : '')}
              value={bairro}
              onChange={(e) => setBairro(e.target.value)}
            >
              <option value="">Selecione</option>
              {bairros.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>

            <label className="form-label">Outros bairros que você atende</label>
            <div className="row">
              {bairros.map((b) => (
                <div className="col-6 col-md-4" key={b}>
                  <div className="form-check">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id={'bairro-' + b}
                      checked={bairrosAtendidos.includes(b)}
                      onChange={() => marcarBairro(b)}
                    />
                    <label className="form-check-label" htmlFor={'bairro-' + b}>{b}</label>
                  </div>
                </div>
              ))}
            </div>

            <button type="submit" className="btn btn-verde btn-lg mt-4">Cadastrar</button>
          </form>
        </div>

        {/* PERGUNTAS FREQUENTES */}
        <div className="col-lg-4">
          <h5>Perguntas frequentes</h5>
          <Accordion>
            <Accordion.Item eventKey="0">
              <Accordion.Header>Quanto custa para se cadastrar?</Accordion.Header>
              <Accordion.Body>Nada! O cadastro é grátis.</Accordion.Body>
            </Accordion.Item>
            <Accordion.Item eventKey="1">
              <Accordion.Header>Como eu recebo?</Accordion.Header>
              <Accordion.Body>O cliente paga direto para você, no dia do serviço.</Accordion.Body>
            </Accordion.Item>
            <Accordion.Item eventKey="2">
              <Accordion.Header>Por que precisa de CNPJ?</Accordion.Header>
              <Accordion.Body>
                Para mostrar aos clientes que você tem uma empresa ativa. A gente consulta os dados na Receita
                Federal pela BrasilAPI.
              </Accordion.Body>
            </Accordion.Item>
          </Accordion>
        </div>
      </div>
    </div>
  )
}

export default Cadastro
