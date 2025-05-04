import Router from '@koa/router';
import installSessionRouter from './session';
import installUserRouter from './user';
import installSiteRouter from './site';
import installMachineRouter from './machine';
import installMaintenanceRouter from './maintenance';
import installNotifRouter from './notif';
import type {KoaApplication, ShopfloorAppContext, ShopfloorAppState} from '../types/koa';

export default (app: KoaApplication) => {
  const router = new Router<ShopfloorAppState, ShopfloorAppContext>({
    prefix: '/api',
  });

  installSessionRouter(router);
  installUserRouter(router);
  installSiteRouter(router);
  installMachineRouter(router);
  installMaintenanceRouter(router);
  installNotifRouter(router);
  
  app.use(router.routes())
    .use(router.allowedMethods());
};
