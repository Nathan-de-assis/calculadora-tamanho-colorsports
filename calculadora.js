/**
 * =============================================================================
 * CALCULADORA DE TAMANHO — COLOR SPORTS
 * =============================================================================
 *
 * Descrição:
 *   Widget de recomendação de tamanho de calçado por medida do pé (cm),
 *   número atual ou conversão entre sistemas (BR/US/UK/EU).
 *   Suporta tabelas específicas por marca, gênero (M/F/Infantil) e largura.
 *
 * Arquivos:
 *   index.html       → estrutura HTML do widget
 *   style.css        → estilos visuais
 *   calculadora.js   → lógica de cálculo e interação (este arquivo)
 *
 * Integração com a plataforma:
 *   O widget é ativado pelo link "Tabela de medidas" na página de produto.
 *   Para integrar em outra plataforma, incluir os três arquivos e garantir
 *   que os IDs do HTML coincidam com os seletores usados neste script.
 *   Consultar a seção "IDs esperados no HTML" ao final deste arquivo.
 *
 * Autor:    Nathan de Assis — Color Sports
 * Versão:   1.0.0
 * Data:     25/05/2026
 * =============================================================================
 */

'use strict';

// =============================================================================
// ESTADO DA APLICAÇÃO
// Objeto central que guarda todas as variáveis de controle.
// Nunca altere esses valores diretamente — use as funções de controle abaixo.
// =============================================================================

const state = {
  genero:      'masculino',  // 'masculino' | 'feminino' | 'infantil'
  metodo:      'medir',      // 'medir' | 'numero' | 'conv'
  largura: {
    medir:     'normal',     // 'normal' | 'largo' | 'estreito'
    numero:    'normal',
  },
  tamanhoSelecionado: 41,
  imagemAtual:        0,
  calculadoraAberta:  true,
  resultadoAtual:     null,  // número BR do último resultado calculado
};


// =============================================================================
// TABELAS DE TAMANHO POR MARCA
//
// Estrutura de cada entrada:
//   { br: <número BR>, cm: [min_cm, max_cm), us: '...', uk: '...', eu: '...' }
//
// A faixa cm usa intervalo fechado no início e aberto no fim: [min, max)
//   Exemplo: cm: [25.0, 25.5] significa pé >= 25.0cm e < 25.5cm = BR 41
//
// Fontes:
//   - Tabelas oficiais de cada marca (Nike, Adidas, ASICS, etc.)
//   - B2Online tabela de medidas por marca (b2online.com.br/tabela-interna)
//   - LK Sneakers guia de tamanhos 2025 (lksneakers.com.br/pages/guia-de-tamanhos)
//   - Padrão ABNT para numeração brasileira de calçados
// =============================================================================

// --- PADRÃO BRASILEIRO (base para marcas sem tabela própria) ----------------

const BASE_MASC = [
  { br: 34, cm: [21.5, 22.0], us: '3',   uk: '2.5', eu: '34' },
  { br: 35, cm: [22.0, 22.5], us: '3.5', uk: '3',   eu: '35' },
  { br: 36, cm: [22.5, 23.0], us: '4',   uk: '3.5', eu: '36' },
  { br: 37, cm: [23.0, 23.5], us: '5',   uk: '4',   eu: '37' },
  { br: 38, cm: [23.5, 24.0], us: '6',   uk: '5',   eu: '38' },
  { br: 39, cm: [24.0, 24.5], us: '7',   uk: '6',   eu: '39' },
  { br: 40, cm: [24.5, 25.0], us: '7.5', uk: '6.5', eu: '40' },
  { br: 41, cm: [25.0, 25.5], us: '8',   uk: '7.5', eu: '41' },
  { br: 42, cm: [25.5, 26.0], us: '9',   uk: '8',   eu: '42' },
  { br: 43, cm: [26.0, 26.5], us: '10',  uk: '9',   eu: '43' },
  { br: 44, cm: [26.5, 27.0], us: '11',  uk: '10',  eu: '44' },
  { br: 45, cm: [27.0, 27.5], us: '12',  uk: '11',  eu: '45' },
  { br: 46, cm: [27.5, 28.5], us: '13',  uk: '12',  eu: '46' },
];

const BASE_FEM = [
  { br: 33, cm: [20.5, 21.0], us: '5',   uk: '3',   eu: '33' },
  { br: 34, cm: [21.0, 21.5], us: '5.5', uk: '3.5', eu: '34' },
  { br: 35, cm: [21.5, 22.0], us: '6',   uk: '4',   eu: '35' },
  { br: 36, cm: [22.0, 22.5], us: '6.5', uk: '4.5', eu: '36' },
  { br: 37, cm: [22.5, 23.0], us: '7',   uk: '5',   eu: '37' },
  { br: 38, cm: [23.0, 23.5], us: '7.5', uk: '5.5', eu: '38' },
  { br: 39, cm: [23.5, 24.0], us: '8.5', uk: '6',   eu: '39' },
  { br: 40, cm: [24.0, 24.5], us: '9',   uk: '6.5', eu: '40' },
  { br: 41, cm: [24.5, 25.0], us: '10',  uk: '7.5', eu: '41' },
  { br: 42, cm: [25.0, 25.5], us: '11',  uk: '8',   eu: '42' },
];

const BASE_INF = [
  { br: 18, cm: [11.0, 12.0], eu: '18' }, { br: 19, cm: [12.0, 13.0], eu: '19' },
  { br: 20, cm: [13.0, 13.5], eu: '20' }, { br: 21, cm: [13.5, 14.0], eu: '21' },
  { br: 22, cm: [14.0, 14.5], eu: '22' }, { br: 23, cm: [14.5, 15.0], eu: '23' },
  { br: 24, cm: [15.0, 15.5], eu: '24' }, { br: 25, cm: [15.5, 16.5], eu: '25' },
  { br: 26, cm: [16.5, 17.0], eu: '26' }, { br: 27, cm: [17.0, 17.5], eu: '27' },
  { br: 28, cm: [17.5, 18.5], eu: '28' }, { br: 29, cm: [18.5, 19.5], eu: '29' },
  { br: 30, cm: [19.5, 20.5], eu: '30' }, { br: 31, cm: [20.5, 21.0], eu: '31' },
  { br: 32, cm: [21.0, 21.5], eu: '32' }, { br: 33, cm: [21.5, 22.0], eu: '33' },
];

// --- NIKE -------------------------------------------------------------------
// Last generoso — a Nike tende a cair grande em relação a outras marcas.
// Air Force 1, SB Dunk e Jordan 1: recomenda-se descer meio número.
// Running (Air Max, Pegasus): geralmente TTS.

