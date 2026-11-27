document.addEventListener('DOMContentLoaded', () => {
  const telaCadastro = document.getElementById('telaCadastro');
  const appPrincipal = document.getElementById('appPrincipal');
  const formCadastro = document.getElementById('formCadastro');

  const nome1 = document.getElementById('nome1');
  const nome2 = document.getElementById('nome2');
  const usuarioAtual = document.getElementById('usuarioAtual');

  function atualizarOpcoes() {
    const primeira = nome1.value.trim() || 'Primeira pessoa';
    const segunda = nome2.value.trim() || 'Segunda pessoa';

    usuarioAtual.options[0].textContent = primeira;
    usuarioAtual.options[1].textContent = segunda;
  }

  function mostrarPainel() {
    telaCadastro.hidden = true;
    appPrincipal.hidden = false;

    if (typeof iniciarNavegacao === 'function') {
      iniciarNavegacao();
    }

    if (typeof atualizarDashboard === 'function') {
      atualizarDashboard();
    }
  }

  function mostrarCadastro() {
    appPrincipal.hidden = true;
    telaCadastro.hidden = false;

    nome1.value = dadosApp.pessoas[0].nome === 'Pessoa 1'
      ? ''
      : dadosApp.pessoas[0].nome;

    nome2.value = dadosApp.pessoas[1].nome === 'Pessoa 2'
      ? ''
      : dadosApp.pessoas[1].nome;

    atualizarOpcoes();
  }

  nome1.addEventListener('input', atualizarOpcoes);
  nome2.addEventListener('input', atualizarOpcoes);

  formCadastro.addEventListener('submit', (evento) => {
    evento.preventDefault();

    const primeiroNome = nome1.value.trim();
    const segundoNome = nome2.value.trim();

    if (!primeiroNome || !segundoNome) {
      alert('Preencha os nomes das duas pessoas.');
      return;
    }

    if (primeiroNome.toLowerCase() === segundoNome.toLowerCase()) {
      alert('Digite nomes diferentes para identificar cada pessoa.');
      return;
    }

    dadosApp.pessoas[0].nome = primeiroNome;
    dadosApp.pessoas[1].nome = segundoNome;
    dadosApp.usuarioAtual = Number(usuarioAtual.value);
    dadosApp.configuracaoConcluida = true;

    if (Dados.salvar(dadosApp)) {
      mostrarPainel();
    }
  });

  if (dadosApp.configuracaoConcluida) {
    mostrarPainel();
  } else {
    mostrarCadastro();
  }

  console.log('Finanças a Dois iniciado com sucesso!');
});
