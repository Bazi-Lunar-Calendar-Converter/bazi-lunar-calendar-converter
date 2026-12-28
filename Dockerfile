FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY server/package.json server/package-lock.json server/
RUN npm ci --omit=dev --prefix server
COPY . .
RUN npm run build
USER node
EXPOSE 3000
CMD ["node", "server/index.js"]
