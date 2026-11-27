function navegar(tela) {
  const telas = {
    inicio: document.getElementById('telaInicio'),
    receitas: document.getElementById('telaReceitas')
  };

  if (telas[tela]) {
    Object.values(telas).forEach(elemento => {
      elemento.hidden = true;
    });

    telas[tela].hidden = false;

    document.querySelectorAll('.menu-item').forEach(item => {
      item.classList.toggle('ativo', item.dataset.tela === tela);
    });

    if (tela === 'receitas') {
      prepararTelaReceitas();
    }

    window.scrollTo(0, 0);
    return;
  }

  if (tela !== 'inicio') {
    alert('A área "' + tela + '" será desenvolvida nas próximas etapas!');
  }
}

function iniciarNavegacao() {
  document.querySelectorAll('[data-tela]').forEach(botao => {
    botao.addEventListener('click', () => {
      navegar(botao.dataset.tela);
    });
  });
}
