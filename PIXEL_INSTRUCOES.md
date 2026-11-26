# Pixel Meta — ativo mediante autorização

Pixel oficial: `1095628273514721`, recebido do proprietário do site.

- `PageView`: disparado quando a pessoa autoriza o uso do Pixel ou abre novamente o site com a autorização armazenada.
- `Lead`: disparado somente após uma **nova** inscrição confirmada pelo Supabase. CPF repetido não dispara `Lead`.
- A autorização é opcional, independente do aceite obrigatório dos termos e do consentimento de WhatsApp.
- Caso o usuário desmarque, enviamos `fbq('consent','revoke')` e não disparamos novos eventos no código do site.
- O Pixel não recebe CPF, telefone, nome, e-mail, semanas de gestação ou data prevista do parto.
- O fallback `<noscript>` foi intencionalmente omitido para evitar rastreamento de pessoas que não consentiram.

Sem variável adicional na Vercel. Mantenha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.

## Caixa de consentimento adicionada
- O Site 2 agora apresenta um aviso discreto fixo no rodapé na primeira visita, com **Recusar** e **Aceitar medição**.
- Aceitar: grava a autorização no navegador e inicia `PageView` via `fbq`.
- Recusar: não carrega o script do Meta Pixel; o formulário continua utilizável.
- A visitante pode reabrir as escolhas em **Configurar medição de visitas**.
- A caixa não altera o `/admin`, o Supabase, as regras de inscrição ou o Pixel ID.
- O navegador pode bloquear scripts de publicidade; confira o Meta Pixel Helper e Eventos de Teste após autorizar.
