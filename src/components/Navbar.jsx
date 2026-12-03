import { Container, Nav, Navbar } from 'react-bootstrap'
import { Link, NavLink } from 'react-router-dom'

function Menu() {
  return (
    <Navbar expand="lg" variant="dark" className="navbar-prumo" collapseOnSelect>
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          <i className="bi bi-house-gear-fill me-2"></i>Prumo
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="menu" />
        <Navbar.Collapse id="menu">
          <Nav className="ms-auto">
            <Nav.Link as={NavLink} to="/" end>Início</Nav.Link>
            <Nav.Link as={NavLink} to="/servicos">Serviços</Nav.Link>
            <Nav.Link as={NavLink} to="/pedidos">Meus pedidos</Nav.Link>
            <Nav.Link as={NavLink} to="/cadastro" className="btn-laranja ms-lg-2 px-3">
              Sou profissional
            </Nav.Link>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default Menu
