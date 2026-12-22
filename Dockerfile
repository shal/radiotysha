FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8080 STATE=/data/state.json
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY server.mjs game.mjs words.mjs index.html manifest.webmanifest icon.svg icon.png og.png ./
RUN mkdir /data
EXPOSE 8080
CMD ["node", "server.mjs"]
