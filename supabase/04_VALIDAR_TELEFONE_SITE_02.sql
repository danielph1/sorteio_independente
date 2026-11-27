-- SITE 2 / Sorteio independente - validação de celular na gravação.
-- EXECUTE SOMENTE NO NOVO SUPABASE DO SITE 2. NÃO EXECUTE NO BANCO DO SITE 1.
-- Não altera tabelas, números de sorteio nem inscrições existentes.
-- Adiciona proteção para INSERT e para alteração do campo phone.

BEGIN;

CREATE OR REPLACE FUNCTION public.site2_celular_valido(p_phone text)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
SET search_path = pg_catalog
AS $$
DECLARE
  n text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  ddd text;
  suffix text;
  i int;
  crescentes text := '0123456789';
  decrescentes text := '9876543210';
BEGIN
  IF length(n) = 13 AND left(n, 2) = '55' THEN
    n := substring(n from 3);
  END IF;
  IF length(n) <> 11 OR substring(n from 3 for 1) <> '9' THEN
    RETURN false;
  END IF;

  ddd := substring(n from 1 for 2);
  IF ddd <> ALL (ARRAY[
    '11','12','13','14','15','16','17','18','19',
    '21','22','24','27','28',
    '31','32','33','34','35','37','38',
    '41','42','43','44','45','46','47','48','49',
    '51','53','54','55',
    '61','62','63','64','65','66','67','68','69',
    '71','73','74','75','77','79',
    '81','82','83','84','85','86','87','88','89',
    '91','92','93','94','95','96','97','98','99'
  ]) THEN
    RETURN false;
  END IF;

  suffix := substring(n from 4 for 8);
  IF suffix = repeat(left(suffix, 1), 8)
     OR suffix = repeat(left(suffix, 2), 4)
     OR suffix = repeat(left(suffix, 4), 2)
     OR suffix = ANY (ARRAY['01234567','12345678','23456789','98765432','87654321','76543210'])
  THEN
    RETURN false;
  END IF;

  RETURN true;
END;
$$;

CREATE OR REPLACE FUNCTION public.site2_validar_telefone_inscricao()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, public
AS $$
BEGIN
  IF NOT public.site2_celular_valido(NEW.phone) THEN
    RAISE EXCEPTION 'WhatsApp inválido: use um celular brasileiro real, com DDD, nono dígito e sem sequências fictícias.' USING ERRCODE='23514';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS site2_inscricao_telefone_valido ON public.entries;
CREATE TRIGGER site2_inscricao_telefone_valido
BEFORE INSERT OR UPDATE OF phone ON public.entries
FOR EACH ROW
EXECUTE FUNCTION public.site2_validar_telefone_inscricao();

-- O banco não expõe a função de trigger para chamada pública.
REVOKE EXECUTE ON FUNCTION public.site2_validar_telefone_inscricao() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.site2_celular_valido(text) FROM PUBLIC, anon, authenticated;

COMMIT;

-- Testes somente de leitura: válido = true; inválido = false.
SELECT
  public.site2_celular_valido('21987654320') AS exemplo_formato_valido,
  public.site2_celular_valido('00999999999') AS ddd_invalido,
  public.site2_celular_valido('21999999999') AS repetido_invalido,
  public.site2_celular_valido('21123456789') AS sem_nono_digito;