const NIKE_MASC = [
  { br: 34,   cm: [21.0, 21.5], us: '3',    uk: '2.5', eu: '34'   },
  { br: 35,   cm: [21.5, 22.0], us: '3.5',  uk: '3',   eu: '35'   },
  { br: 36,   cm: [22.0, 22.5], us: '4',    uk: '3.5', eu: '36'   },
  { br: 37,   cm: [22.5, 23.0], us: '5',    uk: '4',   eu: '37'   },
  { br: 38,   cm: [23.0, 23.5], us: '6',    uk: '5',   eu: '38'   },
  { br: 38.5, cm: [23.3, 23.8], us: '6.5',  uk: '5.5', eu: '38.5' },
  { br: 39,   cm: [23.5, 24.0], us: '7',    uk: '6',   eu: '39'   },
  { br: 39.5, cm: [23.8, 24.3], us: '7.5',  uk: '6.5', eu: '39.5' },
  { br: 40,   cm: [24.0, 24.5], us: '8',    uk: '7',   eu: '40'   },
  { br: 40.5, cm: [24.3, 24.8], us: '8.5',  uk: '7.5', eu: '40.5' },
  { br: 41,   cm: [24.5, 25.0], us: '9',    uk: '8',   eu: '41'   },
  { br: 41.5, cm: [24.8, 25.3], us: '9.5',  uk: '8.5', eu: '41.5' },
  { br: 42,   cm: [25.0, 25.5], us: '10',   uk: '9',   eu: '42'   },
  { br: 42.5, cm: [25.3, 25.8], us: '10.5', uk: '9.5', eu: '42.5' },
  { br: 43,   cm: [25.5, 26.0], us: '11',   uk: '10',  eu: '43'   },
  { br: 44,   cm: [26.0, 26.5], us: '12',   uk: '11',  eu: '44'   },
  { br: 45,   cm: [26.5, 27.0], us: '13',   uk: '12',  eu: '45'   },
  { br: 46,   cm: [27.0, 27.5], us: '14',   uk: '13',  eu: '46'   },
];

const NIKE_FEM = [
  { br: 33,   cm: [20.0, 20.5], us: '5',    uk: '2.5', eu: '33'   },
  { br: 34,   cm: [20.5, 21.0], us: '5.5',  uk: '3',   eu: '34'   },
  { br: 35,   cm: [21.0, 21.5], us: '6',    uk: '3.5', eu: '35'   },
  { br: 35.5, cm: [21.3, 21.8], us: '6.5',  uk: '4',   eu: '35.5' },
  { br: 36,   cm: [21.5, 22.0], us: '7',    uk: '4.5', eu: '36'   },
  { br: 36.5, cm: [21.8, 22.3], us: '7.5',  uk: '5',   eu: '36.5' },
  { br: 37,   cm: [22.0, 22.5], us: '8',    uk: '5.5', eu: '37'   },
  { br: 37.5, cm: [22.3, 22.8], us: '8.5',  uk: '6',   eu: '37.5' },
  { br: 38,   cm: [22.5, 23.0], us: '9',    uk: '6.5', eu: '38'   },
  { br: 38.5, cm: [22.8, 23.3], us: '9.5',  uk: '7',   eu: '38.5' },
  { br: 39,   cm: [23.0, 23.5], us: '10',   uk: '7.5', eu: '39'   },
  { br: 40,   cm: [23.5, 24.0], us: '11',   uk: '8.5', eu: '40'   },
  { br: 41,   cm: [24.0, 24.5], us: '12',   uk: '9.5', eu: '41'   },
];

// --- ADIDAS -----------------------------------------------------------------
// Last mais estreito que a média. Modelos retro (Samba, Campus, Handball):
// recomenda-se subir meio número para pé normal ou largo.

const ADIDAS_MASC = [
  { br: 36,   cm: [22.0, 22.5], us: '4',    uk: '3.5', eu: '36'   },
  { br: 36.5, cm: [22.3, 22.8], us: '4.5',  uk: '4',   eu: '36.5' },
  { br: 37,   cm: [22.5, 23.0], us: '4.5',  uk: '4',   eu: '37'   },
  { br: 37.5, cm: [22.8, 23.3], us: '5',    uk: '4.5', eu: '37.5' },
  { br: 38,   cm: [23.0, 23.5], us: '5.5',  uk: '5',   eu: '38'   },
  { br: 38.5, cm: [23.3, 23.8], us: '6',    uk: '5.5', eu: '38.5' },
  { br: 39,   cm: [23.5, 24.0], us: '6.5',  uk: '6',   eu: '39'   },
  { br: 39.5, cm: [23.8, 24.3], us: '7',    uk: '6.5', eu: '39.5' },
  { br: 40,   cm: [24.0, 24.5], us: '7',    uk: '6.5', eu: '40'   },
  { br: 40.5, cm: [24.3, 24.8], us: '7.5',  uk: '7',   eu: '40.5' },
  { br: 41,   cm: [24.5, 25.0], us: '8',    uk: '7.5', eu: '41'   },
  { br: 41.5, cm: [24.8, 25.3], us: '8.5',  uk: '8',   eu: '41.5' },
  { br: 42,   cm: [25.0, 25.5], us: '8.5',  uk: '8',   eu: '42'   },
  { br: 42.5, cm: [25.3, 25.8], us: '9',    uk: '8.5', eu: '42.5' },
  { br: 43,   cm: [25.5, 26.0], us: '9.5',  uk: '9',   eu: '43'   },
  { br: 44,   cm: [26.0, 26.7], us: '10.5', uk: '10',  eu: '44'   },
  { br: 45,   cm: [26.7, 27.3], us: '11.5', uk: '11',  eu: '45'   },
  { br: 46,   cm: [27.3, 28.0], us: '12.5', uk: '12',  eu: '46'   },
];

const ADIDAS_FEM = [
  { br: 35,   cm: [21.3, 21.8], us: '4',   uk: '3',   eu: '35'   },
  { br: 35.5, cm: [21.5, 22.0], us: '4.5', uk: '3.5', eu: '35.5' },
  { br: 36,   cm: [21.8, 22.3], us: '5',   uk: '3.5', eu: '36'   },
  { br: 36.5, cm: [22.0, 22.5], us: '5.5', uk: '4',   eu: '36.5' },
  { br: 37,   cm: [22.3, 22.8], us: '6',   uk: '4.5', eu: '37'   },
  { br: 37.5, cm: [22.5, 23.0], us: '6.5', uk: '5',   eu: '37.5' },
  { br: 38,   cm: [22.8, 23.3], us: '7',   uk: '5.5', eu: '38'   },
  { br: 38.5, cm: [23.0, 23.5], us: '7.5', uk: '6',   eu: '38.5' },
  { br: 39,   cm: [23.3, 23.8], us: '8',   uk: '6.5', eu: '39'   },
  { br: 40,   cm: [23.8, 24.3], us: '9',   uk: '7',   eu: '40'   },
  { br: 41,   cm: [24.3, 24.8], us: '10',  uk: '7.5', eu: '41'   },
  { br: 42,   cm: [24.8, 25.3], us: '11',  uk: '8.5', eu: '42'   },
];

