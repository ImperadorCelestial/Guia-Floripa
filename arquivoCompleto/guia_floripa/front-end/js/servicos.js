const API_URL = 'http://localhost:3001';
const SERVICOS_POR_PAGINA = 6;

const listaServicos = document.querySelector('#lista-servicos');
const campoPesquisa = document.querySelector('#pesquisa');
const paginacao = document.querySelector('#paginacao');

let servicos = [];
let paginaAtual = 1;

function normalizarTexto(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function obterIconeDoServico(servico) {
  const categoriaNormalizada = normalizarTexto(servico.categoria);
  const nomeNormalizado = normalizarTexto(servico.nome);

  if (categoriaNormalizada.includes('saude')) {
    return './img/icons/hospital-icon.png';
  }

  if (categoriaNormalizada.includes('transporte') || categoriaNormalizada.includes('terminal')) {
    return './img/icons/bus-icon.png';
  }

  if (categoriaNormalizada.includes('seguranca') || categoriaNormalizada.includes('policia')) {
    return './img/icons/policeStation-icon.png';
  }

  if (
    categoriaNormalizada.includes('atendimento')
    || categoriaNormalizada.includes('cidada')
    || categoriaNormalizada.includes('familia')
    || categoriaNormalizada.includes('social')
    || nomeNormalizado.includes('pro-cidadao')
  ) {
    return './img/icons/familySupport-icon.png';
  }

  if (categoriaNormalizada.includes('prefeitura') || categoriaNormalizada.includes('governo')) {
    return './img/icons/cityHall-icon.png';
  }

  return './img/icons/house-icon.png';
}

function criarLinkMaps(servico) {
  const destino = [servico.nome, servico.endereco, servico.bairro, 'Florianopolis']
    .filter(Boolean)
    .join(' ');

  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destino)}`;
}

function criarImagem(src, alt) {
  const imagem = document.createElement('img');
  imagem.src = src;
  imagem.alt = alt;
  return imagem;
}

function nomeJaIncluiBairro(servico) {
  const nome = normalizarTexto(servico.nome);
  const bairro = normalizarTexto(servico.bairro);

  return Boolean(nome && bairro && nome.endsWith(bairro));
}

function criarCardServico(servico) {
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

  const nome = document.createElement('h3');
  nome.className = 'descricao';
  nome.textContent = servico.nome || 'Servico publico';

  const bairro = document.createElement('h3');
  bairro.className = 'descricao';
  bairro.textContent = servico.bairro || 'Bairro nao informado';

  boxDescricao.appendChild(nome);

  if (!nomeJaIncluiBairro(servico)) {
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

function obterServicosFiltrados() {
  const termo = normalizarTexto(campoPesquisa.value.trim());

  if (!termo) {
    return servicos;
  }

  return servicos.filter((servico) => {
    return [servico.nome, servico.categoria, servico.bairro, servico.endereco]
      .some((valor) => normalizarTexto(valor).includes(termo));
  });
}

function calcularTotalPaginas(totalItens) {
  return Math.max(1, Math.ceil(totalItens / SERVICOS_POR_PAGINA));
}

function obterServicosDaPagina(lista) {
  const inicio = (paginaAtual - 1) * SERVICOS_POR_PAGINA;
  const fim = inicio + SERVICOS_POR_PAGINA;

  return lista.slice(inicio, fim);
}

function criarBotaoPaginacao(texto, pagina, opcoes = {}) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.textContent = texto;

  if (opcoes.ativo) {
    botao.classList.add('ativo');
  }

  if (opcoes.desabilitado) {
    botao.disabled = true;
  }

  botao.addEventListener('click', () => {
    paginaAtual = pagina;
    renderizarTela();
  });

  return botao;
}

function renderizarPaginacao(totalPaginas) {
  paginacao.innerHTML = '';

  const paginaAnterior = Math.max(1, paginaAtual - 1);
  const proximaPagina = Math.min(totalPaginas, paginaAtual + 1);

  paginacao.appendChild(
    criarBotaoPaginacao('<', paginaAnterior, {
      desabilitado: paginaAtual === 1
    })
  );

  for (let pagina = 1; pagina <= totalPaginas; pagina += 1) {
    paginacao.appendChild(
      criarBotaoPaginacao(String(pagina), pagina, {
        ativo: pagina === paginaAtual,
        desabilitado: pagina === paginaAtual
      })
    );
  }

  paginacao.appendChild(
    criarBotaoPaginacao('>', proximaPagina, {
      desabilitado: paginaAtual === totalPaginas
    })
  );
}

function renderizarServicos(lista) {
  listaServicos.innerHTML = '';

  if (lista.length === 0) {
    listaServicos.innerHTML = '<p class="mensagem-status">Nenhum servico encontrado.</p>';
    return;
  }

  obterServicosDaPagina(lista).forEach((servico) => {
    listaServicos.appendChild(criarCardServico(servico));
  });
}

function renderizarTela() {
  const filtrados = obterServicosFiltrados();
  const totalPaginas = calcularTotalPaginas(filtrados.length);

  if (paginaAtual > totalPaginas) {
    paginaAtual = totalPaginas;
  }

  renderizarServicos(filtrados);
  renderizarPaginacao(totalPaginas);
}

function filtrarServicos() {
  paginaAtual = 1;
  renderizarTela();
}

async function carregarServicos() {
  try {
    listaServicos.innerHTML = '<p class="mensagem-status">Carregando servicos...</p>';
    paginacao.innerHTML = '';

    const resposta = await fetch(`${API_URL}/servicos`);

    if (!resposta.ok) {
      throw new Error('Nao foi possivel carregar os servicos.');
    }

    servicos = await resposta.json();
    paginaAtual = 1;
    renderizarTela();
  } catch (error) {
    console.error(error);
    listaServicos.innerHTML = '<p class="mensagem-status">Nao foi possivel conectar com o backend.</p>';
    paginacao.innerHTML = '';
  }
}

campoPesquisa.addEventListener('input', filtrarServicos);
window.guiaFloripaAuth.configurarLinkAdmin();
carregarServicos();
