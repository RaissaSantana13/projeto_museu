# ------------------------------------
# 1. Estágio de Dependências e Build
# ------------------------------------
FROM node:20-alpine AS builder

WORKDIR /usr/src/app

# Copia manifestos de dependência
COPY package*.json ./

# Instala todas as dependências (inclusive devDependencies para o build)
RUN npm ci

# Copia todo o código-fonte
COPY . .

# Compila a aplicação NestJS
RUN npm run build

# Limpa devDependencies mantendo apenas o necessário para produção
RUN npm prune --production

# ------------------------------------
# 2. Estágio Final de Execução (Leve e Seguro)
# ------------------------------------
FROM node:20-alpine AS runner

WORKDIR /usr/src/app
ENV NODE_ENV=production

# Diretório persistido pelo volume do Compose e gravável pelo usuário da aplicação.
RUN mkdir -p /uploads_projeto_museu \
    && chown node:node /uploads_projeto_museu

# Usuário não-root por segurança
USER node

# Copia apenas os módulos de produção e o build compilado
COPY --chown=node:node --from=builder /usr/src/app/node_modules ./node_modules
COPY --chown=node:node --from=builder /usr/src/app/dist ./dist
COPY --chown=node:node package*.json ./

EXPOSE 3000

CMD ["npm", "run", "start:prod"]

# Alvo opcional para o Compose local com Supabase.
FROM runner AS runner-supabase
USER root
ADD --checksum=sha256:700723581420dd1ac98fd7e9ac529f0ef210eadcaf87fc868a3ad7d114c2f3b7 \
    --chmod=644 \
    https://supabase-downloads.s3-ap-southeast-1.amazonaws.com/prod/ssl/prod-ca-2021.crt \
    /usr/local/share/ca-certificates/supabase-ca.crt
RUN chmod 755 /usr/local/share/ca-certificates
ENV NODE_EXTRA_CA_CERTS=/usr/local/share/ca-certificates/supabase-ca.crt
USER node
RUN test -r "$NODE_EXTRA_CA_CERTS"

# Mantém o alvo padrão da publicação igual ao anterior.
FROM runner AS production
