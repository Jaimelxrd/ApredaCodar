# Verificação de e-mail no cadastro

O cadastro com e-mail e palavra-passe cria a conta como não verificada, envia um código numérico de seis dígitos e encaminha o estudante para a etapa de confirmação. O código expira em 10 minutos, permite até cinco tentativas e novos envios aguardam 60 segundos. A confirmação inicia a sessão normal da plataforma. Contas criadas com Google continuam a usar a verificação fornecida pelo Google.

## Configuração do envio

O backend usa SMTP. Configure `MAIL_ENABLED=true`, `MAIL_FROM`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME` e `SMTP_PASSWORD` no ambiente do backend. O cadastro por e-mail devolve indisponibilidade enquanto o envio SMTP estiver desligado ou sem configuração; não cria uma conta pendente sem conseguir enviar o código.

O formulário de verificação também permite pedir outro código. A API responde de forma genérica para não revelar se um endereço está registado.

Endpoints públicos: `POST /api/v1/auth/register` envia o primeiro código; `POST /api/v1/auth/verify-email` recebe `{ "email", "code" }` e cria a sessão; `POST /api/v1/auth/resend-verification` recebe `{ "email" }` e tenta enviar novamente.

Utilizadores existentes antes desta funcionalidade, sem registo de envio de código, mantêm o acesso atual. A verificação passa a ser obrigatória para novos cadastros por e-mail.
