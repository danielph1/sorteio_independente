# Meta Pixel — Site 2

**Pixel ID:** `1537296521786528`

- O código-base oficial está **diretamente em `index.html`, dentro de `<head>`**. Não há mais `window.installMetaPixel` ou reinicialização pelo React.
- O arquivo `src/pixel.ts` controla o consentimento e executa `fbq('track', 'Lead')`.
- `src/App.tsx` chama `trackConfirmedLead()` somente após uma inscrição nova confirmada por `register_entry`.
- A caixa **Aceitar medição / Recusar** permanece no formulário.
- Por privacidade, o envio de `PageView` e `Lead` só ocorre após autorização; o código-base já está presente no HTML mesmo antes disso. Se não houver JavaScript, a medição fica desabilitada (o `<noscript><img>` não foi incluído por isso).

## Como verificar na Meta

1. Publique a atualização no Site 2 e abra a URL de produção (não a prévia antiga).
2. Abra o **código-fonte da página** (`Ctrl + U`) e encontre `1537296521786528` e `fbevents.js`.
3. No site, clique em **Aceitar medição** e teste um `PageView` no Gerenciador de Eventos da Meta.
4. Cadastre um CPF ainda não inscrito para verificar `Lead`. Inscrições duplicadas não disparam outro `Lead`.
5. No Brave, desligue o Shields apenas para esse teste, pois ele pode bloquear o carregamento externo do Meta Pixel.

Observação: ter o código no HTML não comprova que a Meta recebeu o evento; confirme em **Eventos de teste**.

## Novo identificador
A Meta forneceu o Pixel **1537296521786528**. Todos os pontos do código-base usam somente esse ID. O `PageView` permanece condicionado ao consentimento. Para provar que o evento chegou ao Gerenciador de Eventos, teste o site publicado e aceite a medição primeiro.
