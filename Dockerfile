FROM node:24-alpine

RUN apk upgrade --no-cache

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev

USER root
RUN rm -rf /usr/local/lib/node_modules/npm /usr/local/bin/npm /usr/local/bin/npx
USER node

COPY --chown=node:node src/ ./src/

EXPOSE 3000
CMD ["node", "src/server.js"]
