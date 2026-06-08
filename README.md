# Calculadora de Tamanho — Color Sports

Widget de recomendação de tamanho de calçado para páginas de produto.  
Desenvolvido para reduzir devoluções por erro de numeração.

---

## Visão geral

O widget é ativado pelo link **"Tabela de medidas"** na página de produto e permite ao cliente descobrir seu tamanho ideal em três modos:

- **Medir o pé** — o cliente informa o comprimento do pé em centímetros
- **Já sei meu número** — converte a partir de um número conhecido em qualquer sistema
- **Converter** — converte entre sistemas BR / US / UK / EU

Suporta **15 marcas** com tabelas específicas, três gêneros (Masculino, Feminino, Infantil) e ajuste por largura do pé (normal, largo, estreito).

---

## Marcas suportadas

| Marca | Observação |
|---|---|
| ASICS | True-to-size |
| Nike | Last generoso — tende a cair grande |
| Adidas | Last estreito — Samba/Campus: subir ½ número |
| New Balance | TTS — versões wide para pé largo |
| Puma | Numeração próxima ao Adidas |
| Reebok | TTS na maioria dos modelos |
| Vans | Last estreito e reto |
| Converse / All Star | Subir ½ a 1 número |
| Mizuno | TTS, numeração próxima ao ASICS |
| Under Armour | Numeração próxima à Nike |
| Skechers | Padrão BR |
| Fila | Padrão BR |
| On Running | EU = BR, last médio |
| Hoka | Last mais largo que a média |
| Padrão / Outra marca | Tabela padrão ABNT brasileira |

---

## Arquivos

```
calculadora-tamanho-colorsports/
├── index.html       # Estrutura HTML — página de produto completa (demo)
├── style.css        # Estilos visuais
├── calculadora.js   # Lógica de cálculo, tabelas por marca e interação
└── README.md        # Este arquivo
```

---

## Como integrar na plataforma

O widget foi desenvolvido em HTML/CSS/JS puro, sem dependências externas.  
Para integrar na plataforma existente:

### 1. Incluir os arquivos

```html
<!-- No <head> da página -->
<link rel="stylesheet" href="calculadora/style.css"/>

<!-- Antes do </body> -->
<script src="calculadora/calculadora.js"></script>
```

### 2. Inserir o bloco HTML do widget

Localizar no `index.html` o bloco delimitado pelos comentários:

```html
<!-- ══ CALCULADORA DE TAMANHO — INÍCIO ══ -->
...
<!-- ══ CALCULADORA DE TAMANHO — FIM ══ -->
```

Inserir esse bloco na página de produto, **logo abaixo dos botões de tamanho**.

### 3. Adicionar o link "Tabela de medidas"

Junto ao seletor de tamanhos, incluir:

```html
<a href="#calc" onclick="abrirCalculadora(event)">
  Tabela de medidas
</a>
```

### 4. IDs obrigatórios no HTML

O widget depende dos seguintes IDs. Não renomear sem atualizar o JS:

| ID / Classe | Descrição |
|---|---|
| `#calc` | Wrapper da calculadora (âncora do link) |
| `#cbody` | Corpo colapsável |
| `#sel-marca` | Select de marca |
| `#in-cm` | Input de comprimento do pé |
| `#in-num` | Input de número atual |
| `#sel-m` | Select de sistema (BR/US/UK/EU) |
| `#in-conv` | Input de conversão |
| `#sel-conv` | Select de direção de conversão |
| `.tam[data-t]` | Botões de tamanho do produto |
| `#toast` | Notificação flutuante |

Lista completa disponível no final de `calculadora.js`.

---

## Como adicionar uma nova marca

1. Criar a tabela de tamanhos no `calculadora.js` seguindo o padrão:

```js
const NOVA_MARCA_MASC = [
  { br: 38, cm: [23.0, 23.5], us: '6', uk: '5', eu: '38' },
  { br: 39, cm: [23.5, 24.0], us: '7', uk: '6', eu: '39' },
  // ...
];
```

2. Adicionar a entrada no objeto `MARCAS`:

```js
const MARCAS = {
  // ...entradas existentes...
  novamarca: {
    lbl:    'Nome da Marca',
    m:      NOVA_MARCA_MASC,
    f:      NOVA_MARCA_FEM,
    i:      BASE_INF,
    dica:   'Texto exibido ao cliente após o resultado.',
    alerta: null, // ou string com aviso de modelo específico
  },
};
```

O select de marca é populado automaticamente — nenhuma alteração no HTML necessária.

---

## Fontes das tabelas de tamanho

- Tabelas oficiais de cada marca
- [B2Online — Tabela de medidas por marca](https://www.b2online.com.br/tabela-interna)
- [LK Sneakers — Guia de tamanhos 2025](https://lksneakers.com.br/pages/guia-de-tamanhos)
- Padrão ABNT para numeração brasileira de calçados

---

## Versão

| Campo | Valor |
|---|---|
| Versão | 1.0.0 |
| Data | Junho/2025 |
| Autor | Nathan de Assis |
| Empresa | Color Sports |
| Contato | [colorsports.com.br](https://www.colorsports.com.br) |
