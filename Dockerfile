FROM node:24-bookworm-slim

WORKDIR /app
ENV NODE_ENV=production APP_HOST=0.0.0.0 BACKUP_ENABLED=false

RUN chown node:node /app
COPY --chown=node:node package.json package-lock.json ./
USER node
RUN npm ci --omit=dev

COPY --chown=node:node backend/src ./backend/src
COPY --chown=node:node database ./database
COPY --chown=node:node frontend ./frontend
COPY --chown=node:node scripts/backup.js scripts/setup.js scripts/extension-roles.js scripts/railway-prepare.js scripts/start-production.js scripts/bulk-demo-seed.js scripts/catalog-coverage-seed.js ./scripts/

CMD ["node", "scripts/start-production.js"]
