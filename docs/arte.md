# Correnteza: arte

Estilo: recorte de papel em camadas visto de cima, azul petróleo, turquesa e laranja.

As imagens foram geradas no Gemini em 23/12/2026, na conta do autor. Os originais estão em `arte/`; as versões usadas pelo jogo, em `assets/`.

## Pedidos

**Folha de sprites** (`arte/folha.jpg`): grade de 4 colunas por 2 linhas sobre fundo liso rosa puro, para recorte. Objetos, na ordem: barquinho, redemoinho, seta de espuma, vitória-régia, pedras, boia, peixe, farol. Instruções que funcionaram: "bem espaçados, sem encostar um no outro nem nas bordas", "sem texto, sem números, sem linhas de grade", "sem sombra no fundo" e proibir a cor do fundo nos objetos.

**Cenário** (`arte/cenario.jpg`): retrato 9:16, correntes de papel com um redemoinho e o barquinho laranja, com o terço de cima quase vazio para o título.

**Ícone** (`arte/icone.png`): três quadrados lado a lado num pedido só, um para cada jogo.

## Recortar de novo

```bash
pip install numpy opencv-python
python3 tools/recortar.py arte/folha.jpg assets barco,redemoinho,seta,vitoria_regia,pedras,boia,peixe,farol
```

O script descobre a cor do fundo, tira o reflexo dela das bordas e salva cada peça em WebP transparente. Os nomes seguem a ordem de leitura; use `-` para pular uma peça.

## Fontes

Em `assets/fontes/`, todas sob a SIL Open Font License: Fredoka.

## Antes de publicar na loja

Confira os termos de uso comercial das imagens do Gemini e a declaração de conteúdo gerado por IA pedida pela Play Store na época.
