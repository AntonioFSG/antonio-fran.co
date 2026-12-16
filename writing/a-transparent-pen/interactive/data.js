/* A Transparent Pen: content data. Sources, places, chains, regress templates, estimate model.
   Tiers: A = the company's own published figure or a primary statistical source.
          B = public fact about the material class or industry, not about BIC specifically.
          C = this page's estimate; shown with its assumptions, adjustable in Plate VIII. */
var TP = (window.TP = window.TP || {});

TP.SOURCES = [
  {id:'bic-fy25', tier:'A', title:'BIC: Full Year 2025 Results', pub:'Société BIC, via GlobeNewswire', date:'24 Feb 2026', url:'https://www.globenewswire.com/news-release/2026/02/24/3243883/0/en/bic-full-year-2025-results.html', note:'Net sales €2,090 M. Gross margin 48.8%. Adjusted EBIT €283 M (13.6%). Net income €86 M. Human Expression (stationery) €736 M at a 7.5% adjusted EBIT margin. Free cash flow €222 M. Dividend €2.40 proposed.'},
  {id:'bic-urd24', tier:'A', title:'2024 Universal Registration Document', pub:'Société BIC', date:'27 Mar 2025', url:'https://mediabic.bic.com/image/upload/v1743083441/BIC_2024_URD_EN_BAT_MEL_d814d9e7f4.pdf', note:'Bich family: 48% of shares, 63% of voting rights at 31 Dec 2024. 23 factories: 9 in Europe, 2 in North America, 12 in developing markets. FY2024 gross margin 50.2%.'},
  {id:'eppi', tier:'A', title:'BIC Graphic: Simply iconic', pub:'eppi magazine (interview with BIC)', date:'29 Jan 2024', url:'https://www.eppi-online.com/2024/01/29/bic-graphic-simply-iconic/', note:'Marne-la-Vallée: 28,000 m², 300 employees. Per day: 8.5 million balls, 8.5 million tips, 4 million refills, 3 tonnes of ink, 2.5 million writing instruments. Mould making, chemistry, metallurgy, furnaces for the ball pellets, tip cutting, extrusion, injection moulding and assembly under one roof. "Many of the machines are in-house developments." 70 control processes per instrument. Cristal writes 3 km and retails under 50 cents.'},
  {id:'manaus', tier:'A', title:'BIC Amazônia celebra 50 anos', pub:'d24am, CIEAM, ON Jornal (2023 anniversary coverage of BIC statements)', date:'2023', url:'https://d24am.com/economia/bic-amazonia-celebra-50-anos-e-faz-parte-da-historia-da-zona-franca-de-manaus/', note:'Opened 1973 with 50 people and 500 m². Now 50,000 m², 830 direct employees and 220 outsourced, four 12-hour shifts, 353 days a year, 3.7 million products a day (about 1.3 billion a year) across stationery, lighters and shavers. 20% exported to South America.'},
  {id:'wiki-cristal', tier:'B', title:'Bic Cristal', pub:'Wikipedia (citing Design Museum, Phaidon, MoMA, The Guardian)', date:'accessed 30 Sep 2026', url:'https://en.wikipedia.org/wiki/Bic_Cristal', note:'Launched December 1950 in Clichy. Barrel polystyrene, cap and tube polypropylene, ball tungsten carbide since 1961, 1 mm. Vent hole in the cap since 1991. 100 billionth sold September 2006. 29 cents at the 1959 US launch, about $3.20 in 2025 money.'},
  {id:'moma', tier:'A', title:'Décolletage Plastique Design Team. Bic Cristal® Ballpoint pen. 1950', pub:'MoMA collection record 82141', date:'accessed 30 Sep 2026', url:'https://www.moma.org/collection/works/82141', note:'The design is credited to a team, not a person. In the permanent collection.'},
  {id:'specs', tier:'B', title:'BIC Cristal Original product listings', pub:'Retailers quoting BIC specifications', date:'Sep 2026', url:'https://penstore.com/en/bic/cristal-original-ballpoint-pen-50-pack', note:'5.8 g (5.64 g in one listing). 147 to 149 mm long with cap. Writes 3 km. 0.4 mm line. Box of 50: €21.90 (EU), £9.00 (UK), $16.47 to $31.40 (US).'},
  {id:'usgs-w', tier:'B', title:'Mineral Commodity Summaries 2026: Tungsten', pub:'U.S. Geological Survey', date:'Jan 2026', url:'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-tungsten.pdf', note:'World mine production 85,000 t (2025 est.). China 67,000 t, Vietnam 3,000 t, Australia 1,000 t. China set export controls on tungsten items in Feb 2025; APT rose from $331 to $675 per metric ton unit.'},
  {id:'usgs-co', tier:'B', title:'Mineral Commodity Summaries 2026: Cobalt', pub:'U.S. Geological Survey', date:'Jan 2026', url:'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-cobalt.pdf', note:'World mine production 310,000 t (2025 est.). Congo (Kinshasa) 230,000 t, about 74%. Indonesia 14%. Congo export ban from Feb 2025. China leads refining.'},
  {id:'usgs-cu', tier:'B', title:'Mineral Commodity Summaries 2026: Copper', pub:'U.S. Geological Survey', date:'Jan 2026', url:'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-copper.pdf', note:'World mine production 23,000 kt (2025 est.). Chile 5,300 kt (23%), Congo 3,200 kt (14%), Peru 2,700 kt (12%). Refinery production: China 14,000 of 29,000 kt (48%).'},
  {id:'usgs-zn', tier:'B', title:'Mineral Commodity Summaries 2026: Zinc', pub:'U.S. Geological Survey', date:'Jan 2026', url:'https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-zinc.pdf', note:'World mine production 13,000 kt (2025 est.). China 4,100 kt (32%), Peru 1,500 kt, Australia 1,100 kt.'},
  {id:'amnesty', tier:'B', title:'"This is what we die for": Human rights abuses in the Democratic Republic of the Congo power the global trade in cobalt', pub:'Amnesty International and Afrewatch', date:'Jan 2016', url:'https://www.amnesty.org/en/wp-content/uploads/2021/05/AFR6231832016ENGLISH.pdf', note:'Children working up to 12 hours a day, carrying loads of 20 to 40 kg, for $1 to $2 a day.'},
  {id:'delve', tier:'B', title:'Democratic Republic of Congo: country profile', pub:'Delve (World Bank and Pact artisanal mining database)', date:'accessed 30 Sep 2026', url:'https://www.delvedatabase.org/data/countries/democratic-republic-of-congo', note:'Copper-cobalt diggers average about $7.65 a day; 40% earn less than the $4.20 legal daily minimum; typical range $2 to $10.'},
  {id:'raid', tier:'B', title:'No excuse for poverty pay', pub:'RAID', date:'Jun 2025', url:'https://raid-uk.org/drc-kolwezi-living-wage-mine-workers-rights-2025/', note:'Living wage for Kolwezi estimated at $15.78 a day.'},
  {id:'china-tip', tier:'B', title:'China develops its own ballpoint pen tips', pub:'China Daily; Chinese Academy of Sciences', date:'10 Jan 2017', url:'https://www.chinadaily.com.cn/china/2017-01/10/content_27914009.htm', note:'China makes 38 billion ballpoint pens a year. It made the carbide balls but imported the tip steel and the machines from Switzerland and Japan. Premier Li Keqiang raised it in Jan 2016; TISCO announced its own tip steel in Jan 2017 after five years.'},
  {id:'eurostat', tier:'B', title:'Hourly labour costs, 2025', pub:'Eurostat', date:'31 Mar 2026', url:'https://ec.europa.eu/eurostat/statistics-explained/index.php?title=Hourly_labour_costs', note:'France, manufacturing: €47.10 per hour; business economy €44.30. Non-wage costs 32.3% of the total.'},
  {id:'pim', tier:'B', title:'Indicadores do Polo Industrial de Manaus', pub:'Suframa, reported by 18horas and d24am', date:'2026', url:'https://18horas.com.br/amazonas/maioria-dos-trabalhadores-do-polo-industrial-de-manaus-recebeu-ate-dois-salarios-minimos-em-2025-aponta-suframa/', note:'Average wage in the industrial park R$3,779.62 a month in 2025. 57% of 111,896 workers earned at most two minimum wages (R$3,036).'},
  {id:'zfm', tier:'B', title:'Gastos tributários no Brasil e o custo fiscal da Zona Franca de Manaus', pub:'Receita Federal estimate; FGV (Márcio Holland) counter-estimate', date:'2025', url:'https://cdn.bncamazonas.com.br/wp-content/uploads/2025/08/Relatorio_Gastos-Tributarios-e-Zona-Franca-de-Manaus-vJunho2025.pdf', note:'About R$30 billion a year of federal tax forgone for the Manaus zone and the northern free-trade areas in 2025; FGV puts the industrial park\'s own share near R$7.5 billion.'},
  {id:'br-min', tier:'B', title:'Salário mínimo de R$ 1.621 começa a valer', pub:'Agência Brasil', date:'1 Jan 2026', url:'https://agenciabrasil.ebc.com.br/economia/noticia/2026-01/salario-minimo-de-r-1621-comeca-valer-nesta-quinta', note:'Brazil\'s minimum wage: R$1,621 a month in 2026.'},
  {id:'cl-min', tier:'B', title:'Sueldo mínimo en Chile 2026 (Ley 21.830)', pub:'Rex+', date:'2026', url:'https://rexmas.com/blog/cual-es-el-sueldo-minimo-en-chile-en-2026-monto-actualizado/', note:'CLP 539,000 a month from January 2026, CLP 553,553 from May 2026.'},
  {id:'nbs', tier:'B', title:'Average Annual Wages of Persons Employed in Urban Units in 2024', pub:'National Bureau of Statistics of China', date:'20 May 2025', url:'https://www.stats.gov.cn/english/PressRelease/202505/t20250520_1959885.html', note:'Mining, urban non-private units: ¥140,706 a year, up 4.2%.'},
  {id:'ilo', tier:'B', title:'ILO sets seafarer minimum wage increases for 2026 to 2028', pub:'ILO Joint Maritime Commission, reported by Seatrade Maritime', date:'2025', url:'https://www.seatrade-maritime.com/crewing/ilo-sets-seafarer-minimum-wage-increases-for-2026-2028', note:'Able seafarer minimum basic wage $690 a month from 1 Jan 2026, $704 in 2027, $715 in 2028.'},
  {id:'ph-sea', tier:'B', title:'Philippines remains top supplier of seafarers', pub:'Philstar, citing BIMCO and ICS', date:'12 Jul 2026', url:'https://www.philstar.com/headlines/2026/07/12/2541521/philippines-remains-top-supplier-seafarers', note:'The largest single national supplier of seafarers; about 550,000 Filipinos deployed (BIMCO 2023).'},
  {id:'eu-oil', tier:'B', title:'Which European countries import the most crude oil?', pub:'Euronews, from Eurostat', date:'10 Sep 2026', url:'https://www.euronews.com/business/2026/09/10/which-european-countries-import-the-most-crude-oil', note:'EU crude imports 2025: United States 14.6%, Kazakhstan 12.8%, Norway 12.8%, Libya over 9%, Saudi Arabia 6.8%, Nigeria 5.8%, Iraq 5.8%. France imported 82.4 million tonnes.'},
  {id:'innova', tier:'B', title:'Innova: quem somos', pub:'Videolar-Innova', date:'accessed 30 Sep 2026', url:'https://www.innova.com.br/en/quem-somos/', note:'Polystyrene plant in Manaus since 2002, 150,000 t a year installed capacity.'},
  {id:'ink-pat', tier:'B', title:'Ink composition for oil-based ballpoint pen (US 8,604,100) and related patents', pub:'USPTO; Google Patents', date:'2013', url:'https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/8604100', note:'Typical ballpoint ink: 40 to 70% organic solvent, 5 to 30% dye, 15 to 35% resin, plus lubricants and biocides.'},
  {id:'ink-forensic', tier:'B', title:'The use of crystal violet degradation products for ballpoint pen ink manuscript dating', pub:'PMC', date:'2023', url:'https://pmc.ncbi.nlm.nih.gov/articles/PMC10490468/', note:'Ballpoint inks: solvents such as benzyl alcohol and phenoxyethanol; dyes such as crystal violet.'},
  {id:'marx-c1', tier:'A', title:'Capital, Volume I (1867), Moore and Aveling translation', pub:'marxists.org', date:'accessed 30 Sep 2026', url:'https://www.marxists.org/archive/marx/works/1867-c1/', note:'Chapters 1, 3, 4, 6, 7, 10, 14, 15 and 31 are quoted verbatim, checked against the text on 30 Sep 2026. No passage about a pen making anyone nauseous was found.'},
  {id:'read', tier:'A', title:'I, Pencil', pub:'Leonard E. Read, Foundation for Economic Education', date:'1958', url:'https://fee.org/resources/i-pencil/', note:'The essay this page answers.'},
  {id:'conflict', tier:'B', title:'Dodd-Frank Act §1502 (2010); EU Regulation 2017/821', pub:'US Congress; European Parliament and Council', date:'2010; 2017', url:'https://eur-lex.europa.eu/eli/reg/2017/821/oj', note:'Tin, tantalum, tungsten and gold (3TG) as conflict minerals subject to due-diligence rules.'},
  {id:'design-museum', tier:'B', title:'Bic Biro', pub:'Design Museum, London', date:'accessed 30 Sep 2026', url:'https://designmuseum.org/discover-design/all-design-objects/bic-biro', note:'The hexagonal barrel was taken from the wooden pencil: economy of plastic, strength, three grip points.'},
  {id:'model', tier:'C', title:'This page\'s estimate model', pub:'A Transparent Pen', date:'30 Sep 2026', url:'#plate-8', note:'Every figure marked C comes from the sliders and stated assumptions in Plate VIII. Part masses are estimates that sum to the listed 5.8 g. Ore, rock and crude figures use typical grades (0.6% copper ore, a 3:1 strip ratio, 2 g of crude-equivalent per gram of polymer). Distances are great-circle sums along typical routes, not BIC\'s contracts.'}
];

