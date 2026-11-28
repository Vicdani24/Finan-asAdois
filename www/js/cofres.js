function moedaCofre(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function hojeCofre() {
  const hoje = new Date();

  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
}

function dataFormatadaCofre(data) {
  if (!data) return 'Sem data';

  const partes = data.split('-');

  return new Date(
    Number(partes[0]),
    Number(partes[1]) - 1,
    Number(partes[2])
  ).toLocaleDateString('pt-BR');
}

function obterSaldoCofre(cofre) {
  const movimentacoes = Array.isArray(cofre.movimentacoes)
    ? cofre.movimentacoes
    : [];

  return movimentacoes.reduce((saldo, item) => {
    const valor = Math.round(Number(item.valor || 0) * 100);

    return saldo + (
      item.tipo === 'deposito'
        ? valor
        : -valor
    );
  }, 0) / 100;
}

function nomePessoaCofre(indice) {
  return dadosApp.pessoas[Number(indice)]?.nome || 'Pessoa';
}

function prepararPessoasCofre() {
  const dono = document.getElementById('cofreDono');
  const pessoaMovimentacao = document.getElementById('movimentacaoPessoa');

  dono.innerHTML = '';
  pessoaMovimentacao.innerHTML = '';

  dadosApp.pessoas.forEach((pessoa, indice) => {
    const opcaoDono = document.createElement('option');
    opcaoDono.value = String(indice);
    opcaoDono.textContent = pessoa.nome;
    dono.appendChild(opcaoDono);

    const opcaoMovimentacao = document.createElement('option');
    opcaoMovimentacao.value = String(indice);
    opcaoMovimentacao.textContent = pessoa.nome;
    pessoaMovimentacao.appendChild(opcaoMovimentacao);
  });
}

function atualizarTipoCofre() {
  const tipo = document.getElementById('cofreTipo').value;
  const campoDono = document.getElementById('campoDonoCofre');
  const dono = document.getElementById('cofreDono');

  campoDono.hidden = tipo === 'conjunto';
  dono.required = tipo === 'individual';

  atualizarPessoaMovimentacaoCofre();
}

function atualizarPessoaMovimentacaoCofre() {
  const id = document.getElementById('movimentacaoCofreId').value;
  const cofre = dadosApp.cofres.find(item => item.id === id);
  const select = document.getElementById('movimentacaoPessoa');

  if (!cofre) return;

  Array.from(select.options).forEach(opcao => {
    opcao.hidden =
      cofre.tipo === 'individual' &&
      Number(opcao.value) !== Number(cofre.dono);
  });

  if (cofre.tipo === 'individual') {
    select.value = String(cofre.dono);
  }
}

function atualizarResumoCofres() {
  let totalIndividual = 0;
  let totalConjunto = 0;

  dadosApp.cofres.forEach(cofre => {
    const saldo = Math.round(obterSaldoCofre(cofre) * 100);

    if (cofre.tipo === 'conjunto') {
      totalConjunto += saldo;
    } else {
      totalIndividual += saldo;
    }
  });

  document.getElementById('totalIndividualCofres').textContent =
    moedaCofre(totalIndividual / 100);

  document.getElementById('totalConjuntoCofres').textContent =
    moedaCofre(totalConjunto / 100);

  document.getElementById('totalGuardadoCofres').textContent =
    moedaCofre((totalIndividual + totalConjunto) / 100);
}

function listarCofres() {
  const lista = document.getElementById('listaCofres');
  const filtro = document.getElementById('filtroTipoCofre').value;

  lista.innerHTML = '';

  const cofres = [...dadosApp.cofres]
    .filter(cofre =>
      filtro === 'todos' || cofre.tipo === filtro
    )
    .sort((a, b) =>
      (b.criadoEm || '').localeCompare(a.criadoEm || '')
    );

  if (cofres.length === 0) {
    const vazio = document.createElement('div');
    vazio.className = 'vazio lista-vazia';

    vazio.innerHTML =
      '<span>🐷</span><p>Nenhum cofre cadastrado.</p><small>Crie seu primeiro objetivo financeiro!</small>';

    lista.appendChild(vazio);
    return;
  }

  cofres.forEach(cofre => {
    if (!Array.isArray(cofre.movimentacoes)) {
      cofre.movimentacoes = [];
    }

    const saldo = obterSaldoCofre(cofre);
    const meta = Number(cofre.meta || 0);
    const percentual = meta > 0
      ? Math.min(100, Math.max(0, saldo / meta * 100))
      : 0;

    const cartao = document.createElement('article');
    cartao.className = 'cofre-item';

    const topo = document.createElement('div');
    topo.className = 'cofre-topo';

    const informacoes = document.createElement('div');
    informacoes.className = 'cofre-info';

    const nome = document.createElement('strong');
    nome.textContent = cofre.nome;

    const tipo = document.createElement('small');
    tipo.textContent = cofre.tipo === 'conjunto'
      ? '🤝 Cofre conjunto'
      : `👤 Individual • ${nomePessoaCofre(cofre.dono)}`;

    informacoes.append(nome, tipo);

    const saldoTexto = document.createElement('strong');
    saldoTexto.className = 'cofre-saldo';
    saldoTexto.textContent = moedaCofre(saldo);

    topo.append(informacoes, saldoTexto);

    const descricao = document.createElement('p');
    descricao.className = 'cofre-descricao';
    descricao.textContent = cofre.descricao || 'Objetivo financeiro';

    const progresso = document.createElement('div');
    progresso.className = 'cofre-progresso';

    const barra = document.createElement('div');
    barra.className = 'cofre-progresso-barra';

    const preenchimento = document.createElement('div');
    preenchimento.className = 'cofre-progresso-preenchimento';
    preenchimento.style.width = `${percentual}%`;

    barra.appendChild(preenchimento);

    const detalhes = document.createElement('div');
    detalhes.className = 'cofre-detalhes';

    const porcentagem = document.createElement('strong');
    porcentagem.textContent = `${percentual.toFixed(1).replace('.', ',')}% da meta`;

    const metaTexto = document.createElement('small');
    metaTexto.textContent = `Meta: ${moedaCofre(meta)}`;

    detalhes.append(porcentagem, metaTexto);
    progresso.append(barra, detalhes);

    const acoes = document.createElement('div');
    acoes.className = 'cofre-acoes';

    const movimentar = document.createElement('button');
    movimentar.type = 'button';
    movimentar.className = 'botao-movimentar-cofre';
    movimentar.textContent = 'Movimentar';

    movimentar.addEventListener('click', () => {
      abrirMovimentacaoCofre(cofre.id);
    });

    const excluir = document.createElement('button');
    excluir.type = 'button';
    excluir.className = 'botao-excluir-cofre';
    excluir.textContent = 'Excluir';

    excluir.addEventListener('click', () => {
      excluirCofre(cofre.id);
    });

    acoes.append(movimentar, excluir);

    cartao.append(topo, descricao, progresso, acoes);
    lista.appendChild(cartao);
  });
}

function abrirMovimentacaoCofre(id) {
  const cofre = dadosApp.cofres.find(item => item.id === id);

  if (!cofre) return;

  document.getElementById('areaMovimentacaoCofre').hidden = false;
  document.getElementById('movimentacaoCofreId').value = id;
  document.getElementById('tituloMovimentacaoCofre').textContent =
    cofre.nome;

  document.getElementById('movimentacaoTipo').value = 'deposito';
  document.getElementById('movimentacaoValor').value = '';
  document.getElementById('movimentacaoDescricao').value = '';
  document.getElementById('movimentacaoData').value = hojeCofre();

  atualizarPessoaMovimentacaoCofre();

  document.getElementById('areaMovimentacaoCofre').scrollIntoView({
    behavior: 'smooth',
    block: 'start'
  });
}

function fecharMovimentacaoCofre() {
  document.getElementById('areaMovimentacaoCofre').hidden = true;
  document.getElementById('formMovimentacaoCofre').reset();
}

function excluirCofre(id) {
  const cofre = dadosApp.cofres.find(item => item.id === id);

  if (!cofre) return;

  if (!confirm(
    `Deseja excluir o cofre "${cofre.nome}" e todo o seu histórico de movimentações?`
  )) {
    return;
  }

  const anteriores = dadosApp.cofres;

  dadosApp.cofres = anteriores.filter(item => item.id !== id);

  if (!Dados.salvar(dadosApp)) {
    dadosApp.cofres = anteriores;
    return;
  }

  fecharMovimentacaoCofre();
  atualizarResumoCofres();
  listarCofres();
  listarHistoricoCofres();
}

function listarHistoricoCofres() {
  const lista = document.getElementById('listaMovimentacoesCofre');

  lista.innerHTML = '';

  const movimentacoes = [];

  dadosApp.cofres.forEach(cofre => {
    (Array.isArray(cofre.movimentacoes) ? cofre.movimentacoes : [])
      .forEach(item => {
        movimentacoes.push({
          ...item,
          nomeCofre: cofre.nome
        });
      });
  });

  movimentacoes.sort((a, b) =>
    (b.criadaEm || '').localeCompare(a.criadaEm || '')
  );

  if (movimentacoes.length === 0) {
    const vazio = document.createElement('div');
    vazio.className = 'vazio';

    vazio.innerHTML =
      '<span>🐷</span><p>Suas movimentações aparecerão aqui.</p><small>Depósitos e retiradas serão registrados neste espaço.</small>';

    lista.appendChild(vazio);
    return;
  }

  movimentacoes.forEach(item => {
    const cartao = document.createElement('article');
    cartao.className = 'movimentacao-cofre-item';

    const informacoes = document.createElement('div');
    informacoes.className = 'movimentacao-cofre-info';

    const nome = document.createElement('strong');
    nome.textContent = item.nomeCofre;

    const detalhe = document.createElement('small');
    detalhe.textContent =
      `${item.tipo === 'deposito' ? 'Depósito' : 'Retirada'} • ${nomePessoaCofre(item.pessoa)} • ${dataFormatadaCofre(item.data)}`;

    informacoes.append(nome, detalhe);

    if (item.descricao) {
      const observacao = document.createElement('small');
      observacao.textContent = item.descricao;
      informacoes.appendChild(observacao);
    }

    const valor = document.createElement('strong');
    valor.className = item.tipo === 'deposito'
      ? 'movimentacao-valor deposito'
      : 'movimentacao-valor retirada';

    valor.textContent =
      `${item.tipo === 'deposito' ? '+' : '-'} ${moedaCofre(item.valor)}`;

    cartao.append(informacoes, valor);
    lista.appendChild(cartao);
  });
}

function prepararTelaCofres() {
  prepararPessoasCofre();

  document.getElementById('cofreTipo').value = 'individual';
  atualizarTipoCofre();

  atualizarResumoCofres();
  listarCofres();
  listarHistoricoCofres();
}

function iniciarCofres() {
  const formularioCofre = document.getElementById('formCofre');
  const formularioMovimentacao =
    document.getElementById('formMovimentacaoCofre');

  document.getElementById('cofreTipo')
    .addEventListener('change', atualizarTipoCofre);

  document.getElementById('filtroTipoCofre')
    .addEventListener('change', listarCofres);

  document.getElementById('fecharMovimentacaoCofre')
    .addEventListener('click', fecharMovimentacaoCofre);

  formularioCofre.addEventListener('submit', evento => {
    evento.preventDefault();

    const nome = document.getElementById('cofreNome').value.trim();
    const tipo = document.getElementById('cofreTipo').value;
    const descricao =
      document.getElementById('cofreDescricao').value.trim();

    const metaCentavos = Math.round(
      Number(document.getElementById('cofreMeta').value) * 100
    );

    const dono = Number(document.getElementById('cofreDono').value);

    if (!nome || !Number.isFinite(metaCentavos) || metaCentavos <= 0) {
      alert('Informe um nome e uma meta válida para o cofre.');
      return;
    }

    if (
      tipo === 'individual' &&
      (dono !== 0 && dono !== 1)
    ) {
      alert('Selecione quem será o titular do cofre.');
      return;
    }

    const cofre = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      nome,
      tipo,
      dono: tipo === 'individual' ? dono : null,
      descricao,
      meta: metaCentavos / 100,
      movimentacoes: [],
      criadoEm: new Date().toISOString()
    };

    dadosApp.cofres.push(cofre);

    if (!Dados.salvar(dadosApp)) {
      dadosApp.cofres.pop();
      return;
    }

    formularioCofre.reset();
    document.getElementById('cofreTipo').value = 'individual';
    atualizarTipoCofre();

    atualizarResumoCofres();
    listarCofres();

    alert('Cofre criado com sucesso!');
  });

  formularioMovimentacao.addEventListener('submit', evento => {
    evento.preventDefault();

    const id =
      document.getElementById('movimentacaoCofreId').value;

    const cofre = dadosApp.cofres.find(item => item.id === id);

    if (!cofre) {
      alert('Não foi possível localizar este cofre.');
      return;
    }

    const tipo =
      document.getElementById('movimentacaoTipo').value;

    const valorCentavos = Math.round(
      Number(document.getElementById('movimentacaoValor').value) * 100
    );

    const pessoa = Number(
      document.getElementById('movimentacaoPessoa').value
    );

    const data =
      document.getElementById('movimentacaoData').value;

    const descricao =
      document.getElementById('movimentacaoDescricao').value.trim();

    if (
      !Number.isFinite(valorCentavos) ||
      valorCentavos <= 0 ||
      !data ||
      (pessoa !== 0 && pessoa !== 1)
    ) {
      alert('Confira o valor, a data e a pessoa responsável.');
      return;
    }

    if (
      cofre.tipo === 'individual' &&
      pessoa !== Number(cofre.dono)
    ) {
      alert('Somente o titular pode movimentar este cofre individual.');
      return;
    }

    const saldoCentavos = Math.round(obterSaldoCofre(cofre) * 100);

    if (tipo === 'retirada' && valorCentavos > saldoCentavos) {
      alert('O valor da retirada é maior que o saldo disponível no cofre.');
      return;
    }

    const movimentacao = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      tipo,
      valor: valorCentavos / 100,
      pessoa,
      data,
      descricao,
      criadaEm: new Date().toISOString()
    };

    if (!Array.isArray(cofre.movimentacoes)) {
      cofre.movimentacoes = [];
    }

    cofre.movimentacoes.push(movimentacao);

    if (!Dados.salvar(dadosApp)) {
      cofre.movimentacoes.pop();
      return;
    }

    formularioMovimentacao.reset();
    document.getElementById('movimentacaoData').value = hojeCofre();

    atualizarResumoCofres();
    listarCofres();
    listarHistoricoCofres();

    alert(
      tipo === 'deposito'
        ? 'Depósito registrado com sucesso!'
        : 'Retirada registrada com sucesso!'
    );

    fecharMovimentacaoCofre();
  });
}
