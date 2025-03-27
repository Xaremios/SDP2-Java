import Koa from 'koa';
import { getLogger } from './core/logging';
import Router from '@koa/router';
import bodyParser from 'koa-bodyparser';

const app = new Koa();

app.use(bodyParser());

const router = new Router();

app.use(async (ctx) => {
  ctx.body = 'Hello World from TypeScript';
});

app
  .use(router.routes())
  .use(router.allowedMethods());

app.listen(9000, () => {
  getLogger().info('🚀 Server listening on http://127.0.0.1:9000');
});
