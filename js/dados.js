// Clubes participantes de 2027. Formato: nome|sigla|UF ou país|cor1|cor2|estampa|força
// Estampas: s lisa, v listras verticais, h listras horizontais, d faixa diagonal, m metade, c anel
// A força parte da colocação final de 2026 e da divisão de 2027; é uma estimativa, não um dado oficial.
const CORES = { R:'#d3202f', K:'#17181b', W:'#ffffff', B:'#1553b5', G:'#0b7a3e', Y:'#ffcf1a', M:'#7a1230', S:'#6db7e8', O:'#f07a1b', P:'#5b2a86', N:'#14224f' };
const RAW = {
A:`Flamengo|FLA|RJ|R|K|h|87
Palmeiras|PAL|SP|G|W|s|85
Cruzeiro|CRU|MG|B|W|s|84
Fluminense|FLU|RJ|M|G|v|80
Bahia|BAH|BA|B|R|v|79
Athletico-PR|CAP|PR|R|K|v|78
Santos|SAN|SP|W|K|s|77
Atlético-MG|CAM|MG|K|W|v|77
Bragantino|RBB|SP|W|R|s|76
Vasco|VAS|RJ|K|W|d|76
São Paulo|SAO|SP|W|R|h|76
Corinthians|COR|SP|W|K|c|76
Grêmio|GRE|RS|S|K|v|76
Mirassol|MIR|SP|Y|G|s|74
Coritiba|CFC|PR|W|G|h|73
Vitória|VIT|BA|R|K|h|73
Fortaleza|FOR|CE|B|R|h|71
Juventude|JUV|RS|G|W|v|70
Novorizontino|NOV|SP|Y|K|v|70
Vila Nova|VIL|GO|R|W|s|69`,
B:`Botafogo|BOT|RJ|K|W|v|74
Internacional|INT|RS|R|W|s|74
Criciúma|CRI|SC|Y|K|v|68
Atlético-GO|ACG|GO|R|K|h|67
Goiás|GOI|GO|G|W|s|67
Ceará|CEA|CE|K|W|v|67
Remo|REM|PA|N|W|s|67
Chapecoense|CHA|SC|G|W|s|66
Sport|SPT|PE|R|K|h|66
Cuiabá|CUI|MT|G|Y|s|66
São Bernardo|SBE|SP|Y|K|s|65
Operário-PR|OPE|PR|K|W|v|65
CRB|CRB|AL|R|W|s|65
Náutico|NAU|PE|R|W|v|64
Athletic|ATH|MG|K|W|h|64
Botafogo-SP|BSP|SP|R|K|c|63
Santa Cruz|STA|PE|K|R|h|61
Maringá|MGA|PR|K|W|s|61
Ferroviária|FER|SP|M|W|s|60
Inter de Limeira|ILI|SP|K|W|v|60`,
C:`Avaí|AVA|SC|B|W|v|62
América-MG|AME|MG|G|K|v|61
Paysandu|PAY|PA|S|W|v|60
Londrina|LON|PR|S|W|v|59
Ponte Preta|PON|SP|K|W|d|58
Guarani|GUA|SP|G|W|s|58
Botafogo-PB|BPB|PB|K|W|v|57
Ypiranga|YPI|RS|Y|G|v|57
Figueirense|FIG|SC|K|W|v|57
Amazonas|AMZ|AM|Y|K|s|57
Caxias|CAX|RS|M|S|v|57
Ituano|ITU|SP|R|K|s|57
Volta Redonda|VRE|RJ|Y|K|s|57
Brusque|BRU|SC|Y|R|s|57
Barra|BAR|SC|B|Y|s|56
Maranhão|MAC|MA|R|K|v|56
Anápolis|ANA|GO|R|B|v|55
Floresta|FLO|CE|G|W|s|55
ABC|ABC|RN|K|W|v|55
Uberlândia|UBE|MG|G|W|s|54
ASA|ASA|AL|K|W|v|53
Gama|GAM|DF|G|W|s|53
Goiatuba|GTB|GO|B|W|s|52
Nacional-AM|NAC|AM|B|W|s|52`,
D:`Confiança|CON|SE|B|W|s|53
Itabaiana|ITA|SE|B|R|v|53
CSA|CSA|AL|B|W|s|54
Tombense|TOM|MG|R|W|s|53
Joinville|JEC|SC|R|K|s|52
Portuguesa|POR|SP|R|G|h|53
XV de Piracicaba|XVP|SP|K|W|v|50
América-RN|ARN|RN|R|W|s|52
Sampaio Corrêa|SAM|MA|R|Y|v|52
Brasil de Pelotas|BRP|RS|R|K|s|51
São José-RS|SJR|RS|B|W|s|51
Ferroviário|FEC|CE|R|K|h|51
Aparecidense|APA|GO|B|W|s|51
Retrô|RET|PE|Y|B|s|52
Treze|TRZ|PB|K|W|v|50
Campinense|CAM|PB|R|K|v|49
Cascavel|CAS|PR|Y|K|s|51
Altos|ALT|PI|G|W|s|50
Brasiliense|BRA|DF|Y|W|s|49
Pouso Alegre|PAL|MG|R|K|s|49
Manauara|MAN|AM|R|B|s|50
Portuguesa-RJ|PRJ|RJ|R|G|s|49
Marcílio Dias|MDI|SC|R|B|s|49
Santa Catarina|SCA|SC|G|R|s|49
Cianorte|CIA|PR|B|W|s|48
São Luiz|SLZ|RS|R|W|v|49
Novo Hamburgo|NOH|RS|K|W|v|48
Betim|BET|MG|B|W|s|49
Velo Clube|VEL|SP|R|G|s|49
São José-SP|SJE|SP|B|Y|s|48
Capivariano|CAP|SP|R|W|s|48
Primavera|PRI|SP|R|K|v|48
Luverdense|LUV|MT|G|W|v|47
Mixto|MIX|MT|K|W|v|47
Operário-MS|OPM|MS|K|W|s|46
Juazeirense|JUA|BA|Y|R|s|48
Jacuipense|JAC|BA|M|W|s|48
Jequié|JEQ|BA|Y|B|s|46
Maracanã|MRC|CE|B|W|s|48
Iguatu|IGU|CE|B|Y|s|46
Horizonte|HOR|CE|G|Y|s|46
Tuna Luso|TUN|PA|G|W|s|48
Águia de Marabá|AGU|PA|B|W|s|47
Castanhal|CST|PA|Y|K|s|45
Cametá|CMT|PA|R|K|s|44
Nova Iguaçu|NIG|RJ|O|K|s|49
Madureira|MAD|RJ|M|Y|s|48
Bangu|BAN|RJ|R|W|v|47
Boavista|BOA|RJ|G|R|s|48
Sousa|SOU|PB|G|W|s|49
Serra Branca|SBR|PB|G|Y|s|47
Maguary|MGY|PE|B|Y|s|46
Decisão|DEC|PE|R|Y|s|44
Fluminense-PI|FLP|PI|M|G|v|46
Piauí|PIA|PI|R|B|v|45
Atlético-PI|APG|PI|R|K|s|43
Potiguar|POT|RN|R|K|s|44
Sergipe|SER|SE|R|W|s|46
Desportiva Aracaju|DAR|SE|M|W|s|42
Murici|MUR|AL|G|W|s|44
Imperatriz|IMP|MA|R|K|v|47
Moto Club|MOT|MA|R|K|h|47
IAPE|IAP|MA|B|W|s|45
Tocantinópolis|TOC|TO|G|W|s|46
União-TO|UNI|TO|B|W|s|42
Porto Vitória|PVI|ES|P|W|s|46
Rio Branco-VN|RBV|ES|G|W|v|45
Capital|CPT|DF|B|O|s|48
Ceilândia|CEI|DF|K|W|s|47
Sobradinho|SOB|DF|K|Y|s|44
Anapolina|ANP|GO|R|W|v|45
CRAC|CRA|GO|B|Y|s|46
Jataiense|JAT|GO|Y|B|v|44
Agro|AGR|GO|G|Y|v|44
Bataguassu|BAT|MS|R|W|s|42
Ivinhema|IVI|MS|B|W|v|42
North|NOR|MG|K|O|s|47
URT|URT|MG|B|W|s|46
Camboriú|CBU|SC|O|G|s|46
São Joseense|SJO|PR|K|R|s|47
Azuriz|AZU|PR|B|K|s|47
Foz do Iguaçu|FOZ|PR|S|N|s|46
Gramadense|GRA|RS|G|W|s|45
Guarany de Bagé|GBA|RS|R|K|v|47
Rio Branco-AC|RBA|AC|R|W|v|43
Humaitá|HUM|AC|G|W|s|43
Santa Cruz-AC|SCC|AC|R|K|s|41
Trem|TRE|AP|R|K|s|44
Santos-AP|SAP|AP|W|K|s|42
São José-AP|SJA|AP|K|R|s|41
Manaus|MNS|AM|G|K|v|48
Baré|BRE|RR|R|K|s|41
GAS|GAS|RR|G|Y|s|42
Guaporé|GPR|RO|G|Y|s|42
Rondoniense|RON|RO|R|B|s|41
Gazin Porto Velho|GPV|RO|M|Y|s|45`,
L:`River Plate|RIV|ARG|W|R|d|80
Boca Juniors|BOC|ARG|B|Y|h|79
Rosario Central|ROS|ARG|B|Y|v|76
Argentinos Juniors|ARJ|ARG|R|W|s|75
Platense|PLA|ARG|W|M|h|73
Belgrano|BEL|ARG|S|K|s|73
Peñarol|PEN|URU|Y|K|v|75
Nacional-URU|NUR|URU|W|B|s|74
Liverpool|LIV|URU|K|B|v|69
Independiente del Valle|IDV|EQU|K|B|v|75
Macará|MCR|EQU|S|W|s|68
Atlético Nacional|ATN|COL|G|W|v|75
Junior|JUN|COL|R|W|v|73
Santa Fe|SFE|COL|R|W|s|72
Colo-Colo|CCL|CHI|W|K|s|73
Universidad de Chile|UCH|CHI|N|R|s|73
Olimpia|OLI|PAR|W|K|h|72
Libertad|LIB|PAR|K|W|v|72
Nacional-PAR|NPA|PAR|W|N|s|67
Alianza Lima|ALI|PER|N|W|v|72
Universitario|UNV|PER|W|M|s|72
Bolívar|BOL|BOL|S|W|s|70
Always Ready|ALW|BOL|W|R|d|67
Carabobo|CAR|VEN|M|W|s|66
Metropolitanos|MET|VEN|P|W|s|65`
};
// Clubes que só aparecem nos estaduais e na Copa do Brasil. Entram no fim da lista: a posição de cada clube é usada nos jogos salvos.
RAW.X = `Juventus-SP|JUV|SP|M|W|s|48
Noroeste|NOR|SP|R|W|s|50
Sampaio Corrêa-RJ|SCR|RJ|K|W|v|47
Americano|AMO|RJ|K|W|v|43
Democrata-SL|DEM|MG|R|W|s|43
Itabirito|ITB|MG|B|Y|s|45
Villa Nova-MG|VNO|MG|R|W|s|45
Passo Fundo|PFU|RS|R|Y|s|43
Monsoon|MON|RS|N|S|s|45
Paraná|PRC|PR|B|R|v|48
Paranavaí|ACP|PR|R|W|s|43
Concórdia|CON|SC|G|W|v|46
Hercílio Luz|HLU|SC|R|W|s|46
Feira Forte|FFO|BA|G|Y|s|41
Fluminense de Feira|FLF|BA|M|G|v|44
Galícia|GAL|BA|B|W|s|42
Porto-BA|PBA|BA|B|Y|s|42
SSA|SSA|BA|K|S|s|40
Vitória-PE|VPE|PE|R|K|h|40
Central|CEN|PE|K|W|v|45
Íbis|IBI|PE|R|K|s|36
Petrolina|PTR|PE|Y|B|s|42
Icasa|ICA|CE|G|W|s|44
Itapipoca|ITP|CE|G|Y|s|41
Maranguape|MGP|CE|R|W|s|43
Rio Verde|RVE|GO|G|W|s|42
Goianésia|GSA|GO|B|W|s|45
Canaã|CNA|DF|B|Y|s|38
Paranoá|PNO|DF|B|W|s|40
Real Brasília|RBR|DF|B|Y|s|42
Samambaia|SMB|DF|G|Y|s|41
Taguatinga|TAG|DF|B|W|v|38
Operário-VG|OVG|MT|R|W|s|43
Chapada|CPD|MT|O|K|s|39
Sport Sinop|SSI|MT|G|K|s|42
Nova Mutum|NMU|MT|B|W|s|42
União-MT|UMT|MT|R|W|s|43
Cacerense|CAC|MT|G|Y|s|38
Sinop|SIN|MT|G|Y|v|41
Comercial-MS|COM|MS|R|W|s|41
Pantanal|PAN|MS|G|S|s|39
Corumbaense|COR|MS|K|W|v|38
CRA|CRA|MS|B|W|s|37
Dourados|DOU|MS|G|W|s|40
Misto-MS|MTO|MS|R|K|s|37
Naviraiense|NAV|MS|O|K|s|39
Amazônia|AIN|PA|G|Y|s|42
Capitão Poço|CPO|PA|B|Y|s|42
Izabelense|IZA|PA|R|W|s|39
Santa Rosa|SRO|PA|R|K|s|42
São Raimundo-PA|SRP|PA|K|W|v|43
Urumajó|URU|PA|G|W|s|39
Fast|FST|AM|R|B|v|42
Itacoatiara|ITC|AM|G|Y|s|40
Princesa do Solimões|PSO|AM|R|W|s|43
Parintins|PAR|AM|G|R|s|42
Flamengo-PI|FPI|PI|R|K|h|42
Oeirense|OEI|PI|B|W|s|41
River-PI|RVP|PI|R|K|v|44
Teresina|TER|PI|Y|K|s|40
Batalhão|BTL|TO|K|G|s|39
Capital-TO|CTO|TO|O|B|s|41
Guaraí|GUI|TO|G|Y|s|38
Bela Vista|BVI|TO|B|W|s|39
Gurupi|GUR|TO|B|W|v|41
Araguaína|ARA|TO|Y|G|s|42
Ji-Paraná|JIP|RO|B|W|s|41
Genus|GEN|RO|Y|B|s|39
Barcelona-RO|BRO|RO|B|M|v|39
Rolim de Moura|RMO|RO|G|W|s|37
Vilhena|VLH|RO|R|Y|s|38
Galvez|GLV|AC|G|Y|s|42
Independência|IND|AC|R|W|v|41
Adesg|ADE|AC|G|W|s|36
Atlético-AC|AAC|AC|S|W|v|39
Plácido de Castro|PLA|AC|G|Y|v|36
Oratório|ORA|AP|B|Y|s|40
Independente-AP|IAP|AP|G|W|s|41
Ypiranga-AP|YAP|AP|K|B|s|39
Macapá|MCP|AP|B|W|s|37
Cristal|CRT|AP|S|W|s|34
Monte Roraima|MRO|RR|G|S|s|41
Náutico-RR|NRR|RR|R|W|v|38
Progresso|PRG|RR|G|R|s|38
Rio Negro-RR|RNR|RR|K|W|v|36
River-RR|RVR|RR|R|K|v|39
São Raimundo-RR|SRR|RR|B|W|s|42
Sporting-AL|SPO|AL|G|W|h|39
Penedense|PEN|AL|R|W|s|40
Cruzeiro-AL|CAL|AL|B|W|s|41
Coruripe|CRP|AL|G|Y|s|42
América-SE|AMS|SE|R|W|s|38
Atlético Gloriense|AGL|SE|B|K|s|40
Lagarto|LAG|SE|G|W|s|44
Maruinense|MRU|SE|Y|B|s|39
Falcon|FAL|SE|K|Y|s|43
Frei Paulistano|FPA|SE|R|W|v|41
Guarany-SE|GSE|SE|G|W|s|40
Atlético-PB|APB|PB|B|W|s|42
Atlético Santa Rita|ASR|PB|R|K|s|41
Cruzeiro-PB|CPB|PB|B|W|s|39
Esporte de Patos|ESP|PB|R|W|s|41
Nacional de Patos|NPB|PB|G|W|s|43
Laguna|LGN|RN|P|W|s|41
QFC|QFC|RN|B|Y|s|41
Santa Cruz-RN|SRN|RN|R|K|h|41
Palmeira|PMR|RN|G|W|s|37
Alecrim|ALE|RN|G|W|v|39
Luminense|LUM|MA|B|Y|s|39
Olímpia-MA|OLM|MA|B|W|s|38
Lago Verde|LVE|MA|G|W|s|37
Desportiva-ES|DES|ES|M|W|s|44
Estrela do Norte|EST|ES|K|W|v|40
Forte|FTE|ES|G|Y|s|40
Linhares|LIN|ES|B|W|s|39
Real Noroeste|RNO|ES|B|K|s|44
Rio Branco-ES|RBE|ES|K|W|s|45
Serra|SRA|ES|R|K|h|41
Vilavelhense|VLV|ES|R|B|s|39
Vitória-ES|VES|ES|B|W|s|43`;
// Tradicionais do exterior: a cada ano 14 são sorteados para o Mundial (8 da Europa, 2 de cada um dos outros continentes)
RAW.W = `Real Madrid|RMA|ESP|W|Y|s|91
Barcelona|BAR|ESP|B|M|v|91
Atlético de Madrid|ATM|ESP|R|W|v|86
Bayern de Munique|BAY|GER|R|W|s|91
Borussia Dortmund|BVB|GER|Y|K|s|85
Manchester City|MCI|ENG|S|W|s|90
Manchester United|MUN|ENG|R|K|s|86
Liverpool FC|LFC|ENG|R|W|s|89
Arsenal|ARS|ENG|R|W|m|91
Chelsea|CHE|ENG|B|W|s|87
Paris Saint-Germain|PSG|FRA|N|R|d|91
Olympique de Marselha|OM|FRA|W|S|s|82
Milan|MIL|ITA|R|K|v|85
Inter de Milão|INM|ITA|B|K|v|88
Juventus|JVT|ITA|W|K|v|85
Ajax|AJA|NED|W|R|m|79
Benfica|BEN|PTG|R|W|s|82
Porto|FCP|PTG|B|W|v|82
Al-Hilal|HIL|KSA|B|W|s|81
Al-Ittihad|ITT|KSA|Y|K|v|77
Urawa Red Diamonds|URA|JPN|R|K|s|71
Kashima Antlers|KAS|JPN|M|N|s|72
Al-Ahly|AHL|EGY|R|W|s|76
Zamalek|ZAM|EGY|W|R|h|71
Espérance|EST|TUN|R|Y|v|71
Mamelodi Sundowns|SUN|RSA|Y|B|s|73
América do México|AMX|MEX|Y|B|s|76
Chivas|CHV|MEX|R|W|v|73
Monterrey|MTY|MEX|B|W|v|75
Inter Miami|MIA|USA|K|O|s|76`;
const CONT = { AS:['KSA','JPN'], AF:['EGY','TUN','RSA'], NO:['MEX','USA'] };
const PAIS = { ARG:'da Argentina', URU:'do Uruguai', EQU:'do Equador', COL:'da Colômbia', CHI:'do Chile', PAR:'do Paraguai', PER:'do Peru', BOL:'da Bolívia', VEN:'da Venezuela', ESP:'da Espanha', GER:'da Alemanha', ENG:'da Inglaterra', FRA:'da França', ITA:'da Itália', NED:'da Holanda', PTG:'de Portugal', KSA:'da Arábia Saudita', JPN:'do Japão', EGY:'do Egito', TUN:'da Tunísia', RSA:'da África do Sul', MEX:'do México', USA:'dos Estados Unidos' };
const CONTN = { EU:'da Europa', AS:'da Ásia', AF:'da África', NO:'da América do Norte' };
const LINGUA = { ESP:'es', MEX:'es', GER:'de', ENG:'en', USA:'en', RSA:'en', FRA:'fr', ITA:'it', NED:'nl', PTG:0, KSA:'ar', EGY:'ar', TUN:'ar', JPN:'ja' };
const TIMES = [], DIV0 = { A:[], B:[], C:[], D:[], L:[], X:[], W:[] };
for (const d in RAW) for (const l of RAW[d].split('\n')) {
  const [n, s, uf, c1, c2, e, f] = l.split('|');
  DIV0[d].push(TIMES.length);
  TIMES.push({ n, s, uf, c1: CORES[c1], c2: CORES[c2], e, f: +f, ext: d === 'L' ? 'es' : d === 'W' ? LINGUA[uf] : false });
}
// Primeira divisão de cada estadual em 2027 (Amapá e Roraima: a de 2026, sem os rebaixados de Roraima)
const ELITE = Object.fromEntries(`AC:Santa Cruz-AC,Rio Branco-AC,Galvez,Humaitá,Independência,Adesg,Atlético-AC,Plácido de Castro
RO:Guaporé,Rondoniense,Ji-Paraná,Gazin Porto Velho,Genus,Barcelona-RO,Rolim de Moura,Vilhena
AM:Amazonas,Fast,Itacoatiara,Manauara,Manaus,Nacional-AM,Princesa do Solimões,Parintins
RR:Baré,GAS,Monte Roraima,Náutico-RR,Progresso,Rio Negro-RR,River-RR,São Raimundo-RR
AP:São José-AP,Oratório,Santos-AP,Independente-AP,Trem,Ypiranga-AP,Macapá,Cristal
PA:Remo,Paysandu,Tuna Luso,Águia de Marabá,Amazônia,Cametá,Capitão Poço,Castanhal,Izabelense,Santa Rosa,São Raimundo-PA,Urumajó
TO:Tocantinópolis,Batalhão,Capital-TO,Guaraí,Bela Vista,Gurupi,União-TO,Araguaína
MA:IAPE,Maranhão,Moto Club,Sampaio Corrêa,Imperatriz,Luminense,Olímpia-MA,Lago Verde
PI:Altos,Atlético-PI,Flamengo-PI,Fluminense-PI,Oeirense,Piauí,River-PI,Teresina
CE:Ceará,Ferroviário,Floresta,Fortaleza,Horizonte,Icasa,Iguatu,Itapipoca,Maracanã,Maranguape
RN:ABC,América-RN,Laguna,Potiguar,QFC,Santa Cruz-RN,Palmeira,Alecrim
PB:Atlético-PB,Atlético Santa Rita,Botafogo-PB,Campinense,Cruzeiro-PB,Esporte de Patos,Nacional de Patos,Serra Branca,Sousa,Treze
PE:Sport,Náutico,Santa Cruz,Retrô,Maguary,Decisão,Vitória-PE,Central,Íbis,Petrolina
AL:CRB,CSA,ASA,Murici,Sporting-AL,Penedense,Cruzeiro-AL,Coruripe
SE:América-SE,Atlético Gloriense,Confiança,Lagarto,Maruinense,Falcon,Frei Paulistano,Guarany-SE,Itabaiana,Sergipe
BA:Bahia,Vitória,Feira Forte,Fluminense de Feira,Galícia,Jacuipense,Jequié,Juazeirense,Porto-BA,SSA
ES:Desportiva-ES,Estrela do Norte,Forte,Linhares,Porto Vitória,Real Noroeste,Rio Branco-ES,Serra,Vilavelhense,Vitória-ES
RJ:Flamengo,Vasco,Bangu,Sampaio Corrêa-RJ,Volta Redonda,Nova Iguaçu,Fluminense,Botafogo,Madureira,Boavista,Portuguesa-RJ,Americano
MG:América-MG,Atlético-MG,Cruzeiro,Betim,Democrata-SL,Itabirito,North,Pouso Alegre,Tombense,Uberlândia,URT,Villa Nova-MG
DF:Brasiliense,Canaã,Capital,Ceilândia,Gama,Paranoá,Real Brasília,Samambaia,Sobradinho,Taguatinga
GO:Vila Nova,Agro,Anápolis,Rio Verde,Atlético-GO,Aparecidense,Anapolina,Goiatuba,Goiás,CRAC,Goianésia,Jataiense
MT:Mixto,Cuiabá,Luverdense,Operário-VG,Chapada,Sport Sinop,Nova Mutum,União-MT,Cacerense,Sinop
MS:Operário-MS,Comercial-MS,Pantanal,Bataguassu,Corumbaense,CRA,Dourados,Ivinhema,Misto-MS,Naviraiense
SP:Botafogo-SP,Capivariano,Corinthians,Ferroviária,Novorizontino,Guarani,Juventus-SP,Mirassol,Noroeste,Palmeiras,Portuguesa,Primavera,Bragantino,Santos,São Bernardo,São Paulo
PR:Athletico-PR,Coritiba,Londrina,Operário-PR,Maringá,Cianorte,Azuriz,Cascavel,Foz do Iguaçu,Paraná,Paranavaí,São Joseense
SC:Avaí,Barra,Brusque,Camboriú,Chapecoense,Concórdia,Criciúma,Hercílio Luz,Marcílio Dias,Santa Catarina
RS:Grêmio,Internacional,Juventude,Caxias,Ypiranga,Brasil de Pelotas,São José-RS,Guarany de Bagé,Novo Hamburgo,São Luiz,Passo Fundo,Monsoon`.split('\n').map(l => { const [uf, r] = l.split(':'); return [uf, r.split(',').map(n => TIMES.findIndex(t => t.n === n && t.uf === uf))]; }));
const NOMEE = { AC:'Acreano',AL:'Alagoano',AP:'Amapaense',AM:'Amazonense',BA:'Baiano',CE:'Cearense',DF:'Candango',ES:'Capixaba',GO:'Goiano',MA:'Maranhense',MT:'Mato-Grossense',MS:'Sul-Mato-Grossense',MG:'Mineiro',PA:'Paraense',PB:'Paraibano',PR:'Paranaense',PE:'Pernambucano',PI:'Piauiense',RJ:'Carioca',RN:'Potiguar',RS:'Gaúcho',RO:'Rondoniense',RR:'Roraimense',SC:'Catarinense',SP:'Paulista',SE:'Sergipano',TO:'Tocantinense' };
// Libertadores 2027: os sete brasileiros usados na primeira temporada
const LIB0 = ['Flamengo','Palmeiras','Cruzeiro','Fluminense','Bahia','Grêmio','Athletico-PR'];
const UFS = ['AC','RO','AM','RR','AP','PA','TO','MA','PI','CE','RN','PB','PE','AL','SE','BA','ES','RJ','MG','DF','GO','MT','MS','SP','PR','SC','RS'];

