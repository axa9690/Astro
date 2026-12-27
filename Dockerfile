# Review deployment (Hugging Face Spaces "Docker" type, or any container host).
# Node + Chromium for the PDF. No database, no secrets.
FROM node:20-bookworm-slim

ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright \
    NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=7860 \
    CHROMIUM_ARGS="--no-sandbox --disable-gpu"

WORKDIR /app
COPY package.json package-lock.json ./
# devDependencies are kept on purpose: the server is started with tsx.
RUN npm ci --include=dev \
 && npx playwright install --with-deps chromium \
 && chmod -R a+rX /ms-playwright \
 && rm -rf /var/lib/apt/lists/*

COPY tsconfig.json ./
COPY src ./src
RUN chown -R node:node /app
USER node

EXPOSE 7860
CMD ["npx", "tsx", "src/server/index.ts"]
