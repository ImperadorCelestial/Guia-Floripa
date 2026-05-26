const formularioServico = document.querySelector('#form-servico');
const painelFormulario = document.querySelector('#painel-formulario');
const botaoAdicionar = document.querySelector('#abrir-form-servico');
const campoCategoria = document.querySelector('#categoria');
const mensagemArea = document.querySelector('#mensagem-area');

function mostrarMensagemArea(texto) {
  mensagemArea.textContent = texto;
}

function criarOpcaoCategoria(categoria) {
  const opcao = document.createElement('option');
  opcao.value = categoria;
  opcao.textContent = categoria;
  return opcao;
}

function preencherCategorias(categorias) {
  campoCategoria.innerHTML = '';

  const opcaoInicial = document.createElement('option');
  opcaoInicial.value = '';
  opcaoInicial.textContent = 'Selecione uma categoria';
  campoCategoria.appendChild(opcaoInicial);

  categorias.forEach((categoria) => {
    campoCategoria.appendChild(criarOpcaoCategoria(categoria));
  });

  const semCategorias = categorias.length === 0;
  campoCategoria.disabled = semCategorias;
  botaoAdicionar.disabled = semCategorias;

  if (semCategorias) {
    opcaoInicial.textContent = 'Nenhuma categoria cadastrada';
    mostrarMensagemArea('Cadastre primeiro algum servico diretamente no banco para criar categorias.');
  }
}

async function carregarCategorias() {
  try {
    const resposta = await fetch(`${window.guiaFloripaAuth.API_URL}/servicos/categorias`);
    const categorias = await resposta.json();

    if (!resposta.ok) {
      throw new Error(categorias.erro || 'Nao foi possivel carregar as categorias.');
    }

    preencherCategorias(categorias);
  } catch (error) {
    campoCategoria.innerHTML = '<option value="">Erro ao carregar categorias</option>';
    campoCategoria.disabled = true;
    botaoAdicionar.disabled = true;
    mostrarMensagemArea(error.message);
  }
}

function mostrarFormulario() {
  painelFormulario.hidden = false;
  document.querySelector('#nome').focus();
}

function limparFormulario() {
  formularioServico.reset();
}

if (window.guiaFloripaAuth.exigirAdmin()) {
  carregarCategorias();

  botaoAdicionar.addEventListener('click', mostrarFormulario);

  formularioServico.addEventListener('submit', async (event) => {
    event.preventDefault();

    const token = window.guiaFloripaAuth.obterToken();

    const servico = {
      nome: document.querySelector('#nome').value.trim(),
      categoria: campoCategoria.value,
      bairro: document.querySelector('#bairro').value.trim(),
      endereco: document.querySelector('#endereco').value.trim(),
      telefone: document.querySelector('#telefone').value.trim(),
      horario_funcionamento: document.querySelector('#horario_funcionamento').value.trim(),
      descricao: document.querySelector('#descricao').value.trim()
    };

    try {
      mostrarMensagemArea('Salvando servico...');

      const resposta = await fetch(`${window.guiaFloripaAuth.API_URL}/servicos`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(servico)
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.erro || 'Nao foi possivel cadastrar o servico.');
      }

      limparFormulario();
      mostrarMensagemArea('Servico cadastrado com sucesso.');
    } catch (error) {
      mostrarMensagemArea(error.message);
    }
  });
}
