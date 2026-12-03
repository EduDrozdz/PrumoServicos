// Funções para salvar e pegar dados do localStorage
// (assim os pedidos e cadastros não somem quando atualiza a página)
import { profissionais } from './profissionais'

export function pegarPedidos() {
  const salvos = localStorage.getItem('pedidos')
  return salvos ? JSON.parse(salvos) : []
}

export function salvarPedidos(pedidos) {
  localStorage.setItem('pedidos', JSON.stringify(pedidos))
}

export function pegarCadastrados() {
  const salvos = localStorage.getItem('cadastrados')
  return salvos ? JSON.parse(salvos) : []
}

export function salvarCadastrados(lista) {
  localStorage.setItem('cadastrados', JSON.stringify(lista))
}

// Junta os profissionais fixos com os que se cadastraram pelo site
export function todosProfissionais() {
  return [...profissionais, ...pegarCadastrados()]
}

export function buscarProfissional(id) {
  return todosProfissionais().find((p) => p.id === Number(id))
}
