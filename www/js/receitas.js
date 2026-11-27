function moedaReceita(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function dataLocalReceita(data) {
  const partes = data.split('-');
  return new Date(
    Number(partes[0]),
    Number(partes[1]) - 1,
    Number(partes[2])
  );
}

function dataHojeReceita() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}

function mesAtualReceita(data) {
  const hoje = new Date();
  return data &&
    data.slice(0, 7) ===
    `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, '0')}`;
}

function prepararTelaReceitas() {
  const pessoa = document.getElementById('receitaPessoa');
  const filtro = document.getElementById('filtroReceitaPessoa');

  pessoa.innerHTML = '';
  filtro.innerHTML = '<option value="todas">As duas pessoas</option>';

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
  document.getElementById('receitaData').value = dataHojeReceita();

  atualizarResumoReceitas();
  listarReceitas();
}

function atualizarResumoReceitas() {
  const receitasMes = dadosApp.receitas.filter(item =>
    mesAtualReceita(item.data)
  );

  const recebido = receitasMes
    .filter(item => item.status === 'recebido')
    .reduce((total, item) => total + Number(item.valor || 0), 0);

  const previsto = receitasMes
    .filter(item => item.status === 'previsto')
    .reduce((total, item) => total + Number(item.valor || 0), 0);

  document.getElementById('totalRecebidoMes').textContent =
    moedaReceita(recebido);

  document.getElementById('totalPrevistoMes').textContent =
    moedaReceita(previsto);
}

function listarReceitas() {
  const lista = document.getElementById('listaReceitas');
  const filtro = document.getElementById('filtroReceitaPessoa').value;

  lista.innerHTML = '';

  const receitas = [...dadosApp.receitas]
    .filter(item => filtro === 'todas' || String(item.pessoa) === filtro)
    .sort((a, b) => (b.data || '').localeCompare(a.data || ''));

  if (receitas.length === 0) {
    const vazio = document.createElement('div');
    vazio.className = 'vazio lista-vazia';
    vazio.innerHTML = '<span>💰</span><p>Nenhuma receita cadastrada.</p><small>Adicione sua primeira entrada acima.</small>';
    lista.appendChild(vazio);
    return;
  }

  receitas.forEach(item => {
    const pessoa = dadosApp.pessoas[Number(item.pessoa)];
    const cartao = document.createElement('article');
    cartao.className = 'receita-item';

    const informacoes = document.createElement('div');
    informacoes.className = 'receita-info';

    const descricao = document.createElement('strong');
    descricao.textContent = item.descricao;

    const detalhe = document.createElement('small');
    const dataFormatada = item.data
      ? dataLocalReceita(item.data).toLocaleDateString('pt-BR')
      : 'Sem data';

    detalhe.textContent =
      `${pessoa ? pessoa.nome : 'Pessoa'} • ${item.categoria} • ${dataFormatada}`;

    const valor = document.createElement('strong');
    valor.className = 'receita-valor';
    valor.textContent = moedaReceita(item.valor);

    const status = document.createElement('span');
    status.className = item.status === 'recebido'
      ? 'receita-status recebido'
      : 'receita-status previsto';
    status.textContent = item.status === 'recebido'
      ? 'RECEBIDO'
      : 'PREVISTO';

    const topo = document.createElement('div');
    topo.className = 'receita-linha';
    topo.append(informacoes, valor);

    const rodape = document.createElement('div');
    rodape.className = 'receita-rodape';

    const apagar = document.createElement('button');
    apagar.className = 'botao-excluir-receita';
    apagar.type = 'button';
    apagar.textContent = 'Excluir';
    apagar.addEventListener('click', () => excluirReceita(item.id));

    rodape.append(status, apagar);
    cartao.append(topo, rodape);
    lista.appendChild(cartao);
  });
}

function excluirReceita(id) {
  if (!confirm('Deseja realmente excluir esta receita?')) return;

  dadosApp.receitas = dadosApp.receitas.filter(item => item.id !== id);

  if (Dados.salvar(dadosApp)) {
    atualizarResumoReceitas();
    listarReceitas();
    atualizarDashboard();
  }
}

function iniciarReceitas() {
  const formulario = document.getElementById('formReceita');
  const filtro = document.getElementById('filtroReceitaPessoa');

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();

    const descricao = document.getElementById('receitaDescricao').value.trim();
    const valor = Number(document.getElementById('receitaValor').value);
    const data = document.getElementById('receitaData').value;

    if (!descricao || !Number.isFinite(valor) || valor <= 0 || !data) {
      alert('Confira a descrição, o valor e a data da receita.');
      return;
    }

    const receita = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      pessoa: Number(document.getElementById('receitaPessoa').value),
      descricao,
      categoria: document.getElementById('receitaCategoria').value,
      valor,
      data,
      status: document.getElementById('receitaStatus').value,
      criadaEm: new Date().toISOString()
    };

    dadosApp.receitas.push(receita);

    if (!Dados.salvar(dadosApp)) {
      dadosApp.receitas.pop();
      return;
    }

    formulario.reset();
    document.getElementById('receitaPessoa').value =
      String(dadosApp.usuarioAtual || 0);
    document.getElementById('receitaData').value = dataHojeReceita();
    document.getElementById('receitaStatus').value = 'recebido';

    atualizarResumoReceitas();
    listarReceitas();
    atualizarDashboard();

    alert('Receita salva com sucesso!');
  });

  filtro.addEventListener('change', listarReceitas);
}
