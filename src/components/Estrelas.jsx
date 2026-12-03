// Mostra a nota com estrelinhas (ex: 4.5 = 4 cheias e 1 pela metade)
function Estrelas({ nota }) {
  const estrelas = []

  for (let i = 1; i <= 5; i++) {
    if (nota >= i) {
      estrelas.push(<i key={i} className="bi bi-star-fill"></i>)
    } else if (nota >= i - 0.5) {
      estrelas.push(<i key={i} className="bi bi-star-half"></i>)
    } else {
      estrelas.push(<i key={i} className="bi bi-star"></i>)
    }
  }

  return <span className="estrelas">{estrelas}</span>
}

export default Estrelas
