const formularioCadastro = document.querySelector('#form-cadastro');
const mensagemCadastro = document.querySelector('#mensagem-cadastro');

function mostrarMensagemCadastro(texto) {
  mensagemCadastro.textContent = texto;
}

formularioCadastro.addEventListener('submit', async (event) => {
  event.preventDefault();

  const nome = document.querySelector('#nome').value.trim();
  const email = document.querySelector('#email').value.trim();
  const senha = document.querySelector('#senha').value;
  const confirmarSenha = document.querySelector('#confirmar-senha').value;

  if (senha !== confirmarSenha) {
    mostrarMensagemCadastro('As senhas nao conferem.');
    return;
  }

  try {
    mostrarMensagemCadastro('Cadastrando...');

    const resposta = await fetch(`${window.guiaFloripaAuth.API_URL}/auth/cadastro`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ nome, email, senha })
    });

    const dados = await resposta.json();

    if (!resposta.ok) {
      throw new Error(dados.erro || 'Nao foi possivel cadastrar.');
    }

    window.guiaFloripaAuth.salvarSessao(dados);
    window.location.href = '../guiaFloripa.html';
  } catch (error) {
    mostrarMensagemCadastro(error.message);
  }
});
