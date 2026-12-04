FROM node:24-alpine

ENV NODE_ENV=production
WORKDIR /app

COPY package.json ./
COPY --chown=node:node . .
RUN mkdir -p /app/data && chown -R node:node /app

USER node
EXPOSE 4173

CMD ["npm", "start"]
