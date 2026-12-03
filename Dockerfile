FROM node:24-alpine

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /app
RUN chown node:node /app
USER node

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev

COPY --chown=node:node src/ ./src/

EXPOSE 3000
CMD ["node", "src/server.js"]
