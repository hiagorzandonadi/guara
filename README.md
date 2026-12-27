<p align="center">
  <a href="https://hiagorzandonadi.github.io/guara/"><img src="capa.jpg" width="100%" alt="Guará: mundo aberto, zumbis e seus amigos na mesma praia" /></a>
</p>

<p align="center">
  <a href="https://github.com/hiagorzandonadi/guara/releases/latest/download/Guara-Instalar.exe"><img src="https://img.shields.io/badge/Baixar_para_Windows-E2301C?style=for-the-badge" alt="Baixar para Windows" /></a>
  <a href="https://hiagorzandonadi.github.io/guara/jogar/"><img src="https://img.shields.io/badge/Jogar_no_navegador-24102C?style=for-the-badge" alt="Jogar no navegador" /></a>
  <a href="https://hiagorzandonadi.github.io/guara/"><img src="https://img.shields.io/badge/Site-FFB03A?style=for-the-badge" alt="Site do jogo" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/github/v/release/hiagorzandonadi/guara?style=flat-square&label=vers%C3%A3o&color=E2301C" alt="Versão atual" />
  <img src="https://img.shields.io/github/downloads/hiagorzandonadi/guara/total?style=flat-square&label=downloads&color=FFB03A" alt="Total de downloads" />
  <img src="https://img.shields.io/badge/gr%C3%A1tis-24102C?style=flat-square" alt="Grátis" />
</p>

**Guará** é um jogo 3D de sobrevivência em primeira pessoa, com mundo aberto e modo online para até quatro amigos. De dia você explora e constrói. De noite os zumbis vêm.

Roda no Windows, no navegador e no celular, sem cadastro com e-mail.

## O jogo

<table>
  <tr>
    <td width="50%"><img src="fotos/acampamento.jpg" alt="Acampamento ao entardecer, com fogueira e uma caminhonete vermelha" /></td>
    <td width="50%"><img src="fotos/noite.jpg" alt="Posto de gasolina à noite, com zumbis no mato e a cidade ao fundo" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="fotos/argola.jpg" alt="Corrida de prancha: guará voando, caixas de item e uma argola de fogo" /></td>
    <td width="50%"><img src="fotos/vagalumes.jpg" alt="Corrida de prancha à noite, com rampa, cristais e vaga-lumes" /></td>
  </tr>
</table>

- **Sobrevivência:** 20 missões, base para construir, carros, avião, helicóptero e dia e noite.
- **22 armas:** com mira, silenciador, pintura, e som e recarga próprios.
- **Online:** até quatro no mesmo mundo, com voz de proximidade e rádio para o grupo.
- **Corrida de prancha:** nove pistas, doze itens, manobras, campeonato, eliminação e contra o relógio.
- **X1:** duelo contra um amigo em uma arena pequena.
- **Sete segredos:** nenhum mapa mostra onde eles estão.

## Como jogar

**No Windows:** baixe o [Guara-Instalar.exe](https://github.com/hiagorzandonadi/guara/releases/latest/download/Guara-Instalar.exe) e abra. O Windows pode mostrar um aviso azul, porque o jogo ainda não tem assinatura paga. Clique em **Mais informações** e em **Executar assim mesmo**.

**No celular ou no navegador:** abra [esta página](https://hiagorzandonadi.github.io/guara/jogar/). Não precisa instalar nada.

<details>
<summary><b>Teclas no computador</b></summary>

<br>

| A pé | | Na corrida de prancha | |
|---|---|---|---|
| `W` `A` `S` `D` | Andar | `A` `D` | Virar |
| `Shift` | Correr | `Espaço` | Pular e segurar a prancha |
| `C` | Agachar ou deslizar | `W` | Mortal, no ar |
| `E` | Pegar, abrir e entrar | `R` | Mortal de costas, no ar |
| `B` | Construir | `Q` | Giro 360, no ar |
| `F` | Picareta | `F` | Soltar o turbo |
| `G` | Granada | `E` | Usar o item |
| `M` | Mapa | `1` a `4` | Frases para os amigos |

</details>

## Por dentro

O jogo é feito em JavaScript puro com [Three.js](https://threejs.org), sem etapa de compilação. Os modelos, as texturas e o cenário nascem no código, por isso o download é pequeno.

| Pasta | O que tem |
|---|---|
| [`jogar/`](jogar) | O jogo inteiro |
| [`programa/`](programa) | A janela do Windows, em Electron |
| [`fotos/`](fotos) e [`armas/`](armas) | Imagens do site, tiradas dentro do jogo |

Para rodar no seu computador:

```
git clone https://github.com/hiagorzandonadi/guara.git
cd guara
python -m http.server 8000
```

Depois abra `http://localhost:8000/jogar/`.

## Criadores

<p align="center">
  <img src="fotos/criadores.jpg" width="720" alt="Tela de abertura do jogo com Juan e Hiagor, criadores do Guará" />
</p>

<p align="center"><b>Juan</b> e <b><a href="https://github.com/hiagorzandonadi">Hiagor Zandonadi</a></b><br>Feito no Brasil</p>