const NOMES = 'Adriano,Alan,Alex,Anderson,André,Arthur,Breno,Bruno,Caio,Carlos,Cauã,Cléber,Danilo,Davi,Denílson,Diego,Douglas,Eduardo,Emerson,Éverton,Fábio,Felipe,Fernando,Gabriel,Gilberto,Guilherme,Gustavo,Henrique,Hugo,Igor,Jádson,Jean,Jefferson,João,Jonas,Jorge,José,Juan,Júlio,Kaique,Kauê,Leandro,Léo,Lucas,Luan,Luiz,Marcelo,Marcos,Mateus,Maurício,Michel,Murilo,Natan,Nícolas,Otávio,Pablo,Patrick,Paulo,Pedro,Rafael,Ramon,Renan,Ricardo,Robson,Rodrigo,Rômulo,Ronaldo,Samuel,Sandro,Thiago,Tiago,Vágner,Victor,Vinícius,Vítor,Wallace,Wellington,Wesley,William,Yago,Yuri'.split(',');
const SOBRE = 'Almeida,Alves,Amaral,Andrade,Araújo,Barbosa,Barros,Batista,Borges,Braga,Brito,Campos,Cardoso,Carvalho,Castro,Coelho,Correia,Costa,Cruz,Cunha,Dias,Duarte,Farias,Ferreira,Fonseca,Freitas,Garcia,Gomes,Gonçalves,Lima,Lopes,Macedo,Machado,Maia,Marques,Martins,Matos,Melo,Mendes,Miranda,Monteiro,Moraes,Moreira,Moura,Nascimento,Neves,Nogueira,Nunes,Oliveira,Pacheco,Peixoto,Pereira,Pinheiro,Pires,Queiroz,Ramos,Reis,Rezende,Ribeiro,Rocha,Sales,Santana,Santos,Silva,Silveira,Soares,Souza,Tavares,Teixeira,Torres,Vargas,Viana,Vieira,Xavier'.split(',');
const APELIDOS = 'Alemão,Baiano,Baixinho,Bigode,Bolão,Buiú,Cabeça,Canela,Capixaba,Careca,Carioca,Ceará,Chiquinho,Dentinho,Didico,Dudu,Fininho,Foguete,Formiga,Gaúcho,Geléia,Grafite,Guga,Juninho,Kiko,Lelê,Luizinho,Magrão,Maranhão,Marquinhos,Mineiro,Neguito,Neto,Nenê,Paulinho,Pelezinho,Pingo,Pirulito,Pitbull,Preguinho,Raio,Ratinho,Russo,Sabiá,Soneca,Tatu,Tião,Tico,Tigrão,Toninho,Tuta,Vaguinho,Zé Bala,Zequinha,Zezé'.split(',');
const NOMES_ES = 'Agustín,Alejandro,Andrés,Bruno,Cristian,Diego,Emiliano,Enzo,Facundo,Federico,Franco,Gonzalo,Ignacio,Iván,Javier,Joaquín,Jorge,Juan,Julián,Lautaro,Leandro,Lucas,Luciano,Marcelo,Martín,Matías,Maxi,Nahuel,Nicolás,Pablo,Rodrigo,Santiago,Sebastián,Tomás,Valentín,Walter'.split(',');
const SOBRE_ES = 'Acosta,Aguirre,Álvarez,Benítez,Blanco,Cabrera,Cáceres,Castillo,Díaz,Domínguez,Escobar,Fernández,Figueroa,Flores,Giménez,Godoy,Gómez,González,Herrera,Ledesma,López,Medina,Molina,Morales,Núñez,Ojeda,Paredes,Peralta,Quintero,Ríos,Rojas,Romero,Ruiz,Salazar,Sosa,Suárez,Valdez,Vega,Vera,Zárate'.split(',');

