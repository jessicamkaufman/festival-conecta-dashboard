# Festival Conecta · Live Enrollment Dashboard

**[English](#english)** · **[Português](#português)**

**Live demo · Demonstração ao vivo:** <https://jessicamkaufman.github.io/festival-conecta-dashboard/>

![Overview of the Festival Conecta dashboard](docs/capturas/01-visao-geral.png)

> **Portfolio demo.** InovaPro is a fictional company. Classes, enrollments and business results are synthetic, and the live updates are simulated in the browser. Municipality names and boundaries are public data.
>
> **Demonstração de portfólio.** A InovaPro é uma empresa fictícia. Turmas, matrículas e resultados são sintéticos, e a atualização ao vivo é simulada no navegador. Os nomes e contornos dos municípios são dados públicos.

---

## English

### Purpose

During a five-day education festival, managers need to know how enrollments are progressing while there is still time to act: which units are filling up, which courses are in demand and how many seats are left. Festival Conecta brings that monitoring together on one page, from the overall total down to each individual enrollment.

**Author: Jessica Marcela Kaufman.** I developed both the original dashboard, built for a real institution, and this public demo. The demo uses fictional data only: it keeps the business problem and the analytical approach, and replaces the institutional data source with synthetic data.

### Main features

- **Indicators:** enrollments (total and today), classes, units, cities and seat occupancy.
- **12 multi-select filters**, with search, removable chips and options that adapt to the selected program area. Clicking a chart bar, a day or a municipality also filters the page.
- **Overview:** enrollments by day and by hour, latest arrivals, and breakdowns by program area, shift, delivery mode, segment, course type and contract type.
- **Units and courses:** ranking of the 36 units with seat occupancy, and the top 20 courses.
- **Map:** choropleth of the 853 municipalities of Minas Gerais, Brazil, highlighting the 34 cities with units.
- **Data:** sortable, paginated table with one row per enrollment.
- **Excel export:** a native `.xlsx` file, one row per enrollment, with the current filters applied and the date and time in the file name.
- **Simulated live updates:** new enrollments every 4 seconds by default, with adjustable interval and pause.

The interface is in Brazilian Portuguese.

### Screenshots

| Units and courses | Map |
|---|---|
| ![Units and courses](docs/capturas/02-unidades-e-cursos.png) | ![Map](docs/capturas/03-mapa.png) |

| Enrollment data | Filters applied |
|---|---|
| ![Enrollment data](docs/capturas/04-dados.png) | ![Filters applied](docs/capturas/05-filtros.png) |

### Technologies

| | Technologies |
|---|---|
| **This demo** | HTML, CSS, JavaScript (no frameworks or libraries), SVG, Office Open XML (`.xlsx`) |
| **Original solution** | Python, Streamlit, pandas, Plotly, SQLAlchemy, pyodbc, SQL Server, GeoJSON |

### Architecture and data flow

The two versions solve the same problem with different architectures. **The code in this repository is the demo only**; it has no database connection.

**Original solution (institutional, not included here)**

```mermaid
flowchart LR
  A[(SQL Server)] -->|SQL query via SQLAlchemy and pyodbc| B[pandas: cleaning and standardization]
  B --> C[Time-limited cache]
  C --> D[Streamlit and Plotly dashboard]
  D -->|periodic automatic refresh| A
```

The dashboard queried SQL Server, standardized the data with pandas and refreshed itself automatically at regular intervals. A separate Python script exported the query result to CSV and versioned it with Git, to feed an online test version without direct database access.

**Public demo (this repository)**

```mermaid
flowchart LR
  A[Seeded generator: dados.js] --> B[In-memory model: classes and enrollments]
  M[Simplified IBGE boundaries: mapa-mg.js] --> D
  S[Simulated arrivals: timer] --> B
  B --> C[Filters and aggregations: app.js]
  C --> D[Indicators, charts, map and table]
  C --> E[Excel file: xlsx.js]
```

| | Original solution | Public demo |
|---|---|---|
| Data source | SQL Server | Synthetic data generated in the browser |
| Updates | Periodic automatic refresh with a new database query | Simulated arrivals, every 4 seconds by default |
| Processing | Python and pandas | JavaScript |
| Hosting | Python application | Static files, no server |

**Data rules in the demo.** Enrollments never exceed the seats of a class or happen after it starts. Extension activities take place during the festival; professional courses start up to three months later. Indicators, charts, table and Excel file all read the same in-memory data, so their totals match. The festival is always on its fourth day relative to the current date, and simulated arrivals are lost when the page is reloaded.

### Technical skills

| Area | Where |
|---|---|
| **Data engineering** | SQL Server extraction and pandas processing in the original solution; generation of consistent synthetic data and simplification of geographic boundaries in the demo |
| **Automation** | Automatic refresh and scripted CSV export with Git versioning in the original solution; Excel generation in the demo |
| **Data modeling** | Separation between classes (attributes) and enrollments (events), with business rules and a single source for all totals |
| **Business Intelligence** | Indicators, occupancy, rankings and drill-down from the total to the individual enrollment |
| **Data visualization** | Column and bar charts, choropleth map and cross-filtering, drawn in SVG and HTML without libraries |
| **Web development** | Responsive interface, live updates that keep keyboard focus, and a static build ready to host |

### Running locally

Open `index.html` in a browser. No installation is needed.

To use a local address instead, run one of these commands in the project folder:

```
node serve.mjs
```

Then open http://localhost:5175.

```
python -m http.server 5175 --bind 127.0.0.1
```

Then open http://localhost:5175.

### Project structure

```
index.html          page
css/tema.css        InovaPro colors
css/painel.css      layout
js/mapa-mg.js       simplified municipal boundaries
js/dados.js         synthetic data generator
js/xlsx.js          Excel file writer
js/app.js           filters, charts, map, table and simulation
assets/             logo
docs/capturas/      screenshots
serve.mjs           optional local server
.nojekyll           serves the files as they are on GitHub Pages
```

Municipal boundaries: IBGE, Malha Municipal 2022, simplified for this project.

---

## Português

### Objetivo

Durante um festival de educação de cinco dias, os gestores precisam saber como as matrículas evoluem enquanto ainda há tempo de agir: quais unidades estão enchendo, quais cursos são mais procurados e quantas vagas restam. O Festival Conecta reúne esse acompanhamento em uma só página, do total geral até cada matrícula.

**Autoria: Jessica Marcela Kaufman.** Desenvolvi tanto o dashboard original, feito para uma instituição real, quanto esta demonstração pública. A demonstração usa apenas dados fictícios: mantém o problema de negócio e a abordagem analítica, e substitui a fonte de dados institucional por dados sintéticos.

### Principais funcionalidades

- **Indicadores:** matrículas (total e do dia), turmas, unidades, cidades e ocupação das vagas.
- **12 filtros de seleção múltipla**, com busca, etiquetas removíveis e opções que se adaptam à frente escolhida. Clicar em uma barra, em um dia ou em um município também filtra a página.
- **Visão geral:** matrículas por dia e por hora, últimas chegadas e distribuição por frente, turno, modalidade, segmento, tipo de curso e tipo de contrato.
- **Unidades e cursos:** ranking das 36 unidades com ocupação das vagas e os 20 cursos mais procurados.
- **Mapa:** mapa coroplético dos 853 municípios de Minas Gerais, com destaque para as 34 cidades com unidade.
- **Dados:** tabela ordenável e paginada, com uma linha por matrícula.
- **Exportação para Excel:** arquivo `.xlsx` nativo, com uma linha por matrícula, os filtros aplicados e a data e a hora no nome do arquivo.
- **Atualização ao vivo simulada:** novas matrículas a cada 4 segundos por padrão, com intervalo ajustável e pausa.

### Capturas de tela

As imagens estão na [seção em inglês](#screenshots) e na pasta [`docs/capturas`](docs/capturas).

### Tecnologias

| | Tecnologias |
|---|---|
| **Esta demonstração** | HTML, CSS, JavaScript (sem frameworks nem bibliotecas), SVG, Office Open XML (`.xlsx`) |
| **Solução original** | Python, Streamlit, pandas, Plotly, SQLAlchemy, pyodbc, SQL Server, GeoJSON |

### Arquitetura e fluxo de dados

As duas versões resolvem o mesmo problema com arquiteturas diferentes. **O código deste repositório é só o da demonstração**, que não se conecta a nenhum banco de dados.

**Solução original (institucional, não incluída aqui)**

```mermaid
flowchart LR
  A[(SQL Server)] -->|consulta SQL via SQLAlchemy e pyodbc| B[pandas: limpeza e padronização]
  B --> C[Cache com tempo limitado]
  C --> D[Dashboard em Streamlit e Plotly]
  D -->|atualização automática periódica| A
```

O dashboard consultava o SQL Server, padronizava os dados com pandas e se atualizava automaticamente em intervalos regulares. Um script Python separado exportava o resultado da consulta para CSV e o versionava com Git, para alimentar uma versão de teste on-line sem acesso direto ao banco.

**Demonstração pública (este repositório)**

```mermaid
flowchart LR
  A[Gerador com semente fixa: dados.js] --> B[Modelo em memória: turmas e matrículas]
  M[Contornos simplificados do IBGE: mapa-mg.js] --> D
  S[Chegadas simuladas: temporizador] --> B
  B --> C[Filtros e agregações: app.js]
  C --> D[Indicadores, gráficos, mapa e tabela]
  C --> E[Arquivo Excel: xlsx.js]
```

| | Solução original | Demonstração pública |
|---|---|---|
| Fonte de dados | SQL Server | Dados sintéticos gerados no navegador |
| Atualização | Automática e periódica, com nova consulta ao banco | Chegadas simuladas, a cada 4 segundos por padrão |
| Processamento | Python e pandas | JavaScript |
| Hospedagem | Aplicação Python | Arquivos estáticos, sem servidor |

**Regras dos dados na demonstração.** As matrículas nunca passam das vagas da turma nem ocorrem depois do início dela. As ações de extensão acontecem durante o festival; os cursos profissionais começam em até três meses. Indicadores, gráficos, tabela e Excel leem os mesmos dados em memória, por isso os totais coincidem. O festival está sempre no quarto dia em relação à data atual, e as chegadas simuladas se perdem ao recarregar a página.

As unidades ficam nos mesmos 34 municípios-sede do PRISMA, outro projeto de portfólio da InovaPro. Os segmentos e os cursos profissionais também são os mesmos.

### Competências técnicas aplicadas

| Área | Onde aparece |
|---|---|
| **Engenharia de dados** | Extração do SQL Server e tratamento com pandas na solução original; geração de dados sintéticos coerentes e simplificação de contornos geográficos na demonstração |
| **Automação** | Atualização automática e exportação de CSV por script, com versionamento em Git, na solução original; geração de Excel na demonstração |
| **Modelagem de dados** | Separação entre turmas (atributos) e matrículas (eventos), com regras de negócio e uma única fonte para todos os totais |
| **Business Intelligence** | Indicadores, ocupação, rankings e detalhamento do total até a matrícula |
| **Visualização de dados** | Gráficos de colunas e barras, mapa coroplético e filtros cruzados, feitos em SVG e HTML sem bibliotecas |
| **Desenvolvimento web** | Interface responsiva, atualização ao vivo que preserva o foco do teclado e versão estática pronta para hospedagem |

### Como executar localmente

Abra o arquivo `index.html` no navegador. Não é preciso instalar nada.

Para usar um endereço local, execute um destes comandos na pasta do projeto e abra http://localhost:5175:

```
node serve.mjs
```

```
python -m http.server 5175 --bind 127.0.0.1
```

Contornos municipais: IBGE, Malha Municipal 2022, simplificados para este projeto.
