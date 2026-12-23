FROM node:lts
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY ./dist ./

USER node

CMD ["node", "index.js"]

