# Login e cadastro com Google

O frontend usa Google Identity Services e envia o Google ID token para `POST /api/v1/auth/google`. O backend valida a assinatura e os claims do token, confirma que o audience corresponde ao Client ID configurado, e cria ou autentica a conta de estudante. A resposta segue o fluxo normal da plataforma: access token em memória e refresh token em cookie HttpOnly.

## Configuração

1. Crie um OAuth Client ID do tipo **Web application** no Google Cloud Console.
2. Em **Authorized JavaScript origins**, adicione as origens em que o frontend será aberto, por exemplo `http://localhost:3000` e o domínio de produção.
3. Use o mesmo Client ID no frontend e no backend:

   - Frontend: `VITE_GOOGLE_CLIENT_ID` no `.env.local` ou como variável durante o build.
   - Backend: `GOOGLE_CLIENT_ID` no `.env` ou no ambiente do servidor.

4. Reinicie o Vite e o backend depois de configurar as variáveis.

No Cloudflare Workers, `VITE_GOOGLE_CLIENT_ID` também está em `vars` no `wrangler.jsonc`. O Worker expõe esse valor público em `/runtime-config`, usado quando o Client ID não foi incluído durante o build do Vite. Mantenha o valor do painel Cloudflare e o de `wrangler.jsonc` iguais.

O Client ID é público e pode estar no bundle. Não coloque o Client Secret no frontend. Se a variável do frontend estiver vazia, o formulário informa que a configuração é necessária; se a variável do backend estiver vazia, a API responde com serviço indisponível.

## Contas existentes

Contas novas criadas por Google recebem o papel de estudante. O backend guarda o `sub` verificado do Google e usa esse identificador nos próximos logins. Se o e-mail já pertencer a uma conta criada por outro método, o sistema pede que a pessoa entre pelo método original. Não vincula contas apenas porque os e-mails coincidem.
