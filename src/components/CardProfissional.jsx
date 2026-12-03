import { Link } from 'react-router-dom'
import { icones } from '../dados/profissionais'
import { formatarPreco } from '../utils'
import Estrelas from './Estrelas'

// Card que aparece na Home e na página de Serviços
function CardProfissional({ profissional }) {
  return (
    <div className="card card-profissional h-100">
      <div className="card-body">
        <div className="d-flex align-items-center mb-3">
          <div className="avatar me-3">{profissional.nome[0]}</div>
          <div>
            <h5 className="card-title mb-0">
              {profissional.nome}
              {profissional.verificado && (
                <i className="bi bi-patch-check-fill text-primary ms-1" title="Verificado"></i>
              )}
            </h5>
            <small className="text-muted">
              <i className={'bi ' + icones[profissional.categoria] + ' me-1'}></i>
              {profissional.categoria}
            </small>
          </div>
        </div>

        {profissional.numAvaliacoes > 0 ? (
          <p className="mb-2">
            <Estrelas nota={profissional.nota} /> {profissional.nota}{' '}
            <small className="text-muted">({profissional.numAvaliacoes})</small>
          </p>
        ) : (
          <p className="mb-2"><span className="badge bg-info">Novo</span></p>
        )}

        <p className="small text-muted mb-2">
          <i className="bi bi-geo-alt me-1"></i>{profissional.bairro}
        </p>
        <p className="mb-0">
          A partir de <strong>{formatarPreco(profissional.preco)}</strong>
        </p>
      </div>
      <div className="card-footer bg-white border-0 pb-3">
        <Link to={'/perfil/' + profissional.id} className="btn btn-verde w-100">
          Ver perfil
        </Link>
      </div>
    </div>
  )
}

export default CardProfissional
