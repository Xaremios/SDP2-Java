FROM node:23-bullseye-slim AS build

WORKDIR /app

COPY package.json ./
COPY yarn.lock ./
COPY .yarn* ./

RUN corepack enable
RUN yarn set version berry
RUN yarn install
COPY . ./
RUN yarn prisma generate
RUN yarn build

FROM node:23-bullseye-slim
COPY --from=build /app/build ./
COPY --from=build /app/node_modules ./node_modules
COPY .env.production ./.env

CMD ["node", "--env-file=./.env", "./src/index.js"]
EXPOSE 9000
