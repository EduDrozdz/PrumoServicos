# Prumo

Site para encontrar e agendar profissionais de serviços para casa em Curitiba (eletricista, encanador, diarista, pintor, etc).

Trabalho da **A3 de Usabilidade, Desenvolvimento Web, Mobile e Jogos Digitais** - Unicuritiba.
Tema escolhido: **Plataformas de comércio e serviços**.

## Equipe

| Integrante | Páginas |
| --- | --- |
| Eduardo | Agendar (`/agendar/:id`) e Cadastro de profissional (`/cadastro`) |
| Roger | Home (`/`) e Perfil do profissional (`/perfil/:id`) |
| Leandro | Serviços (`/servicos`) e Meus pedidos (`/pedidos`) |

## Funcionalidades

- **Home:** busca, categorias com a quantidade de profissionais e os 4 mais bem avaliados.
- **Serviços:** lista de profissionais com filtro por texto, categoria, preço e verificados, ordenação, e filtro pelo CEP do cliente (mostra só quem atende o bairro).
- **Perfil:** dados do profissional em abas (serviços e preços, sobre, avaliações) e modal para mandar mensagem.
- **Agendar:** escolhe o serviço, preenche o endereço pelo CEP, escolhe data e horário. Não deixa agendar em feriado, em dia que o profissional não trabalha ou em horário que já está ocupado.
- **Meus pedidos:** lista os agendamentos, filtra por status, marca como concluído, cancela e avalia (a avaliação aparece no perfil do profissional).
- **Cadastro:** o profissional consulta o CNPJ, preenche os dados e já aparece na lista de profissionais.

Os pedidos e os profissionais cadastrados ficam salvos no `localStorage` do navegador.

## APIs usadas

| API | Onde | Para que |
| --- | --- | --- |
| [ViaCEP](https://viacep.com.br) | Serviços e Agendar | Pegar a rua e o bairro pelo CEP. Na página Serviços filtra quem atende o bairro; no Agendar preenche o endereço e avisa se o profissional não atende aquele bairro. |
| [BrasilAPI - Feriados](https://brasilapi.com.br/docs#tag/Feriados-Nacionais) | Agendar | Bloquear o agendamento em feriados nacionais. |
| [BrasilAPI - CNPJ](https://brasilapi.com.br/docs#tag/CNPJ) | Cadastro | Verificar se o CNPJ existe e está ativo e mostrar os dados da empresa. Se a BrasilAPI não responder, usamos a [Minha Receita](https://minhareceita.org), que retorna os mesmos dados. |

CNPJ para testar: `19.131.243/0001-97`

## Bootstrap

Usamos Bootstrap 5 (classes no `className`) e o React-Bootstrap para os componentes com interação: Navbar, Modal, Tabs e Accordion. Também usamos grid, cards, formulários com validação (`is-invalid`), alerts, badges, botões e tabela. Ícones: Bootstrap Icons.

## Onde fica cada coisa

```
src/
  App.jsx               rotas do site
  App.css               nosso CSS (cores, banner, cards)
  utils.js              formatar preço e data
  components/
    Navbar.jsx          menu do topo
    Footer.jsx          rodapé
    CardProfissional.jsx  card usado na Home e em Serviços
    Estrelas.jsx        mostra a nota em estrelas
  dados/
    profissionais.js    lista de profissionais, categorias e bairros
    storage.js          salvar e ler do localStorage
  pages/
    Home.jsx  Servicos.jsx  Perfil.jsx  Agendar.jsx  Pedidos.jsx  Cadastro.jsx
```

## Como rodar

```
npm install
npm run dev
```

Depois é só abrir http://localhost:5173

> No Windows, se der erro de "execução de scripts foi desabilitada", use `npm.cmd install` e `npm.cmd run dev`.
