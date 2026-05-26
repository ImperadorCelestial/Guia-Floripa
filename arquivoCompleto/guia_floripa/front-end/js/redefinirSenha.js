const REDEFINICAO_API_URL = 'http://localhost:3001';

const formularioNovaSenha = document.querySelector('#form-nova-senha');
const mensagemNovaSenha = document.querySelector('#mensagem-nova-senha');
const parametros = new URLSearchParams(window.location.search);
const token = parametros.get('token');

function mostrarMensagemNovaSenha(texto) {
  mensagemNovaSenha.textContent = texto;
}

if (!token) {
  mostrarMensagemNovaSenha('Link de recuperacao invalido.');
  formularioNovaSenha.querySelector('button').disabled = true;
}

formularioNovaSenha.addEventListener('submit', async (event) => {
  event.preventDefault();

  const senha = document.querySelector('#nova-senha').value;
  const confirmarSenha = document.querySelector('#confirmar-senha').value;

  if (senha !== confirmarSenha) {
    mostrarMensagemNovaSenha('As senhas nao conferem.');
    return;
  }

  try {
    mostrarMensagemNovaSenha('Redefinindo senha...');

    const resposta = await fetch(`${REDEFINICAO_API_URL}/auth/redefinir-senha`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ token, senha })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Nao foi possivel redefinir a senha.');
    }

    mostrarMensagemNovaSenha(dados.mensagem);
    window.setTimeout(() => {
      window.location.href = './index.html';
    }, 1400);
  } catch (error) {
    mostrarMensagemNovaSenha(error.message);
  }
});
