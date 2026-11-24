-- PASSO 2: depois de criar um usuário em Authentication > Users no NOVO projeto
-- Substitua EMAIL_DO_ADMIN@EXEMPLO.COM pelo e-mail desse usuário.
-- Este SQL altera apenas a tabela de administradores do SITE 2.
insert into public.admin_users(user_id, username, name)
select id, email, 'Administrador Site 2' from auth.users
where lower(email) = lower('EMAIL_DO_ADMIN@EXEMPLO.COM')
on conflict (user_id) do nothing;

select user_id, username, name from public.admin_users;
