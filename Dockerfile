FROM node:24-trixie-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends chromium fonts-freefont-ttf \
    && rm -rf /var/lib/apt/lists/* \
    && install -d -o node -g node /app

ENV PUPPETEER_SKIP_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

WORKDIR /app
USER node

COPY tsconfig.json .
COPY package.json .
COPY package-lock.json .
COPY ./patches ./patches
RUN npm ci

COPY ./src ./src
RUN npm run build

CMD ["npm", "run", "start"]
