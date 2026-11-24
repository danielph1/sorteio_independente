# Origem dos cadastros: dois sites, um Supabase

## O que já existia no banco

- `public.entries.source` armazena o identificador técnico de origem.
- `public.entries.discovery_source` armazena a opção escolhida no formulário (Instagram, Facebook etc.).
- A função `public.register_entry(p jsonb)` recebe `p.source`, salva `left(...,300)` e devolve o mesmo número ao CPF repetido.
- Não é necessária migração de banco para identificar o site.

## Site desta versão

Identificador fixo: `sorteio_independente`. Não muda em função do domínio, anúncio ou parâmetro de URL.

Exemplos de valores gravados em `entries.source`:

- `sorteio_independente`
- `sorteio_independente|utm_source=facebook|utm_medium=paid|utm_campaign=novembro2026`

Exemplo de link de campanha:

`https://cadastrosorteiocestadebebe.vercel.app/?utm_source=instagram&utm_medium=social&utm_campaign=cesta_bebe`

Os UTM são opcionais. Não enviamos para essa coluna CPF, nome, telefone, email, dados gestacionais, referrer completo ou clique ID.

## Identificador do primeiro site

Para diferenciar os dois, o PRIMEIRO site também precisa enviar seu próprio `source`, por exemplo `site_original`, na chamada a `register_entry`. **Não alteramos o primeiro site neste pacote** porque o código atualmente publicado não foi fornecido para inspeção. Não sobrescreva seus arquivos com uma cópia antiga.

Se o primeiro site já enviar um `source` próprio, preserve o valor atual. O relatório `CONSULTAS_ORIGEM.sql` mostrará os valores realmente existentes.

## Importante: rastrear a origem NÃO separa os sorteios

O banco atual tem `draws.id = 1` como único sorteio e a RPC `register_entry` registra neste sorteio. Os dois sites continuam compartilhando CPF, números e ganhador. Se a necessidade for **duas campanhas/sorteios independentes** (cada uma com seus inscritos e resultado), será necessária uma migração específica do banco e adequação dos dois sistemas de administração. Isso não foi feito aqui, para não quebrar o sorteio existente.

## CPFs duplicados e origem

O procedimento existente retorna o número e o protocolo cadastrados para um CPF já existente, sem sobrescrever `source`. Assim a primeira origem permanece preservada, inclusive quando o usuário acessa depois pelo outro site. A consulta de totais conta as inscrições efetivamente novas, não tentativas repetidas.

## Validação

1. Publique este ZIP substituindo só o repositório `sorteio_independente`.
2. Abra o novo site em um link UTM de teste.
3. Faça uma inscrição real de teste apenas se autorizado e com dado consentido; em ambiente de homologação, use cadastro de teste válido.
4. Consulte `CONSULTAS_ORIGEM.sql` no Supabase para confirmar o registro.
5. Não será exibido nenhum campo adicional na interface de cadastro.

O código do segundo site apenas escreve `p.source` na RPC já existente; nenhuma tabela ou função foi modificada.
