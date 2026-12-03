import { Link } from 'react-router-dom'

function Footer() {
  return (
    <footer className="footer-prumo text-white mt-5 pt-4 pb-3">
      <div className="container">
        <div className="row">
          <div className="col-md-5 mb-3">
            <h5><i className="bi bi-house-gear-fill me-2"></i>Prumo</h5>
            <p className="small">Encontre profissionais de confiança para sua casa em Curitiba.</p>
          </div>
          <div className="col-md-3 mb-3">
            <h6>Links</h6>
            <ul className="list-unstyled small">
              <li><Link to="/servicos">Serviços</Link></li>
              <li><Link to="/pedidos">Meus pedidos</Link></li>
              <li><Link to="/cadastro">Seja um profissional</Link></li>
            </ul>
          </div>
          <div className="col-md-4 mb-3">
            <h6>Equipe</h6>
            <p className="small mb-0">Eduardo Plotchkacz Drozdz, Roger Oliveira e <br/>Leandro Guerra</p>
            <p className="small">Projeto A3 - Usabilidade, desenvolvimento Web, mobile e jogos - Unicuritiba</p>
          </div>
        </div>
        <hr />
        <p className="text-center small mb-0">© 2026 Prumo - APIs usadas: ViaCEP e BrasilAPI</p>
      </div>
    </footer>
  )
}

export default Footer
