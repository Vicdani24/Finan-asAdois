const Dados = {
  estruturaInicial() {
    return {
      configuracaoConcluida: false,
      usuarioAtual: 0,

      pessoas: [
        { nome: 'Pessoa 1', ocupacao: '' },
        { nome: 'Pessoa 2', ocupacao: '' }
      ],

      receitas: [],
      despesas: [],
      contasCasa: [],
      cofres: [],
      projetos: [],
      cartoes: [],
      dividas: [],
      filhos: []
    };
  },

  carregar() {
    const inicial = this.estruturaInicial();

    try {
      const salvo = JSON.parse(
        localStorage.getItem('financasADois')
      );

      if (!salvo || typeof salvo !== 'object') {
        return inicial;
      }

      return {
        ...inicial,
        ...salvo,

        pessoas: Array.isArray(salvo.pessoas) && salvo.pessoas.length >= 2
          ? salvo.pessoas
          : inicial.pessoas,

        receitas: Array.isArray(salvo.receitas)
          ? salvo.receitas : [],

        despesas: Array.isArray(salvo.despesas)
          ? salvo.despesas : [],

        contasCasa: Array.isArray(salvo.contasCasa)
          ? salvo.contasCasa : [],

        cofres: Array.isArray(salvo.cofres)
          ? salvo.cofres : [],

        projetos: Array.isArray(salvo.projetos)
          ? salvo.projetos : [],

        cartoes: Array.isArray(salvo.cartoes)
          ? salvo.cartoes : [],

        dividas: Array.isArray(salvo.dividas)
          ? salvo.dividas : [],

        filhos: Array.isArray(salvo.filhos)
          ? salvo.filhos : []
      };

    } catch (erro) {
      console.error('Erro ao carregar dados:', erro);
      return inicial;
    }
  },

  salvar(dados) {
    try {
      localStorage.setItem(
        'financasADois',
        JSON.stringify(dados)
      );

      return true;

    } catch (erro) {
      console.error('Erro ao salvar dados:', erro);

      alert('Não foi possível salvar os dados neste aparelho.');

      return false;
    }
  }
};

const dadosApp = Dados.carregar();