// --- ASICS ------------------------------------------------------------------
// True-to-size. Modelos de corrida têm folga interna adequada nas faixas.

const ASICS_MASC = BASE_MASC;
const ASICS_FEM  = BASE_FEM;

// --- NEW BALANCE ------------------------------------------------------------
// Geralmente TTS. Linha 990 e 2002R podem cair levemente grandes.
// Disponível em larguras D (normal), 2E e 4E — usar opção "largo" para wide.

const NB_MASC = [
  { br: 36,   cm: [22.0, 22.5], us: '4',    uk: '3.5', eu: '36'   },
  { br: 37,   cm: [22.5, 23.0], us: '4.5',  uk: '4',   eu: '37'   },
  { br: 38,   cm: [23.0, 23.5], us: '5.5',  uk: '5',   eu: '38'   },
  { br: 39,   cm: [23.5, 24.0], us: '6.5',  uk: '6',   eu: '39'   },
  { br: 39.5, cm: [23.8, 24.3], us: '7',    uk: '6.5', eu: '39.5' },
  { br: 40,   cm: [24.0, 24.5], us: '7.5',  uk: '7',   eu: '40'   },
  { br: 40.5, cm: [24.3, 24.8], us: '8',    uk: '7.5', eu: '40.5' },
  { br: 41,   cm: [24.5, 25.0], us: '8.5',  uk: '8',   eu: '41'   },
  { br: 41.5, cm: [24.8, 25.3], us: '9',    uk: '8.5', eu: '41.5' },
  { br: 42,   cm: [25.0, 25.5], us: '9.5',  uk: '9',   eu: '42'   },
  { br: 42.5, cm: [25.3, 25.8], us: '10',   uk: '9.5', eu: '42.5' },
  { br: 43,   cm: [25.5, 26.0], us: '10.5', uk: '10',  eu: '43'   },
  { br: 44,   cm: [26.0, 26.5], us: '11.5', uk: '11',  eu: '44'   },
  { br: 45,   cm: [26.5, 27.0], us: '12.5', uk: '12',  eu: '45'   },
  { br: 46,   cm: [27.0, 27.5], us: '13.5', uk: '13',  eu: '46'   },
];

const NB_FEM = [
  { br: 34,   cm: [20.5, 21.0], us: '5.5', uk: '3',   eu: '34'   },
  { br: 35,   cm: [21.0, 21.5], us: '6',   uk: '3.5', eu: '35'   },
  { br: 35.5, cm: [21.3, 21.8], us: '6.5', uk: '4',   eu: '35.5' },
  { br: 36,   cm: [21.5, 22.0], us: '7',   uk: '4.5', eu: '36'   },
  { br: 36.5, cm: [21.8, 22.3], us: '7.5', uk: '5',   eu: '36.5' },
  { br: 37,   cm: [22.0, 22.5], us: '8',   uk: '5.5', eu: '37'   },
  { br: 37.5, cm: [22.3, 22.8], us: '8.5', uk: '6',   eu: '37.5' },
  { br: 38,   cm: [22.5, 23.0], us: '9',   uk: '6.5', eu: '38'   },
  { br: 39,   cm: [23.0, 23.5], us: '10',  uk: '7.5', eu: '39'   },
  { br: 40,   cm: [23.5, 24.0], us: '11',  uk: '8.5', eu: '40'   },
  { br: 41,   cm: [24.0, 24.5], us: '12',  uk: '9.5', eu: '41'   },
];

// --- PUMA -------------------------------------------------------------------
const PUMA_MASC = [
  { br: 36, cm: [22.0, 22.5], us: '4',   uk: '3',   eu: '36' },
  { br: 37, cm: [22.5, 23.0], us: '5',   uk: '4',   eu: '37' },
  { br: 38, cm: [23.0, 23.5], us: '6',   uk: '5',   eu: '38' },
  { br: 39, cm: [23.5, 24.0], us: '6.5', uk: '5.5', eu: '39' },
  { br: 40, cm: [24.0, 24.5], us: '7.5', uk: '6.5', eu: '40' },
  { br: 41, cm: [24.5, 25.0], us: '8.5', uk: '7.5', eu: '41' },
  { br: 42, cm: [25.0, 25.5], us: '9',   uk: '8',   eu: '42' },
  { br: 43, cm: [25.5, 26.0], us: '10',  uk: '9',   eu: '43' },
  { br: 44, cm: [26.0, 26.5], us: '11',  uk: '10',  eu: '44' },
  { br: 45, cm: [26.5, 27.0], us: '12',  uk: '11',  eu: '45' },
  { br: 46, cm: [27.0, 27.5], us: '13',  uk: '12',  eu: '46' },
];

const PUMA_FEM = [
  { br: 35, cm: [21.0, 21.5], us: '5',    uk: '3',   eu: '35' },
  { br: 36, cm: [21.5, 22.0], us: '6',    uk: '4',   eu: '36' },
  { br: 37, cm: [22.0, 22.5], us: '7',    uk: '5',   eu: '37' },
  { br: 38, cm: [22.5, 23.0], us: '8',    uk: '5.5', eu: '38' },
  { br: 39, cm: [23.0, 23.5], us: '8.5',  uk: '6',   eu: '39' },
  { br: 40, cm: [23.5, 24.0], us: '9.5',  uk: '7',   eu: '40' },
  { br: 41, cm: [24.0, 24.5], us: '10.5', uk: '8',   eu: '41' },
];

// --- REEBOK -----------------------------------------------------------------
const REEBOK_MASC = [
  { br: 36, cm: [22.0, 22.5], us: '4',  uk: '3.5', eu: '36' },
  { br: 37, cm: [22.5, 23.0], us: '5',  uk: '4',   eu: '37' },
  { br: 38, cm: [23.0, 23.5], us: '6',  uk: '5',   eu: '38' },
  { br: 39, cm: [23.5, 24.0], us: '7',  uk: '6',   eu: '39' },
  { br: 40, cm: [24.0, 24.5], us: '8',  uk: '7',   eu: '40' },
  { br: 41, cm: [24.5, 25.0], us: '9',  uk: '8',   eu: '41' },
  { br: 42, cm: [25.0, 25.5], us: '10', uk: '9',   eu: '42' },
  { br: 43, cm: [25.5, 26.0], us: '11', uk: '10',  eu: '43' },
  { br: 44, cm: [26.0, 26.5], us: '12', uk: '11',  eu: '44' },
  { br: 45, cm: [26.5, 27.0], us: '13', uk: '12',  eu: '45' },
];

