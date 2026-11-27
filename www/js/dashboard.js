function atualizarDashboard() {
  const agora = new Date();

  const anoMes =
    `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`;

  const receitasMes = dadosApp.receitas.filter(item =>
    item.data &&
    item.data.slice(0, 7) === anoMes &&
    item.status === 'recebido'
  );

  const despesasMes = dadosApp.despesas.filter(item =>
    item.data &&
    item.data.slice(0, 7) === anoMes &&
    item.status === 'pago'
  );

  const receitas = receitasMes.reduce(
    (total, item) => total + Number(item.valor || 0), 0
  );

  const despesas = despesasMes.reduce(
    (total, item) => total + Number(item.valor || 0), 0
  );

  const moeda = valor => valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });

  document.getElementById('saldoTotal').textContent =
    moeda(receitas - despesas);

  document.getElementById('receitasTotal').textContent =
    moeda(receitas);

  document.getElementById('despesasTotal').textContent =
    moeda(despesas);

  document.getElementById('nomePessoa1').textContent =
    dadosApp.pessoas[0]?.nome || 'Pessoa 1';

  document.getElementById('nomePessoa2').textContent =
    dadosApp.pessoas[1]?.nome || 'Pessoa 2';

  document.getElementById('mesAtual').textContent =
    agora.toLocaleDateString('pt-BR', {
      month: 'long',
      year: 'numeric'
    });
}
