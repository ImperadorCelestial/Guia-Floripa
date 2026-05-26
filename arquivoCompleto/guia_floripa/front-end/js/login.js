const formularioLogin = document.querySelector('#form-login');
const mensagemLogin = document.querySelector('#mensagem-login');

function mostrarMensagemLogin(texto) {
  mensagemLogin.textContent = texto;
}

formularioLogin.addEventListener('submit', async (event) => {
  event.preventDefault();

  const email = document.querySelector('#email').value.trim();
  const senha = document.querySelector('#senha').value;

  try {
    mostrarMensagemLogin('Entrando...');

    const resposta = await fetch(`${window.guiaFloripaAuth.API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ email, senha })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Nao foi possivel entrar.');
    }

    window.guiaFloripaAuth.salvarSessao(dados);
    window.location.href = '../guiaFloripa.html';
  } catch (error) {
    mostrarMensagemLogin(error.message);
  }
});