const REEBOK_FEM = [
  { br: 34, cm: [20.5, 21.0], us: '5',   uk: '3',   eu: '34' },
  { br: 35, cm: [21.0, 21.5], us: '6',   uk: '4',   eu: '35' },
  { br: 36, cm: [21.5, 22.0], us: '7',   uk: '5',   eu: '36' },
  { br: 37, cm: [22.0, 22.5], us: '7.5', uk: '5.5', eu: '37' },
  { br: 38, cm: [22.5, 23.0], us: '8.5', uk: '6',   eu: '38' },
  { br: 39, cm: [23.0, 23.5], us: '9',   uk: '7',   eu: '39' },
  { br: 40, cm: [23.5, 24.0], us: '10',  uk: '8',   eu: '40' },
  { br: 41, cm: [24.0, 24.5], us: '11',  uk: '9',   eu: '41' },
];

// --- VANS -------------------------------------------------------------------
// Last estreito e reto. Pé largo: subir 1 número.

const VANS_MASC = [
  { br: 36, cm: [22.0, 22.5], us: '4',  uk: '3.5',  eu: '36' },
  { br: 37, cm: [22.5, 23.0], us: '5',  uk: '4.5',  eu: '37' },
  { br: 38, cm: [23.0, 23.5], us: '6',  uk: '5.5',  eu: '38' },
  { br: 39, cm: [23.5, 24.0], us: '7',  uk: '6.5',  eu: '39' },
  { br: 40, cm: [24.0, 24.5], us: '8',  uk: '7.5',  eu: '40.5' },
  { br: 41, cm: [24.5, 25.0], us: '9',  uk: '8.5',  eu: '41' },
  { br: 42, cm: [25.0, 25.5], us: '10', uk: '9.5',  eu: '42' },
  { br: 43, cm: [25.5, 26.0], us: '11', uk: '10.5', eu: '43' },
  { br: 44, cm: [26.0, 26.5], us: '12', uk: '11.5', eu: '44' },
  { br: 45, cm: [26.5, 27.0], us: '13', uk: '12.5', eu: '45' },
];

const VANS_FEM = [
  { br: 34, cm: [20.5, 21.0], us: '5',    uk: '3.5', eu: '34' },
  { br: 35, cm: [21.0, 21.5], us: '6',    uk: '4.5', eu: '35' },
  { br: 36, cm: [21.5, 22.0], us: '7',    uk: '5.5', eu: '36' },
  { br: 37, cm: [22.0, 22.5], us: '7.5',  uk: '6',   eu: '37' },
  { br: 38, cm: [22.5, 23.0], us: '8.5',  uk: '7',   eu: '38' },
  { br: 39, cm: [23.0, 23.5], us: '9.5',  uk: '8',   eu: '39' },
  { br: 40, cm: [23.5, 24.0], us: '10.5', uk: '9',   eu: '40' },
];

// --- CONVERSE / ALL STAR ----------------------------------------------------
// Last estreito. Subir meio a 1 número para pé normal/largo.
// Fonte: B2Online — alerta "FORMA GRANDE, compre 1 número menor"
// (na prática: medir o pé e usar a tabela abaixo é mais preciso)

const CONVERSE_MASC = [
  { br: 36, cm: [22.5, 23.0], us: '4',  uk: '3.5',  eu: '36' },
  { br: 37, cm: [23.0, 23.5], us: '5',  uk: '4.5',  eu: '37' },
  { br: 38, cm: [23.5, 24.0], us: '6',  uk: '5.5',  eu: '38' },
  { br: 39, cm: [24.0, 24.5], us: '7',  uk: '6.5',  eu: '39' },
  { br: 40, cm: [24.5, 25.0], us: '8',  uk: '7.5',  eu: '40' },
  { br: 41, cm: [25.0, 25.5], us: '9',  uk: '8.5',  eu: '41' },
  { br: 42, cm: [25.5, 26.0], us: '10', uk: '9.5',  eu: '42' },
  { br: 43, cm: [26.0, 26.5], us: '11', uk: '10.5', eu: '43' },
  { br: 44, cm: [26.5, 27.0], us: '12', uk: '11.5', eu: '44' },
];

const CONVERSE_FEM = [
  { br: 34, cm: [21.0, 21.5], us: '5',  uk: '3', eu: '34' },
  { br: 35, cm: [21.5, 22.0], us: '6',  uk: '4', eu: '35' },
  { br: 36, cm: [22.0, 22.5], us: '7',  uk: '5', eu: '36' },
  { br: 37, cm: [22.5, 23.0], us: '8',  uk: '6', eu: '37' },
  { br: 38, cm: [23.0, 23.5], us: '9',  uk: '7', eu: '38' },
  { br: 39, cm: [23.5, 24.0], us: '10', uk: '8', eu: '39' },
  { br: 40, cm: [24.0, 24.5], us: '11', uk: '9', eu: '40' },
];

// --- MIZUNO -----------------------------------------------------------------
// True-to-size, numeração muito próxima do ASICS.
const MIZUNO_MASC = BASE_MASC;
const MIZUNO_FEM  = BASE_FEM;

// --- UNDER ARMOUR -----------------------------------------------------------
// Numeração próxima à Nike. HOVR: TTS.
const UA_MASC = NIKE_MASC;
const UA_FEM  = NIKE_FEM;

// --- SKECHERS ---------------------------------------------------------------
const SKECHERS_MASC = BASE_MASC;
const SKECHERS_FEM  = BASE_FEM;

// --- FILA -------------------------------------------------------------------
const FILA_MASC = BASE_MASC;
const FILA_FEM  = BASE_FEM;

// --- ON RUNNING -------------------------------------------------------------
// Numeração EU = BR. Last de largura média.
const ON_MASC = [
  { br: 38, cm: [23.5, 24.0], us: '6',  uk: '5.5',  eu: '38' },
  { br: 39, cm: [24.0, 24.5], us: '7',  uk: '6.5',  eu: '39' },
  { br: 40, cm: [24.5, 25.0], us: '8',  uk: '7.5',  eu: '40' },
  { br: 41, cm: [25.0, 25.5], us: '9',  uk: '8.5',  eu: '41' },
  { br: 42, cm: [25.5, 26.0], us: '10', uk: '9.5',  eu: '42' },
  { br: 43, cm: [26.0, 26.5], us: '11', uk: '10.5', eu: '43' },
  { br: 44, cm: [26.5, 27.0], us: '12', uk: '11.5', eu: '44' },
  { br: 45, cm: [27.0, 27.5], us: '13', uk: '12.5', eu: '45' },
];

