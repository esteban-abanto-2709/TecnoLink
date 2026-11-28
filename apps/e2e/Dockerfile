FROM mcr.microsoft.com/playwright:v1.65.1-noble
WORKDIR /e2e
RUN npm install -g pnpm@11.8.0
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
CMD ["pnpm", "exec", "playwright", "test"]
