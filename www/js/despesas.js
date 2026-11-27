function moedaDespesa(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function dataLocalDespesa(data) {
  const partes = data.split('-');

  return new Date(
    Number(partes[0]),
    Number(partes[1]) - 1,
    Number(partes[2])
  );
}

function dataHojeDespesa() {
  const hoje = new Date();

  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');

  return `${ano}-${mes}-${dia}`;
}

function mesAtualDespesa(data) {
  const hoje = new Date();

  const anoMes =
    `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`;

  return data && data.slice(0, 7) === anoMes;
}

function prepararTelaDespesas() {
  const pessoa = document.getElementById('despesaPessoa');
  const filtro = document.getElementById('filtroDespesaPessoa');

  pessoa.innerHTML = '';
  filtro.innerHTML =
    '<option value="todas">As duas pessoas</option>';

  dadosApp.pessoas.forEach((item, indice) => {
    const opcao = document.createElement('option');
    opcao.value = String(indice);
    opcao.textContent = item.nome;
    pessoa.appendChild(opcao);

    const opcaoFiltro = document.createElement('option');
    opcaoFiltro.value = String(indice);
    opcaoFiltro.textContent = item.nome;
    filtro.appendChild(opcaoFiltro);
  });

  pessoa.value = String(dadosApp.usuarioAtual || 0);

  document.getElementById('despesaData').value =
    dataHojeDespesa();

  atualizarResumoDespesas();
  listarDespesas();
}

function atualizarResumoDespesas() {
  const despesasMes = dadosApp.despesas.filter(item =>
    mesAtualDespesa(item.data)
  );

  const pagas = despesasMes
    .filter(item => item.status === 'pago')
    .reduce((total, item) => total + Number(item.valor || 0), 0);

  const pendentes = despesasMes
    .filter(item => item.status === 'pendente')
    .reduce((total, item) => total + Number(item.valor || 0), 0);

  document.getElementById('totalPagoMes').textContent =
    moedaDespesa(pagas);

  document.getElementById('totalPendenteMes').textContent =
    moedaDespesa(pendentes);
}

function listarDespesas() {
  const lista = document.getElementById('listaDespesas');
  const filtro =
    document.getElementById('filtroDespesaPessoa').value;

  lista.innerHTML = '';

  const despesas = [...dadosApp.despesas]
    .filter(item =>
      filtro === 'todas' || String(item.pessoa) === filtro
    )
    .sort((a, b) =>
      (b.data || '').localeCompare(a.data || '')
    );

  if (despesas.length === 0) {
    const vazio = document.createElement('div');
    vazio.className = 'vazio lista-vazia';
    vazio.innerHTML =
      '<span>💸</span><p>Nenhuma despesa cadastrada.</p><small>Adicione seu primeiro gasto acima.</small>';

    lista.appendChild(vazio);
    return;
  }

  despesas.forEach(item => {
    const pessoa = dadosApp.pessoas[Number(item.pessoa)];

    const cartao = document.createElement('article');
    cartao.className = 'despesa-item';

    const topo = document.createElement('div');
    topo.className = 'despesa-linha';

    const informacoes = document.createElement('div');
    informacoes.className = 'despesa-info';

    const descricao = document.createElement('strong');
    descricao.textContent = item.descricao;

    const detalhe = document.createElement('small');

    const dataFormatada = item.data
      ? dataLocalDespesa(item.data).toLocaleDateString('pt-BR')
      : 'Sem data';

    detalhe.textContent =
      `${pessoa ? pessoa.nome : 'Pessoa'} • ${item.categoria} • ${dataFormatada}`;

    informacoes.append(descricao, detalhe);

    const valor = document.createElement('strong');
    valor.className = 'despesa-valor';
    valor.textContent = moedaDespesa(item.valor);

    topo.append(informacoes, valor);

    const rodape = document.createElement('div');
    rodape.className = 'despesa-rodape';

    const status = document.createElement('span');
    status.className = item.status === 'pago'
      ? 'despesa-status pago'
      : 'despesa-status pendente';

    status.textContent = item.status === 'pago'
      ? 'PAGO'
      : 'PENDENTE';

    const acoes = document.createElement('div');
    acoes.className = 'despesa-acoes';

    const alterar = document.createElement('button');
    alterar.className = 'botao-status-despesa';
    alterar.type = 'button';
    alterar.textContent = item.status === 'pago'
      ? 'Marcar pendente'
      : 'Marcar como paga';

    alterar.addEventListener('click', () => {
      alterarStatusDespesa(item.id);
    });

    const apagar = document.createElement('button');
    apagar.className = 'botao-excluir-despesa';
    apagar.type = 'button';
    apagar.textContent = 'Excluir';

    apagar.addEventListener('click', () => {
      excluirDespesa(item.id);
    });

    acoes.append(alterar, apagar);
    rodape.append(status, acoes);

    cartao.append(topo, rodape);
    lista.appendChild(cartao);
  });
}

function alterarStatusDespesa(id) {
  const despesa = dadosApp.despesas.find(item => item.id === id);

  if (!despesa) return;

  const statusAnterior = despesa.status;

  despesa.status = statusAnterior === 'pago'
    ? 'pendente'
    : 'pago';

  if (!Dados.salvar(dadosApp)) {
    despesa.status = statusAnterior;
    return;
  }

  atualizarResumoDespesas();
  listarDespesas();
  atualizarDashboard();
}

function excluirDespesa(id) {
  if (!confirm('Deseja realmente excluir esta despesa?')) {
    return;
  }

  const despesasAnteriores = dadosApp.despesas;

  dadosApp.despesas = despesasAnteriores.filter(
    item => item.id !== id
  );

  if (!Dados.salvar(dadosApp)) {
    dadosApp.despesas = despesasAnteriores;
    return;
  }

  atualizarResumoDespesas();
  listarDespesas();
  atualizarDashboard();
}

function iniciarDespesas() {
  const formulario = document.getElementById('formDespesa');
  const filtro = document.getElementById('filtroDespesaPessoa');

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();

    const descricao =
      document.getElementById('despesaDescricao').value.trim();

    const valor =
      Number(document.getElementById('despesaValor').value);

    const data =
      document.getElementById('despesaData').value;

    if (
      !descricao ||
      !Number.isFinite(valor) ||
      valor <= 0 ||
      !data
    ) {
      alert('Confira a descrição, o valor e a data da despesa.');
      return;
    }

    const despesa = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      pessoa: Number(
        document.getElementById('despesaPessoa').value
      ),
      descricao,
      categoria:
        document.getElementById('despesaCategoria').value,
      valor,
      data,
      status:
        document.getElementById('despesaStatus').value,
      criadaEm: new Date().toISOString()
    };

    dadosApp.despesas.push(despesa);

    if (!Dados.salvar(dadosApp)) {
      dadosApp.despesas.pop();
      return;
    }

    formulario.reset();

    document.getElementById('despesaPessoa').value =
      String(dadosApp.usuarioAtual || 0);

    document.getElementById('despesaData').value =
      dataHojeDespesa();

    document.getElementById('despesaStatus').value =
      'pendente';

    atualizarResumoDespesas();
    listarDespesas();
    atualizarDashboard();

    alert('Despesa salva com sucesso!');
  });

  filtro.addEventListener('change', listarDespesas);
}
