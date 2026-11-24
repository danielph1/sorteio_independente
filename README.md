# sorteio_independente — formulário de cadastro

Somente o formulário da referência, com Termos de Uso em janela modal.

## Banco de dados existente

Este projeto usa **as funções já existentes** `public.register_entry(p jsonb)` e `public.public_status()` do Supabase e a tabela `entries` indiretamente via RPC. **Não execute SQL de migração.**

**Importante:** o banco atualmente possui um único sorteio (draw `id = 1`), e as funções registram nele. Por isso os dois sites compartilham os mesmos participantes, CPF, números e sorteio. Para campanhas independentes é necessária uma futura mudança planejada do banco e das funções (não incluída neste ZIP).

## Configurar Vercel

- Framework: Vite
- Root Directory: `./`
- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: `dist`
- Variáveis: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (somente chave pública; nunca service_role).
- Remover a antiga `VITE_RAFFLE_ID` da Vercel se desejar, pois ela não é utilizada.

## Comportamento

Envia nome, CPF, WhatsApp, semanas de gestação, cidade, UF, email, previsão de parto, origem, emprego formal e consentimentos à RPC `register_entry`. A resposta inclui `raffle_number`, `protocol` e `existing`. Para CPF já cadastrado, retorna o número existente enquanto o sorteio estiver aberto, conforme a função atual.

O site **não envia WhatsApp automaticamente**; apenas exibe número e protocolo na tela. Para isso, seria necessária integração própria.

## Antes de lançar

Revise os Termos de Uso para incluir identificação da organizadora, datas, regras e forma de contato. Confirme as regras legais aplicáveis. Verifique no Supabase se os papéis públicos possuem permissão EXECUTE nas RPCs, sem expor as tabelas de participantes para leitura pública.

## Instalar e testar

`npm install`
`npm run build`
`npm run dev`

## Correção da tela branca (24/11/2026)

A inicialização do Supabase agora valida a URL e chave sem lançar exceção durante a importação; erros são exibidos no formulário e a árvore React possui proteção de renderização. Substitua **todos** os arquivos no GitHub, confirme a raiz com `package.json` e faça novo deploy. Se o problema persistir, inspecione o Console do navegador (F12) e os assets na aba Network.

Este pacote não altera nenhuma tabela, policy nem função do banco. Teste de build não concluído: npm inacessível neste ambiente.

## Atualização: favicon e Meta Pixel

O favicon SVG está em `public/favicon.svg`; o aviso de modelo incompleto e o botão “Entendi” não existem. A medição Meta Pixel está integrada com autorização **opcional** no formulário. Os dados do banco permanecem os mesmos.

## Atualização: origem de cadastros (24/11/2026)

O site grava `source` com identificador técnico fixo `sorteio_independente` e UTMs opcionais de anúncios, sem novas variáveis de ambiente ou alterações no banco. `discovery_source` permanece sendo o campo manual “Como conheceu o sorteio?”. Veja `ORIGEM_DOS_CADASTROS.md` e `CONSULTAS_ORIGEM.sql`.
