# Validação de WhatsApp — Site 2

## O que foi incluído

- Frontend: DDD brasileiro válido, 11 dígitos, nono dígito e bloqueio de sequências obviamente fictícias. Erro aparece no próprio campo.
- Backend Supabase: `supabase/04_VALIDAR_TELEFONE_SITE_02.sql` cria duas funções e um trigger **apenas para novas inscrições ou atualização do telefone**. Preserva todas as inscrições já existentes e o sorteio.
- Mantidos: campos, /admin, resultado, Meta Pixel `1537296521786528`, identidade visual e integração com banco próprio.

## Publicação (duas partes necessárias)

1. No **Supabase novo do Site 2**, abra SQL Editor e execute **somente** `supabase/04_VALIDAR_TELEFONE_SITE_02.sql` (não execute novamente o `01_BANCO_NOVO_SITE_02.sql`).
2. No GitHub do **Site 2**, substitua os arquivos pelos deste ZIP e publique na Vercel. Não é preciso adicionar variáveis.

## O que a validação não garante

Ela **não comprova que o número existe, recebe mensagens ou pertence à pessoa**. Um número inventado com formato plausível ainda pode passar. Para comprovar posse, é necessário implementar OTP (código por SMS ou WhatsApp) com serviço de envio, custos e controle de tentativas. Não há envio de códigos neste pacote.

## Testes sugeridos

- `(21) 98765-4320`: passa na checagem de formato (exemplo apenas; não é teste de posse).
- `(00) 99999-9999`: rejeitado (DDD inválido).
- `(21) 99999-9999`: rejeitado (sequência fictícia).
- `(21) 12345-6789`: rejeitado (sem nono dígito).
- Um CPF já inscrito continua recebendo seu número antigo, pois `register_entry` devolve a inscrição existente antes de inserir outra; a verificação não altera registros anteriores.
