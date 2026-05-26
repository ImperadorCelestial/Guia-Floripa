const AUTH_API_URL = 'http://localhost:3001';
const TOKEN_KEY = 'guiaFloripaToken';
const USER_KEY = 'guiaFloripaUsuario';

function salvarSessao(dados) {
  localStorage.setItem(TOKEN_KEY, dados.token);
  localStorage.setItem(USER_KEY, JSON.stringify(dados.usuario));
}

function obterToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function obterUsuario() {
  const usuario = localStorage.getItem(USER_KEY);

  if (!usuario) {
    return null;
  }

  try {
    return JSON.parse(usuario);
  } catch (error) {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

function usuarioEhAdmin() {
  const usuario = obterUsuario();
  return Boolean(usuario && usuario.is_admin && obterToken());
}

function usuarioEstaLogado() {
  return Boolean(obterUsuario() && obterToken());
}

function mostrarMensagemAdmin(texto = 'Apenas administradores podem acessar essa pagina.') {
  let mensagem = document.querySelector('#mensagem-admin');

  if (!mensagem) {
    mensagem = document.createElement('div');
    mensagem.id = 'mensagem-admin';
    mensagem.className = 'mensagem-admin';
    document.body.appendChild(mensagem);
  }

  mensagem.textContent = texto;
  mensagem.classList.add('visivel');

  window.clearTimeout(mensagem.dataset.timeoutId);
  const timeoutId = window.setTimeout(() => {
    mensagem.classList.remove('visivel');
  }, 3200);

  mensagem.dataset.timeoutId = timeoutId;
}

function configurarLinkAdmin() {
  const botoes = document.querySelectorAll('[data-admin-link]');

  botoes.forEach((botao) => {
    botao.addEventListener('click', (event) => {
      event.preventDefault();

      if (!usuarioEhAdmin()) {
        mostrarMensagemAdmin('Apenas administradores podem acessar essa pagina.');
        return;
      }

      window.location.href = botao.dataset.adminHref || './areaConta.html';
    });
  });
}

function exigirAdmin() {
  if (usuarioEhAdmin()) {
    return true;
  }

  mostrarMensagemAdmin('Apenas administradores podem acessar essa pagina.');

  window.setTimeout(() => {
    window.location.href = './guiaFloripa.html';
  }, 1600);

  return false;
}

function configurarSaida() {
  document.querySelectorAll('[data-sair]').forEach((botao) => {
    botao.addEventListener('click', () => {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      window.location.href = './login-pages/index.html';
    });
  });
}

window.guiaFloripaAuth = {
  API_URL: AUTH_API_URL,
  salvarSessao,
  obterToken,
  obterUsuario,
  usuarioEstaLogado,
  usuarioEhAdmin,
  mostrarMensagemAdmin,
  configurarLinkAdmin,
  configurarSaida,
  exigirAdmin
};

configurarSaida();
