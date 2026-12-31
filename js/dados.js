/*
 * Dados SINTÉTICOS do Festival Conecta InovaPro. Turmas e matrículas são inventadas
 * e geradas no próprio navegador, com semente fixa. Nenhuma matrícula real é lida.
 * Unidades, municípios, segmentos, tipos e cursos da frente Educação profissional são
 * os mesmos do PRISMA, o outro aplicativo da InovaPro.
 */
(function () {
  'use strict';

  function sorteador(semente) {
    return function () {
      semente = (semente + 0x6D2B79F5) | 0;
      var t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var r = sorteador(20270315);
  function entre(a, b) { return a + Math.floor(r() * (b - a + 1)); }
  function um(l) { return l[Math.floor(r() * l.length)]; }
  function pesado(pares) {
    var total = pares.reduce(function (s, p) { return s + p[1]; }, 0), x = r() * total;
    for (var i = 0; i < pares.length; i++) { x -= pares[i][1]; if (x < 0) return pares[i][0]; }
    return pares[pares.length - 1][0];
  }

  /* ---------- Unidades nos 34 municípios-sede da rede InovaPro no PRISMA ---------- */
  // Município | população (define o porte da unidade).
  var unidades = [
    'Belo Horizonte|2415451', 'Uberlândia|768339', 'Contagem|652973', 'Juiz de Fora|569588',
    'Montes Claros|440700', 'Betim|433902', 'Uberaba|359275', 'Governador Valadares|266478',
    'Divinópolis|244769', 'Ipatinga|234930', 'Poços de Caldas|173100', 'Patos de Minas|170404',
    'Pouso Alegre|163439', 'Varginha|144503', 'Teófilo Otoni|143115', 'Conselheiro Lafaiete|139858',
    'Barbacena|129757', 'Araguari|123959', 'Araxá|119834', 'Passos|117349', 'Nova Serrana|116570',
    'Lavras|111437', 'Coronel Fabriciano|108857', 'Muriaé|108716', 'Ubá|107613', 'Ituiutaba|107133',
    'Itaúna|104002', 'Paracatu|99578', 'Itajubá|97065', 'São João del Rei|94852',
    'Patrocínio|94834', 'Caratinga|91082', 'Janaúba|73814', 'Januária|67157'
  ].map(function (item) {
    var p = item.split('|');
    return { nome: 'InovaPro ' + p[0], cidade: p[0], porte: Math.sqrt(Number(p[1]) / 95000) };
  });

  /* ---------- Cursos ---------- */
  var EXTENSAO = 'Ação de extensão', PROFISSIONAL = 'Educação profissional';
  // Ação de extensão — P palestra, O oficina, M minicurso, C curso rápido, seguidos da carga horária.
  // O asterisco marca atividades práticas, com equipamento ou material: sempre presenciais.
  var CATALOGO_EXTENSAO = {
    'Tecnologia da Informação': ['Introdução à Lógica de Programação|C12', 'Análise de Dados com Planilhas|C16', 'Introdução a SQL|C12', 'Desenvolvimento Web para Iniciantes|C20', 'Manutenção de Computadores|C16*', 'Redes para Iniciantes|M8', 'Inteligência Artificial no Trabalho|P2', 'Segurança Digital|P2'],
    'Gestão': ['Rotinas Administrativas na Prática|C20', 'Folha de Pagamento para Iniciantes|C12', 'Educação Financeira|O4', 'Oratória|O3', 'Liderança de Equipes|P2', 'Empreendedorismo na Prática|P2'],
    'Comércio': ['Atendimento ao Cliente|M8', 'Técnicas de Vendas|M6', 'Marketing de Conteúdo|P2'],
    'Saúde': ['Noções de Primeiros Socorros|M8*', 'Cuidados Básicos com a Pessoa Idosa|C20*', 'Recepção em Serviços de Saúde|C12', 'Boas Práticas em Farmácia|M6', 'Saúde e Bem-Estar no Trabalho|P2'],
    'Beleza': ['Design de Sobrancelhas|O4*', 'Maquiagem para o Dia a Dia|C12*', 'Corte e Escova|C16*', 'Esmaltação e Cuidados com as Unhas|C16*', 'Cuidados com a Pele|O3*'],
    'Gastronomia': ['Cozinha Regional|O4*', 'Métodos de Preparo de Café|M6*', 'Boas Práticas de Manipulação|M6'],
    'Produção de Alimentos': ['Panificação Artesanal|O4*', 'Confeitaria Básica|M8*'],
    'Design': ['Fotografia com Celular|O4', 'Design para Redes Sociais|M8', 'Produção de Vídeos Curtos|O4'],
    'Turismo': ['Organização de Eventos|M8', 'Guiamento Local|M6'],
    'Hospedagem': ['Recepção em Hotelaria|C12', 'Carreiras em Hotelaria|P2'],
    'Moda': ['Costura Básica|C16*', 'Customização de Roupas|O4*', 'Estilo e Imagem Pessoal|P2']
  };
  // Educação profissional — catálogo do PRISMA (mesmos nomes, segmentos e tipos): H habilitação técnica,
  // Q qualificação, A aprendizagem, F aperfeiçoamento, E especialização técnica, seguidos da carga horária.
  var CATALOGO_PROFISSIONAL = {
    'Gestão': ['Técnico em Administração|H1000', 'Técnico em Contabilidade|H800', 'Técnico em Recursos Humanos|H800', 'Técnico em Logística|H800',
      'Assistente Administrativo|Q160', 'Assistente Financeiro|Q160', 'Assistente de Recursos Humanos|Q160', 'Assistente de Logística|Q160',
      'Aprendizagem Profissional de Qualificação em Serviços Administrativos|A480', 'Aprendizagem Profissional Técnica em Logística|A800',
      'Diversidade e Inclusão no Trabalho|Q160', 'Gestão de Resíduos e Reciclagem|Q160', 'Empreendedorismo e Inovação|Q160', 'Inteligência Artificial na Análise de Crédito|Q160',
      'Rotinas de Departamento Pessoal|F40', 'Gestão Financeira|F40', 'Práticas Contábeis|F40', 'Custos e Formação de Preços|F30'],
    'Comércio': ['Vendedor|Q160', 'Operador de Caixa|Q160', 'Inteligência Artificial no Varejo|Q160', 'Inovação em Canais de Venda|Q160', 'Libras para Iniciantes|Q160', 'Estoquista|Q160', 'Promotor de Vendas|Q160',
      'Aprendizagem Profissional de Qualificação em Serviços de Vendas|A480', 'Aprendizagem Profissional de Qualificação em Operações de Varejo|A480',
      'Loja Virtual e Comércio Eletrônico|F30', 'Técnicas de Negociação em Vendas|F20', 'Marketing Digital na Prática|F30'],
    'Saúde': ['Técnico em Enfermagem|H1200*', 'Técnico em Farmácia|H1200*', 'Técnico em Nutrição e Dietética|H1200*', 'Técnico em Estética|H1200*',
      'Cuidador de Idoso|Q160*', 'Atendente de Farmácia|Q240*', 'Agente Comunitário de Saúde|Q240',
      'Primeiros Socorros|F20*', 'Cuidados com Feridas e Curativos|F30*', 'Administração Segura de Medicamentos|F20*',
      'Especialização Técnica em Enfermagem do Trabalho|E320*', 'Especialização Técnica de Enfermagem em Urgência e Emergência|E320*'],
    'Beleza': ['Cabeleireiro|Q240*', 'Barbeiro|Q200*', 'Manicure e Pedicure|Q160*', 'Maquiador|Q160*', 'Depilador|Q160*',
      'Visagismo e Imagem Pessoal|F30', 'Maquiagem Avançada|F30*', 'Cuidados e Tratamentos Capilares|F40*'],
    'Tecnologia da Informação': ['Técnico em Desenvolvimento de Sistemas|H1200', 'Técnico em Redes de Computadores|H1000', 'Técnico em Informática|H1200',
      'Programador Web|Q200', 'Introdução ao Aprendizado de Máquina|Q160', 'Administrador de Redes|Q200', 'Operador de Computador|Q160', 'Aprendizagem Profissional Técnica em Informática|A800',
      'Painéis e Análise de Dados|F40', 'Desenvolvimento de Aplicações Web|F60', 'Introdução à Segurança Digital|F40', 'Lógica de Programação|F40'],
    'Gastronomia': ['Cozinheiro|Q240*', 'Garçom|Q160*', 'Barista|Q160*', 'Bartender|Q160*', 'Pizzaiolo|Q160*',
      'Higiene e Segurança dos Alimentos|F20', 'Cozinha Regional Mineira|F30*', 'Introdução ao Serviço de Vinhos|F40', 'Planejamento e Custo de Cardápios|F20'],
    'Turismo': ['Condutor de Atrativos Naturais|Q200', 'Condutor de Turismo de Aventura|Q200', 'Criação de Roteiros de Viagem|F30', 'Turismo Receptivo|F20', 'Agenciamento de Viagens|F30', 'Ecoturismo e Turismo Cultural|F30'],
    'Hospedagem': ['Camareira(o) de Hotel|Q160*', 'Recepcionista de Hotel|Q160*', 'Governança em Hotelaria|F30', 'Administração Hoteleira|F40'],
    'Produção de Alimentos': ['Confeiteiro|Q240*', 'Produção de Pães Artesanais|F20*', 'Chocolataria Artesanal|F20*', 'Bolos e Tortas para Iniciantes|F20*', 'Técnicas de Pizzaria|F20*', 'Massas Frescas Artesanais|F20*'],
    'Moda': ['Técnico em Produção de Moda|H800*', 'Costureiro|Q200*', 'Modelista|Q200*', 'Moda, Inovação e Tendências|Q160',
      'Costura de Malhas|F40*', 'Modelagem Digital de Vestuário|F40', 'Consultoria de Imagem|F30'],
    'Design': ['Web Designer|Q200', 'Vitrinista|Q160', 'Comunicação Digital para Marcas|F30']
  };
  var TIPO = { P: 'Palestra', O: 'Oficina', M: 'Minicurso', C: 'Curso rápido',
    H: 'Habilitação Técnica de Nível Médio', Q: 'Qualificação Profissional', A: 'Aprendizagem', F: 'Aperfeiçoamento', E: 'Especialização Técnica' };
  var PESO = { 'Tecnologia da Informação': 24, 'Gestão': 20, 'Beleza': 18, 'Saúde': 17, 'Gastronomia': 12, 'Produção de Alimentos': 9, 'Comércio': 8, 'Moda': 5, 'Design': 5, 'Turismo': 4, 'Hospedagem': 3 };
  function lerCatalogo(catalogo, frente) {
    var lista = [];
    Object.keys(catalogo).forEach(function (seg) {
      catalogo[seg].forEach(function (item) {
        var p = item.split('|');
        lista.push({ nome: p[0], segmento: seg, frente: frente, tipo: TIPO[p[1][0]], horas: parseInt(p[1].slice(1), 10), pratica: p[1].slice(-1) === '*',
          apelo: PESO[seg] / catalogo[seg].length * (1.5 + r() * r() * 11) });
      });
    });
    return lista;
  }
  var extensao = lerCatalogo(CATALOGO_EXTENSAO, EXTENSAO), profissional = lerCatalogo(CATALOGO_PROFISSIONAL, PROFISSIONAL);

  /* ---------- Turmas do evento (5 dias; hoje é o 4º) ---------- */
  var DIA = 864e5;
  var hoje = new Date(); hoje.setHours(0, 0, 0, 0);
  function diaISO(n) {
    var d = new Date(hoje.getTime() + (n - 3) * DIA + 36e5 * 3);
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  var dias = [0, 1, 2, 3, 4].map(diaISO);
  // Cursos profissionais: a matrícula acontece no festival e a turma começa numa segunda-feira depois dele, em até 3 meses.
  var segunda = 5;
  while (new Date(diaISO(segunda) + 'T12:00').getDay() !== 1) segunda++;
  // Por tipo: peso na oferta, semanas de espera até o início (mínimo e máximo), aulas por semana (em horas) e opções de vagas.
  var REGRAS = {
    'Aperfeiçoamento': { peso: 44, espera: [0, 8], semana: 12, vagas: [20, 25, 30] },
    'Qualificação Profissional': { peso: 28, espera: [0, 12], semana: 16, vagas: [20, 25, 30] },
    'Habilitação Técnica de Nível Médio': { peso: 17, espera: [1, 12], semana: 16, vagas: [30, 35, 40] },
    'Aprendizagem': { peso: 8, espera: [1, 12], semana: 12, vagas: [25, 30] },
    'Especialização Técnica': { peso: 3, espera: [2, 12], semana: 12, vagas: [20, 25] }
  };
  var paresExtensao = extensao.map(function (c) { return [c, c.apelo]; }), paresTipo = [], paresDoTipo = {};
  Object.keys(REGRAS).forEach(function (t) {
    paresTipo.push([t, REGRAS[t].peso]);
    paresDoTipo[t] = profissional.filter(function (c) { return c.tipo === t; }).map(function (c) { return [c, c.apelo]; });
  });
  // Tipo de contrato: com quem a InovaPro contrata a vaga.
  function contratoDe(c) {
    if (c.tipo === 'Aprendizagem') return 'Empresa contratante'; // a cota de aprendizes é sempre da empresa
    if (c.frente === PROFISSIONAL) return pesado([['Aluno pagante', 64], ['Aluno com desconto do festival', 17], ['Bolsa InovaPro', 11], ['Empresa contratante', 8]]);
    return pesado([['Aluno pagante', 62], ['Gratuito aberto', 25], ['Empresa contratante', 13]]);
  }
  var turmas = [], seq = 1, jaExiste = {};
  // Filas que garantem ao menos uma turma de cada curso do catálogo.
  function embaralhar(l) { return l.map(function (c) { return [r(), c]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (p) { return p[1]; }); }
  var filaExtensao = embaralhar(extensao), filaProfissional = embaralhar(profissional);
  unidades.forEach(function (u) {
    var n = Math.round(u.porte * entre(9, 12));
    for (var i = 0; i < n; i++) {
      var prof = r() < 0.62, fila = prof ? filaProfissional : filaExtensao;
      var c = fila.length && r() < 0.4 ? fila.pop() : pesado(prof ? paresDoTipo[pesado(paresTipo)] : paresExtensao);
      var inicio, termino, vagas, turno;
      if (prof) {
        var regra = REGRAS[c.tipo], semanas = Math.ceil(c.horas / regra.semana);
        inicio = segunda + 7 * entre(regra.espera[0], regra.espera[1]);
        termino = inicio + 7 * semanas - 3; // sexta-feira da última semana
        vagas = um(regra.vagas);
        turno = c.tipo === 'Aprendizagem' ? um(['Manhã', 'Tarde']) : pesado([['Noite', 44], ['Manhã', 29], ['Tarde', 27]]);
      } else {
        var duracao = Math.ceil(c.horas / 4); // encontros de até 4 h por dia
        // A maior parte das turmas começa da metade para o fim da semana.
        inicio = pesado([[0, 1], [1, 2], [2, 4], [3, 7], [4, 8]].slice(0, 6 - duracao));
        termino = inicio + duracao - 1;
        vagas = c.tipo === 'Palestra' ? um([40, 60, 80]) : um([16, 20, 25, 30]);
        turno = pesado([['Noite', 44], ['Manhã', 29], ['Tarde', 27]]);
      }
      var modalidade = c.pratica ? 'Presencial' : pesado([['Presencial', 76], ['On-line ao vivo', 16], ['Híbrido', 8]]);
      var chave = [u.nome, c.nome, turno, inicio].join('|');
      if (jaExiste[chave]) continue;
      jaExiste[chave] = 1;
      turmas.push({
        codigo: 'FC-' + ('000' + seq++).slice(-4), unidade: u.nome, cidade: u.cidade,
        curso: c.nome, segmento: c.segmento, tipo: c.tipo, horas: c.horas, frente: c.frente, contrato: contratoDe(c),
        turno: turno, modalidade: modalidade, inicio: diaISO(inicio), termino: diaISO(termino),
        vagas: vagas, matriculas: 0, apelo: c.apelo
      });
    }
  });

  // Belo Horizonte tem três unidades, que repartem as turmas da cidade. O sorteio é à parte para não alterar os demais dados.
  var sorteioBH = sorteador(3106200);
  var unidadesBH = [['Central', 0.42], ['Sul', 0.74], ['Leste', 1]].map(function (p) { return { nome: 'InovaPro Belo Horizonte ' + p[0], cidade: 'Belo Horizonte', ate: p[1] }; });
  turmas.forEach(function (t) {
    if (t.cidade !== 'Belo Horizonte') return;
    var x = sorteioBH();
    t.unidade = unidadesBH.find(function (u) { return x < u.ate; }).nome;
  });
  unidades = unidadesBH.concat(unidades.filter(function (u) { return u.cidade !== 'Belo Horizonte'; }));

  /* ---------- Matrículas já registradas até o momento ---------- */
  // Distribuição por hora do dia: picos no almoço e à noite.
  var CURVA = [1, 0.5, 0.3, 0.2, 0.2, 0.5, 1.5, 3, 5, 7, 8, 9, 10, 8, 7, 7, 8, 9, 11, 12, 10, 7, 4, 2];
  var agora = new Date();
  var corte = agora.getHours() + agora.getMinutes() / 60; // hoje só tem matrículas até o horário atual
  var paresHora = CURVA.map(function (p, h) { return [h, p * Math.max(0, Math.min(1, corte - h))]; }).filter(function (p) { return p[1] > 0; });
  var porTurma = {}, linhas = [], horasHoje = [];
  var matriculas = []; // uma entrada por matrícula: [turma, dia]; a posição define o idmatricula
  for (var h = 0; h < 24; h++) horasHoje.push({});
  function registrar(t, dia, qtd, hora) {
    var k = t + '|' + dia, l = porTurma[k];
    if (!l) { l = porTurma[k] = { turma: t, dia: dia, qtd: 0 }; linhas.push(l); }
    l.qtd += qtd; turmas[t].matriculas += qtd;
    for (var q = 0; q < qtd; q++) matriculas.push([t, dia]);
    if (dia === dias[3]) horasHoje[hora][t] = (horasHoje[hora][t] || 0) + qtd;
  }
  var parteHoje = CURVA.reduce(function (s, p, i) { return s + (i + 1 <= corte ? p : i < corte ? p * (corte - i) : 0); }, 0) /
    CURVA.reduce(function (s, p) { return s + p; }, 0);
  var PESO_DIA = [1, 1.6, 2.6, 4]; // a procura cresce ao longo do evento
  turmas.forEach(function (t, i) {
    var inicio = dias.indexOf(t.inicio);
    if (inicio < 0) inicio = 5; // começa depois do festival
    // Turmas já iniciadas fecharam as inscrições; as futuras ainda estão enchendo.
    var meta = inicio < 3 ? 0.55 + r() * 0.45 : inicio === 3 ? 0.55 + r() * 0.4 : 0.3 + r() * 0.45;
    var abertos = [0, 1, 2, 3].slice(0, Math.min(inicio, 3) + 1).map(function (n) { return [n, PESO_DIA[n]]; });
    for (var v = Math.round(t.vagas * meta); v > 0; v--) {
      var n = pesado(abertos);
      if (n < 3) registrar(i, dias[n], 1, 0);
      else if (r() < parteHoje) registrar(i, dias[3], 1, pesado(paresHora));
    }
  });

  // Numera em ordem de chegada: por dia e, dentro do dia, sem agrupar por turma.
  matriculas = matriculas.map(function (m) { return [m, r()]; }).sort(function (a, b) {
    return a[0][1] < b[0][1] ? -1 : a[0][1] > b[0][1] ? 1 : a[1] - b[1];
  }).map(function (p) { return p[0]; });

  var MAPA = window.MAPA_MG;
  var municipios = MAPA.municipios.map(function (m) { return { nome: m[1], d: m[2] }; });

  window.FESTIVAL = {
    nome: 'Festival Conecta InovaPro', estado: 'Minas Gerais', largura: MAPA.largura, altura: MAPA.altura,
    dias: dias, hoje: dias[3], municipios: municipios, unidades: unidades, turmas: turmas,
    linhas: linhas, matriculas: matriculas, horasHoje: horasHoje, registrar: registrar
  };
})();
