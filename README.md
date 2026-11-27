# Site 2 — Sorteio Cesta Bebê, banco separado

Este projeto é **independente do Site 1**. Não utilize nenhuma URL ou chave do Supabase anterior.

## 1. Banco novo
Crie um novo projeto no Supabase. Abra o SQL Editor **desse projeto novo** e execute **somente** `supabase/01_BANCO_NOVO_SITE_02.sql`.
O arquivo cria `entries`, `draws`, `settings`, `federal_history`, `audit_log`, `admin_users`, sequência e funções.
Cada participante ganha um número de 00000 a 99999 exclusivo do **Site 2**; CPF único neste banco.
O primeiro banco e seus cadastros não são migrados nem alterados.

## 2. Administrador próprio
No novo projeto: Authentication > Users > Add user. Crie e confirme o e-mail do administrador.
No SQL Editor do mesmo projeto, edite o e-mail em `supabase/02_CADASTRAR_ADMIN.sql` e execute.
O login do primeiro projeto não é automaticamente copiado: são usuários Auth separados.

## 3. Configurar Vercel (projeto do Site 2)
Vercel > Project > Settings > Environment Variables. Substitua as variáveis antigas:

- `VITE_SUPABASE_URL` = URL do **novo** projeto sem `/rest/v1/` — tipo Config.
- `VITE_SUPABASE_ANON_KEY` = chave **publishable** do novo projeto — tipo Config.
- `SUPABASE_SERVICE_ROLE_KEY` = chave **secret/service_role** do novo projeto — tipo Secret, **somente backend**.

O último segredo é necessário para `/api/admin-users` (criar administradores no painel) e `/api/sync-federal` (consultar e registrar o resultado).
Nunca use `VITE_` no nome da chave secreta, nunca a inclua no GitHub.

## 4. Publicar
Substitua os arquivos do repo GitHub do Site 2, faça commit e push e depois Redeploy na Vercel sem reutilizar o build antigo.
Framework Vite, diretório raiz `./`, comando de instalação `npm install`, build `npm run build`, saída `dist`.

URLs: `/` apenas cadastro; `/admin` painel com visão geral, planilha/CSV, apuração e configurações.

## 5. Conferir
No SQL Editor do banco NOVO execute `supabase/03_CONFERIR_SITE_02.sql`.
Após um cadastro de teste no Site 2, o total de `entries` deve aumentar somente no banco novo.
No banco antigo, nenhuma inscrição nova desse teste deve aparecer.

## Notas
- `source` é sempre identificado como `SITE_02`, e as UTMs seguem como sufixo.
- O Pixel `1537296521786528` está instalado na página, condicionado a consentimento.
- O painel `/admin` precisa de um usuário novo do Supabase Auth deste projeto.
- O método de sorteio e a comunicação publicitária devem refletir o regulamento e as autorizações necessárias antes do lançamento.
- Não envie CPF/telefones de participantes para o Pixel; não exponha segredos do Supabase no navegador.

## Aviso de consentimento Meta Pixel
O cadastro público exibe um box no rodapé somente enquanto o visitante não escolheu aceitar/recusar medição. A escolha é opcional e armazenada localmente. O botão **Configurar medição de visitas** permite mudar a escolha. `PageView` requer aceite prévio; `Lead` só é disparado após nova inscrição confirmada. Nenhuma nova variável de ambiente é necessária.


## Pixel atualizado: 1537296521786528
- Este pacote substitui o identificador anterior no `<head>` pelo novo Pixel **1537296521786528**.
- O código-base `fbevents.js` está em `index.html`, com `fbq('init', '1537296521786528')`.
- `src/pixel.ts` mantém `PageView`/`Lead` condicionados à escolha **Aceitar medição** na caixa de consentimento. Sem aceite, o evento não é enviado.
- Inscrições novas confirmadas pelo Supabase geram `Lead`; tentativas com CPF já existente não o geram.
- Não inclui a imagem `<noscript>` fornecida pela Meta porque ela poderia rastrear visitas sem que a pessoa tivesse como escolher consentir quando o JavaScript está desativado.
- Após publicar o novo ZIP, **confirme se a Vercel publicou a nova versão** e teste em Eventos de teste da Meta o Pixel **1537296521786528**. No Brave, extensões anti-rastreamento podem bloquear a Meta mesmo com consentimento.
- Não configure mais o ID antigo neste projeto nem insira uma segunda cópia do Pixel no admin.


## Validacao de WhatsApp (atualizacao)

Apos atualizar o site na Vercel, execute no **Supabase do Site 2** apenas `supabase/04_VALIDAR_TELEFONE_SITE_02.sql`. Leia `VALIDACAO_WHATSAPP.md` para entender as limitacoes. Nao rode o script inicial `01_BANCO_NOVO_SITE_02.sql` novamente, e nao execute este SQL no Site 1.
