# Registro de aberturas

Página compartilhável das cartas abertas (Diego e Guilherme), igual ao espaço
'Cartas abertas': código digitado com sugestões (FRA, FRC, SPG, TFRA, AFRA,
TKFRC, SLD…), número, foil, nome e preço de referência da LigaMagic,
adicionar vários, remover, exportar Archidekt e LigaMagic.

Coleção nova: a página busca a identificação da carta (nome, raridade,
cores, imagem) na API pública do Scryfall por código/número e guarda o
resultado em `dados.scryfall` dentro de `dados/listas.json`, para não
buscar de novo. Preço continua sendo o da LigaMagic, pela coleção
adicionada pelo link.

## Arquitetura (sem token no cliente)

- **GitHub Pages** serve `index.html` + `dados/base-precos.json` (576 itens
  exportados da planilha de menor preço em 16/12/2026) + `dados/listas.json`.
- **Cloudflare Worker gratuito** (`worker.js`, mesmo padrão do painel das
  luzes) recebe as listas da página e grava `dados/listas.json` no
  repositório via API do GitHub. Guilherme só usa a página e a senha de
  acesso; não commita nem mexe no repositório.
- Segredos só no Worker: `GITHUB_TOKEN` (fine-grained PAT, só este
  repositório, permissão Contents: read/write) e `SENHA_ACESSO`.

## O que falta (só o Diego pode fazer, sem passar segredo em chat)

1. Criar o fine-grained PAT no GitHub limitado a
   `DBachiniLima/registro-de-aberturas`, Contents read/write.
2. Criar um Worker gratuito na conta Cloudflare dele (a mesma do painel das
   luzes), colar `worker.js` e cadastrar os segredos `GITHUB_TOKEN` e
   `SENHA_ACESSO` direto no painel do Cloudflare.
3. Publicar estes arquivos no repositório e ligar o GitHub Pages
   (Settings → Pages → branch main, raiz).
4. Preencher `WORKER_URL` no `index.html` com a URL do Worker e republicar.
5. Semear `dados/listas.json` com as listas atuais do espaço
   (Diego 199 itens, Guilherme 141 em 15/12/2026) — exportação Archidekt das
   duas foi conferida em 16/12/2026; a semeadura entra junto da publicação
   para não divergir do espaço.

Sem os passos 1–2 a página abre e funciona localmente, mas não salva no
GitHub (ela avisa isso na tela, sem fingir que salvou).
