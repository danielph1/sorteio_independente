# Meu Doce Presente — segundo site independente

Frontend React + Vite independente do projeto anterior. Publicação e domínio próprios; reutiliza o **mesmo Supabase** e as tabelas já existentes (`raffles`, `participants`, `winners`). Não há novo painel `/admin`: a administração é feita no painel do primeiro projeto. Este segundo frontend recebe inscrições apenas para uma campanha, identificada por `VITE_RAFFLE_ID`.

## Instruções

1. No **painel administrativo do primeiro site**, crie uma nova campanha para a cesta e configure título, prêmio, regras, data inicial e final e status **Ativo**. Não reutilize o ID da campanha anterior.
2. No Supabase, vá até **Table Editor > raffles** e copie o `id` da campanha criada (UUID). Você também pode executar a consulta disponível em `supabase/consultar-campanhas.sql`.
3. Faça o upload **desta pasta para um repositório GitHub novo** (não substitua arquivos do projeto anterior).
4. Crie um **novo projeto na Vercel**, importando esse novo repositório. Framework **Vite**, **Root Directory `./`**. O arquivo `vercel.json` já determina `installCommand: npm install`, `buildCommand: npm run build` e `outputDirectory: dist`. Não troque o comando de instalação pelo comando de build.
5. No novo projeto Vercel configure exatamente:
   - `VITE_SUPABASE_URL`: a mesma URL do Supabase do primeiro site;
   - `VITE_SUPABASE_ANON_KEY`: a mesma chave pública `anon`/publishable;
   - `VITE_RAFFLE_ID`: UUID da **nova campanha**.
6. Faça **Redeploy**. Teste o cadastro e confirme em `participants` que a inscrição recebeu o `raffle_id` da nova campanha.

Para execução local: Node 20+, `npm install`, copie `.env.example` como `.env`, preencha as variáveis e execute `npm run dev`.

## Banco de dados

**Não execute novamente** o `schema.sql` do projeto anterior. Este pacote **não cria nem altera tabelas ou políticas**. Depende do esquema e da função RPC `register_participant` já instalados no primeiro projeto. Cada participante tem `raffle_id`; o banco garante unicidade de `(raffle_id, phone)`, permitindo campanhas separadas. Ganhadoras continuam sendo sorteadas no painel original, que vê todas as campanhas.

O site público usa somente a chave pública do Supabase. **Nunca configure uma chave `service_role`/secret no frontend.** As políticas RLS e a função de cadastro devem permanecer ativas.

## Notas antes de publicar

- O conteúdo da página de privacidade é um **modelo**: informe o responsável, canal de contato e regulamento final antes de coletar dados reais.
- A participação de gestantes envolve informação potencialmente sensível. Minimize a coleta e valide a base legal com orientação especializada.
- Sorteios promocionais no Brasil podem precisar de autorização. Verifique antes do lançamento.
- Não foi possível inspecionar fielmente o layout do site Manus informado: a página pública só forneceu título/elemento externo, sem o conteúdo renderizado. Esta é uma implementação original com o tema solicitado.
- A variável `VITE_RAFFLE_ID` é um seletor de campanha **público, não uma barreira de autorização**. O isolamento entre sites no painel depende de permissões específicas de administração, se houver administradores distintos. No esquema original, todos os administradores autorizados veem todos os sorteios.

## Correção do erro ENOENT no deploy (24/11/2026)

O log mostrou que a Vercel executava **`npm run build` como comando de instalação** e não encontrava `/vercel/path0/package.json`. Foi atualizado `vercel.json` para declarar os comandos certos. Este ZIP foi reempacotado **sem pasta extra no topo**: `package.json`, `index.html`, `vite.config.ts` e `vercel.json` estão diretamente na raiz.

Para atualizar o repositório **`sorteio_independente`**, extraia o ZIP na raiz do repositório e faça commit/push dos arquivos (não comite o ZIP como se fosse o projeto). Na Vercel, configure Root Directory como `./`. Se houver uma pasta duplicada `sorteio_independente/` que não contém o app, não selecione essa pasta como Root Directory.

Em **Settings > Build and Deployment** na Vercel, confirme se não ficou um override manual invertido. A configuração deste repositório explicita os comandos, mas **Root Directory** é configurado no painel da Vercel, não no `vercel.json`.

Verificações feitas neste pacote: estrutura do ZIP na raiz e arquivos JSON válidos. **Não foi possível executar `npm install` / `npm run build` neste ambiente devido à falha de resolução de DNS de `registry.npmjs.org`**; sucesso do deploy precisa ser confirmado na Vercel.
