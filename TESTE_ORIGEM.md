# Testes de atribuição

Testes da lógica da função `buildCadastroSource`:

- URL sem UTM -> `sorteio_independente`
- `?utm_source=facebook&utm_campaign=cesta` -> `sorteio_independente|utm_source=facebook|utm_campaign=cesta`
- `?utm_source=x&cpf=12345678900` -> inclui só `utm_source`; ignora campo `cpf`
- UTMs muito longas -> fonte final limitada a 300 caracteres

O servidor, as funções e as políticas RLS não são modificados. A confirmação de escrita end-to-end no Supabase exige um cadastro de teste e consulta autorizados no projeto correto.
