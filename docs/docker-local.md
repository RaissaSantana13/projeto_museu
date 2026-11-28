# Teste local de cadastro e confirmação com Docker

O arquivo `docker-compose.local.yml` monta as versões atuais do Next.js e do
NestJS sem alterar o Compose padrão. O frontend usa `http://localhost:6001`,
e a API é publicada apenas para a máquina local, na porta `3000`. Dentro do
Docker, o Next chama `http://backend:3000`. O serviço de túnel é opcional e não
inicia no teste local.
As duas portas precisam estar livres antes de iniciar.

1. Use `nest_museu/.env`, ignorado pelo Git e pelo contexto de build. Se quiser
   um arquivo de teste independente, aponte `MUSEU_DOCKER_ENV_FILE` para ele
   antes de subir o Compose. Use credenciais novas se as antigas foram
   compartilhadas. As variáveis necessárias incluem:

   - Banco: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`, `DB_SCHEMA`.
   - E-mail: `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_SECURE`, `EMAIL_USER`,
     `EMAIL_PASSWORD`, `EMAIL_FROM`.
   - Autenticação: `JWT_ACCESS_TOKEN_SECRET`, `JWT_ACCESS_TOKEN_EXPIRATION_TIME`,
     `JWT_REFRESH_TOKEN_SECRET`, `JWT_REFRESH_TOKEN_EXPIRATION_TIME`,
     `JWT_VERIFICATION_TOKEN_SECRET`.

   O Compose configura o `PGSSLMODE=verify-full` e os links locais de
   confirmação. O arquivo de ambiente não é copiado para nenhuma imagem.

2. Na raiz do repositório, execute:

   ```console
   docker compose -f docker-compose.local.yml up -d --build
   ```

3. Abra `http://localhost:6001/registro` em uma janela privada se houver outra
   sessão do Museu em `localhost`. Cookies do mesmo host podem ser
   compartilhados entre portas.
4. Use um e-mail de teste seu. Faça o cadastro, abra o link recebido nessa
   mesma máquina e confirme se consegue entrar. Se precisar reenviar o link,
   use `/verificar-email`.

Para parar só este teste, sem remover o volume de uploads:

```console
docker compose -f docker-compose.local.yml stop
```

Para testar em outro computador, os links e a origem da aplicação precisam
apontar para um endereço acessível nele. Não compartilhe links contendo tokens
nem arquivos `.env`.
