function saldoProjeto(cofre) {
  if (!cofre) return 0;
  return obterSaldoCofre(cofre);
}

function cofreDoProjeto(projeto) {
  if (!projeto.cofreId) return null;

  return dadosApp.cofres.find(
    cofre => cofre.id === projeto.cofreId
  ) || null;
}

function prepararPessoasProjeto() {
  const select = document.getElementById('projetoDono');
  select.innerHTML = '';

  dadosApp.pessoas.forEach((pessoa, indice) => {
    const opcao = document.createElement('option');
    opcao.value = String(indice);
    opcao.textContent = pessoa.nome;
    select.appendChild(opcao);
  });
}

function atualizarTipoProjeto() {
  const tipo = document.getElementById('projetoTipo').value;

  document.getElementById('campoDonoProjeto').hidden =
    tipo !== 'individual';

  document.getElementById('projetoDono').required =
    tipo === 'individual';

  atualizarOpcoesCofreProjeto();
}

function atualizarOpcoesCofreProjeto() {
  const tipo = document.getElementById('projetoTipo').value;
  const dono = Number(document.getElementById('projetoDono').value);
  const select = document.getElementById('projetoCofre');
  const valorAtual = select.value;

  select.innerHTML = '';

  const opcaoVazia = document.createElement('option');
  opcaoVazia.value = '';
  opcaoVazia.textContent = 'Sem cofre vinculado';
  select.appendChild(opcaoVazia);

  const disponiveis = dadosApp.cofres.filter(cofre => {
    const vinculado = dadosApp.projetos.some(
      projeto => projeto.cofreId === cofre.id
    );

    if (vinculado) return false;

    if (tipo === 'conjunto') {
      return cofre.tipo === 'conjunto';
    }

    return cofre.tipo === 'individual' &&
      Number(cofre.dono) === dono;
  });

  disponiveis.forEach(cofre => {
    const opcao = document.createElement('option');
    opcao.value = cofre.id;
    opcao.textContent =
      `${cofre.nome} • ${moedaCofre(saldoProjeto(cofre))}`;
    select.appendChild(opcao);
  });

  if (disponiveis.some(cofre => cofre.id === valorAtual)) {
    select.value = valorAtual;
  }
}

function atualizarResumoProjetos() {
  let metas = 0;
  let guardado = 0;

  dadosApp.projetos.forEach(projeto => {
    metas += Math.round(Number(projeto.meta || 0) * 100);

    const cofre = cofreDoProjeto(projeto);
    if (cofre) {
      guardado += Math.round(saldoProjeto(cofre) * 100);
    }
  });

  document.getElementById('totalMetasProjetos').textContent =
    moedaCofre(metas / 100);

  document.getElementById('totalGuardadoProjetos').textContent =
    moedaCofre(guardado / 100);

  document.getElementById('totalFaltaProjetos').textContent =
    moedaCofre(Math.max(0, metas - guardado) / 100);
}

function listarProjetos() {
  const lista = document.getElementById('listaProjetos');
  const filtro = document.getElementById('filtroProjetos').value;

  lista.innerHTML = '';

  const projetos = [...dadosApp.projetos]
    .filter(projeto =>
      filtro === 'todos' || projeto.tipo === filtro
    )
    .sort((a, b) =>
      (b.criadoEm || '').localeCompare(a.criadoEm || '')
    );

  if (!projetos.length) {
    const vazio = document.createElement('div');
    vazio.className = 'vazio';
    vazio.innerHTML =
      '<span>🎯</span><p>Nenhum projeto cadastrado.</p><small>Cadastre um sonho para começar!</small>';
    lista.appendChild(vazio);
    return;
  }

  projetos.forEach(projeto => {
    const cofre = cofreDoProjeto(projeto);
    const meta = Number(projeto.meta || 0);
    const guardado = cofre ? saldoProjeto(cofre) : 0;
    const falta = Math.max(0, meta - guardado);
    const percentual = meta > 0
      ? Math.min(100, Math.max(0, guardado / meta * 100))
      : 0;

    const cartao = document.createElement('article');
    cartao.className = 'projeto-item';

    const topo = document.createElement('div');
    topo.className = 'projeto-topo';

    const info = document.createElement('div');
    info.className = 'projeto-info';

    const nome = document.createElement('strong');
    nome.textContent = projeto.nome;

    const tipo = document.createElement('small');
    tipo.textContent = projeto.tipo === 'conjunto'
      ? '🤝 Projeto do casal'
      : `👤 Individual • ${nomePessoaCofre(projeto.dono)}`;

    info.append(nome, tipo);

    const valorMeta = document.createElement('strong');
    valorMeta.className = 'projeto-meta';
    valorMeta.textContent = moedaCofre(meta);

    topo.append(info, valorMeta);

    const descricao = document.createElement('p');
    descricao.className = 'projeto-descricao';
    descricao.textContent =
      projeto.descricao || 'Um objetivo para realizar';

    const valores = document.createElement('div');
    valores.className = 'projeto-valores';

    const textoGuardado = document.createElement('span');
    textoGuardado.textContent = `Guardado: ${moedaCofre(guardado)}`;

    const textoFalta = document.createElement('span');
    textoFalta.textContent = `Falta: ${moedaCofre(falta)}`;

    valores.append(textoGuardado, textoFalta);

    const barra = document.createElement('div');
    barra.className = 'projeto-progresso-barra';

    const preenchimento = document.createElement('div');
    preenchimento.className = 'projeto-progresso-preenchimento';
    preenchimento.style.width = `${percentual}%`;

    barra.appendChild(preenchimento);

    const porcentagem = document.createElement('strong');
    porcentagem.className = 'projeto-percentual';
    porcentagem.textContent =
      `${percentual.toFixed(1).replace('.', ',')}% concluído`;

    const detalhes = document.createElement('div');
    detalhes.className = 'projeto-detalhes';

    const textoCofre = document.createElement('small');
    textoCofre.textContent = cofre
      ? `🐷 Cofre: ${cofre.nome}`
      : '🐷 Nenhum cofre vinculado';

    detalhes.appendChild(textoCofre);

    if (projeto.prazo) {
      const prazo = document.createElement('small');
      prazo.textContent =
        `📅 Prazo: ${dataFormatadaCofre(projeto.prazo)}`;
      detalhes.appendChild(prazo);
    }

    const acoes = document.createElement('div');
    acoes.className = 'projeto-acoes';

    if (cofre) {
      const verCofre = document.createElement('button');
      verCofre.type = 'button';
      verCofre.className = 'botao-ver-cofre-projeto';
      verCofre.textContent = 'Ver cofre';
      verCofre.addEventListener('click', () => navegar('cofres'));
      acoes.appendChild(verCofre);
    }

    const excluir = document.createElement('button');
    excluir.type = 'button';
    excluir.className = 'botao-excluir-projeto';
    excluir.textContent = 'Excluir';
    excluir.addEventListener('click', () => excluirProjeto(projeto.id));
    acoes.appendChild(excluir);

    cartao.append(
      topo,
      descricao,
      valores,
      barra,
      porcentagem,
      detalhes,
      acoes
    );

    lista.appendChild(cartao);
  });
}