TP.PLACES = {
  ganzhou:{name:'Ganzhou, Jiangxi', cc:'China', ll:[25.83,114.93]},
  xiamen:{name:'Xiamen, Fujian', cc:'China', ll:[24.48,118.09]},
  nuiphao:{name:'Núi Pháo, Thái Nguyên', cc:'Vietnam', ll:[21.70,105.70]},
  kolwezi:{name:'Kolwezi, Lualaba', cc:'DR Congo', ll:[-10.72,25.47]},
  montevrain:{name:'Marne-la-Vallée (Montévrain)', cc:'France', ll:[48.87,2.75]},
  clichy:{name:'Clichy', cc:'France', ll:[48.90,2.31]},
  manaus:{name:'Manaus, Amazonas', cc:'Brazil', ll:[-3.12,-60.02]},
  escondida:{name:'Escondida, Antofagasta region', cc:'Chile', ll:[-24.27,-69.07]},
  antofagasta:{name:'Antofagasta (port)', cc:'Chile', ll:[-23.65,-70.40]},
  hamburg:{name:'Hamburg (smelter and refinery)', cc:'Germany', ll:[53.55,9.99]},
  ulm:{name:'Ulm (brass mill)', cc:'Germany', ll:[48.40,9.99]},
  auby:{name:'Auby (zinc smelter)', cc:'France', ll:[50.41,3.05]},
  agucha:{name:'Rampura Agucha (zinc mine)', cc:'India', ll:[25.83,74.73]},
  lehavre:{name:'Le Havre (port, refinery, cracker)', cc:'France', ll:[49.49,0.11]},
  wingles:{name:'Wingles (polystyrene)', cc:'France', ll:[50.49,2.85]},
  carling:{name:'Carling (polypropylene)', cc:'France', ll:[49.16,6.71]},
  tengiz:{name:'Tengiz field', cc:'Kazakhstan', ll:[46.20,53.40]},
  corpus:{name:'Corpus Christi (crude export)', cc:'United States', ll:[27.80,-97.40]},
  buzios:{name:'Búzios field, Santos basin', cc:'Brazil', ll:[-25.10,-42.70]},
  triunfo:{name:'Triunfo, RS (polypropylene)', cc:'Brazil', ll:[-29.94,-51.72]},
  vapi:{name:'Vapi, Gujarat (dyes)', cc:'India', ll:[20.37,72.90]},
  shaoxing:{name:'Shaoxing, Zhejiang (dyes)', cc:'China', ll:[30.00,120.58]},
  wuzhou:{name:'Wuzhou, Guangxi (pine rosin)', cc:'China', ll:[23.48,111.28]},
  riau:{name:'Riau (palm oil)', cc:'Indonesia', ll:[0.50,101.50]},
  kalama:{name:'Kalama, Washington (benzyl alcohol)', cc:'United States', ll:[46.01,-122.85]},
  shanghai:{name:'Shanghai (containers)', cc:'China', ll:[30.60,122.10]},
  manila:{name:'Manila (crews)', cc:'Philippines', ll:[14.60,120.98]},
  marseille:{name:'Marseille (CMA CGM)', cc:'France', ll:[43.30,5.37]},
  newark:{name:'Port of New York and New Jersey', cc:'United States', ll:[40.68,-74.15]},
  chicago:{name:'Chicago', cc:'United States', ll:[41.88,-87.63]},
  saopaulo:{name:'São Paulo', cc:'Brazil', ll:[-23.55,-46.63]},
  paris:{name:'Paris', cc:'France', ll:[48.86,2.35]},
  birmingham:{name:'Birmingham', cc:'United Kingdom', ll:[52.48,-1.90]},
  nogent:{name:'Nogent-sur-Seine (nuclear plant)', cc:'France', ll:[48.51,3.52]},
  arlit:{name:'Arlit (uranium)', cc:'Niger', ll:[18.74,7.39]},
  treslagoas:{name:'Três Lagoas (pulp)', cc:'Brazil', ll:[-20.79,-51.70]},
  mittersill:{name:'Mittersill (tungsten mine)', cc:'Austria', ll:[47.27,12.48]}
};

