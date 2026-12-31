/* Gera um .xlsx de uma planilha, sem bibliotecas (ZIP sem compressão). */
window.gerarXlsx = function (nomeAba, cabecalho, linhas) {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function coluna(i) { return (i >= 26 ? coluna(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + i % 26); }
  function linha(valores, n, estilo) {
    return '<row r="' + n + '">' + valores.map(function (v, i) {
      var ref = ' r="' + coluna(i) + n + '"' + (estilo ? ' s="1"' : '');
      // { data: 'AAAA-MM-DD' } vira data do Excel (dias desde 30/12/1899), com o estilo 2.
      if (v && v.data) return '<c r="' + coluna(i) + n + '" s="2"><v>' + (Date.parse(v.data + 'T00:00:00Z') / 864e5 + 25569) + '</v></c>';
      return typeof v === 'number' ? '<c' + ref + '><v>' + v + '</v></c>'
        : '<c' + ref + ' t="inlineStr"><is><t>' + esc(v) + '</t></is></c>';
    }).join('') + '</row>';
  }
  var larguras = cabecalho.map(function (c, i) {
    var m = linhas.reduce(function (a, l) { return Math.max(a, l[i] && l[i].data ? 10 : String(l[i]).length); }, c.length);
    return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + Math.min(45, m + 2) + '" customWidth="1"/>';
  }).join('');
  var ns = 'http://schemas.openxmlformats.org/', ref = 'A1:' + coluna(cabecalho.length - 1) + (linhas.length + 1);
  var xml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  var arquivos = {
    '[Content_Types].xml': xml + '<Types xmlns="' + ns + 'package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
    '_rels/.rels': xml + '<Relationships xmlns="' + ns + 'package/2006/relationships"><Relationship Id="rId1" Type="' + ns + 'officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml': xml + '<workbook xmlns="' + ns + 'spreadsheetml/2006/main" xmlns:r="' + ns + 'officeDocument/2006/relationships"><sheets><sheet name="' + esc(nomeAba) + '" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels': xml + '<Relationships xmlns="' + ns + 'package/2006/relationships"><Relationship Id="rId1" Type="' + ns + 'officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="' + ns + 'officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    'xl/styles.xml': xml + '<styleSheet xmlns="' + ns + 'spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
      '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs>' +
      '<cellXfs count="3"><xf/><xf fontId="1" applyFont="1"/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
    'xl/worksheets/sheet1.xml': xml + '<worksheet xmlns="' + ns + 'spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>' +
      larguras + '</cols><sheetData>' + linha(cabecalho, 1, true) + linhas.map(function (l, i) { return linha(l, i + 2); }).join('') +
      '</sheetData><autoFilter ref="' + ref + '"/></worksheet>'
  };

  var tabela = [], codificador = new TextEncoder();
  for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; tabela[n] = c >>> 0; }
  function crc(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = tabela[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function bloco(campos) {
    var b = [];
    campos.forEach(function (f) { for (var i = 0; i < f[1]; i++) b.push((f[0] >>> (8 * i)) & 255); });
    return new Uint8Array(b);
  }
  var partes = [], indice = [], pos = 0;
  Object.keys(arquivos).forEach(function (nome) {
    var nb = codificador.encode(nome), dados = codificador.encode(arquivos[nome]);
    var comum = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [crc(dados), 4], [dados.length, 4], [dados.length, 4], [nb.length, 2], [0, 2]];
    var local = bloco([[0x04034B50, 4]].concat(comum));
    indice.push(bloco([[0x02014B50, 4], [20, 2]].concat(comum, [[0, 2], [0, 2], [0, 2], [0, 4], [pos, 4]])), nb);
    partes.push(local, nb, dados);
    pos += local.length + nb.length + dados.length;
  });
  var tam = indice.reduce(function (s, p) { return s + p.length; }, 0), qtd = Object.keys(arquivos).length;
  var fim = bloco([[0x06054B50, 4], [0, 2], [0, 2], [qtd, 2], [qtd, 2], [tam, 4], [pos, 4], [0, 2]]);
  return new Blob(partes.concat(indice, [fim]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
};
