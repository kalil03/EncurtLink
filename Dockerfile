# Estágio de build
FROM node:18-alpine AS build

# Definir diretório de trabalho
WORKDIR /app

# Copiar arquivos de dependências
COPY package*.json ./

# Instalar dependências
RUN npm ci --only=production

# Estágio de produção
FROM node:18-alpine

# Definir variáveis de ambiente
ENV NODE_ENV=production

# Criar usuário não-root para segurança
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001 -G nodejs

# Definir diretório de trabalho
WORKDIR /app

# Copiar dependências do estágio de build
COPY --from=build --chown=nodejs:nodejs /app/node_modules ./node_modules

# Copiar código-fonte
COPY --chown=nodejs:nodejs . .

# Criar diretório para logs
RUN mkdir -p logs && chown -R nodejs:nodejs logs

# Mudar para usuário não-root
USER nodejs

# Expor porta da aplicação
EXPOSE 3000

# Comando para iniciar a aplicação
CMD ["node", "src/index.js"]