/* Each chain is an ordered list of steps from the earth to the pen. `branch` marks a step that joins from the side.
   kind: earth | process | part | plant | transport | retail */
TP.CHAINS = {
  ball: {
    title:'The ball', legs:[['ganzhou','xiamen','montevrain'],['kolwezi','xiamen']],
    steps:[
      {id:'w-ore', kind:'earth', name:'Wolframite and scheelite', place:'ganzhou', tier:'B', src:['usgs-w','nbs'],
       what:'Tungsten ore is blasted, hauled and milled into a concentrate of about 65% tungsten oxide. China mined 79% of the world\'s tungsten in 2025, most of it in Jiangxi and Hunan; Vietnam was next with 4%.',
       who:'Underground miners and mill operators. China\'s mining sector averaged ¥140,706 a year in urban units in 2024; Jiangxi runs below the national figure.',
       owner:'State-linked groups such as Jiangxi Tungsten and Xiamen Tungsten. The state owns the ore body and sells the licence.',
       qty:'about 7 mg of tungsten per pen (C)'},
      {id:'apt', kind:'process', name:'Ammonium paratungstate', place:'xiamen', tier:'B', src:['usgs-w'],
       what:'Concentrate is leached, purified and crystallised into APT, the form tungsten is traded in. China put export controls on tungsten products in February 2025 and the APT price doubled within the year.',
       who:'Hydrometallurgical plant operators and lab chemists.',
       owner:'Xiamen Tungsten, China Minmetals and a dozen smaller refiners.'},
      {id:'wc', kind:'process', name:'Tungsten carbide powder', place:'xiamen', tier:'B', src:['usgs-w'],
       what:'APT is calcined to oxide, reduced under hydrogen to metal powder, then heated with carbon to around 1,500 °C. The result is a grey powder nearly as hard as diamond. Austria, Germany and the United States also make it.',
       who:'Furnace operators.',
       owner:'Xiamen Tungsten, Zhongtung, Wolfram Bergbau (Sandvik), Global Tungsten & Powders.'},
      {id:'co', kind:'earth', branch:true, name:'Cobalt, the binder', place:'kolwezi', tier:'B', src:['usgs-co','amnesty','delve','raid'],
       what:'About 6% of the ball is cobalt, which glues the carbide grains together during sintering. 74% of the world\'s mined cobalt came from Congo in 2025, most of it from Lualaba province around Kolwezi.',
       who:'Industrial mine workers and, by most estimates, well over 100,000 artisanal diggers. Diggers average about $7.65 a day and often $2 to $10; Amnesty documented children hauling 20 to 40 kg sacks for $1 to $2. The living wage for Kolwezi is put at $15.78 a day.',
       owner:'Glencore, CMOC (China), Eurasian Resources, the state\'s Gécamines. Most refining happens in China.',
       qty:'about 0.5 mg of cobalt per pen (C)'},
      {id:'pellet', kind:'plant', name:'Pellets', place:'montevrain', tier:'A', src:['eppi','bic-urd24'],
       what:'Carbide and cobalt powders are milled together, pressed into pellets and pre-sintered. BIC runs the furnaces for this itself, at Marne-la-Vallée east of Paris.',
       who:'Part of the site\'s 300 employees. Manufacturing labour in France costs €47.10 an hour, all in.',
       owner:'Société BIC. The Bich family holds 48% of the shares and 63% of the votes.'},
      {id:'sinter', kind:'plant', name:'Sintering', place:'montevrain', tier:'A', src:['eppi'],
       what:'Around 1,400 °C the cobalt melts and pulls the carbide grains together. The pellet shrinks into a dense blank harder than any steel a lathe could cut.',
       who:'Furnace operators, metallurgists.', owner:'Société BIC.'},
      {id:'grind', kind:'plant', name:'Grinding and lapping', place:'montevrain', tier:'A', src:['eppi'],
       what:'Blanks are ground between plates and lapped to a sphere true within a fraction of a micron, at 8.5 million balls a day from one building.',
       who:'Machine operators and quality inspectors: 70 checks per instrument.', owner:'Société BIC.'},
      {id:'ball', kind:'part', name:'The ball, Ø 1.0 mm', place:'montevrain', tier:'B', src:['wiki-cristal','specs'],
       what:'Seated in a brass socket whose lip is crimped over it, with a gap of a few microns for ink. It rolls, the ink films the paper, the socket wipes it clean.',
       qty:'8 mg (C)'}
    ]
  },
  tip: {
    title:'The tip', legs:[['escondida','antofagasta','hamburg','ulm','montevrain'],['agucha','auby','ulm']],
    steps:[
      {id:'cu-ore', kind:'earth', name:'Copper ore, about 0.6% copper', place:'escondida', tier:'B', src:['usgs-cu','cl-min'],
       what:'Porphyry ore is blasted, hauled by 400-tonne trucks, crushed and floated into concentrate. Chile mined 23% of the world\'s copper in 2025, Congo 14%, Peru 12%. Escondida, in the Atacama, is the largest copper mine on earth.',
       who:'Haul-truck drivers, blasters, flotation operators, and the contractors who do much of the work. Chile\'s minimum wage is CLP 553,553 a month, about US$580; mine wages are multiples of it, contractors\' the smaller multiples (C).',
       owner:'BHP with Rio Tinto and a Japanese consortium at Escondida; the Chilean state\'s Codelco at Chuquicamata. A royalty goes to the treasury; the rest to shareholders in Melbourne, London and Tokyo.',
       qty:'about 25 g of ore and 75 g of waste rock per pen (C)'},
      {id:'smelt', kind:'process', name:'Smelting and refining', place:'hamburg', tier:'B', src:['usgs-cu'],
       what:'Concentrate is shipped to smelters, mostly in China, which made 48% of the world\'s refined copper in 2025, and electrorefined to 99.99% cathodes. Hamburg has Europe\'s largest.',
       who:'Smelter and tankhouse operators on continuous shifts.',
       owner:'Aurubis (Hamburg), Jiangxi Copper, Tongling, Codelco.'},
      {id:'zn', kind:'earth', branch:true, name:'Zinc, 40% of the brass', place:'agucha', tier:'B', src:['usgs-zn'],
       what:'A third of the world\'s zinc is mined in China; Peru and Australia follow. Rampura Agucha in Rajasthan is the largest single zinc mine. France still smelts zinc at Auby, near Douai.',
       who:'Miners, smelter operators.',
       owner:'Hindustan Zinc (Vedanta), Nyrstar (Trafigura), Boliden, Glencore.',
       qty:'about 0.1 g per pen (C)'},
      {id:'brass', kind:'process', name:'Brass rod and wire', place:'ulm', tier:'B', src:['model'],
       what:'Cathode copper and zinc are melted into free-machining brass, cast, extruded and drawn down to wire of the tip\'s diameter.',
       who:'Foundry and drawing-mill workers.',
       owner:'Wieland (Ulm), KME, Diehl, and mills in Italy and China.'},
      {id:'lathe', kind:'plant', name:'Turning the tip', place:'montevrain', tier:'A', src:['eppi'],
       what:'Automatic lathes cut the socket, the ink channels and the seat for the ball out of the wire, then crimp the lip over the ball. Marne-la-Vallée turns 8.5 million tips a day on machines partly designed and built in the same building.',
       who:'Setters and operators; toolmakers who keep the lathes cutting to microns.', owner:'Société BIC.'},
      {id:'tip', kind:'part', name:'The tip, 0.24 g', place:'montevrain', tier:'C', src:['model'],
       what:'Brass housing, ball seated, pressed onto the ink tube.', qty:'0.24 g (C)'}
    ]
  },
  body: {
    title:'The body', legs:[['tengiz','lehavre','wingles','montevrain'],['carling','montevrain']],
    steps:[
      {id:'crude', kind:'earth', name:'Crude oil and gas', place:'tengiz', tier:'B', src:['eu-oil'],
       what:'The EU\'s crude in 2025 came from the United States (14.6%), Kazakhstan (12.8%), Norway (12.8%), Libya, Saudi Arabia, Nigeria and Iraq. France imported 82.4 million tonnes. Brazil\'s pre-salt fields feed its own crackers.',
       who:'Drilling crews on rotation, tanker seafarers.',
       owner:'Chevron-led Tengizchevroil, Aramco, Equinor, Petrobras. The host states take rent as royalty and tax.',
       qty:'roughly 10 g of crude-equivalent per pen, process energy included (C)'},
      {id:'cracker', kind:'process', name:'Refinery and steam cracker', place:'lehavre', tier:'B', src:['model'],
       what:'Naphtha is cracked at about 850 °C into ethylene and propylene; benzene comes off the reformer. The Gonfreville complex at Le Havre is the nearest to Marne-la-Vallée; Antwerp is the continent\'s biggest.',
       who:'Process operators on 12-hour rotating shifts.',
       owner:'TotalEnergies, ExxonMobil, INEOS, BASF.'},
      {id:'ps', kind:'process', name:'Styrene and polystyrene', place:'wingles', tier:'B', src:['innova'],
       what:'Benzene and ethylene make ethylbenzene, dehydrogenated to styrene, polymerised into clear general-purpose polystyrene and cut into pellets. Wingles, in northern France, makes it; so does Manaus, which has had its own 150,000-tonne plant since 2002.',
       who:'Plant operators, pellet baggers, tanker drivers.',
       owner:'INEOS Styrolution, Trinseo, Versalis; Videolar-Innova in Manaus.',
       qty:'3.3 g per pen (C)'},
      {id:'pp', kind:'process', branch:true, name:'Polypropylene', place:'carling', tier:'B', src:['model'],
       what:'Propylene is polymerised over a catalyst into polypropylene for the cap, the ink tube and the plug. Carling in Lorraine makes it in France; Braskem makes it in Brazil from Petrobras naphtha.',
       who:'Plant operators.',
       owner:'TotalEnergies, LyondellBasell, Borealis, Braskem.',
       qty:'1.85 g per pen (C)'},
      {id:'mould', kind:'plant', name:'Injection moulding', place:'montevrain', tier:'A', src:['eppi'],
       what:'Pellets are dried, melted and shot at about 200 °C into a hardened-steel mould that opens every few seconds and drops out a batch of barrels. The mould is a commodity too: machined to microns by toolmakers, it passes a sliver of its cost into each of the millions of barrels it makes before it wears out.',
       who:'Moulding technicians, mould makers, maintenance fitters.', owner:'Société BIC.'},
      {id:'barrel', kind:'part', name:'Barrel, cap, tube and plug', place:'montevrain', tier:'C', src:['model'],
       what:'Five grams of polymer that will outlast everyone who reads this.', qty:'5.15 g (C)'}
    ]
  },
  ink: {
    title:'The ink', legs:[['vapi','montevrain'],['kalama','montevrain'],['wuzhou','montevrain'],['riau','montevrain']],
    steps:[
      {id:'dye', kind:'process', name:'Dyes', place:'vapi', tier:'B', src:['ink-forensic','ink-pat'],
       what:'Ballpoint blue is a blend of triarylmethane dyes such as crystal violet and Victoria blue with copper phthalocyanine. The world\'s dye chemistry has concentrated in Gujarat\'s Vapi to Ankleshwar belt and China\'s Zhejiang.',
       who:'Dye plant operators. The Gujarat belt is among India\'s most polluted industrial areas; skilled minimum wages there are around ₹14,000 a month (C).',
       owner:'Hundreds of mid-size makers: Sudarshan, Atul, Heubach, Zhejiang Longsheng.'},
      {id:'solvent', kind:'process', name:'Solvents', place:'kalama', tier:'B', src:['ink-pat','ink-forensic'],
       what:'Benzyl alcohol is made from toluene by chlorination and hydrolysis; phenoxyethanol from phenol and ethylene oxide. Both are petrochemicals with trees of their own.',
       who:'Chemical plant operators.',
       owner:'Emerald Kalama Chemical, LANXESS, Chinese producers.'},
      {id:'resin', kind:'process', name:'Resins', place:'wuzhou', tier:'B', src:['ink-pat'],
       what:'Ketone and rosin-ester resins bind the dye to the paper. Gum rosin is tapped from living pines, mostly in Guangxi and in the plantations of southern Brazil.',
       who:'Pine tappers paid by the kilogram; resin-plant workers.',
       owner:'Smallholders and forestry firms; resin makers such as Arakawa, Eastman, Kraton.'},
      {id:'fat', kind:'earth', name:'Fatty acids', place:'riau', tier:'B', src:['ink-pat'],
       what:'Oleic acid keeps the ball turning. It is split from beef tallow or from palm oil, which brings Indonesia\'s plantations into the pen.',
       who:'Plantation harvesters on piece rates.',
       owner:'Wilmar, Sinar Mas, Musim Mas; the renderers behind the beef industry.'},
      {id:'mill', kind:'plant', name:'BIC\'s ink kitchen', place:'montevrain', tier:'A', src:['eppi'],
       what:'Three tonnes a day at Marne-la-Vallée, milled into a paste that flows under the ball and dries on paper but not in the socket. The recipe is a trade secret and has been for 75 years.',
       who:'Chemists and mill operators.', owner:'Société BIC.'},
      {id:'ink', kind:'part', name:'0.4 g of ink', place:'montevrain', tier:'C', src:['model','specs'],
       what:'Enough for three kilometres of line.', qty:'0.4 g (C)'}
    ]
  },
  road: {
    title:'The road', legs:[['treslagoas','lehavre'],['shanghai','lehavre'],['manila','lehavre']],
    steps:[
      {id:'carton', kind:'process', name:'Cartons and boxes', place:'treslagoas', tier:'B', src:['model'],
       what:'Corrugated board from kraft pulp: eucalyptus grown on seven-year rotations in Brazil, spruce in Scandinavia, printed and glued into the box of 50.',
       who:'Forestry crews, pulp-mill operators, box-plant workers.',
       owner:'Suzano, Klabin, Smurfit Westrock.'},
      {id:'container', kind:'process', name:'The container', place:'shanghai', tier:'B', src:['model'],
       what:'Almost every shipping container in the world is welded in China from weathering steel.',
       who:'Welders and painters.', owner:'CIMC, Dong Fang International.'},
      {id:'ship', kind:'transport', name:'The ship', place:'manila', tier:'B', src:['ilo','ph-sea'],
       what:'Container lines crew their ships largely from the Philippines, the world\'s largest supplier of seafarers. The ILO minimum basic wage for an able seafarer is $690 a month from January 2026, for contracts that keep crews at sea for months.',
       who:'Ratings and officers; about 550,000 Filipinos at sea.',
       owner:'CMA CGM (Marseille), Maersk, MSC.'},
      {id:'port', kind:'transport', name:'Ports and trucks', place:'lehavre', tier:'B', src:['model'],
       what:'Le Havre or Antwerp out; Newark, Santos or Manaus in. Dockers and crane drivers, then long-haul truckers, then a warehouse picker with a scan gun.',
       who:'Dockers, drivers, pickers.', owner:'Port authorities, terminal operators, retailers\' logistics arms.'},
      {id:'shelf', kind:'retail', name:'The shelf', place:'chicago', tier:'B', src:['br-min','specs'],
       what:'A store keeps about a third of the price for its rent, its staff and its profit. If you pay by card, the network takes its slice before the store sees the rest.',
       who:'Cashiers at $16.60 an hour in Chicago; at the R$1,621 minimum in Brazil; at the SMIC in France.',
       owner:'Walmart, Carrefour, Kalunga, Amazon; the card networks.'}
    ]
  }
};

