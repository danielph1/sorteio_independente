-- Somente leitura: execute no SQL Editor do MESMO Supabase, após criar a nova campanha.
select id, title, prize, status, starts_at, ends_at, created_at
from public.raffles
order by created_at desc;
-- Copie o id UUID da campanha destinada exclusivamente a este segundo site.
-- Não rode schema.sql de novo; não use o ID da campanha do primeiro site.