const ON_FEM = [
  { br: 36, cm: [22.0, 22.5], us: '6',  uk: '4', eu: '36' },
  { br: 37, cm: [22.5, 23.0], us: '7',  uk: '5', eu: '37' },
  { br: 38, cm: [23.0, 23.5], us: '8',  uk: '6', eu: '38' },
  { br: 39, cm: [23.5, 24.0], us: '9',  uk: '7', eu: '39' },
  { br: 40, cm: [24.0, 24.5], us: '10', uk: '8', eu: '40' },
  { br: 41, cm: [24.5, 25.0], us: '11', uk: '9', eu: '41' },
];

// --- HOKA -------------------------------------------------------------------
// Last mais largo que a média. Pode descer meio número para pé estreito.
const HOKA_MASC = [
  { br: 38, cm: [23.0, 23.5], us: '6',  uk: '5',  eu: '38'   },
  { br: 39, cm: [23.5, 24.0], us: '7',  uk: '6',  eu: '39'   },
  { br: 40, cm: [24.0, 24.5], us: '8',  uk: '7',  eu: '40.5' },
  { br: 41, cm: [24.5, 25.0], us: '9',  uk: '8',  eu: '42'   },
  { br: 42, cm: [25.0, 25.5], us: '10', uk: '9',  eu: '43'   },
  { br: 43, cm: [25.5, 26.0], us: '11', uk: '10', eu: '44'   },
  { br: 44, cm: [26.0, 26.5], us: '12', uk: '11', eu: '45'   },
  { br: 45, cm: [26.5, 27.0], us: '13', uk: '12', eu: '46'   },
];

const HOKA_FEM = [
  { br: 35, cm: [21.0, 21.5], us: '5',  uk: '3.5', eu: '36' },
  { br: 36, cm: [21.5, 22.0], us: '6',  uk: '4.5', eu: '37' },
  { br: 37, cm: [22.0, 22.5], us: '7',  uk: '5.5', eu: '38' },
  { br: 38, cm: [22.5, 23.0], us: '8',  uk: '6.5', eu: '39' },
  { br: 39, cm: [23.0, 23.5], us: '9',  uk: '7.5', eu: '40' },
  { br: 40, cm: [23.5, 24.0], us: '10', uk: '8.5', eu: '41' },
];


// =============================================================================
// MAPA DE MARCAS
//
// Cada entrada contém:
//   lbl    → nome exibido no select
//   m/f/i  → tabela masculino / feminino / infantil
//   dica   → texto exibido ao cliente após o resultado
//   alerta → aviso adicional para modelos específicos (null se não houver)
//
// Para adicionar uma nova marca: copie uma entrada, altere os dados e
// adicione a tabela correspondente acima.
// =============================================================================

const MARCAS = {
  padrao: {
    lbl: 'Padrão / Outra marca',
    m: BASE_MASC, f: BASE_FEM, i: BASE_INF,
    dica: 'Tabela padrão brasileira. Se souber a marca, selecione-a para maior precisão.',
    alerta: null,
  },
  nike: {
    lbl: 'Nike',
    m: NIKE_MASC, f: NIKE_FEM, i: BASE_INF,
    dica: 'Nike tem numeração <strong>generosa</strong> — tende a cair grande. Se você usa 41 em outras marcas, experimente 40.5 ou 41 na Nike.',
    alerta: 'Air Force 1 / SB Dunk / Jordan 1: considere descer meio número.',
  },
  adidas: {
    lbl: 'Adidas',
    m: ADIDAS_MASC, f: ADIDAS_FEM, i: BASE_INF,
    dica: 'Adidas tem last mais <strong>estreito</strong>. Samba, Campus, Handball Spezial: recomenda-se subir meio número.',
    alerta: 'Adidas Samba / Campus: suba ½ número para mais conforto.',
  },
  asics: {
    lbl: 'ASICS',
    m: ASICS_MASC, f: ASICS_FEM, i: BASE_INF,
    dica: 'ASICS é <strong>true-to-size</strong>. Modelos de corrida têm folga interna adequada.',
    alerta: null,
  },
  nb: {
    lbl: 'New Balance',
    m: NB_MASC, f: NB_FEM, i: BASE_INF,
    dica: 'New Balance é <strong>TTS</strong>. Disponível em larguras D (normal), 2E e 4E — prefira a versão wide para pé largo.',
    alerta: 'Modelos 990 / 2002R: alguns clientes relatam cair levemente grande.',
  },
  puma: {
    lbl: 'Puma',
    m: PUMA_MASC, f: PUMA_FEM, i: BASE_INF,
    dica: 'Puma segue numeração próxima ao Adidas. Last de largura média.',
    alerta: null,
  },
  reebok: {
    lbl: 'Reebok',
    m: REEBOK_MASC, f: REEBOK_FEM, i: BASE_INF,
    dica: 'Reebok é <strong>TTS</strong> na maioria dos modelos clássicos (Classic Leather, Club C).',
    alerta: null,
  },
  vans: {
    lbl: 'Vans',
    m: VANS_MASC, f: VANS_FEM, i: BASE_INF,
    dica: 'Vans tem last <strong>estreito e reto</strong>. Old Skool e Authentic: TTS para pé normal. Pé largo: suba 1 número.',
    alerta: 'Pé largo: suba 1 número. Pé estreito: TTS ou desça ½.',
  },
  mizuno: {
    lbl: 'Mizuno',
    m: MIZUNO_MASC, f: MIZUNO_FEM, i: BASE_INF,
    dica: 'Mizuno é <strong>TTS</strong>, numeração muito próxima do ASICS.',
    alerta: null,
  },
  ua: {
    lbl: 'Under Armour',
    m: UA_MASC, f: UA_FEM, i: BASE_INF,
    dica: 'Under Armour segue numeração próxima à Nike. Linha HOVR: TTS.',
    alerta: null,
  },
  skechers: {
    lbl: 'Skechers',
    m: SKECHERS_MASC, f: SKECHERS_FEM, i: BASE_INF,
    dica: 'Skechers usa padrão BR standard. Modelos com memory foam: TTS.',
    alerta: null,
  },
  fila: {
    lbl: 'Fila',
    m: FILA_MASC, f: FILA_FEM, i: BASE_INF,
    dica: 'Fila usa numeração padrão brasileira.',
    alerta: null,
  },
  converse: {
    lbl: 'Converse / All Star',
    m: CONVERSE_MASC, f: CONVERSE_FEM, i: BASE_INF,
    dica: 'Converse / All Star tem last <strong>estreito</strong>. Recomenda-se subir meio a 1 número.',
    alerta: 'Chuck Taylor: suba ½ a 1 número para pé normal ou largo.',
  },
  on: {
    lbl: 'On Running',
    m: ON_MASC, f: ON_FEM, i: BASE_INF,
    dica: 'On Running usa numeração EU = BR e last de largura média. TTS na maioria dos modelos.',
    alerta: null,
  },
  hoka: {
    lbl: 'Hoka',
    m: HOKA_MASC, f: HOKA_FEM, i: BASE_INF,
    dica: 'Hoka tem last <strong>mais largo</strong> que a média. Pé estreito: pode descer ½ número.',
    alerta: null,
  },
};