TP.SHELVES = {
  chicago:{label:'Chicago', price:'$0.33', cents:33, note:'box of 50 at $16.47, US listing, Sep 2026', route:['montevrain','lehavre','newark','chicago']},
  saopaulo:{label:'São Paulo', price:'R$1.30', cents:24, note:'box of 50 at about R$65, Sep 2026 (C)', route:['montevrain','lehavre','manaus','saopaulo']},
  paris:{label:'Paris', price:'€0.44', cents:52, note:'box of 50 at €21.90, EU listing, Sep 2026', route:['montevrain','paris']}
};

/* Part masses (C): estimates that sum to the listed 5.8 g. */
TP.PARTS = [
  {n:1, id:'cap', name:'Cap', material:'Polypropylene, vented since 1991', mass:'1.25 g', chain:'body'},
  {n:2, id:'tip', name:'Tip', material:'Free-machining brass (copper, zinc)', mass:'0.24 g', chain:'tip'},
  {n:3, id:'ball', name:'Ball', material:'Tungsten carbide, cobalt binder, Ø 1.0 mm', mass:'8 mg', chain:'ball'},
  {n:4, id:'tube', name:'Ink tube', material:'Polypropylene', mass:'0.55 g', chain:'body'},
  {n:5, id:'ink', name:'Ink', material:'Oil-based paste, BIC\'s own formula', mass:'0.40 g', chain:'ink'},
  {n:6, id:'barrel', name:'Barrel', material:'Clear general-purpose polystyrene, hexagonal', mass:'3.30 g', chain:'body'},
  {n:7, id:'plug', name:'Plug', material:'Polypropylene, vented', mass:'0.05 g', chain:'body'}
];

