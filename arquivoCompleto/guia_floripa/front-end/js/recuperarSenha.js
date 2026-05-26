const RECUPERACAO_API_URL = 'http://localhost:3001';

const formularioRecuperacao = document.querySelector('#form-recuperacao');
const mensagemRecuperacao = document.querySelector('#mensagem-recuperacao');
const acaoRecuperacao = document.querySelector('#acao-recuperacao');

function mostrarMensagemRecuperacao(texto) {
  mensagemRecuperacao.textContent = texto;
}

function mostrarLinkDesenvolvimento(token) {
  acaoRecuperacao.innerHTML = '';

  if (!token) {
    return;
  }

  const link = document.createElement('a');
  link.className = 'link-recuperacao';
  link.href = `recuperarSenha2.html?token=${encodeURIComponent(token)}`;
  link.textContent = 'Abrir link de recuperacao';
  acaoRecuperacao.appendChild(link);
}

formularioRecuperacao.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    mostrarMensagemRecuperacao('Gerando recuperacao...');
    mostrarLinkDesenvolvimento('');

    const resposta = await fetch(`${RECUPERACAO_API_URL}/auth/recuperar-senha`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: document.querySelector('#email').value.trim()
      })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Nao foi possivel solicitar a recuperacao.');
    }

    mostrarMensagemRecuperacao(dados.mensagem);
    mostrarLinkDesenvolvimento(dados.token_recuperacao);
  } catch (error) {
    mostrarMensagemRecuperacao(error.message);
  }
});
