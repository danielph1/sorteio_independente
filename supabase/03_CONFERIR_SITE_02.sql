-- EXECUTAR SOMENTE NO BANCO NOVO DO SITE 2 (consultas de leitura)
select id, slug, status, prize_title from public.draws;
select count(*) as total_de_cadastros from public.entries;
select split_part(source, '|', 1) as site_origem, count(*) as cadastros
from public.entries group by 1 order by cadastros desc;