const FORA = { // nomes e sobrenomes dos elencos do exterior
  es:[NOMES_ES, SOBRE_ES],
  en:['Aaron,Adam,Ben,Callum,Charlie,Connor,Daniel,Ethan,George,Harry,Jack,James,Jamie,Josh,Kyle,Liam,Lewis,Mason,Owen,Ryan,Sam,Tom','Allen,Bailey,Barnes,Brooks,Carter,Clarke,Cole,Cooper,Davies,Evans,Foster,Gray,Hughes,Johnson,Kelly,Mills,Palmer,Reid,Shaw,Turner,Walker,Young'],
  de:['Anton,Emil,Felix,Finn,Florian,Jan,Jonas,Julian,Kai,Leon,Lukas,Marco,Max,Moritz,Niklas,Nico,Paul,Philipp,Sven,Timo,Tobias','Bauer,Becker,Braun,Fischer,Hartmann,Hoffmann,Keller,Klein,Koch,Krüger,Lang,Meyer,Neumann,Richter,Schäfer,Schmidt,Schulz,Vogel,Wagner,Weber,Wolf'],
  it:['Alessandro,Andrea,Antonio,Davide,Federico,Filippo,Francesco,Giacomo,Giovanni,Lorenzo,Luca,Marco,Matteo,Nicolò,Paolo,Pietro,Riccardo,Simone,Stefano','Bianchi,Bruno,Colombo,Conti,Costa,De Luca,Esposito,Ferrari,Fontana,Gallo,Greco,Leone,Lombardi,Marino,Moretti,Ricci,Rinaldi,Romano,Russo,Serra'],
  fr:['Adrien,Antoine,Baptiste,Clément,Enzo,Florian,Hugo,Jules,Julien,Karim,Kévin,Léo,Lucas,Mathieu,Maxime,Moussa,Nabil,Ousmane,Théo,Yanis','Bernard,Blanc,Camara,Diallo,Dubois,Durand,Faure,Fournier,Garnier,Girard,Lambert,Laurent,Leroy,Mercier,Moreau,Petit,Robert,Roux,Traoré,Vidal'],
  nl:['Bas,Daan,Finn,Jasper,Jeroen,Joris,Lars,Luuk,Mats,Niels,Pim,Ruben,Sem,Stijn,Thijs,Tim,Tom,Wout','Bakker,De Boer,De Jong,De Vries,Dekker,Hendriks,Jansen,Kok,Kuiper,Mulder,Peters,Smit,Van Dijk,Van den Berg,Visser,Vos'],
  ar:['Abdullah,Ahmed,Ali,Amr,Ayman,Fahad,Hassan,Hussein,Karim,Khaled,Mahmoud,Mohamed,Mostafa,Nasser,Omar,Salem,Sami,Tarek,Yasser,Youssef','Abdelrahman,Al-Amri,Al-Dossari,Al-Harbi,Al-Qahtani,Al-Shehri,Ashour,Ben Ali,Fathi,Gaber,Hamdi,Hassan,Ibrahim,Kamal,Mansour,Nabil,Said,Saleh,Trabelsi'],
  ja:['Daiki,Genki,Hiroki,Hiroto,Kaito,Kazuki,Kenta,Koki,Naoki,Ren,Riku,Ryota,Shota,Sota,Takumi,Yuki,Yuma,Yuta','Endo,Fujita,Hayashi,Ito,Kato,Kobayashi,Matsumoto,Mori,Nakamura,Ogawa,Saito,Sato,Suzuki,Takahashi,Tanaka,Ueda,Watanabe,Yamada,Yamamoto']
};
for (const k in FORA) if (k !== 'es') FORA[k] = FORA[k].map(x => x.split(','));

