FROM node:24-trixie-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install --omit=dev
COPY . . 
EXPOSE 3000
CMD ["node", "api/server.js"]
