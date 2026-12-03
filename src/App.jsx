import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Menu from './components/Navbar'
import Footer from './components/Footer'

import Home from './pages/Home'
import Servicos from './pages/Servicos'
import Perfil from './pages/Perfil'
import Agendar from './pages/Agendar'
import Pedidos from './pages/Pedidos'
import Cadastro from './pages/Cadastro'
import NaoEncontrado from './pages/NaoEncontrado'

function App() {
  return (
    <BrowserRouter>
      <div className="d-flex flex-column min-vh-100">
        <Menu />

        <main className="flex-grow-1">
          <Routes>
            {/* Páginas do Eduardo */}
            <Route path="/agendar/:id" element={<Agendar />} />
            <Route path="/cadastro" element={<Cadastro />} />

            {/* Páginas do Roger */}
            <Route path="/" element={<Home />} />
            <Route path="/perfil/:id" element={<Perfil />} />

            {/* Páginas do Leandro */}
            <Route path="/servicos" element={<Servicos />} />
            <Route path="/pedidos" element={<Pedidos />} />

            <Route path="*" element={<NaoEncontrado />} />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  )
}

export default App