const ATR = ['Reflexo','Defesa','Passe','Drible','Finalização','Velocidade','Físico'];
const POS = ['GOL','ZAG','LAT','VOL','MEI','ATA'];
const POSN = { GOL:'Goleiro', ZAG:'Zagueiro', LAT:'Lateral', VOL:'Volante', MEI:'Meia', ATA:'Atacante' };
const PESO = {
  GOL:[.8,0,.05,0,0,0,.15], ZAG:[0,.55,.1,0,0,.1,.25], LAT:[0,.3,.2,.15,0,.25,.1],
  VOL:[0,.35,.3,.1,0,.05,.2], MEI:[0,0,.35,.3,.15,.1,.1], ATA:[0,0,.05,.2,.45,.2,.1] };
const PERFIL = {
  GOL:[4,-30,-14,-34,-40,-20,-2], ZAG:[-50,4,-10,-16,-24,-6,3], LAT:[-50,-1,0,0,-14,4,-1],
  VOL:[-50,3,1,-5,-12,-3,2], MEI:[-50,-15,3,3,-1,-1,-5], ATA:[-50,-26,-7,1,4,2,-2] };
// Formações: posição, x (largura) e y (0 é o próprio gol)
const G = ['GOL',.5,.03];
const FORMA = {
  '4-4-2':[G,['LAT',.13,.27],['ZAG',.37,.2],['ZAG',.63,.2],['LAT',.87,.27],['VOL',.36,.42],['VOL',.64,.42],['MEI',.15,.58],['MEI',.85,.58],['ATA',.36,.78],['ATA',.64,.78]],
  '4-3-3':[G,['LAT',.13,.27],['ZAG',.37,.2],['ZAG',.63,.2],['LAT',.87,.27],['VOL',.5,.4],['MEI',.28,.54],['MEI',.72,.54],['ATA',.16,.75],['ATA',.5,.82],['ATA',.84,.75]],
  '4-2-3-1':[G,['LAT',.13,.27],['ZAG',.37,.2],['ZAG',.63,.2],['LAT',.87,.27],['VOL',.36,.41],['VOL',.64,.41],['MEI',.16,.63],['MEI',.5,.62],['MEI',.84,.63],['ATA',.5,.82]],
  '3-5-2':[G,['ZAG',.25,.21],['ZAG',.5,.18],['ZAG',.75,.21],['LAT',.1,.46],['VOL',.35,.4],['VOL',.65,.4],['LAT',.9,.46],['MEI',.5,.6],['ATA',.35,.79],['ATA',.65,.79]],
  '5-3-2':[G,['LAT',.09,.3],['ZAG',.28,.2],['ZAG',.5,.17],['ZAG',.72,.2],['LAT',.91,.3],['VOL',.5,.4],['MEI',.27,.52],['MEI',.73,.52],['ATA',.36,.77],['ATA',.64,.77]] };
