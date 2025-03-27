import Koa from 'koa';
import { getLogger } from './core/logging';
import { initializeData } from './data';

const app = new Koa();

async function main(): Promise<void> {
  app.use(async (ctx) => {
    ctx.body = 'Hello World from TypeScript';
  });

  app.listen(9000, () => {
    getLogger().info('🚀 Server listening on http://127.0.0.1:9000');
  });

  await initializeData();
}

main();