function excluirProjeto(id) {
  const projeto = dadosApp.projetos.find(item => item.id === id);
  if (!projeto) return;

  if (!confirm(
    `Deseja excluir o projeto "${projeto.nome}"? O cofre e seu histórico serão preservados.`
  )) return;

  const anteriores = dadosApp.projetos;

  dadosApp.projetos = anteriores.filter(item => item.id !== id);

  if (!Dados.salvar(dadosApp)) {
    dadosApp.projetos = anteriores;
    return;
  }

  atualizarResumoProjetos();
  listarProjetos();
  atualizarOpcoesCofreProjeto();
}

function prepararTelaProjetos() {
  prepararPessoasProjeto();
  atualizarTipoProjeto();
  atualizarResumoProjetos();
  listarProjetos();
}

function iniciarProjetos() {
  const formulario = document.getElementById('formProjeto');

  document.getElementById('projetoTipo')
    .addEventListener('change', atualizarTipoProjeto);

  document.getElementById('projetoDono')
    .addEventListener('change', atualizarOpcoesCofreProjeto);

  document.getElementById('filtroProjetos')
    .addEventListener('change', listarProjetos);

  formulario.addEventListener('submit', evento => {
    evento.preventDefault();

    const nome = document.getElementById('projetoNome').value.trim();
    const tipo = document.getElementById('projetoTipo').value;
    const dono = Number(document.getElementById('projetoDono').value);
    const descricao =
      document.getElementById('projetoDescricao').value.trim();

    const metaCentavos = Math.round(
      Number(document.getElementById('projetoMeta').value) * 100
    );

    const prazo = document.getElementById('projetoPrazo').value;
    const cofreId = document.getElementById('projetoCofre').value;

    if (!nome || !Number.isFinite(metaCentavos) || metaCentavos <= 0) {
      alert('Informe um nome e um valor de meta válido.');
      return;
    }

    if (tipo === 'individual' && dono !== 0 && dono !== 1) {
      alert('Selecione a pessoa responsável pelo projeto.');
      return;
    }

    if (prazo && prazo < hojeCofre()) {
      alert('O prazo não pode ser uma data passada.');
      return;
    }

    if (cofreId) {
      const cofre = dadosApp.cofres.find(item => item.id === cofreId);

      const vinculado = dadosApp.projetos.some(
        projeto => projeto.cofreId === cofreId
      );

      if (!cofre || vinculado) {
        alert('Este cofre não está disponível para vinculação.');
        atualizarOpcoesCofreProjeto();
        return;
      }

      const compativel = tipo === 'conjunto'
        ? cofre.tipo === 'conjunto'
        : cofre.tipo === 'individual' &&
          Number(cofre.dono) === dono;

      if (!compativel) {
        alert('O tipo de cofre não corresponde ao tipo de projeto.');
        return;
      }
    }

    const projeto = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      nome,
      tipo,
      dono: tipo === 'individual' ? dono : null,
      descricao,
      meta: metaCentavos / 100,
      prazo,
      cofreId: cofreId || null,
      criadoEm: new Date().toISOString()
    };

    dadosApp.projetos.push(projeto);

    if (!Dados.salvar(dadosApp)) {
      dadosApp.projetos.pop();
      return;
    }

    formulario.reset();
    document.getElementById('projetoTipo').value = 'conjunto';

    atualizarTipoProjeto();
    atualizarResumoProjetos();
    listarProjetos();

    alert('Projeto criado com sucesso!');
  });
}
