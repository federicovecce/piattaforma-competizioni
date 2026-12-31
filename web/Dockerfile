# Costruisce il sito e lo mette a disposizione degli altri container sulla porta 4173.
# Si costruisce dalla radice del repository, dove si trovano i file di pnpm.
FROM node:24-slim
RUN npm install --global pnpm@12.31.0
WORKDIR /app

# Prima solo gli elenchi delle librerie: se non cambiano, Docker non le reinstalla.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY web/package.json web/
RUN pnpm install --frozen-lockfile --filter web

COPY web web
RUN pnpm --filter web build

WORKDIR /app/web
# Senza "--host" il sito risponderebbe solo dentro il proprio container.
CMD ["node_modules/.bin/vite", "preview", "--host"]