/* The regress: typed templates. A child is "kind:name". `care` is terminal on purpose. */
TP.REGRESS = {
  root:{kind:'commodity', name:'this pen', children:['part:the cap','part:the barrel','part:the ink tube','part:the ink','part:the tip','part:the ball','part:the plug','machine:the lathe that cut the tip','machine:the moulding press','machine:the sintering furnace','energy:the electricity','people:the 300 workers at Marne-la-Vallée','capital:Société BIC']},
  templates:{
    part:n=>[`material:the material of ${n}`,`machine:the machine that made ${n}`,`people:the people who made ${n}`],
    material:n=>[`earth:the ore, well or field behind ${n}`,`process:the plant that refined ${n}`,`transport:the ship that carried ${n}`,`capital:the company that sold ${n}`],
    machine:n=>[`material:the steel of ${n}`,`material:the copper windings of ${n}`,`material:the control chips of ${n}`,`people:the toolmakers who built ${n}`,`capital:the firm that sold ${n}`,`energy:the power ${n} draws`],
    people:n=>[`wage:the wages of ${n}`,`care:the unpaid work that gets ${n} to the shift`,`people:the parents who raised ${n}`],
    wage:n=>[`commodity:rice, bread and beans`,`commodity:rent, or a mortgage`,`commodity:bus fare, or fuel`,`commodity:school shoes`,`commodity:a phone`],
    commodity:n=>[`material:the materials of ${n}`,`machine:the machines that made ${n}`,`people:the people who made ${n}`,`capital:whoever owns the brand on ${n}`],
    earth:n=>[`state:the state that sells the licence to ${n}`,`rent:the royalty on ${n}`,`people:the miners or crews at ${n}`,`machine:the trucks, rigs and mills at ${n}`],
    process:n=>[`machine:the reactors and mills of ${n}`,`energy:the power and steam for ${n}`,`people:the shift operators of ${n}`,`capital:the owners of ${n}`],
    transport:n=>[`machine:${n} itself, welded in Korea or China`,`people:the crew of ${n}`,`material:the bunker fuel of ${n}`,`capital:the line that owns ${n}`],
    capital:n=>[`people:the shareholders of ${n}`,`capital:the banks that lend to ${n} and take interest`,`state:the states that tax ${n}`,`people:the managers of ${n}`],
    energy:n=>[`earth:uranium from Kazakhstan, Niger and Canada`,`earth:gas from Norway or Algeria`,`machine:the turbines and the grid`,`people:the plant operators`],
    state:n=>[`people:the officials of ${n}`,`capital:the bondholders of ${n}`,`people:everyone who pays taxes to ${n}`],
    rent:n=>[`capital:the landowner or the treasury that collects ${n}`],
    care:n=>[]
  },
  notes:{
    care:'No price. No ledger. This is where the tree stops being visible to capital, not where it ends.',
    rent:'Rent is paid for permission, not for work. Marx, Capital III: the landowner "reaps where he never sowed."'
  }
};