// =============================================================================
// FUNÇÕES AUXILIARES
// =============================================================================

/**
 * Retorna a marca atualmente selecionada no select.
 * Se o select não existir ou o valor for inválido, retorna o padrão.
 */
function marcaAtual() {
  const valor = document.getElementById('sel-marca')?.value || 'padrao';
  return MARCAS[valor] || MARCAS.padrao;
}

/**
 * Retorna a tabela correta de acordo com a marca e o gênero ativos.
 */
function tabelaAtual() {
  const marca = marcaAtual();
  if (state.genero === 'feminino') return marca.f;
  if (state.genero === 'infantil') return marca.i || BASE_INF;
  return marca.m;
}

/**
 * Busca na tabela o item correspondente ao comprimento do pé em cm.
 * Retorna { r: item, i: indice } ou null se fora do intervalo.
 *
 * @param {number} cm - Comprimento do pé em centímetros
 */
function buscarPorCm(cm) {
  const tabela = tabelaAtual();
  for (let i = 0; i < tabela.length; i++) {
    if (cm >= tabela[i].cm[0] && cm < tabela[i].cm[1]) {
      return { r: tabela[i], i };
    }
  }
  // Se o cm for maior que todos os limites, retorna o maior tamanho disponível
  if (cm >= tabela[tabela.length - 1].cm[1]) {
    return { r: tabela[tabela.length - 1], i: tabela.length - 1 };
  }
  return null;
}

/**
 * Busca na tabela pelo número BR.
 * Usa comparação com tolerância para suportar meios-números (ex: 41.5).
 *
 * @param {number} br - Número BR desejado
 */
function buscarPorBR(br) {
  const tabela = tabelaAtual();
  const i = tabela.findIndex(x => Math.abs(x.br - br) < 0.01);
  return i >= 0 ? { r: tabela[i], i } : null;
}

/**
 * Aplica o ajuste de largura: largo = sobe 1 posição, estreito = desce 1.
 * Math.min/max evitam sair dos limites do array.
 *
 * @param {number} idx     - Índice atual na tabela
 * @param {string} largura - 'normal' | 'largo' | 'estreito'
 */
function ajustarLargura(idx, largura) {
  const tabela = tabelaAtual();
  if (largura === 'largo')    return { r: tabela[Math.min(idx + 1, tabela.length - 1)], i: Math.min(idx + 1, tabela.length - 1) };
  if (largura === 'estreito') return { r: tabela[Math.max(idx - 1, 0)], i: Math.max(idx - 1, 0) };
  return { r: tabela[idx], i: idx };
}

/**
 * Monta o HTML das equivalências internacionais (US, UK, EU).
 *
 * @param {object} item - Entrada da tabela
 */
function formatarEquivalencias(item) {
  const partes = [];
  if (item.us) partes.push(`<span class="eq">US ${item.us}</span>`);
  if (item.uk) partes.push(`<span class="eq">UK ${item.uk}</span>`);
  if (item.eu) partes.push(`<span class="eq">EU ${item.eu}</span>`);
  return partes.join('');
}


// =============================================================================
// EXIBIÇÃO DO RESULTADO
// =============================================================================

/**
 * Exibe o resultado na interface.
 * Se item for null, mostra estado de erro.
 *
 * @param {object|null} item  - Entrada da tabela com o tamanho encontrado
 * @param {string}      dica  - Texto explicativo (pode conter HTML)
 * @param {string[]}    chips - Tags informativas
 * @param {string}      tipo  - 'ok' | 'warn' | 'err'
 */
function exibirResultado(item, dica, chips, tipo) {
  const caixaResultado = document.getElementById('res');
  const cartao         = document.getElementById('res-card');

  caixaResultado.className = 'res show';
  cartao.className = 'res-card ' + (tipo || 'ok');

  if (!item) {
    document.getElementById('rn').innerHTML    = '—<span class="res-br">BR</span>';
    document.getElementById('req').innerHTML   = '';
    document.getElementById('rdica').innerHTML = 'Medida fora do intervalo. Verifique a medição ou selecione outra marca.';
    document.getElementById('rchips').innerHTML = '';
    state.resultadoAtual = null;
    return;
  }

  state.resultadoAtual = item.br;

  document.getElementById('rn').innerHTML     = item.br + '<span class="res-br">BR</span>';
  document.getElementById('req').innerHTML    = formatarEquivalencias(item);
  document.getElementById('rdica').innerHTML  = dica;
  document.getElementById('rchips').innerHTML = chips.map(c => `<span class="chip">${c}</span>`).join('');

  // Marca visualmente o tamanho na grade de botões
  document.querySelectorAll('.tam').forEach(b => b.classList.remove('rec'));
  const botaoTamanho = document.querySelector(`.tam[data-t="${Math.round(item.br)}"]`);
  if (botaoTamanho && !botaoTamanho.classList.contains('sem')) {
    botaoTamanho.classList.add('rec');
  }
}

/** Limpa o resultado e remove marcação da grade de tamanhos. */
function limparResultado() {
  document.getElementById('res').className = 'res';
  document.querySelectorAll('.tam').forEach(b => b.classList.remove('rec'));
  state.resultadoAtual = null;
}

/** Atualiza a caixa de dica de marca e recalcula. */
function atualizarDicaMarca() {
  const marca  = marcaAtual();
  const caixa  = document.getElementById('dica-marca');
  if (!caixa) return;

  let html = `<strong>${marca.lbl}:</strong> ${marca.dica}`;
  if (marca.alerta) {
    html += `<br/><span style="color:#b56c00">⚠ ${marca.alerta}</span>`;
  }
  caixa.innerHTML    = html;
  caixa.style.display = 'block';

  executarCalculo();
}


// =============================================================================
// FUNÇÕES DE CÁLCULO
// =============================================================================

