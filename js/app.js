(function () {
  'use strict';
  var F = window.FESTIVAL, T = F.turmas;
  var $ = function (id) { return document.getElementById(id); };
  var num = function (v) { return Math.round(v).toLocaleString('pt-BR'); };
  var pct = function (v) { return Math.round(v * 100) + '%'; };
  var dataBR = function (iso) { return iso.slice(8) + '/' + iso.slice(5, 7); };
  var dataLonga = function (iso) { return dataBR(iso) + '/' + iso.slice(0, 4); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); };

  // Filtros, todos com seleção múltipla (vazio = todos).
  var FILTROS = [
    ['dia', 'Data da matrícula'], ['inicio', 'Data de início da turma'], ['unidade', 'Unidade'], ['codigo', 'Código da turma'],
    ['frente', 'Frente'], ['segmento', 'Segmento'], ['tipo', 'Tipo de curso'], ['curso', 'Curso'],
    ['contrato', 'Tipo de contrato'], ['cidade', 'Cidade'], ['turno', 'Turno'], ['modalidade', 'Modalidade']
  ];
  var TIPOS = ['Palestra', 'Oficina', 'Minicurso', 'Curso rápido',
    'Habilitação Técnica de Nível Médio', 'Qualificação Profissional', 'Aprendizagem', 'Aperfeiçoamento', 'Especialização Técnica'];
  var CURTOS = { 'Habilitação Técnica de Nível Médio': 'Habilitação Técnica', 'Qualificação Profissional': 'Qualificação', 'Especialização Técnica': 'Especialização' };
  var CORES = ['#7b2a92', '#1b9e77', '#d2741c', '#2f7fd1', '#b83264', '#8a6d1a', '#56657a', '#12808f', '#c7473a'];
  var sel = {}; FILTROS.forEach(function (f) { sel[f[0]] = new Set(); });
  var aba = 'geral', pagina = 0, ordem = { col: 0, asc: false }, chegadas = [], timer = null, atualizadoEm = new Date(), POR_PAGINA = 25;

  function passaTurma(t, menos) {
    return FILTROS.every(function (f) {
      var k = f[0];
      return k === 'dia' || k === menos || !sel[k].size || sel[k].has(t[k]);
    });
  }
  function filtrar() {
    var ok = T.map(function (t) { return passaTurma(t); });
    return {
      ok: ok,
      linhas: F.linhas.filter(function (l) { return ok[l.turma] && (!sel.dia.size || sel.dia.has(l.dia)); })
    };
  }
  function somar(linhas, chave) {
    var m = new Map();
    linhas.forEach(function (l) { var k = chave(T[l.turma], l); m.set(k, (m.get(k) || 0) + l.qtd); });
    return Array.from(m).sort(function (a, b) { return b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), 'pt'); });
  }

  /* ---------- Filtros ---------- */
  function rotulo(k, v) { return k === 'dia' || k === 'inicio' ? dataLonga(v) : v; }
  function montarFiltros() {
    $('filtros').innerHTML = FILTROS.map(function (f) {
      var k = f[0];
      var valores = k === 'dia' ? F.dias.slice(0, 4) : Array.from(new Set(T.map(function (t) { return t[k]; }))).sort(function (a, b) { return a.localeCompare(b, 'pt'); });
      return '<details class="filtro" data-k="' + k + '"><summary><span>' + f[1] + '</span><em></em></summary>' +
        (valores.length > 8 ? '<input type="search" placeholder="Procurar…" aria-label="Procurar em ' + f[1] + '">' : '') +
        '<div class="opcoes">' + valores.map(function (v) {
          return '<label><input type="checkbox" value="' + esc(v) + '"> ' + esc(rotulo(k, v)) + '</label>';
        }).join('') + '</div></details>';
    }).join('');
  }
  // Com uma frente escolhida, os demais filtros só oferecem valores que existem nela.
  function valoresDaFrente(k) {
    return new Set(T.filter(function (t) { return sel.frente.has(t.frente); }).map(function (t) { return t[k]; }));
  }
  function restringirAFrente() {
    FILTROS.forEach(function (f) {
      var k = f[0], livre = k === 'dia' || k === 'frente' || !sel.frente.size, validos = livre ? null : valoresDaFrente(k);
      if (validos) sel[k].forEach(function (v) { if (!validos.has(v)) sel[k].delete(v); });
      $('filtros').querySelectorAll('[data-k="' + k + '"] .opcoes label').forEach(function (l) {
        l.classList.toggle('fora', !!validos && !validos.has(l.querySelector('input').value));
      });
    });
  }
  function refletirFiltros() {
    var chips = [];
    restringirAFrente();
    FILTROS.forEach(function (f) {
      var k = f[0], d = $('filtros').querySelector('[data-k="' + k + '"]');
      d.querySelector('em').textContent = sel[k].size || '';
      d.querySelectorAll('input[type=checkbox]').forEach(function (c) { c.checked = sel[k].has(c.value); });
      sel[k].forEach(function (v) {
        chips.push('<button type="button" data-k="' + k + '" data-v="' + esc(v) + '"><span>' + f[1] + ':</span> ' + esc(rotulo(k, v)) + ' ✕</button>');
      });
    });
    $('chips').innerHTML = chips.join('');
    $('limpar').hidden = !chips.length;
  }
  function alternar(k, v) {
    if (sel[k].has(v)) sel[k].delete(v); else sel[k].add(v);
    mudouFiltro();
  }
  function mudouFiltro() { pagina = 0; refletirFiltros(); desenhar(); }

  /* ---------- Gráficos ---------- */
  function vazio() { return '<p class="vazio">Nenhuma matrícula para os filtros escolhidos.</p>'; }

  function barras(alvo, dados, op) {
    op = op || {};
    var max = dados.reduce(function (a, d) { return Math.max(a, d[1]); }, 0);
    $(alvo).innerHTML = !max ? vazio() : '<div class="barras">' + dados.map(function (d) {
      var marcado = op.filtro && sel[op.filtro].has(d[0]);
      return '<button type="button" class="barra' + (marcado ? ' on' : '') + '"' +
        (op.filtro ? ' data-k="' + op.filtro + '" data-v="' + esc(d[0]) + '"' : '') +
        ' data-dica="' + esc(op.dica ? op.dica(d) : d[0] + '|' + num(d[1]) + ' matrículas') + '">' +
        '<span class="barra__n">' + esc(d[0]) + '</span>' +
        '<span class="barra__t"><i style="width:' + (d[1] / max * 100).toFixed(1) + '%;' + (op.cor ? 'background:' + op.cor(d) : '') + '"></i></span>' +
        '<b>' + num(d[1]) + '</b>' + (op.extra ? '<small>' + op.extra(d) + '</small>' : '') + '</button>';
    }).join('') + '</div>';
  }

  function escalaY(max) {
    var passo = Math.pow(10, Math.floor(Math.log10(max || 1)));
    if (max / passo < 2) passo /= 4; else if (max / passo < 5) passo /= 2;
    passo = Math.max(1, passo);
    var topo = Math.ceil((max || 1) / passo) * passo, marcas = [];
    for (var v = 0; v <= topo + 1e-6; v += passo) marcas.push(v);
    return { topo: topo, marcas: marcas };
  }

  // Colunas em SVG; a largura acompanha a do contêiner para o texto não distorcer.
  function colunas(alvo, itens, alturaPx) {
    var el = $(alvo), L = Math.max(320, el.clientWidth || 700), A = alturaPx, m = { e: 40, d: 6, t: 18, b: 22 };
    var y = escalaY(Math.max.apply(null, itens.map(function (i) { return i.v || 0; }).concat(1)));
    var passo = (L - m.e - m.d) / itens.length, larg = Math.min(56, passo - 2);
    var py = function (v) { return m.t + (A - m.t - m.b) * (1 - v / y.topo); };
    var s = '<svg width="' + L + '" height="' + A + '" role="img">';
    y.marcas.forEach(function (v) {
      s += '<line class="grade" x1="' + m.e + '" x2="' + (L - m.d) + '" y1="' + py(v) + '" y2="' + py(v) + '"/>' +
        '<text class="eixo" text-anchor="end" x="' + (m.e - 6) + '" y="' + (py(v) + 4) + '">' + num(v) + '</text>';
    });
    itens.forEach(function (it, i) {
      var cx = m.e + passo * i + passo / 2, x = cx - larg / 2, topo = py(it.v || 0), alt = py(0) - topo, r = Math.min(4, larg / 2, alt);
      if (alt > 0) s += '<path class="col' + (it.parcial ? ' col--parcial' : '') + '" d="M' + x + ' ' + py(0) + 'v' + -(alt - r) + 'q0 ' + -r + ' ' + r + ' ' + -r +
        'h' + (larg - 2 * r) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (alt - r) + 'z"/>';
      if (it.valor && it.v != null) s += '<text class="valor" text-anchor="middle" x="' + cx + '" y="' + (topo - 5) + '">' + num(it.v) + '</text>';
      if (i % (passo < 34 ? 3 : 1) === 0) s += '<text class="eixo" text-anchor="middle" x="' + cx + '" y="' + (A - 6) + '">' + it.r + '</text>';
      s += '<rect class="alvo" x="' + (m.e + passo * i) + '" y="' + m.t + '" width="' + passo + '" height="' + (A - m.t - m.b) + '"' +
        (it.dia ? ' data-k="dia" data-v="' + it.dia + '"' : '') + ' data-dica="' + esc(it.dica) + '"/>';
    });
    el.innerHTML = s + '</svg>';
  }

  function geral(f) {
    var porDia = new Map(somar(f.linhas, function (t, l) { return l.dia; }));
    colunas('g-dia', F.dias.map(function (d, i) {
      var futuro = i > 3, v = futuro ? null : porDia.get(d) || 0;
      var nome = i === 3 ? 'Hoje' : dataBR(d);
      return { r: nome, v: v, valor: true, parcial: i === 3, dia: futuro ? '' : d,
        dica: dataLonga(d) + (futuro ? '|Ainda não começou' : '|' + num(v) + ' matrículas' + (i === 3 ? ' até agora' : '')) };
    }), 230);

    var horaAtual = new Date().getHours(), usaHoje = !sel.dia.size || sel.dia.has(F.hoje);
    colunas('g-hora', F.horasHoje.map(function (porTurma, h) {
      var v = 0;
      if (usaHoje) Object.keys(porTurma).forEach(function (t) { if (f.ok[t]) v += porTurma[t]; });
      return { r: h + 'h', v: v, parcial: h === horaAtual, dica: 'Hoje, ' + h + 'h|' + num(v) + ' matrículas' };
    }), 170);

    barras('g-frente', somar(f.linhas, function (t) { return t.frente; }), { filtro: 'frente' });
    barras('g-turno', somar(f.linhas, function (t) { return t.turno; }), { filtro: 'turno' });
    barras('g-modalidade', somar(f.linhas, function (t) { return t.modalidade; }), { filtro: 'modalidade' });
    barras('g-segmento', somar(f.linhas, function (t) { return t.segmento; }), { filtro: 'segmento' });
    barras('g-tipo', somar(f.linhas, function (t) { return t.tipo; }), { filtro: 'tipo' });
    barras('g-contrato', somar(f.linhas, function (t) { return t.contrato; }), { filtro: 'contrato' });

    var itens = chegadas.filter(function (c) { return f.ok[c.turma]; }).slice(0, 6);
    $('feed').innerHTML = itens.length ? itens.map(function (c) {
      var t = T[c.turma];
      return '<li' + (c.nova ? ' class="nova"' : '') + '><b>+' + c.qtd + '</b><div><span>' + esc(t.curso) + '</span><small>' + esc(t.unidade) + ' · ' + t.codigo + '</small></div><time>' + c.hora + '</time></li>';
    }).join('') : '<li class="vazio">Aguardando novas matrículas…</li>';
  }

  function unidades(f) {
    var vagas = {}, ocup = {};
    T.forEach(function (t, i) {
      if (!f.ok[i]) return;
      vagas[t.unidade] = (vagas[t.unidade] || 0) + t.vagas;
      ocup[t.unidade] = (ocup[t.unidade] || 0) + t.matriculas;
    });
    var oc = function (d) { return pct(ocup[d[0]] / vagas[d[0]]); };
    barras('g-unidade', somar(f.linhas, function (t) { return t.unidade; }), {
      filtro: 'unidade', extra: oc,
      dica: function (d) { return d[0] + '|' + num(d[1]) + ' matrículas · ' + oc(d) + ' das ' + num(vagas[d[0]]) + ' vagas ocupadas'; }
    });
    var tipoDe = {}; T.forEach(function (t) { tipoDe[t.curso] = t.tipo; });
    var top = somar(f.linhas, function (t) { return t.curso; }).slice(0, 20), noTop = new Set(top.map(function (d) { return tipoDe[d[0]]; }));
    // Até 5 legendas, uma linha; a partir de 6, duas linhas com a mesma quantidade (a primeira leva uma a mais se for ímpar).
    $('leg-tipo').style.setProperty('--colunas', noTop.size > 5 ? Math.ceil(noTop.size / 2) : noTop.size || 1);
    $('leg-tipo').innerHTML = TIPOS.map(function (t, i) { return noTop.has(t) ? '<span title="' + t + '"><i style="background:' + CORES[i] + '"></i>' + (CURTOS[t] || t) + '</span>' : ''; }).join('');
    barras('g-curso', top, {
      filtro: 'curso', cor: function (d) { return CORES[TIPOS.indexOf(tipoDe[d[0]])]; },
      dica: function (d) { return d[0] + '|' + tipoDe[d[0]] + ' · ' + num(d[1]) + ' matrículas'; }
    });
  }

  var RAMPA = ['#e8d5ee', '#cfa6dc', '#b274c6', '#8e45a6', '#5f1573'];
  function mapa(f) {
    var el = $('g-mapa');
    if (!el.firstChild) {
      el.innerHTML = '<svg viewBox="0 0 ' + F.largura + ' ' + F.altura + '" class="mapa" role="img" aria-label="Mapa de matrículas por município">' +
        F.municipios.map(function (m) { return '<path d="' + m.d + '" data-k="cidade"/>'; }).join('') + '</svg>';
    }
    var tot = new Map(somar(f.linhas, function (t) { return t.cidade; }));
    var max = 0; tot.forEach(function (v) { max = Math.max(max, v); });
    // Raiz quadrada: a capital concentra o volume e apagaria as demais numa escala linear.
    var faixa = function (v) { return Math.min(4, Math.floor(Math.sqrt(v / max) * 5)); };
    var comUnidade = new Set(F.unidades.map(function (u) { return u.cidade; }));
    el.querySelectorAll('path').forEach(function (p, i) {
      var nome = F.municipios[i].nome, v = tot.get(nome) || 0;
      p.style.fill = v ? RAMPA[faixa(v)] : '';
      p.classList.toggle('on', sel.cidade.has(nome));
      if (comUnidade.has(nome)) p.dataset.v = nome; else delete p.dataset.v;
      p.dataset.dica = nome + '|' + (v ? num(v) + ' matrículas' : comUnidade.has(nome) ? 'Sem matrículas no filtro' : 'Sem unidade participante');
    });
    var escala = '<span><i class="zero"></i>sem matrículas</span>';
    if (max) RAMPA.forEach(function (c, i) {
      var de = Math.max(1, Math.ceil(max * Math.pow(i / 5, 2))), ate = i === 4 ? max : Math.ceil(max * Math.pow((i + 1) / 5, 2)) - 1;
      if (ate >= de) escala += '<span><i style="background:' + c + '"></i>' + (de === ate ? num(de) : num(de) + '–' + num(ate)) + '</span>';
    });
    $('leg-mapa').innerHTML = escala;
    barras('g-cidade', Array.from(tot).slice(0, 15), { filtro: 'cidade' });
  }

  /* ---------- Tabela e exportação ---------- */
  // Uma linha por matrícula. A mesma lista alimenta a tabela e o Excel.
  var idMatricula = function (i) { return 'MAT-' + ('00000' + (i + 1)).slice(-6); };
  var COLUNAS = [
    ['idmatricula', function (t, m, i) { return idMatricula(i); }], ['Data da matrícula', function (t, m) { return m[1]; }, 'data'],
    ['Frente', function (t) { return t.frente; }], ['Modalidade', function (t) { return t.modalidade; }],
    ['Turno', function (t) { return t.turno; }], ['Segmento', function (t) { return t.segmento; }],
    ['Tipo de curso', function (t) { return t.tipo; }], ['Curso', function (t) { return t.curso; }],
    ['Unidade', function (t) { return t.unidade; }], ['Cidade', function (t) { return t.cidade; }],
    ['Data de início da turma', function (t) { return t.inicio; }, 'data'], ['Código da turma', function (t) { return t.codigo; }],
    ['Tipo de contrato', function (t) { return t.contrato; }]
  ];
  var comparar = new Intl.Collator('pt').compare;
  // Posições das matrículas que passam nos filtros, já ordenadas pela coluna escolhida.
  function registros(f) {
    var pos = [], s = ordem.asc ? 1 : -1, valor = COLUNAS[ordem.col][1], chave = {};
    F.matriculas.forEach(function (m, i) { if (f.ok[m[0]] && (!sel.dia.size || sel.dia.has(m[1]))) pos.push(i); });
    if (ordem.col) pos.forEach(function (i) { chave[i] = valor(T[F.matriculas[i][0]], F.matriculas[i], i); });
    return pos.sort(function (a, b) { return ordem.col ? s * comparar(chave[a], chave[b]) || b - a : s * (a - b); });
  }
  function linha(i) { var m = F.matriculas[i]; return COLUNAS.map(function (c) { return c[1](T[m[0]], m, i); }); }
  function dados(f) {
    var regs = registros(f), paginas = Math.max(1, Math.ceil(regs.length / POR_PAGINA));
    pagina = Math.min(pagina, paginas - 1);
    var caixa = $('tabela'), x = caixa.scrollLeft;
    $('total-linhas').textContent = num(regs.length) + ' matrículas · até ' + dataLonga(F.hoje) + ' às ' + horaTexto(atualizadoEm);
    caixa.innerHTML = '<table><thead><tr>' + COLUNAS.map(function (c, i) {
      var on = ordem.col === i;
      return '<th aria-sort="' + (on ? ordem.asc ? 'ascending' : 'descending' : 'none') + '"><button type="button" data-col="' + i + '">' + c[0] + (on ? ordem.asc ? ' ▲' : ' ▼' : '') + '</button></th>';
    }).join('') + '</tr></thead><tbody>' + regs.slice(pagina * POR_PAGINA, (pagina + 1) * POR_PAGINA).map(function (r) {
      return '<tr>' + linha(r).map(function (v, i) { return '<td>' + esc(COLUNAS[i][2] === 'data' ? dataLonga(v) : v) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table>' + (regs.length ? '' : vazio());
    caixa.scrollLeft = x;
    $('paginas').innerHTML = '<button type="button" class="btn" data-pg="-1"' + (pagina ? '' : ' disabled') + '>‹ Anterior</button>' +
      '<span>Página ' + num(pagina + 1) + ' de ' + num(paginas) + '</span>' +
      '<button type="button" class="btn" data-pg="1"' + (pagina < paginas - 1 ? '' : ' disabled') + '>Próxima ›</button>';
  }
  // Todas as matrículas acumuladas até a última atualização da tela, conforme os filtros; o nome do arquivo traz a data e a hora.
  function baixar() {
    var linhas = registros(filtrar()).map(function (r) {
      return linha(r).map(function (v, i) { return COLUNAS[i][2] === 'data' ? { data: v } : v; });
    });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(window.gerarXlsx('Matriculas', COLUNAS.map(function (c) { return c[0]; }), linhas));
    a.download = 'matriculas_festival_conecta_' + F.hoje + '_' + horaTexto(atualizadoEm).slice(0, 5).replace(':', 'h') + '.xlsx';
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  /* ---------- Indicadores e desenho geral ---------- */
  function indicadores(f) {
    var turmas = new Set(), uni = new Set(), cid = new Set(), total = 0;
    f.linhas.forEach(function (l) { var t = T[l.turma]; total += l.qtd; turmas.add(l.turma); uni.add(t.unidade); cid.add(t.cidade); });
    var vagas = 0, ocupadas = 0, abertas = 0;
    T.forEach(function (t, i) { if (!f.ok[i]) return; vagas += t.vagas; ocupadas += t.matriculas; if (t.inicio >= F.hoje) abertas += t.vagas - t.matriculas; });
    var deHoje = f.linhas.reduce(function (s, l) { return s + (l.dia === F.hoje ? l.qtd : 0); }, 0);
    var kpi = function (nome, valor, sub, destaque) {
      return '<article class="kpi' + (destaque ? ' kpi--p' : '') + '"><h2>' + nome + '</h2><b>' + valor + '</b><p>' + sub + '</p></article>';
    };
    $('kpis').innerHTML = kpi('Matrículas', num(total), '<em>+' + num(deHoje) + '</em> hoje', true) +
      kpi('Turmas', num(turmas.size), 'com matrícula') +
      kpi('Unidades', num(uni.size), 'de ' + F.unidades.length + ' participantes') +
      kpi('Cidades', num(cid.size), 'atendidas') +
      kpi('Ocupação', vagas ? pct(ocupadas / vagas) : '–', num(abertas) + ' vagas ainda abertas<span class="medidor"><i style="width:' + (vagas ? ocupadas / vagas * 100 : 0) + '%"></i></span>');
  }

  // A atualização ao vivo recria os gráficos; isto devolve o foco do teclado ao mesmo item.
  function seletorDoFoco() {
    var a = document.activeElement;
    if (!a || !a.closest('[role=tabpanel]')) return '';
    return ['col', 'pg', 'k', 'v'].filter(function (n) { return a.dataset[n] !== undefined; })
      .map(function (n) { return '[data-' + n + '="' + CSS.escape(a.dataset[n]) + '"]'; }).join('');
  }

  var DESENHOS = { geral: geral, unidades: unidades, mapa: mapa, dados: dados };
  function desenhar() {
    var f = filtrar();
    document.querySelectorAll('[role=tabpanel]').forEach(function (p) { p.hidden = p.id !== 'aba-' + aba; });
    document.querySelectorAll('[role=tab]').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.aba === aba); });
    indicadores(f);
    var foco = seletorDoFoco();
    DESENHOS[aba](f);
    var alvo = foco && document.querySelector(foco);
    if (alvo && alvo !== document.activeElement) alvo.focus({ preventScroll: true });
    atualizarDica();
  }

  /* ---------- Atualização ao vivo (simulada) ---------- */
  function horaTexto(d) { return (d || new Date()).toLocaleTimeString('pt-BR'); }
  function chegar() {
    var abertas = [], peso = 0;
    T.forEach(function (t, i) { if (t.matriculas < t.vagas && t.inicio >= F.hoje) { peso += t.apelo; abertas.push([i, peso]); } });
    chegadas.forEach(function (c) { c.nova = false; });
    for (var n = 1 + Math.floor(Math.random() * 4); n > 0 && abertas.length; n--) {
      var x = Math.random() * peso, a = abertas.find(function (p) { return p[1] >= x; }), t = T[a[0]];
      var qtd = Math.min(t.vagas - t.matriculas, Math.random() < 0.8 ? 1 : 2);
      if (qtd <= 0) continue;
      F.registrar(a[0], F.hoje, qtd, new Date().getHours());
      chegadas.unshift({ turma: a[0], qtd: qtd, hora: horaTexto(), nova: true });
    }
    chegadas.length = Math.min(chegadas.length, 200);
    atualizadoEm = new Date();
    $('hora').textContent = horaTexto(atualizadoEm);
    desenhar();
  }
  function agendar() {
    var s = Number($('intervalo').value);
    clearInterval(timer);
    if (s) timer = setInterval(chegar, s * 1000);
    $('selo-vivo').classList.toggle('parado', !s);
    $('selo-vivo').querySelector('b').textContent = s ? 'Ao vivo' : 'Pausado';
  }

  /* ---------- Dica ao passar o mouse ---------- */
  var mouse = null;
  function atualizarDica() {
    var d = $('dica'), el = mouse && document.elementFromPoint(mouse.x, mouse.y);
    el = el && el.closest('[data-dica]');
    d.hidden = !el;
    if (!el) return;
    var p = el.dataset.dica.split('|');
    d.innerHTML = '<b>' + esc(p[0]) + '</b><span>' + esc(p[1] || '') + '</span>';
    d.style.left = Math.min(mouse.x + 14, window.innerWidth - d.offsetWidth - 8) + 'px';
    d.style.top = Math.max(8, mouse.y - d.offsetHeight - 10) + 'px';
  }

  /* ---------- Eventos ---------- */
  document.addEventListener('mousemove', function (e) { mouse = { x: e.clientX, y: e.clientY }; atualizarDica(); });
  document.addEventListener('scroll', atualizarDica, true);
  $('filtros').addEventListener('change', function (e) {
    var d = e.target.closest('.filtro');
    if (e.target.type === 'checkbox') alternar(d.dataset.k, e.target.value);
  });
  $('filtros').addEventListener('input', function (e) {
    if (e.target.type !== 'search') return;
    var q = e.target.value.toLocaleLowerCase('pt');
    e.target.closest('.filtro').querySelectorAll('.opcoes label').forEach(function (l) { l.hidden = l.textContent.toLocaleLowerCase('pt').indexOf(q) < 0; });
  });
  $('limpar').addEventListener('click', function () { FILTROS.forEach(function (f) { sel[f[0]].clear(); }); mudouFiltro(); });
  $('chips').addEventListener('click', function (e) { var b = e.target.closest('button'); e.stopPropagation(); if (b) alternar(b.dataset.k, b.dataset.v); });
  document.querySelector('main').addEventListener('click', function (e) {
    var el = e.target.closest('[data-aba],[data-col],[data-pg],[data-k][data-v]');
    if (!el || el.closest('#chips')) return;
    if (el.dataset.aba) { aba = el.dataset.aba; desenhar(); }
    else if (el.dataset.col) { var c = Number(el.dataset.col); ordem = { col: c, asc: ordem.col === c ? !ordem.asc : true }; pagina = 0; desenhar(); }
    else if (el.dataset.pg) { pagina += Number(el.dataset.pg); desenhar(); }
    else alternar(el.dataset.k, el.dataset.v);
  });
  $('baixar').addEventListener('click', baixar);
  $('intervalo').addEventListener('change', agendar);
  $('menu-btn').addEventListener('click', function () {
    this.setAttribute('aria-expanded', document.body.classList.toggle('com-filtros'));
  });
  window.addEventListener('resize', desenhar);

  $('periodo').textContent = dataLonga(F.dias[0]) + ' a ' + dataLonga(F.dias[4]) + ' · dia 4 de 5 · evento fictício';
  $('hora').textContent = horaTexto(atualizadoEm);
  montarFiltros();
  refletirFiltros();
  desenhar();
  agendar();
})();