/* Estimate model. All money in US cents per pen. */
TP.MODEL = {
  defaults:{retail:33, retailShare:0.33, cardFee:0.02, grossMargin:0.488, labourHour:50, pensPerWorkerHour:1190, ebitMargin:0.075, taxRate:0.25, familyShare:0.48},
  compute(p){
    const card = p.retail*p.cardFee;
    const store = p.retail*p.retailShare - card;
    const net = p.retail*(1-p.retailShare);
    const cogs = net*(1-p.grossMargin);
    const labourRaw = (p.labourHour/p.pensPerWorkerHour)*100;
    const labour = Math.min(labourRaw, cogs*0.85);
    const matEnergy = cogs - labour;
    const gross = net - cogs;
    const ebit = net*p.ebitMargin;
    const circ = Math.max(0, gross - ebit);
    const tax = ebit*p.taxRate;
    const after = ebit - tax;
    const family = after*p.familyShare;
    const other = after - family;
    const c = matEnergy, v = labour, s = p.retail - c - v;
    return {card, store, net, cogs, labour, matEnergy, gross, ebit, circ, tax, after, family, other, c, v, s, rate: v>0 ? s/v : Infinity, seconds: 3600/p.pensPerWorkerHour, labourCapped: labourRaw>labour};
  }
};

