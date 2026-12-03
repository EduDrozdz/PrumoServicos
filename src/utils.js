// Funções pequenas que a gente usa em várias páginas

// 120 -> "R$ 120,00"
export function formatarPreco(valor) {
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',')
}

// "2026-12-10" -> "10/12/2026"
export function formatarData(data) {
  const [ano, mes, dia] = data.split('-')
  return `${dia}/${mes}/${ano}`
}

// Data de hoje no formato "2026-12-10" (usado no input type="date")
export function hoje() {
  const d = new Date()
  const mes = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mes}-${dia}`
}