/** Calcula pelo comprimento do pé em cm (painel "Medir o pé"). */
function calcularPorCm() {
  const valor = parseFloat(document.getElementById('in-cm').value);
  if (!valor || valor < 10) { limparResultado(); return; }

  const encontrado = buscarPorCm(valor);
  if (!encontrado) { exibirResultado(null); return; }

  const largura = state.largura.medir;
  const ajustado = ajustarLargura(encontrado.i, largura);
  const marca    = marcaAtual();

  // Aviso se o pé está nos últimos 0.3 cm da faixa (limite superior)
  const proximoDoLimite = (encontrado.r.cm[1] - valor) < 0.3;

  let dica = proximoDoLimite
    ? `Pé de <strong>${valor.toFixed(1)} cm</strong> está próximo do limite desta faixa — considere subir 1 número para maior conforto. `
    : `Pé de <strong>${valor.toFixed(1)} cm</strong>. `;

  dica += marca.dica;
  if (largura === 'largo')    dica += ' Pé largo: subimos 1 número.';
  if (largura === 'estreito') dica += ' Pé estreito: descemos 1 número.';

  exibirResultado(ajustado.r, dica, ['Medida do pé'], proximoDoLimite ? 'warn' : 'ok');
}

/** Calcula a partir de um número já conhecido (painel "Já sei meu número"). */
function calcularPorNumero() {
  const valor = parseFloat(document.getElementById('in-num').value);
  const sistema = document.getElementById('sel-m')?.value || 'br';
  if (!valor) { limparResultado(); return; }

  // Conversão para BR conforme o sistema de origem
  let numeroBR = valor;
  if (sistema === 'us') numeroBR = state.genero === 'feminino' ? Math.round(valor * 2 + 32) / 2 : Math.round(valor * 2 + 33) / 2;
  else if (sistema === 'uk') numeroBR = Math.round(valor * 2 + 34) / 2;
  else if (sistema === 'eu') numeroBR = Math.round(valor);

  const encontrado = buscarPorBR(numeroBR) || buscarPorBR(Math.round(numeroBR));
  if (!encontrado) { exibirResultado(null); return; }

  const largura  = state.largura.numero;
  const ajustado = ajustarLargura(encontrado.i, largura);
  const marca    = marcaAtual();

  const labelSistema = { br: 'BR', us: 'US', uk: 'UK', eu: 'EU' };
  let dica = `Número <strong>${valor} ${labelSistema[sistema]}</strong> = <strong>${numeroBR} BR</strong>. ${marca.dica}`;
  if (largura === 'largo')    dica += ' Pé largo: subimos 1 número.';
  if (largura === 'estreito') dica += ' Pé estreito: descemos 1 número.';

  exibirResultado(ajustado.r, dica, ['Conversão de número'], 'ok');
}

/** Converte entre sistemas (painel "Converter"). */
function calcularConversao() {
  const valor  = parseFloat(document.getElementById('in-conv')?.value);
  const direcao = document.getElementById('sel-conv')?.value || 'us';
  if (!valor) { limparResultado(); return; }

  let numeroBR = valor;
  if (direcao === 'us') numeroBR = state.genero === 'feminino' ? Math.round(valor * 2 + 32) / 2 : Math.round(valor * 2 + 33) / 2;
  else if (direcao === 'uk') numeroBR = Math.round(valor * 2 + 34) / 2;
  else if (direcao === 'eu') numeroBR = Math.round(valor);

  const encontrado = buscarPorBR(numeroBR) || buscarPorBR(Math.round(numeroBR));
  if (!encontrado) { exibirResultado(null); return; }

  const marca = marcaAtual();
  const labelSistema = { us: 'US', uk: 'UK', eu: 'EU', br: 'BR' };
  const dica = `<strong>${valor} ${labelSistema[direcao]}</strong> = <strong>${encontrado.r.br} BR</strong>. ${marca.dica}`;

  exibirResultado(encontrado.r, dica, ['Conversão'], 'ok');
}

/** Executa o cálculo do método atualmente ativo. */
function executarCalculo() {
  if (state.metodo === 'medir')  calcularPorCm();
  else if (state.metodo === 'numero') calcularPorNumero();
  else calcularConversao();
}


// =============================================================================
// AÇÕES DA INTERFACE
// =============================================================================

/**
 * Aplica o tamanho recomendado na grade de botões de tamanho do produto.
 * Chamado pelo botão "Selecionar" dentro do resultado.
 */
function aplicarTamanho() {
  if (!state.resultadoAtual) return;

  const numeroBotao = Math.round(state.resultadoAtual);
  const botao = document.querySelector(`.tam[data-t="${numeroBotao}"]`);

  if (botao && !botao.classList.contains('sem')) {
    document.querySelectorAll('.tam').forEach(b => b.classList.remove('on', 'rec'));
    botao.classList.add('on');
    state.tamanhoSelecionado = numeroBotao;
    exibirToast(`Tamanho <span class="g">${numeroBotao}</span> selecionado!`);
    botao.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  } else {
    const label = state.resultadoAtual % 1 ? state.resultadoAtual + ' (meio número)' : numeroBotao;
    exibirToast(`Tamanho ${label} não disponível neste produto.`);
  }
}

/** Abre/fecha o painel da calculadora. */
function alternarCalculadora() {
  state.calculadoraAberta = !state.calculadoraAberta;
  document.getElementById('cbody').classList.toggle('open', state.calculadoraAberta);
  document.getElementById('cchev').classList.toggle('open', state.calculadoraAberta);
}

/**
 * Abre a calculadora e scrolla até ela.
 * Chamado pelo link "Tabela de medidas".
 */
function abrirCalculadora(evento) {
  evento.preventDefault();

  if (!state.calculadoraAberta) {
    state.calculadoraAberta = true;
    document.getElementById('cbody').classList.add('open');
    document.getElementById('cchev').classList.add('open');
  }

  const elementoCalc = document.getElementById('calc');
  elementoCalc.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  // Pulso visual de destaque
  elementoCalc.style.transition  = 'box-shadow .3s';
  elementoCalc.style.boxShadow   = '0 0 0 3px rgba(0,184,154,.45)';
  setTimeout(() => { elementoCalc.style.boxShadow = '0 2px 12px rgba(0,184,154,.15)'; }, 900);
}

/** Muda o gênero ativo (Masculino / Feminino / Infantil). */
function selecionarGenero(elemento) {
  document.querySelectorAll('.gtab').forEach(t => t.classList.remove('on'));
  elemento.classList.add('on');
  state.genero = elemento.dataset.g;
  limparResultado();
  ['in-cm', 'in-num', 'in-conv'].forEach(id => {
    const input = document.getElementById(id);
    if (input) input.value = '';
  });
}

