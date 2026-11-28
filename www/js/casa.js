function moedaCasa(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function dataHojeCasa() {
  const hoje = new Date();

  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}-${String(hoje.getDate()).padStart(2, '0')}`;
}

function dataLocalCasa(data) {
  const partes = data.split('-');

  return new Date(
    Number(partes[0]),
    Number(partes[1]) - 1,
    Number(partes[2])
  );
}

function mesAtualCasa(data) {
  const hoje = new Date();

  const anoMes =
    `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`;

  return data && data.slice(0, 7) === anoMes;
}

function prepararTelaCasa() {
  document.getElementById('nomeResumoCasa1').textContent =
    dadosApp.pessoas[0].nome;

  document.getElementById('nomeResumoCasa2').textContent =
    dadosApp.pessoas[1].nome;

  document.getElementById('labelParteCasa1').textContent =
    `Parte de ${dadosApp.pessoas[0].nome} (R$)`;

  document.getElementById('labelParteCasa2').textContent =
    `Parte de ${dadosApp.pessoas[1].nome} (R$)`;

  const pagador = document.getElementById('casaPagador');

  pagador.options[1].textContent = dadosApp.pessoas[0].nome;
  pagador.options[2].textContent = dadosApp.pessoas[1].nome;

  document.getElementById('casaData').value = dataHojeCasa();

  atualizarResumoCasa();
  listarContasCasa();
}

function atualizarResumoCasa() {
  const contasMes = dadosApp.contasCasa.filter(item =>
    mesAtualCasa(item.data)
  );

  const total = contasMes.reduce(
    (soma, item) => soma + Number(item.valor || 0), 0
  );

  const pagas = contasMes
    .filter(item => item.status === 'pago')
    .reduce((soma, item) => soma + Number(item.valor || 0), 0);

  const pendentes = contasMes
    .filter(item => item.status === 'pendente')
    .reduce((soma, item) => soma + Number(item.valor || 0), 0);

  const parte1 = contasMes.reduce(
    (soma, item) => soma + Number(item.parte1 || 0), 0
  );

  const parte2 = contasMes.reduce(
    (soma, item) => soma + Number(item.parte2 || 0), 0
  );

  document.getElementById('totalContasCasa').textContent =
    moedaCasa(total);

  document.getElementById('totalPagoCasa').textContent =
    moedaCasa(pagas);

  document.getElementById('totalPendenteCasa').textContent =
    moedaCasa(pendentes);

  document.getElementById('totalPessoaCasa1').textContent =
    moedaCasa(parte1);

  document.getElementById('totalPessoaCasa2').textContent =
    moedaCasa(parte2);
}

function listarContasCasa() {
  const lista = document.getElementById('listaContasCasa');
  const filtro = document.getElementById('filtroCasaStatus').value;

  lista.innerHTML = '';

  const contas = [...dadosApp.contasCasa]
    .filter(item =>
      filtro === 'todas' || item.status === filtro
    )
    .sort((a, b) =>
      (b.data || '').localeCompare(a.data || '')
    );

  if (contas.length === 0) {
    const vazio = document.createElement('div');

    vazio.className = 'vazio lista-vazia';

    vazio.innerHTML =
      '<span>🏠</span><p>Nenhuma conta da casa cadastrada.</p><small>Adicione a primeira conta compartilhada.</small>';

    lista.appendChild(vazio);
    return;
  }

  contas.forEach(item => {
    const cartao = document.createElement('article');
    cartao.className = 'conta-casa-item';

    const topo = document.createElement('div');
    topo.className = 'conta-casa-topo';

    const informacoes = document.createElement('div');
    informacoes.className = 'conta-casa-info';

    const descricao = document.createElement('strong');
    descricao.textContent = item.descricao;

    const detalhe = document.createElement('small');

    const dataFormatada = item.data
      ? dataLocalCasa(item.data).toLocaleDateString('pt-BR')
      : 'Sem data';

    detalhe.textContent =
      `${item.categoria} • Vencimento: ${dataFormatada}`;

    informacoes.append(descricao, detalhe);

    const valor = document.createElement('strong');
    valor.className = 'conta-casa-valor';
    valor.textContent = moedaCasa(item.valor);

    topo.append(informacoes, valor);

    const divisao = document.createElement('div');
    divisao.className = 'conta-casa-divisao';

    const pessoa1 = document.createElement('span');
    pessoa1.textContent =
      `${dadosApp.pessoas[0].nome}: ${moedaCasa(item.parte1)}`;

    const pessoa2 = document.createElement('span');
    pessoa2.textContent =
      `${dadosApp.pessoas[1].nome}: ${moedaCasa(item.parte2)}`;

    divisao.append(pessoa1, pessoa2);

    const rodape = document.createElement('div');
    rodape.className = 'conta-casa-rodape';

    const status = document.createElement('span');
    status.className = item.status === 'pago'
      ? 'conta-casa-status pago'
      : 'conta-casa-status pendente';

    status.textContent = item.status === 'pago'
      ? 'PAGA'
      : 'PENDENTE';

    const pagador = document.createElement('small');

    if (item.status === 'pago' && item.pagador !== null && item.pagador !== undefined) {
      pagador.textContent =
        `Pago por: ${dadosApp.pessoas[Number(item.pagador)]?.nome || 'Pessoa'}`;
    } else {
      pagador.textContent = 'Aguardando pagamento';
    }

    const acoes = document.createElement('div');
    acoes.className = 'conta-casa-acoes';

    const alterar = document.createElement('button');
    alterar.type = 'button';
    alterar.className = 'botao-status-casa';

    alterar.textContent = item.status === 'pago'
      ? 'Marcar pendente'
      : 'Marcar como paga';

    alterar.addEventListener('click', () => {
      alterarStatusCasa(item.id);
    });

    const excluir = document.createElement('button');
    excluir.type = 'button';
    excluir.className = 'botao-excluir-casa';
    excluir.textContent = 'Excluir';

    excluir.addEventListener('click', () => {
      excluirContaCasa(item.id);
    });

    acoes.append(alterar, excluir);

    rodape.append(status, pagador, acoes);

    cartao.append(topo, divisao, rodape);

    lista.appendChild(cartao);
  });
}

function alterarStatusCasa(id) {
  const conta = dadosApp.contasCasa.find(item => item.id === id);

  if (!conta) return;

  const statusAnterior = conta.status;
  const pagadorAnterior = conta.pagador;

  if (statusAnterior === 'pago') {
    conta.status = 'pendente';
    conta.pagador = null;
  } else {
    const resposta = prompt(
      `Quem pagou?\nDigite 1 para ${dadosApp.pessoas[0].nome}\nDigite 2 para ${dadosApp.pessoas[1].nome}`
    );

    if (resposta === null) return;

    if (resposta !== '1' && resposta !== '2') {
      alert('Escolha 1 ou 2 para identificar quem pagou.');
      return;
    }

    conta.status = 'pago';
    conta.pagador = Number(resposta) - 1;
  }

  if (!Dados.salvar(dadosApp)) {
    conta.status = statusAnterior;
    conta.pagador = pagadorAnterior;
    return;
  }

  atualizarResumoCasa();
  listarContasCasa();
}

function excluirContaCasa(id) {
  if (!confirm('Deseja realmente excluir esta conta da casa?')) {
    return;
  }

  const anteriores = dadosApp.contasCasa;

  dadosApp.contasCasa = anteriores.filter(
    item => item.id !== id
  );

  if (!Dados.salvar(dadosApp)) {
    dadosApp.contasCasa = anteriores;
    return;
  }

  atualizarResumoCasa();
  listarContasCasa();
}

function iniciarCasa() {
  const formulario = document.getElementById('formContaCasa');
  const filtro = document.getElementById('filtroCasaStatus');

  const valorTotal = document.getElementById('casaValor');
  const parte1 = document.getElementById('casaParte1');
  const parte2 = document.getElementById('casaParte2');

  document.getElementById('dividirIgualmenteCasa')
    .addEventListener('click', () => {
      const total = Math.round(
        Number(valorTotal.value || 0) * 100
      );

      const primeiraParte = Math.floor(total / 2);
      const segundaParte = total - primeiraParte;

      parte1.value = (primeiraParte / 100).toFixed(2);
      parte2.value = (segundaParte / 100).toFixed(2);
    });

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();

    const descricao =
      document.getElementById('casaDescricao').value.trim();

    const categoria =
      document.getElementById('casaCategoria').value;

    const valorCentavos = Math.round(
      Number(valorTotal.value) * 100
    );

    const parte1Centavos = Math.round(
      Number(parte1.value) * 100
    );

    const parte2Centavos = Math.round(
      Number(parte2.value) * 100
    );

    const data =
      document.getElementById('casaData').value;

    const status =
      document.getElementById('casaStatus').value;

    const pagadorSelecionado =
      document.getElementById('casaPagador').value;

    if (
      !descricao ||
      !Number.isFinite(valorCentavos) ||
      valorCentavos <= 0 ||
      !data ||
      !Number.isFinite(parte1Centavos) ||
      !Number.isFinite(parte2Centavos) ||
      parte1Centavos < 0 ||
      parte2Centavos < 0
    ) {
      alert('Confira a descrição, os valores e a data da conta.');
      return;
    }

    if (parte1Centavos + parte2Centavos !== valorCentavos) {
      alert('A soma das partes precisa ser igual ao valor total da conta.');
      return;
    }

    if (status === 'pago' && pagadorSelecionado === 'nenhum') {
      alert('Selecione quem realizou o pagamento.');
      return;
    }

    const conta = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      descricao,
      categoria,
      valor: valorCentavos / 100,
      parte1: parte1Centavos / 100,
      parte2: parte2Centavos / 100,
      data,
      status,
      pagador: status === 'pago'
        ? Number(pagadorSelecionado)
        : null,
      criadaEm: new Date().toISOString()
    };

    dadosApp.contasCasa.push(conta);

    if (!Dados.salvar(dadosApp)) {
      dadosApp.contasCasa.pop();
      return;
    }

    formulario.reset();

    document.getElementById('casaData').value =
      dataHojeCasa();

    document.getElementById('casaPagador').value =
      'nenhum';

    document.getElementById('casaStatus').value =
      'pendente';

    atualizarResumoCasa();
    listarContasCasa();

    alert('Conta da casa salva com sucesso!');
  });

  filtro.addEventListener('change', listarContasCasa);
}
