FROM node:24-slim
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY public ./public
COPY scripts ./scripts
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3100 TRUST_PROXY=1 SQLITE_PATH=/data/sugarless.sqlite
EXPOSE 3100
# The database lives on a mounted volume at /data so accounts survive restarts and redeploys.
CMD ["node", "src/server.mjs"]