/** Muda o método ativo (medir / número / converter). */
function selecionarMetodo(elemento) {
  document.querySelectorAll('.mtab').forEach(t => t.classList.remove('on'));
  elemento.classList.add('on');
  state.metodo = elemento.dataset.m;
  document.querySelectorAll('.mpanel').forEach(p => p.classList.remove('on'));
  document.getElementById('p-' + state.metodo).classList.add('on');
  limparResultado();
}

/** Muda a largura ativa e recalcula. */
function selecionarLargura(elemento, contexto) {
  document.querySelectorAll(`#lg-${contexto} .lbtn`).forEach(b => b.classList.remove('on'));
  elemento.classList.add('on');
  state.largura[contexto] = elemento.dataset.l;
  if (contexto === 'medir') calcularPorCm();
  else calcularPorNumero();
}

/** Abre/fecha as instruções de como medir o pé. */
function alternarInstrucoes() {
  const passos   = document.getElementById('isteps');
  const chevron  = document.getElementById('ichev');
  const estaAberto = passos.classList.contains('open');
  passos.classList.toggle('open', !estaAberto);
  chevron.classList.toggle('open', !estaAberto);
}

/** Seleciona um tamanho na grade de botões. */
function selecionarTamanho(elemento) {
  document.querySelectorAll('.tam').forEach(b => b.classList.remove('on', 'rec'));
  elemento.classList.add('on');
  state.tamanhoSelecionado = parseInt(elemento.dataset.t);
}

/** Incrementa ou decrementa a quantidade no controle +/-. */
function alterarQuantidade(delta) {
  const input = document.getElementById('qty');
  let valor = parseInt(input.value) + delta;
  if (valor < 1)  valor = 1;
  if (valor > 99) valor = 99;
  input.value = valor;
}

/** Simula adição ao carrinho (integrar com a plataforma). */
function adicionarAoCarrinho() {
  exibirToast(`Tamanho ${state.tamanhoSelecionado} adicionado à <span class="g">sacola</span>!`);
}

/** Aplica máscara de CEP (XXXXX-XXX) enquanto o usuário digita. */
function mascaraCep(input) {
  let valor = input.value.replace(/\D/g, '').slice(0, 8);
  if (valor.length > 5) valor = valor.slice(0, 5) + '-' + valor.slice(5);
  input.value = valor;
}

/** Navega para a imagem anterior na galeria. */
function imagemAnterior() {
  const thumbs = document.querySelectorAll('.thumb[data-i]');
  state.imagemAtual = (state.imagemAtual - 1 + thumbs.length) % thumbs.length;
  thumbs.forEach((t, i) => t.classList.toggle('on', i === state.imagemAtual));
}

/** Navega para a próxima imagem na galeria. */
function proximaImagem() {
  const thumbs = document.querySelectorAll('.thumb[data-i]');
  state.imagemAtual = (state.imagemAtual + 1) % thumbs.length;
  thumbs.forEach((t, i) => t.classList.toggle('on', i === state.imagemAtual));
}

/** Abre/fecha um item do acordeão. */
function alternarAcordeon(id) {
  const corpo    = document.getElementById('a-' + id);
  const chevron  = document.getElementById('ch-' + id);
  const estaAberto = corpo.classList.contains('open');
  corpo.classList.toggle('open', !estaAberto);
  chevron.classList.toggle('open', !estaAberto);
}

/** Exibe notificação flutuante (toast) na tela por 2,8 segundos. */
let _timerToast;
function exibirToast(mensagem) {
  const elemento = document.getElementById('toast');
  elemento.innerHTML = mensagem;
  elemento.classList.add('show');
  clearTimeout(_timerToast);
  _timerToast = setTimeout(() => elemento.classList.remove('show'), 2800);
}

/** Popula o select de marca com as entradas do mapa MARCAS. */
function popularSelectMarca() {
  const select = document.getElementById('sel-marca');
  if (!select) return;
  select.innerHTML = Object.entries(MARCAS)
    .map(([chave, marca]) => `<option value="${chave}">${marca.lbl}</option>`)
    .join('');
}


// =============================================================================
// INICIALIZAÇÃO
// Executa após o HTML estar completamente carregado.
// =============================================================================

document.addEventListener('DOMContentLoaded', () => {

  // Popula o select de marca
  popularSelectMarca();

  // Eventos de input em tempo real
  document.getElementById('in-cm').addEventListener('input', calcularPorCm);
  document.getElementById('in-num').addEventListener('input', calcularPorNumero);
  document.getElementById('sel-m').addEventListener('change', calcularPorNumero);
  document.getElementById('in-conv').addEventListener('input', calcularConversao);
  document.getElementById('sel-conv').addEventListener('change', calcularConversao);

  // Clique nas thumbnails da galeria
  document.querySelectorAll('.thumb[data-i]').forEach((thumb, indice) => {
    thumb.addEventListener('click', () => {
      state.imagemAtual = indice;
      document.querySelectorAll('.thumb[data-i]').forEach((t, j) => {
        t.classList.toggle('on', j === indice);
      });
    });
  });

});


// =============================================================================
// IDs ESPERADOS NO HTML (referência para integração)
// =============================================================================
//
// Calculadora:
//   #calc          → wrapper da calculadora (âncora do link "Tabela de medidas")
//   #cbody         → corpo colapsável da calculadora
//   #cchev         → ícone de chevron no cabeçalho
//   #sel-marca     → select de marca
//   #dica-marca    → div que exibe a dica da marca selecionada
//   .gtab          → botões de gênero (data-g="masculino|feminino|infantil")
//   .mtab          → botões de método (data-m="medir|numero|conv")
//   .mpanel        → painéis de cada método (id="p-medir|p-numero|p-conv")
//   #in-cm         → input de comprimento do pé
//   #in-num        → input de número atual
//   #sel-m         → select de sistema (BR/US/UK/EU)
//   #in-conv       → input de conversão
//   #sel-conv      → select de direção de conversão
//   .lbtn          → botões de largura (data-l="normal|largo|estreito")
//   #lg-medir      → container dos botões de largura do painel medir
//   #lg-numero     → container dos botões de largura do painel número
//   #isteps        → div dos passos de instrução (colapsável)
//   #ichev         → chevron das instruções
//   #res           → container do resultado
//   #res-card      → cartão interno do resultado
//   #rn            → número BR resultante
//   #req           → equivalências US/UK/EU
//   #rdica         → texto de dica do resultado
//   #rchips        → chips do resultado
//
// Produto:
//   .tam           → botões de tamanho (data-t="38|39|40...")
//   .tam.sem       → tamanho esgotado
//   #qty           → input de quantidade
//   #toast         → notificação flutuante
//   .thumb[data-i] → thumbnails da galeria
//   .a-{id}        → corpo do acordeão
//   .ch-{id}       → chevron do acordeão
//
// =============================================================================
