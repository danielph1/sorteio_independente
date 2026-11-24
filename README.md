# sorteio_independente — SOMENTE FORMULÁRIO

Versão reformulada conforme a imagem 2 enviada. Uma única página de inscrição no sorteio Cesta Bebê. Não há landing page, apresentação, painel próprio, banners, prêmios adicionais nem menus. Apenas formulário, confirmação do número e os **Termos de Uso** em janela modal.

## 1. Supabase (MESMO banco do primeiro site)

1. Mantenha o projeto Supabase já usado pelo site anterior.
2. Em **SQL Editor**, execute o arquivo **`supabase/atualizacao_formulario.sql`**. Ele adiciona campos ao cadastro sem eliminar tabelas, políticas, participantes nem a função do site anterior. Não execute de novo o `schema.sql` completo do primeiro sistema.
3. Crie uma **nova campanha** na tabela `public.raffles`, com `status = 'active'`, `starts_at` e `ends_at` abrangendo a data atual, e copie seu `id`. Ela precisa ter um ID diferente da campanha do primeiro site.
4. As inscrições deste formulário são gravadas na tabela `public.participants` do mesmo banco, com `raffle_id` da nova campanha. O banco bloqueia CPF e número repetidos **dentro de cada campanha**. O mesmo CPF cadastrado novamente recebe o mesmo número (00000–99999).

**Atenção:** como a tabela usa uma restrição pré-existente de WhatsApp por campanha, o mesmo WhatsApp com CPF diferente é rejeitado. O nome, CPF, telefone, e-mail e dados gestacionais ficam privados pela política RLS do esquema original. A chave `service_role` nunca vai ao frontend.

## 2. Vercel / GitHub

Os arquivos `package.json`, `index.html`, `src`, `vite.config.ts` e `vercel.json` estão **diretamente na raiz do ZIP**. Para substituir o repositório `danielph1/sorteio_independente`, envie o **conteúdo** do ZIP para a raiz desse repositório (não envolva em uma pasta adicional).

Vercel:

- Framework Preset: **Vite**
- Root Directory: `./`
- Install Command: `npm install`
- Build Command: `npm run build`
- Output Directory: `dist`

Environment Variables:

```
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA
VITE_RAFFLE_ID=UUID_DA_NOVA_CAMPANHA
```

Após salvar as variáveis e enviar os arquivos para GitHub, faça um novo deploy. A conexão usa a **mesma URL/chave pública** do primeiro site, mas um `VITE_RAFFLE_ID` novo. Não colocar senhas ou `service_role` no frontend.

## 3. Campos e comportamento

- Nome completo
- CPF (validação dos dígitos verificadores)
- WhatsApp com DDD
- Semanas de gestação
- Cidade, estado
- E-mail
- Data prevista do parto
- Como conheceu o sorteio
- Trabalho com carteira assinada: sim/não
- Aceite do regulamento e Termos de Uso (obrigatório)
- Autorização para novidades via WhatsApp (separada e opcional por respeito à LGPD)
- Após inscrição válida, número com cinco dígitos; se o CPF já estava inscrito, retorna **o mesmo número**.

A janela dos Termos de Uso é a única adição à interface de referência.

## 4. Antes de divulgar o formulário

- Preencha e revise o modelo de Termos de Uso no arquivo `src/App.tsx` (responsável, canal, período, data, entrega do prêmio, elegibilidade e base legal). A página não constitui regulamento completo.
- **A referência menciona resultado pela Loteria Federal**, mas a função de sorteio do primeiro sistema (`draw_winner`) é aleatória e **não** usa a Loteria Federal. Não publique essa alegação como fato até configurar e documentar um método de apuração compatível, ou corrigir essa linha da interface.
- O frontend apenas confirma o número na tela; **não envia WhatsApp automaticamente**. Para o envio real, é necessária uma integração WhatsApp autorizada no backend. O texto de consentimento foi mantido conforme a referência.
- Dados de gestação são sensíveis. Defina retenção, responsável e controles de acesso adequados e verifique autorização aplicável a promoção comercial no Brasil.

## Execução local

```
npm install
cp .env.example .env
# Preencha o .env com chaves públicas e ID da campanha
npm run dev
npm run build
```
