const API_URL = 'http://localhost:3001';

const parametros = new URLSearchParams(window.location.search);
const id = parametros.get('id');

const titulo = document.querySelector('.titulo-servico');
const bairro = document.querySelector('.bairro');
const endereco = document.querySelector('.endereco');
const telefone = document.querySelector('.telefone');
const horario = document.querySelector('.horario');
const descricao = document.querySelector('.descricao');
const imagem = document.querySelector('.imagem-servico');
const botaoCurtida = document.querySelector('.botao-curtida');
const iconeCurtida = document.querySelector('.curtida');
const mensagemCurtida = document.querySelector('.mensagem-curtida');

let servicoCurtido = false;

function mostrarErro(mensagem) {
  titulo.textContent = mensagem;
  bairro.textContent = '';
  endereco.textContent = '';
  telefone.textContent = '';
  horario.textContent = '';
  descricao.textContent = '';
  imagem.removeAttribute('src');
  imagem.setAttribute('hidden', 'true');
  botaoCurtida.hidden = true;
}

function preencherServico(servico) {
  titulo.textContent = servico.nome || 'Servico publico';
  bairro.textContent = servico.bairro ? `Bairro: ${servico.bairro}` : 'Bairro nao informado';
  endereco.textContent = servico.endereco ? `Endereco: ${servico.endereco}` : 'Endereco nao informado';
  telefone.textContent = servico.telefone ? `Telefone: ${servico.telefone}` : 'Telefone nao informado';
  horario.textContent = servico.horario_funcionamento
    ? `Horario: ${servico.horario_funcionamento}`
    : 'Horario nao informado';
  descricao.textContent = servico.descricao || 'Descricao nao informada.';
  imagem.src = './img/maps-foto.png';
  imagem.alt = `Mapa de ${servico.nome || 'servico publico'}`;
  imagem.removeAttribute('hidden');
}

function mostrarMensagemCurtida(mensagem) {
  mensagemCurtida.textContent = mensagem;
}

function atualizarBotaoCurtida(curtido) {
  servicoCurtido = curtido;
  iconeCurtida.src = curtido
    ? './img/icons/heartSolid-icon.png'
    : './img/icons/heart-icon.png';
  botaoCurtida.setAttribute('aria-pressed', String(curtido));
  botaoCurtida.setAttribute(
    'aria-label',
    curtido ? 'Remover servico dos curtidos' : 'Salvar servico nos curtidos'
  );
}

function usuarioEstaLogado() {
  return window.guiaFloripaAuth.usuarioEstaLogado();
}

async function carregarEstadoCurtida() {
  if (!usuarioEstaLogado()) {
    atualizarBotaoCurtida(false);
    return;
  }

  try {
    const resposta = await fetch(`${API_URL}/curtidos`, {
      headers: {
        'Authorization': `Bearer ${window.guiaFloripaAuth.obterToken()}`
      }
    });

    if (!resposta.ok) {
      throw new Error('Nao foi possivel carregar suas curtidas.');
    }

    const curtidos = await resposta.json();
    atualizarBotaoCurtida(curtidos.some((servico) => String(servico.id) === String(id)));
  } catch (error) {
    console.error(error);
    mostrarMensagemCurtida(error.message);
  }
}

async function alternarCurtida() {
  if (!usuarioEstaLogado()) {
    mostrarMensagemCurtida('Entre na sua conta para salvar curtidas.');
    return;
  }

  try {
    botaoCurtida.disabled = true;
    mostrarMensagemCurtida(servicoCurtido ? 'Removendo dos curtidos...' : 'Salvando nos curtidos...');

    const resposta = await fetch(
      servicoCurtido ? `${API_URL}/curtidos/${id}` : `${API_URL}/curtidos`,
      {
        method: servicoCurtido ? 'DELETE' : 'POST',
        headers: {
          'Authorization': `Bearer ${window.guiaFloripaAuth.obterToken()}`,
          'Content-Type': 'application/json'
        },
        body: servicoCurtido ? undefined : JSON.stringify({ servico_id: id })
      }
    );

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Nao foi possivel atualizar a curtida.');
    }

    atualizarBotaoCurtida(!servicoCurtido);
    mostrarMensagemCurtida(dados.mensagem);
  } catch (error) {
    mostrarMensagemCurtida(error.message);
  } finally {
    botaoCurtida.disabled = false;
  }
}

async function carregarDetalhes() {
  if (!id) {
    mostrarErro('Servico nao informado.');
    return;
  }

  try {
    titulo.textContent = 'Carregando servico...';

    const resposta = await fetch(`${API_URL}/servicos/${id}`);

    if (!resposta.ok) {
      throw new Error('Servico nao encontrado.');
    }

    const servico = await resposta.json();
    preencherServico(servico);
    await carregarEstadoCurtida();
  } catch (error) {
    console.error(error);
    mostrarErro('Nao foi possivel carregar este servico.');
  }
}

botaoCurtida.addEventListener('click', alternarCurtida);
carregarDetalhes();
window.guiaFloripaAuth.configurarLinkAdmin();
