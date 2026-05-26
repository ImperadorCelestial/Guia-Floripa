const CURTIDAS_API_URL = 'http://localhost:3001';
const CURTIDOS_POR_PAGINA = 6;

const listaCurtidos = document.querySelector('#lista-curtidos');
const campoPesquisa = document.querySelector('#pesquisa');
const paginacao = document.querySelector('#paginacao');

let curtidos = [];
let paginaAtual = 1;

function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function obterIconeDoServico(servico) {
  const categoria = normalizarTexto(servico.categoria);
  const nome = normalizarTexto(servico.nome);

  if (categoria.includes('saude')) {
    return './img/icons/hospital-icon.png';
  }

  if (categoria.includes('transporte') || categoria.includes('terminal')) {
    return './img/icons/bus-icon.png';
  }

  if (categoria.includes('seguranca') || categoria.includes('policia')) {
    return './img/icons/policeStation-icon.png';
  }

  if (
    categoria.includes('atendimento')
    || categoria.includes('cidada')
    || categoria.includes('familia')
    || categoria.includes('social')
    || nome.includes('pro-cidadao')
  ) {
    return './img/icons/familySupport-icon.png';
  }

  if (categoria.includes('prefeitura') || categoria.includes('governo')) {
    return './img/icons/cityHall-icon.png';
  }

  return './img/icons/house-icon.png';
}

function criarImagem(src, alt) {
  const imagem = document.createElement('img');
  imagem.src = src;
  imagem.alt = alt;
  return imagem;
}

function criarLinkMaps(servico) {
  const destino = [servico.nome, servico.endereco, servico.bairro, 'Florianopolis']
    .filter(Boolean)
    .join(' ');

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destino)}`;
}

function nomeJaIncluiBairro(servico) {
  const nome = normalizarTexto(servico.nome);
  const bairro = normalizarTexto(servico.bairro);

  return Boolean(nome && bairro && nome.endsWith(bairro));
}

function criarCardCurtido(servico) {
  const artigo = document.createElement('article');
  artigo.className = 'box';

  const boxIcone = document.createElement('div');
  boxIcone.className = 'box-icon';
  boxIcone.appendChild(criarImagem(
    obterIconeDoServico(servico),
    `Icone de ${servico.categoria || 'servico publico'}`
  ));

  const boxDescricao = document.createElement('div');
  boxDescricao.className = 'box-descricao';

  const nome = document.createElement('h2');
  nome.className = 'descricao';
  nome.textContent = servico.nome || 'Servico publico';
  boxDescricao.appendChild(nome);

  if (!nomeJaIncluiBairro(servico)) {
    const bairro = document.createElement('h2');
    bairro.className = 'descricao';
    bairro.textContent = servico.bairro || 'Bairro nao informado';
    boxDescricao.appendChild(bairro);
  }

  const boxLocalizacao = document.createElement('div');
  boxLocalizacao.className = 'box-localizacao';

  const linkMaps = document.createElement('a');
  linkMaps.href = criarLinkMaps(servico);
  linkMaps.target = '_blank';
  linkMaps.rel = 'noopener noreferrer';
  linkMaps.appendChild(criarImagem('./img/maps-foto.png', 'Abrir localizacao no mapa'));
  boxLocalizacao.appendChild(linkMaps);

  const linkDetalhes = document.createElement('a');
  linkDetalhes.href = `detalhes.html?id=${servico.id}`;
  linkDetalhes.className = 'box-detalhes';
  linkDetalhes.setAttribute('aria-label', 'Ver detalhes');
  linkDetalhes.appendChild(criarImagem('./img/icons/rightArrow-icon.png', 'Seta para ver detalhes'));

  artigo.append(boxIcone, boxDescricao, boxLocalizacao, linkDetalhes);
  return artigo;
}

function obterCurtidosFiltrados() {
  const termo = normalizarTexto(campoPesquisa.value.trim());

  if (!termo) {
    return curtidos;
  }

  return curtidos.filter((servico) => {
    return [servico.nome, servico.categoria, servico.bairro, servico.endereco]
      .some((valor) => normalizarTexto(valor).includes(termo));
  });
}

function calcularTotalPaginas(totalItens) {
  return Math.max(1, Math.ceil(totalItens / CURTIDOS_POR_PAGINA));
}

function criarBotaoPaginacao(texto, pagina, opcoes = {}) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = texto;
  botao.disabled = Boolean(opcoes.desabilitado);

  if (opcoes.ativo) {
    botao.classList.add('ativo');
  }

  botao.addEventListener('click', () => {
    paginaAtual = pagina;
    renderizarTela();
  });

  return botao;
}

function renderizarPaginacao(totalPaginas) {
  paginacao.innerHTML = '';

  paginacao.appendChild(criarBotaoPaginacao('<', Math.max(1, paginaAtual - 1), {
    desabilitado: paginaAtual === 1
  }));

  for (let pagina = 1; pagina <= totalPaginas; pagina += 1) {
    paginacao.appendChild(criarBotaoPaginacao(String(pagina), pagina, {
      ativo: pagina === paginaAtual,
      desabilitado: pagina === paginaAtual
    }));
  }

  paginacao.appendChild(criarBotaoPaginacao('>', Math.min(totalPaginas, paginaAtual + 1), {
    desabilitado: paginaAtual === totalPaginas
  }));
}

function renderizarCurtidos(lista) {
  listaCurtidos.innerHTML = '';

  if (lista.length === 0) {
    listaCurtidos.innerHTML = '<p class="mensagem-status">Nenhum servico curtido encontrado.</p>';
    return;
  }

  const inicio = (paginaAtual - 1) * CURTIDOS_POR_PAGINA;
  lista.slice(inicio, inicio + CURTIDOS_POR_PAGINA).forEach((servico) => {
    listaCurtidos.appendChild(criarCardCurtido(servico));
  });
}

function renderizarTela() {
  const filtrados = obterCurtidosFiltrados();
  const totalPaginas = calcularTotalPaginas(filtrados.length);

  if (paginaAtual > totalPaginas) {
    paginaAtual = totalPaginas;
  }

  renderizarCurtidos(filtrados);
  renderizarPaginacao(totalPaginas);
}

async function carregarCurtidos() {
  if (!window.guiaFloripaAuth.usuarioEstaLogado()) {
    campoPesquisa.disabled = true;
    paginacao.innerHTML = '';
    listaCurtidos.innerHTML = '<p class="mensagem-status">Entre na sua conta para ver suas curtidas.</p>';
    return;
  }

  try {
    const resposta = await fetch(`${CURTIDAS_API_URL}/curtidos`, {
      headers: {
        'Authorization': `Bearer ${window.guiaFloripaAuth.obterToken()}`
      }
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Nao foi possivel carregar suas curtidas.');
    }

    curtidos = dados;
    paginaAtual = 1;
    renderizarTela();
  } catch (error) {
    listaCurtidos.innerHTML = `<p class="mensagem-status">${error.message}</p>`;
    paginacao.innerHTML = '';
  }
}

campoPesquisa.addEventListener('input', () => {
  paginaAtual = 1;
  renderizarTela();
});

window.guiaFloripaAuth.configurarLinkAdmin();
carregarCurtidos();
