import Router from '@koa/router';
import installSessionRouter from './session';
import installUserRouter from './user';
import installSiteRouter from './site';
import type { ShopfloorAppContext, ShopfloorAppState, KoaApplication } from '../types/koa';

export default (app: KoaApplication) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({
    prefix: '/api',
  });

  installSessionRouter(router);
  installUserRouter(router);
  installSiteRouter(router);
  
  app.use(router.routes())
    .use(router.allowedMethods());
};