TP.QUOTES = {
  trivial:'A commodity appears, at first sight, a very trivial thing, and easily understood. Its analysis shows that it is, in reality, a very queer thing, abounding in metaphysical subtleties and theological niceties.',
  fantastic:'There it is a definite social relation between men, that assumes, in their eyes, the fantastic form of a relation between things.',
  hieroglyphic:'It is value, rather, that converts every product into a social hieroglyphic. Later on, we try to decipher the hieroglyphic, to get behind the secret of our own social products.',
  abode:'We therefore take leave for a time of this noisy sphere, where everything takes place on the surface and in view of all men, and follow them both into the hidden abode of production, on whose threshold there stares us in the face "No admittance except on business."',
  vampire:'Capital is dead labour, that, vampire-like, only lives by sucking living labour, and lives the more, the more labour it sucks.',
  petty:'Labour is not the only source of material wealth, of use values produced by labour. As William Petty puts it, labour is its father and the earth its mother.',
  world:'The modern history of capital dates from the creation in the 16th century of a world-embracing commerce and a world-embracing market.',
  science:'Science, generally speaking, costs the capitalist nothing, a fact that by no means hinders him from exploiting it.',
  soil:'All progress in capitalistic agriculture is a progress in the art, not only of robbing the labourer, but of robbing the soil.',
  love:'Commodities are in love with money, but "the course of true love never did run smooth."',
  needle:'Like the wire in the manufacture of needles, which passes through the hands of 72 and sometimes even 92 different detail workmen.',
  steelpen:'The first steel-pens were supplied by the handicraft system, in the year 1820, at £7 4s. the gross; in 1830 they were supplied by manufacture at 8s., and today the factory system supplies them to the trade at from 2 to 6d. the gross.',
  gillott:'Mr. Gillott erected in Birmingham the first steel-pen factory on a large scale. It produced, so early as 1851, over 180,000,000 of pens yearly, and consumed 120 tons of steel. According to the Census of 1861, the number of persons employed was 1,428, of whom 1,268 females from 5 years of age upwards.',
  rosy:'The turning of Africa into a warren for the commercial hunting of black-skins, signalised the rosy dawn of the era of capitalist production.',
  pencil:'Not a single person on the face of this earth knows how to make me.'
};
